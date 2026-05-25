# MuseFlow — AI Music Agent

Your personal AI DJ that knows what you want to hear. Chat with Claudio, a warm and witty AI radio host who remembers your taste, reads the weather, and picks the perfect song for every moment.

## Features

- **AI DJ Chat** — Talk to Claudio via WebSocket in real time. Ask for songs, get recommendations, set reminders — all in natural language. Powered by DeepSeek.
- **Multi-Platform Search** — Search and stream from KuGou Music (酷狗音乐) and QQ Music (QQ音乐), plus import local files.
- **6 Visual Themes** — Minimal (极简留白), Punk (霓虹废墟), Sci-Fi (星际联邦), Space (静谧星辰), Retro (1984之夏), Corridor (记忆美术馆). Each with 3 unique 3D scenes.
- **3D Backgrounds** — Real-time Three.js scenes with particles, nebulas, neon rain, synthwave sunsets, and more.
- **Lyrics Display** — Synced LRC lyrics overlay fetched from QQ Music and KuGou.
- **Music Visualizer** — Web Audio API beat detection with reactive canvas visualization.
- **Smart Recommendations** — AI-powered suggestions based on your listening history, time of day, weather, and mood.
- **Reminders & Alarms** — Set reminders through chat; Claudio will ping you when they're due.
- **Persistent Memory** — Claudio remembers what you tell him — favorite artists, genres, moods, conversations.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4 |
| 3D Engine | Three.js, @react-three/fiber, @react-three/drei |
| State | Zustand (with persist middleware) |
| Animation | Framer Motion |
| Backend | Python FastAPI, Uvicorn |
| AI | DeepSeek API (deepseek-chat) |
| Music APIs | KuGou Music, QQ Music |
| Real-time | WebSocket |

## Project Structure

```
claudio/
├── server.py              # FastAPI backend — AI chat, music search, streaming
├── requirements.txt       # Python dependencies
├── MuseFlow.spec          # PyInstaller spec for Windows .exe
├── 启动MuseFlow.bat        # One-click launcher (backend + frontend + browser)
├── 启动Claudio.bat         # Backend-only launcher
├── museflow/              # React frontend source
│   ├── src/
│   │   ├── components/    # UI components (chat, player, sidebar, 3D, etc.)
│   │   ├── stores/        # Zustand stores (music, chat, theme, UI)
│   │   ├── hooks/         # Custom hooks (WebSocket, beat detection)
│   │   ├── lib/           # API client, themes, formatters
│   │   └── types/         # TypeScript type definitions
│   └── vite.config.ts     # Vite config (builds to ../static/)
└── static/                # Built frontend (generated)
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 20+
- A DeepSeek API key ([get one here](https://platform.deepseek.com/))

### Installation

```bash
# Clone the repo
git clone https://github.com/ANDYMOYIN/museflow.git
cd museflow

# Backend
pip install -r requirements.txt

# Frontend
cd museflow
npm install
npm run build      # builds to ../static/
cd ..
```

### Configuration

Set your DeepSeek API key as an environment variable:

```bash
# Windows (PowerShell)
$env:DEEPSEEK_API_KEY = "sk-your-key-here"

# Windows (CMD)
set DEEPSEEK_API_KEY=sk-your-key-here

# Linux / macOS
export DEEPSEEK_API_KEY="sk-your-key-here"
```

### Running

**Option 1 — One-click launcher (Windows):**
```
双击 启动MuseFlow.bat
```

**Option 2 — Manual:**
```bash
# Terminal 1 — Backend
python server.py

# Terminal 2 — Frontend dev server (optional, for hot reload)
cd museflow
npm run dev
```

Open `http://localhost:8765` in your browser.

### Building a standalone .exe (Windows)

```bash
pip install pyinstaller
pyinstaller MuseFlow.spec
# Output: dist/MuseFlow.exe
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/music/search?query=` | Search KuGou + QQ Music |
| GET | `/api/music/list` | List local library |
| GET | `/api/music/stream/:id` | Stream audio file |
| POST | `/api/music/download` | Download song to library |
| GET | `/api/music/lyrics` | Fetch LRC lyrics |
| GET | `/api/music/play-url` | Get streaming URL |
| GET | `/api/recommend` | AI-powered recommendations |
| GET | `/api/weather` | Current weather at your location |
| GET/POST | `/api/preferences` | User preferences |
| GET/POST | `/api/reminders` | Manage reminders |
| GET | `/api/stats` | Listening statistics |
| WS | `/ws` | AI chat (WebSocket) |

## License

MIT

---

Built with Claude Code
