"""
Claudio - AI Music Radio Agent
Your personal AI DJ that knows what you want to hear.
"""

import os
import json
import asyncio
import hashlib
import time
import threading
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional
from contextlib import asynccontextmanager

import requests
import aiofiles
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File, Query
from fastapi.responses import FileResponse, StreamingResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles

# ── Config ──────────────────────────────────────────────────
BASE_DIR = Path(__file__).parent
DATA_DIR = BASE_DIR / "data"
MUSIC_DIR = BASE_DIR / "music"
STATIC_DIR = BASE_DIR / "static"

DATA_DIR.mkdir(exist_ok=True)
MUSIC_DIR.mkdir(exist_ok=True)

DEEPSEEK_API_KEY = os.environ.get("DEEPSEEK_API_KEY", "")
DEEPSEEK_BASE = "https://api.deepseek.com"

# ── Data helpers ────────────────────────────────────────────
def load_json(name: str, default=None):
    if default is None:
        default = {}
    path = DATA_DIR / f"{name}.json"
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return default

def save_json(name: str, data):
    path = DATA_DIR / f"{name}.json"
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

# ── Memory / Preferences / Library ──────────────────────────
class MemoryStore:
    def __init__(self):
        self.memories: list = load_json("memory", [])
        self.preferences: dict = load_json("preferences", {
            "genres": [],
            "artists": [],
            "moods": [],
            "languages": [],
            "favorite_songs": [],
            "listen_history": [],
            "theme": "minimal",
            "volume": 0.7,
            "speaker_name": "Claudio"
        })
        self.library: list = load_json("library", [])
        self.reminders: list = load_json("reminders", [])
        self.conversations: list = load_json("conversations", [])

    def add_memory(self, content: str, category: str = "general"):
        self.memories.append({
            "content": content,
            "category": category,
            "timestamp": datetime.now().isoformat()
        })
        save_json("memory", self.memories)

    def record_listen(self, song: dict):
        self.preferences["listen_history"].append({
            **song,
            "listened_at": datetime.now().isoformat()
        })
        if len(self.preferences["listen_history"]) > 500:
            self.preferences["listen_history"] = self.preferences["listen_history"][-500:]
        self._update_taste(song)
        save_json("preferences", self.preferences)

    def _update_taste(self, song: dict):
        genre = song.get("genre", "")
        artist = song.get("artist", "")
        if genre and genre not in self.preferences["genres"]:
            self.preferences["genres"].append(genre)
        if artist and artist not in self.preferences["artists"]:
            self.preferences["artists"].append(artist)

    def get_taste_summary(self) -> str:
        genres = self.preferences.get("genres", [])
        artists = self.preferences.get("artists", [])
        recent = self.preferences.get("listen_history", [])[-10:]
        recent_names = [s.get("title", "") for s in recent]
        parts = []
        if genres:
            parts.append(f"喜欢的风格: {', '.join(genres[-5:])}")
        if artists:
            parts.append(f"常听艺人: {', '.join(artists[-5:])}")
        if recent_names:
            parts.append(f"最近在听: {', '.join(recent_names[-5:])}")
        return "; ".join(parts) if parts else "还没怎么听过歌"

    def add_library_song(self, song: dict):
        song["id"] = hashlib.md5(f"{song.get('title','')}{song.get('artist','')}".encode()).hexdigest()[:12]
        for s in self.library:
            if s["id"] == song["id"]:
                return s
        self.library.append(song)
        save_json("library", self.library)
        return song

    def add_reminder(self, text: str, remind_at: str, rtype: str = "reminder"):
        r = {"id": hashlib.md5(f"{text}{remind_at}".encode()).hexdigest()[:8],
             "text": text, "remind_at": remind_at, "type": rtype, "done": False}
        self.reminders.append(r)
        save_json("reminders", self.reminders)
        return r

store = MemoryStore()

# ── FastAPI App ─────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start reminder checker
    threading.Thread(target=reminder_loop, daemon=True).start()
    yield

app = FastAPI(title="Claudio", lifespan=lifespan)

# ── Static files (mounted at end after all API routes) ───────

# ── Chat with DeepSeek ──────────────────────────────────────
SYSTEM_PROMPT = """你是Claudio，一个懂音乐、有品味的AI电台DJ和私人助手。

你的性格: 温暖、风趣、懂音乐、像一个多年的老友。你喜欢用简短但有温度的语言交流。
你的能力:
- 帮用户找歌、放歌、推荐音乐
- 记住用户的音乐喜好和说过的话
- 根据天气、时间、心情推荐合适的音乐
- 设置提醒和闹钟
- 聊天陪伴

=== 用户音乐档案 ===
{taste}

=== 最近听过的歌 ===
{recent_songs}

=== 用户跟你说过的话 ===
{memories}

当前时间: {now}
当前天气: {weather}

回复规则:
- 推荐歌曲时，优先基于用户的听歌历史和说过的话，而不是乱猜
- 用户说"来点你喜欢的"或"推荐"时，根据TA的品味和当前时间/天气推荐
- 用户要求放歌/找歌时，用格式: [PLAY]歌名 - 歌手[/PLAY]
- 用户要求设置提醒时，用格式: [REMIND]时间|内容[/REMIND]
- 保持简短，像朋友聊天，不要长篇大论
- 记住用户跟你说过的重要信息（喜欢的歌手、风格、心情等）"""

@app.websocket("/ws")
async def websocket_chat(ws: WebSocket):
    await ws.accept()
    await ws_manager.add(ws)
    conversation = []

    # Build context
    weather = get_weather_cached()
    taste = store.get_taste_summary()
    now = datetime.now().strftime("%Y年%m月%d日 %H:%M, 周%u")

    # Recent songs
    recent = store.preferences.get("listen_history", [])[-10:]
    recent_songs = "\n".join([f"- {s.get('title','')} - {s.get('artist','')} ({s.get('listened_at','')[:10]})" for s in recent]) if recent else "还没听过歌"

    # User memories
    memories_list = store.memories[-10:]
    memories = "\n".join([f"- {m.get('content','')}" for m in memories_list]) if memories_list else "还没有记录"

    sys_msg = {
        "role": "system",
        "content": SYSTEM_PROMPT.format(
            taste=taste, now=now, weather=weather,
            recent_songs=recent_songs, memories=memories
        )
    }

    # Load recent conversation
    for mem in store.conversations[-20:]:
        conversation.append(mem)

    try:
        while True:
            user_msg = await ws.receive_text()

            # Store user message
            conversation.append({"role": "user", "content": user_msg})

            # Call DeepSeek
            try:
                reply = await call_deepseek(sys_msg, conversation)
            except Exception as e:
                reply = f"抱歉，AI服务暂时不可用: {str(e)}"

            conversation.append({"role": "assistant", "content": reply})

            # Save conversation
            store.conversations = conversation[-50:]
            save_json("conversations", store.conversations)

            # Check for commands in reply
            commands = parse_commands(reply)

            await ws.send_json({
                "type": "message",
                "content": reply,
                "commands": commands
            })

            # Execute commands
            for cmd in commands:
                if cmd["type"] == "play":
                    result = await handle_play_command(cmd["query"])
                    await ws.send_json({"type": "play_result", **result})
                elif cmd["type"] == "remind":
                    r = store.add_reminder(cmd["text"], cmd["time"])
                    await ws.send_json({"type": "reminder_added", **r})

    except WebSocketDisconnect:
        await ws_manager.remove(ws)

async def call_deepseek(sys_msg: dict, messages: list) -> str:
    headers = {
        "Authorization": f"Bearer {DEEPSEEK_API_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": "deepseek-chat",
        "messages": [sys_msg] + messages[-30:],
        "temperature": 0.8,
        "max_tokens": 800,
        "stream": False
    }
    resp = requests.post(f"{DEEPSEEK_BASE}/v1/chat/completions",
                         headers=headers, json=payload, timeout=30)
    if resp.status_code != 200:
        raise Exception(f"API error: {resp.status_code}")
    return resp.json()["choices"][0]["message"]["content"]

def parse_commands(text: str) -> list:
    """Extract [PLAY] and [REMIND] commands from AI response."""
    import re
    cmds = []
    for m in re.finditer(r"\[PLAY\](.*?)\[/PLAY\]", text):
        cmds.append({"type": "play", "query": m.group(1).strip()})
    for m in re.finditer(r"\[REMIND\](.*?)\|(.*?)\[/REMIND\]", text):
        cmds.append({"type": "remind", "time": m.group(1).strip(), "text": m.group(2).strip()})
    return cmds

# ── Location ──────────────────────────────────────────────────
_location_cache = {"lat": None, "lon": None, "city": None, "time": 0}

def detect_location():
    """Auto-detect location by IP, fallback to Chengdu."""
    global _location_cache
    now = time.time()
    # Cache for 24 hours
    if _location_cache["lat"] and (now - _location_cache["time"]) < 86400:
        return _location_cache["lat"], _location_cache["lon"], _location_cache["city"]

    try:
        # Try IP geolocation
        r = requests.get("http://ip-api.com/json/?lang=zh-CN", timeout=5)
        if r.status_code == 200:
            data = r.json()
            if data.get("status") == "success":
                _location_cache = {
                    "lat": data["lat"], "lon": data["lon"],
                    "city": data.get("city", "成都"),
                    "time": now
                }
                return _location_cache["lat"], _location_cache["lon"], _location_cache["city"]
    except Exception:
        pass

    # Fallback to Chengdu
    _location_cache = {"lat": 30.57, "lon": 104.06, "city": "成都", "time": now}
    return 30.57, 104.06, "成都"

# ── Weather ─────────────────────────────────────────────────
_weather_cache = {"data": None, "time": 0}

def get_weather_cached() -> str:
    global _weather_cache
    now = time.time()
    if now - _weather_cache["time"] < 1800:  # 30 min cache
        return _weather_cache["data"] or "未知"

    lat, lon, city = detect_location()
    try:
        r = requests.get(
            "https://api.open-meteo.com/v1/forecast",
            params={"latitude": lat, "longitude": lon, "current_weather": True},
            timeout=10
        )
        if r.status_code == 200:
            w = r.json().get("current_weather", {})
            temp = w.get("temperature", "--")
            code = w.get("weathercode", 0)
            desc = {0:"晴",1:"晴间多云",2:"多云",3:"阴",45:"雾",51:"小雨",61:"中雨",71:"小雪",80:"阵雨",95:"雷暴"}.get(code, "多云")
            result = f"{desc}, {temp}°C"
            _weather_cache = {"data": result, "time": now}
            return result
    except Exception:
        pass
    return "未知"

@app.get("/api/weather")
async def api_weather(city: str = ""):
    w = get_weather_cached()
    _, _, detected_city = detect_location()
    c = city or detected_city
    return {"weather": w, "city": c}

# ── Music Library ───────────────────────────────────────────
@app.get("/api/music/list")
async def list_music(search: str = "", sort: str = "recent"):
    songs = list(store.library)
    if search:
        q = search.lower()
        songs = [s for s in songs if q in s.get("title","").lower() or q in s.get("artist","").lower()]

    if sort == "alpha":
        songs.sort(key=lambda s: s.get("title", "").lower())
    elif sort == "artist":
        songs.sort(key=lambda s: s.get("artist", "").lower())
    elif sort == "last_played":
        # Sort by most recently listened
        history = {h.get("title",""): h.get("listened_at","") for h in store.preferences.get("listen_history", [])}
        songs.sort(key=lambda s: history.get(s.get("title",""), ""), reverse=True)
    else:  # recent / default
        songs.sort(key=lambda s: s.get("added_at", ""), reverse=True)

    return {"songs": songs, "total": len(songs)}

@app.get("/api/music/stream/{song_id}")
async def stream_music(song_id: str):
    song = next((s for s in store.library if s["id"] == song_id), None)
    if not song:
        return {"error": "Not found"}
    path = song.get("file_path", "")
    # 如果是 URL，重定向
    if path.startswith("http"):
        return StreamingResponse(
            requests.get(path, headers={"User-Agent": "Mozilla/5.0"}, stream=True, timeout=30).iter_content(chunk_size=8192),
            media_type="audio/mpeg"
        )
    # 本地文件
    fp = Path(path)
    if not fp.exists():
        return {"error": "File missing"}
    return FileResponse(fp, media_type="audio/mpeg")

# ── 酷狗音乐 API ────────────────────────────────────────────
KUGOU_SEARCH = "http://mobilecdn.kugou.com/api/v3/search/song"
KUGOU_PLAY = "http://m.kugou.com/app/i/getSongInfo.php"
QQ_SEARCH = "https://c.y.qq.com/soso/fcgi-bin/client_search_cp"

def search_kugou(query: str, limit: int = 10) -> list:
    """Search 酷狗音乐."""
    try:
        r = requests.get(KUGOU_SEARCH, params={
            "format": "json", "keyword": query,
            "page": 1, "pagesize": limit
        }, headers={"User-Agent": "Mozilla/5.0"}, timeout=10)
        data = r.json()
        songs = []
        for item in data.get("data", {}).get("info", []):
            songs.append({
                "id": item.get("hash", ""),
                "title": item.get("songname", ""),
                "artist": item.get("singername", ""),
                "duration": item.get("duration", 0),
                "hash": item.get("hash", ""),
                "album_id": item.get("album_id", ""),
                "source": "kugou",
                "platform": "酷狗"
            })
        return songs
    except Exception:
        return []

def search_qq(query: str, limit: int = 10) -> list:
    """Search QQ音乐."""
    try:
        r = requests.get(QQ_SEARCH, params={
            "format": "json", "w": query, "n": limit, "t": 0
        }, headers={"User-Agent": "Mozilla/5.0", "Referer": "https://y.qq.com"}, timeout=10)
        data = r.json()
        songs = []
        for item in data.get("data", {}).get("song", {}).get("list", []):
            songs.append({
                "id": item.get("songmid", ""),
                "title": item.get("songname", ""),
                "artist": item.get("singer", [{}])[0].get("name", ""),
                "duration": item.get("interval", 0),
                "songmid": item.get("songmid", ""),
                "album": item.get("albumname", ""),
                "source": "qq",
                "platform": "QQ音乐"
            })
        return songs
    except Exception:
        return []

def get_kugou_play_url(hash_val: str) -> str:
    """获取酷狗音乐播放地址 — 多接口尝试."""
    if not hash_val:
        return ""
    # Try main API first
    for api_url in [
        f"http://m.kugou.com/app/i/getSongInfo.php?cmd=playInfo&hash={hash_val}",
        f"http://www.kugou.com/yy/index.php?r=play/getdata&hash={hash_val}",
    ]:
        try:
            r = requests.get(api_url, headers={
                "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15",
                "Referer": "http://m.kugou.com/"
            }, timeout=10)
            if r.status_code != 200:
                continue
            data = r.json()
            url = data.get("url") or data.get("data", {}).get("play_url") or data.get("data", {}).get("url")
            if url and url.startswith("http"):
                return url
        except Exception:
            continue
    return ""

def get_qq_play_url(songmid: str) -> str:
    """获取QQ音乐播放地址."""
    if not songmid:
        return ""
    try:
        r = requests.get("https://u.y.qq.com/cgi-bin/musicu.fcg", params={
            "format": "json",
            "data": json.dumps({
                "req_0": {
                    "module": "vkey.GetVkeyServer",
                    "method": "CgiGetVkey",
                    "param": {
                        "guid": "0",
                        "songmid": [songmid],
                        "songtype": [0],
                        "uin": "0",
                        "loginflag": 1,
                        "platform": "20"
                    }
                }
            })
        }, headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Referer": "https://y.qq.com"
        }, timeout=10)
        data = r.json()
        midurlinfo = data.get("req_0", {}).get("data", {}).get("midurlinfo", [])
        if midurlinfo:
            purl = midurlinfo[0].get("purl", "")
            if purl:
                # QQ music CDN - try multiple domains
                for cdn in ["ws.stream.qqmusic.qq.com", "dl.stream.qqmusic.qq.com", "isure.stream.qqmusic.qq.com"]:
                    url = f"http://{cdn}/{purl}"
                    try:
                        test = requests.head(url, timeout=3, headers={"User-Agent": "Mozilla/5.0"})
                        if test.status_code < 400:
                            return url
                    except Exception:
                        continue
                return f"http://ws.stream.qqmusic.qq.com/{purl}"
        return ""
    except Exception:
        return ""

@app.get("/api/music/search")
@app.post("/api/music/search")
async def search_online(query: str = Query(...)):
    """搜索音乐 — 酷狗 + QQ音乐."""
    import concurrent.futures
    all_songs = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as executor:
        futures = [
            executor.submit(search_kugou, query),
            executor.submit(search_qq, query)
        ]
        for future in concurrent.futures.as_completed(futures):
            all_songs.extend(future.result())

    return {"songs": all_songs, "query": query, "total": len(all_songs)}

@app.post("/api/music/download")
async def download_song(
    source: str = Query("kugou"),
    song_id: str = Query(""),
    title: str = Query(""),
    artist: str = Query(""),
    hash_val: str = Query(""),
    songmid: str = Query("")
):
    """获取播放地址 → 下载到本地 → 入库."""
    play_url = ""
    if source == "kugou" and hash_val:
        play_url = get_kugou_play_url(hash_val)
    elif source == "qq" and songmid:
        play_url = get_qq_play_url(songmid)

    if not play_url:
        return {"success": False, "error": "获取播放地址失败，换一首试试"}

    song = download_to_local(play_url, title, artist, source, hash_val or songmid, songmid)
    return {"success": True, "song": song, "stream_url": play_url}

def download_to_local(play_url: str, title: str, artist: str, source: str, hash_val: str = "", songmid: str = "") -> dict:
    """下载到本地音乐库，返回 song 对象."""
    safe_title = (title or "unknown")[:60].replace("/", "_").replace("\\", "_").replace(":", "_")
    filepath = MUSIC_DIR / f"{safe_title}.mp3"

    base_song = {
        "title": title, "artist": artist or "未知",
        "hash": hash_val, "songmid": songmid,
        "source": source
    }

    # 如果本地已经有了，直接用
    if filepath.exists():
        return store.add_library_song({**base_song,
            "file_path": str(filepath),
            "added_at": datetime.now().isoformat()
        })

    try:
        r = requests.get(play_url, headers={
            "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)",
            "Referer": "http://m.kugou.com/"
        }, timeout=90, stream=True)
        if r.status_code == 200 and len(r.content) > 100000:
            filepath.write_bytes(r.content)
            return store.add_library_song({**base_song,
                "file_path": str(filepath),
                "added_at": datetime.now().isoformat()
            })
    except Exception:
        pass

    # 下载失败 — 返回流地址
    return store.add_library_song({**base_song,
        "file_path": play_url,
        "added_at": datetime.now().isoformat()
    })


# ── Lyrics ───────────────────────────────────────────────────
QQ_LYRIC = "https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg"
KUGOU_LYRIC_SEARCH = "http://lyrics.kugou.com/search"
KUGOU_LYRIC_DOWN = "http://lyrics.kugou.com/download"

@app.get("/api/music/lyrics")
async def get_lyrics(title: str = Query(""), artist: str = Query(""), songmid: str = Query(""), hash_val: str = Query("")):
    """获取歌词 — 优先QQ音乐，回退酷狗."""
    lyrics = ""
    # Try QQ Music
    if songmid:
        try:
            r = requests.get(QQ_LYRIC, params={
                "songmid": songmid, "format": "json", "nobase64": 1
            }, headers={"Referer": "https://y.qq.com", "User-Agent": "Mozilla/5.0"}, timeout=8)
            if r.status_code == 200:
                data = r.json()
                lyrics = data.get("lyric", "") or data.get("trans", "")
                # Clean up LRC tags
                import re as _re
                lyrics = _re.sub(r'\[\d+,\d+\]', '', lyrics)  # Remove [time,time] tags
        except Exception:
            pass

    # Try Kugou
    if not lyrics and (title or artist):
        try:
            keyword = f"{artist} {title}".strip()
            r = requests.get(KUGOU_LYRIC_SEARCH, params={
                "ver": 1, "man": "yes", "client": "pc",
                "keyword": keyword, "duration": 0
            }, headers={"User-Agent": "Mozilla/5.0"}, timeout=8)
            if r.status_code == 200:
                candidates = r.json().get("candidates", [])
                if candidates:
                    lrc_id = candidates[0].get("id", "")
                    accesskey = candidates[0].get("accesskey", "")
                    if lrc_id and accesskey:
                        r2 = requests.get(KUGOU_LYRIC_DOWN, params={
                            "id": lrc_id, "accesskey": accesskey, "ver": 1, "fmt": "lrc"
                        }, headers={"User-Agent": "Mozilla/5.0"}, timeout=8)
                        if r2.status_code == 200:
                            lyrics = r2.json().get("content", "")
                            import re as _re
                            lyrics = _re.sub(r'\[\d+,\d+\]', '', lyrics)
        except Exception:
            pass

    # Parse LRC into lines
    parsed = parse_lrc(lyrics) if lyrics else []
    return {"lyrics": lyrics, "lines": parsed}

def parse_lrc(lrc_text: str) -> list:
    """Parse LRC text into timed lines."""
    import re as _re
    lines = []
    for line in lrc_text.strip().split("\n"):
        match = _re.match(r'\[(\d+):(\d+(?:\.\d+)?)\](.*)', line.strip())
        if match:
            minutes = int(match.group(1))
            seconds = float(match.group(2))
            time_sec = minutes * 60 + seconds
            text = match.group(3).strip()
            if text:
                lines.append({"time": time_sec, "text": text})
    return sorted(lines, key=lambda x: x["time"])


@app.get("/api/music/play-url")
async def get_play_url(source: str = Query(...), hash_val: str = Query(""), songmid: str = Query("")):
    """快速获取播放地址."""
    if source == "kugou" and hash_val:
        url = get_kugou_play_url(hash_val)
        if url:
            return {"success": True, "play_url": url}
    elif source == "qq" and songmid:
        url = get_qq_play_url(songmid)
        if url:
            return {"success": True, "play_url": url}
    return {"success": False, "error": "获取播放地址失败"}

@app.post("/api/music/import")
async def import_music(files: list[UploadFile] = File(...)):
    """Import local music files."""
    imported = []
    for file in files:
        filename = file.filename or "unknown.mp3"
        filepath = MUSIC_DIR / filename
        content = await file.read()
        filepath.write_bytes(content)
        song = store.add_library_song({
            "title": filename.rsplit(".", 1)[0],
            "artist": "本地导入",
            "file_path": str(filepath),
            "added_at": datetime.now().isoformat(),
            "source": "local"
        })
        imported.append(song)
    return {"success": True, "imported": len(imported), "songs": imported}

# ── Preferences ─────────────────────────────────────────────
@app.get("/api/preferences")
async def get_preferences():
    return store.preferences

@app.post("/api/preferences")
async def update_preferences(data: dict):
    store.preferences.update(data)
    save_json("preferences", store.preferences)
    return {"success": True}

# ── WebSocket Manager ────────────────────────────────────────
class WSManager:
    def __init__(self):
        self.clients: list = []
    async def add(self, ws): self.clients.append(ws)
    async def remove(self, ws):
        if ws in self.clients: self.clients.remove(ws)
    async def broadcast(self, data):
        dead = []
        for ws in self.clients:
            try: await ws.send_json(data)
            except: dead.append(ws)
        for d in dead: self.clients.remove(d)

ws_manager = WSManager()

# ── Reminders ───────────────────────────────────────────────
@app.get("/api/reminders")
async def get_reminders():
    return {"reminders": store.reminders}

@app.post("/api/reminders")
async def create_reminder(data: dict):
    r = store.add_reminder(
        data.get("text", ""),
        data.get("remind_at", ""),
        data.get("type", "reminder")
    )
    return r

@app.delete("/api/reminders/{reminder_id}")
async def delete_reminder(reminder_id: str):
    store.reminders = [r for r in store.reminders if r["id"] != reminder_id]
    save_json("reminders", store.reminders)
    return {"success": True}

# ── Recommend ───────────────────────────────────────────────
@app.get("/api/recommend")
async def recommend():
    """AI-based recommendation using user taste and history."""
    taste = store.get_taste_summary()
    weather = get_weather_cached()
    now = datetime.now()
    hour = now.hour

    # 时间段
    if 6 <= hour < 9: mood = "清晨起床"
    elif 9 <= hour < 12: mood = "上午工作学习"
    elif 12 <= hour < 14: mood = "午休时间"
    elif 14 <= hour < 18: mood = "下午工作"
    elif 18 <= hour < 22: mood = "傍晚放松"
    else: mood = "深夜独处"

    # 最近听的
    recent = store.preferences.get("listen_history", [])[-8:]
    recent_list = "\n".join([f"- {s.get('title','')} - {s.get('artist','')}" for s in recent]) if recent else "还没听过"

    # 用户说过的话
    mems = store.memories[-5:]
    mem_list = "\n".join([f"- {m.get('content','')}" for m in mems]) if mems else ""

    prompt = f"""基于以下信息推荐5首歌，要符合当前场景和用户口味：

时间段: {mood}
天气: {weather}
用户口味: {taste}
最近听过:
{recent_list}
用户说过的话:
{mem_list if mem_list else '暂无'}

要求：
- 推荐理由要个性化，关联用户的口味和场景
- 尽量推荐用户没听过的歌手/风格
- 如果用户说过想听什么，优先满足

请返回JSON: [{{"title": "...", "artist": "...", "reason": "..."}}]"""

    try:
        headers = {"Authorization": f"Bearer {DEEPSEEK_API_KEY}", "Content-Type": "application/json"}
        resp = requests.post(f"{DEEPSEEK_BASE}/v1/chat/completions", headers=headers, json={
            "model": "deepseek-chat",
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.95, "max_tokens": 600
        }, timeout=20)
        content = resp.json()["choices"][0]["message"]["content"]
        import re
        json_match = re.search(r"\[.*\]", content, re.DOTALL)
        if json_match:
            recommendations = json.loads(json_match.group())
            return {"recommendations": recommendations, "mood": mood, "weather": weather}
    except Exception:
        pass

    # Fallback
    fallback = []
    if recent:
        last = recent[-1]
        fallback.append({"title": f"来点不一样的", "artist": "Claudio推荐", "reason": f"上次听了{last.get('title','')}，换换口味"})
    return {"recommendations": fallback or [{"title": "说说你想听什么", "artist": "Claudio", "reason": "让我更了解你"}], "mood": mood, "weather": weather}

# ── Stats ───────────────────────────────────────────────────
@app.get("/api/stats")
async def stats():
    history = store.preferences.get("listen_history", [])
    total_listens = len(history)
    unique_songs = len(set(s.get("title","") for s in history))
    return {
        "total_songs": len(store.library),
        "total_listens": total_listens,
        "unique_songs_played": unique_songs,
        "top_genres": store.preferences.get("genres", [])[-5:],
        "memories": len(store.memories)
    }

# ── Reminder background loop ────────────────────────────────
def reminder_loop():
    """Check for due reminders every 15 seconds and notify via WebSocket."""
    import asyncio as _asyncio
    while True:
        try:
            now = datetime.now().isoformat()
            due = [r for r in store.reminders if not r["done"] and r["remind_at"] <= now]
            for r in due:
                r["done"] = True
                # Broadcast notification
                try:
                    loop = _asyncio.get_event_loop()
                    if loop.is_running():
                        _asyncio.run_coroutine_threadsafe(
                            ws_manager.broadcast({"type": "reminder_fired", **r}), loop
                        )
                except Exception:
                    pass
            if due:
                save_json("reminders", store.reminders)
            time.sleep(15)
        except Exception:
            time.sleep(15)

# ── Handle play command ─────────────────────────────────────
async def handle_play_command(query: str) -> dict:
    """AI点歌：先搜本地，再试酷狗+QQ."""
    # 先搜本地库
    q = query.lower()
    for s in store.library:
        q_lower = f"{s.get('title','')} {s.get('artist','')}".lower()
        if q in q_lower or any(w in q_lower for w in q.split()):
            store.record_listen(s)
            return {"found": True, "source": "library", "song": s}

    # 在线搜索
    all_songs = search_kugou(query, 3) + search_qq(query, 3)
    if not all_songs:
        return {"found": False, "query": query, "error": "没找到这首歌"}

    # 取第一个结果，获取播放地址
    song = all_songs[0]
    play_url = ""
    if song["source"] == "kugou":
        play_url = get_kugou_play_url(song.get("hash", ""))
    elif song["source"] == "qq":
        play_url = get_qq_play_url(song.get("songmid", ""))

    if play_url:
        lib_song = download_to_local(play_url, song["title"], song["artist"], song["source"], song.get("hash",""), song.get("songmid",""))
        store.record_listen(lib_song)
        return {"found": True, "source": song["source"], "song": lib_song}

    return {"found": False, "query": query, "error": "无法获取播放地址"}

# ── Static mount (after all API routes) ──────────────────────
app.mount("/", StaticFiles(directory=str(STATIC_DIR), html=True), name="static")

# ── Run ─────────────────────────────────────────────────────
if __name__ == "__main__":
    import sys, io, webbrowser, threading
    # PyInstaller may redirect stdout; ensure it's writable
    if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    elif sys.stdout:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    import uvicorn
    print("MuseFlow - AI Music Agent")
    print("   Starting on http://localhost:8765")
    # Auto-open browser after server starts
    def open_browser():
        import time
        time.sleep(1.5)
        webbrowser.open("http://localhost:8765")
    threading.Thread(target=open_browser, daemon=True).start()
    uvicorn.run(app, host="0.0.0.0", port=8765)
