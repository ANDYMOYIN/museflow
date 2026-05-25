// MuseFlow — Distinct 3D scenes, all mouse-interactive

import { Suspense, useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useThemeStore } from '../../stores/useThemeStore';
import { themes } from '../../lib/themes';
import * as THREE from 'three';

// ═══════════════════════════════════════════════════════════════
// Mouse hook — shared across all scenes
// ═══════════════════════════════════════════════════════════════

function useMouse() {
  const ref = useRef({ x: 0, y: 0 });
  useMemo(() => {
    const h = (e: MouseEvent) => {
      ref.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: -(e.clientY / window.innerHeight) * 2 + 1 };
    };
    window.addEventListener('mousemove', h);
    return () => window.removeEventListener('mousemove', h);
  }, []);
  return ref;
}

// ═══════════════════════════════════════════════════════════════
// MINIMAL — floating wireframe geometry, ink particles
// ═══════════════════════════════════════════════════════════════

function MinimalScene() {
  const mouse = useMouse();
  const groupRef = useRef<THREE.Group>(null);
  const shapes = useMemo(() => Array.from({ length: 6 }, (_, i) => ({
    geo: new THREE.IcosahedronGeometry(0.3 + Math.random() * 0.7, 1),
    pos: new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8, -2 - Math.random() * 6),
    rot: new THREE.Vector3(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
    speed: 0.08 + Math.random() * 0.25,
  })), []);

  const ink = useMemo(() => {
    const p = new Float32Array(400 * 3);
    for (let i = 0; i < 400; i++) { p[i * 3] = (Math.random() - 0.5) * 15; p[i * 3 + 1] = (Math.random() - 0.5) * 10; p[i * 3 + 2] = -1 - Math.random() * 8; }
    return p;
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const m = mouse.current;
    groupRef.current.rotation.y += (m.x * 0.8 - groupRef.current.rotation.y) * 0.02;
    groupRef.current.rotation.x += (m.y * 0.4 - groupRef.current.rotation.x) * 0.02;
    groupRef.current.children.forEach((c, i) => { c.rotation.x += delta * shapes[i].speed; c.rotation.z += delta * shapes[i].speed * 0.6; });
  });

  return (
    <group ref={groupRef}>
      {shapes.map((s, i) => (<mesh key={i} geometry={s.geo} position={s.pos.toArray()} rotation={s.rot.toArray()}><meshBasicMaterial color={0x444444} wireframe transparent opacity={0.1} /></mesh>))}
      <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[ink, 3]} /></bufferGeometry><pointsMaterial size={0.025} color={0x999999} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.2} /></points>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════
// PUNK — Cyberpunk street with buildings and giant screens
// ═══════════════════════════════════════════════════════════════

function PunkScene() {
  const mouse = useMouse();
  const groupRef = useRef<THREE.Group>(null);
  const rainRef = useRef<THREE.Points>(null);

  const rain = useMemo(() => {
    const p = new Float32Array(800 * 3);
    for (let i = 0; i < 800; i++) { p[i * 3] = (Math.random() - 0.5) * 20; p[i * 3 + 1] = Math.random() * 12 - 2; p[i * 3 + 2] = (Math.random() - 0.5) * 6; }
    return p;
  }, []);

  // Buildings with "screens"
  const buildings = useMemo(() => [
    { x: -4, w: 2.5, h: 8, screenH: 3, screenY: 1, color: 0x114466, screenColor: 0x2288dd },
    { x: 4, w: 2.5, h: 9, screenH: 4, screenY: 0, color: 0x0d3355, screenColor: 0x44aaff },
    { x: -6.5, w: 1.8, h: 6, screenH: 2.5, screenY: -1, color: 0x0a2244, screenColor: 0x3399ee },
    { x: 6.5, w: 1.8, h: 7, screenH: 2, screenY: 0.5, color: 0x0d3355, screenColor: 0x55bbff },
  ], []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      const m = mouse.current;
      groupRef.current.rotation.y += (m.x * 0.5 - groupRef.current.rotation.y) * 0.03;
      groupRef.current.position.x += (m.x * 1.5 - groupRef.current.position.x) * 0.02;
    }
    if (rainRef.current) {
      const pos = (rainRef.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
      for (let i = 0; i < 800; i++) { pos[i * 3 + 1] -= delta * (3 + Math.random() * 4); if (pos[i * 3 + 1] < -3) pos[i * 3 + 1] = 9; }
      (rainRef.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Street floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, -2]}>
        <planeGeometry args={[20, 20]} />
        <meshBasicMaterial color={0x0a1525} transparent opacity={0.7} />
      </mesh>
      {/* Buildings */}
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 - 4, -3]}>
          <mesh><boxGeometry args={[b.w, b.h, 1.5]} /><meshBasicMaterial color={b.color} transparent opacity={0.85} /></mesh>
          {/* Screen */}
          <mesh position={[0, b.screenY, 0.76]}>
            <planeGeometry args={[b.w * 0.7, b.screenH]} />
            <meshBasicMaterial color={b.screenColor}>
              <canvasTexture attach="map" args={[generateScreenCanvas(b.screenColor)]} />
            </meshBasicMaterial>
          </mesh>
          {/* Neon edge lines */}
          <lineSegments position={[-b.w / 2, 0, 0.76]}>
            <bufferGeometry><bufferAttribute attach="attributes-position" args={[new Float32Array([0, -b.h / 2, 0, 0, b.h / 2, 0]), 3]} /></bufferGeometry>
            <lineBasicMaterial color={b.screenColor} transparent opacity={0.4} />
          </lineSegments>
        </group>
      ))}
      {/* Rain */}
      <points ref={rainRef}><bufferGeometry><bufferAttribute attach="attributes-position" args={[rain, 3]} /></bufferGeometry><pointsMaterial size={0.02} color={0x5599cc} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.45} /></points>
    </group>
  );
}

function generateScreenCanvas(baseColor: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#' + baseColor.toString(16).padStart(6, '0');
  ctx.fillRect(0, 0, 128, 256);
  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 256; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(128, y); ctx.stroke(); }
  for (let x = 0; x < 128; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
  // Random "data" blocks
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  for (let i = 0; i < 20; i++) { ctx.fillRect(Math.random() * 120, Math.random() * 250, Math.random() * 20 + 4, Math.random() * 6 + 2); }
  return c;
}

// ═══════════════════════════════════════════════════════════════
// SCI-FI — space station ring (Dyson-style) with orbiting particles
// ═══════════════════════════════════════════════════════════════

function SciFiScene() {
  const mouse = useMouse();
  const ringRef = useRef<THREE.Group>(null);
  const stationRef = useRef<THREE.Group>(null);

  // Main ring (space station torus)
  const ringGeo = useMemo(() => new THREE.TorusGeometry(4, 0.2, 16, 80), []);
  const coreGeo = useMemo(() => new THREE.SphereGeometry(0.6, 32, 16), []);

  // Orbiting particle ring
  const orbitParticles = useMemo(() => {
    const p = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) { const a = (i / 300) * Math.PI * 2; const r = 4 + (Math.random() - 0.5) * 0.6; p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = (Math.random() - 0.5) * 0.4; p[i * 3 + 2] = Math.sin(a) * r; }
    return p;
  }, []);

  // Floating structures
  const structures = useMemo(() => Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    return { pos: [Math.cos(a) * 4.5, (Math.random() - 0.5) * 0.8, Math.sin(a) * 4.5], scale: 0.3 + Math.random() * 0.5 };
  }), []);

  useFrame((_, delta) => {
    if (ringRef.current) {
      const m = mouse.current;
      ringRef.current.rotation.y += delta * 0.08;
      ringRef.current.rotation.x += (m.y * 0.6 - ringRef.current.rotation.x) * 0.02;
      ringRef.current.rotation.z += (m.x * 0.4 - ringRef.current.rotation.z) * 0.02;
    }
    if (stationRef.current) stationRef.current.rotation.y -= delta * 0.04;
  });

  return (
    <group ref={ringRef}>
      {/* Central star/glow */}
      <mesh geometry={coreGeo}><meshBasicMaterial color={0xffddaa} transparent opacity={0.7} /></mesh>
      <mesh geometry={new THREE.SphereGeometry(1.2, 32, 16)}><meshBasicMaterial color={0xffaa44} transparent opacity={0.1} /></mesh>
      {/* Main ring */}
      <mesh geometry={ringGeo}><meshBasicMaterial color={0x8899aa} wireframe transparent opacity={0.3} /></mesh>
      <mesh geometry={new THREE.TorusGeometry(4.15, 0.05, 16, 80)}><meshBasicMaterial color={0x44ddcc} transparent opacity={0.4} /></mesh>
      {/* Second ring at angle */}
      <group rotation={[Math.PI / 3, 0, 0]}><mesh geometry={new THREE.TorusGeometry(4.3, 0.03, 16, 60)}><meshBasicMaterial color={0x66ccff} transparent opacity={0.25} /></mesh></group>
      {/* Orbiting particles */}
      <points ref={stationRef}><bufferGeometry><bufferAttribute attach="attributes-position" args={[orbitParticles, 3]} /></bufferGeometry><pointsMaterial size={0.06} color={0x66ddff} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.6} /></points>
      {/* Dock structures */}
      {structures.map((s, i) => (
        <mesh key={i} position={s.pos as [number, number, number]} scale={s.scale}>
          <boxGeometry args={[0.8, 0.3, 0.8]} />
          <meshBasicMaterial color={0x7799aa} wireframe transparent opacity={0.35} />
        </mesh>
      ))}
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════
// SPACE — star layers + planet glow (stays mostly the same)
// ═══════════════════════════════════════════════════════════════

function SpaceScene() {
  const mouse = useMouse();

  return (
    <CameraMover mouseRef={mouse}>
      <StarLayer count={350} depth={0.5} speed={0.008} size={0.035} hue={0.6} />
      <StarLayer count={280} depth={1} speed={0.015} size={0.045} hue={0.58} />
      <StarLayer count={220} depth={1.6} speed={0.025} size={0.055} hue={0.55} />
      <mesh position={[5, -2.5, -10]}>
        <sphereGeometry args={[2, 48, 32]} />
        <meshBasicMaterial color={0x224488} transparent opacity={0.3} />
      </mesh>
      <mesh position={[5, -2.5, -10]}>
        <sphereGeometry args={[2.3, 48, 32]} />
        <meshBasicMaterial color={0x3366bb} transparent opacity={0.06} />
      </mesh>
    </CameraMover>
  );
}

function CameraMover({ mouseRef, children }: { mouseRef: React.RefObject<{ x: number; y: number }>; children: React.ReactNode }) {
  useFrame(({ camera }) => {
    const m = mouseRef.current;
    camera.position.x += (m.x * 2.5 - camera.position.x) * 0.015;
    camera.position.y += (m.y * 1.8 - camera.position.y) * 0.015;
    camera.lookAt(0, 0, -5);
  });
  return <>{children}</>;
}

function StarLayer({ count, depth, speed, size, hue }: { count: number; depth: number; speed: number; size: number; hue: number }) {
  const ref = useRef<THREE.Points>(null);
  const { positions } = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { p[i * 3] = (Math.random() - 0.5) * 28; p[i * 3 + 1] = (Math.random() - 0.5) * 18; p[i * 3 + 2] = -Math.random() * 14 - 3; }
    return { positions: p };
  }, [count]);
  useFrame((_, delta) => { if (ref.current) { ref.current.rotation.y += delta * speed; ref.current.rotation.x += delta * speed * 0.4; } });
  return (<points ref={ref}><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry><pointsMaterial size={size} color={new THREE.Color().setHSL(hue, 0.3, 0.65 + depth * 0.2)} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.5 + depth * 0.25} /></points>);
}

// ═══════════════════════════════════════════════════════════════
// RETRO — classical sculpture silhouettes, golden light
// ═══════════════════════════════════════════════════════════════

function RetroScene() {
  const mouse = useMouse();
  const groupRef = useRef<THREE.Group>(null);

  // Bust/sculpture approximations
  const pedestalGeo = useMemo(() => new THREE.CylinderGeometry(1.2, 1.4, 1.5, 16), []);
  const bustGeo = useMemo(() => new THREE.SphereGeometry(0.9, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.7), []);
  const pillarGeo = useMemo(() => new THREE.CylinderGeometry(0.3, 0.35, 6, 12), []);

  const sculptures = useMemo(() => [
    { pos: [-3, -2.5, -6], rot: 0.2 },
    { pos: [3, -2.5, -6], rot: -0.2 },
  ], []);

  // Warm ambient particles (like floating dust in museum light)
  const dust = useMemo(() => {
    const p = new Float32Array(150 * 3);
    for (let i = 0; i < 150; i++) { p[i * 3] = (Math.random() - 0.5) * 12; p[i * 3 + 1] = (Math.random() - 0.5) * 8; p[i * 3 + 2] = -3 - Math.random() * 8; }
    return p;
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      const m = mouse.current;
      groupRef.current.rotation.y += (m.x * 0.5 - groupRef.current.rotation.y) * 0.025;
      groupRef.current.rotation.x += (m.y * 0.25 - groupRef.current.rotation.x) * 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Warm ambient glow */}
      <mesh position={[0, 2, -5]}>
        <sphereGeometry args={[6, 32, 16]} />
        <meshBasicMaterial color={0xffcc88} transparent opacity={0.04} />
      </mesh>
      {/* Pillars */}
      {[-5, 5].map((x, i) => (
        <mesh key={`pillar-${i}`} geometry={pillarGeo} position={[x, -1, -6]}>
          <meshBasicMaterial color={0x665544} transparent opacity={0.5} />
        </mesh>
      ))}
      {/* Sculptures */}
      {sculptures.map((s, i) => (
        <group key={`sculpt-${i}`} position={s.pos as [number, number, number]} rotation={[0, s.rot, 0]}>
          <mesh geometry={pedestalGeo} position={[0, -1, 0]}><meshBasicMaterial color={0x887766} transparent opacity={0.45} /></mesh>
          <mesh geometry={bustGeo} position={[0, -0.1, 0]}><meshBasicMaterial color={0xaa9977} transparent opacity={0.35} /></mesh>
        </group>
      ))}
      {/* Floating dust particles */}
      <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[dust, 3]} /></bufferGeometry><pointsMaterial size={0.04} color={0xffddaa} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.3} /></points>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════
// CORRIDOR — arched hallway with forest visible outside
// ═══════════════════════════════════════════════════════════════

function CorridorScene() {
  const mouseX = useRef(0);

  useMemo(() => {
    const h = (e: MouseEvent) => { mouseX.current = (e.clientX / window.innerWidth) * 2 - 1; };
    window.addEventListener('mousemove', h);
    return () => window.removeEventListener('mousemove', h);
  }, []);

  const segments = useMemo(() => Array.from({ length: 12 }, (_, i) => i), []);
  const archGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 2.8, 0, Math.PI, false);
    shape.lineTo(2.8, 0); shape.lineTo(-2.8, 0);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false });
  }, []);

  // Trees visible through arches
  const trees = useMemo(() => Array.from({ length: 8 }, (_, i) => ({
    pos: [(Math.random() - 0.5) * 8, -1.5 + Math.random() * 0.5, -5 - Math.random() * 15],
    trunkH: 1.5 + Math.random() * 3, crownR: 0.4 + Math.random() * 0.8,
  })), []);

  useFrame(({ camera }, delta) => {
    camera.rotation.y += (mouseX.current * Math.PI / 4 - camera.rotation.y) * 0.04;
    camera.position.z -= delta * 4;
    if (camera.position.z < -12) camera.position.z = 0;
  });

  return (
    <group>
      {/* Ground plane with green tint */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, -8]}>
        <planeGeometry args={[20, 30]} />
        <meshBasicMaterial color={0x1a2a15} transparent opacity={0.5} />
      </mesh>
      {/* Trees outside */}
      {trees.map((t, i) => (
        <group key={`tree-${i}`} position={t.pos as [number, number, number]}>
          <mesh><cylinderGeometry args={[0.15, 0.2, t.trunkH, 8]} /><meshBasicMaterial color={0x332211} transparent opacity={0.6} /></mesh>
          <mesh position={[0, t.trunkH / 2 + t.crownR * 0.5, 0]}><sphereGeometry args={[t.crownR, 8, 6]} /><meshBasicMaterial color={0x224422} transparent opacity={0.5} /></mesh>
          <mesh position={[0.2, t.trunkH / 2 + t.crownR * 0.3, 0]}><sphereGeometry args={[t.crownR * 0.7, 8, 6]} /><meshBasicMaterial color={0x336633} transparent opacity={0.4} /></mesh>
        </group>
      ))}
      {/* Corridor segments */}
      {segments.map(i => (
        <group key={i} position={[0, 0, -i * 12]}>
          <mesh geometry={archGeo} position={[0, 0.5, 0]}>
            <meshBasicMaterial color={0x444444} wireframe transparent opacity={0.15} />
          </mesh>
          <mesh position={[0, -3.5, 0]}><planeGeometry args={[5.6, 12]} /><meshBasicMaterial color={0x1a1a1a} transparent opacity={0.5} /></mesh>
          <mesh position={[-2.8, 0, 0]}><boxGeometry args={[0.3, 6, 12]} /><meshBasicMaterial color={0x222222} transparent opacity={0.4} /></mesh>
          <mesh position={[2.8, 0, 0]}><boxGeometry args={[0.3, 6, 12]} /><meshBasicMaterial color={0x222222} transparent opacity={0.4} /></mesh>
        </group>
      ))}
      <FloorGlow />
    </group>
  );
}

function FloorGlow() {
  const ref = useRef<THREE.Points>(null);
  const p = useMemo(() => {
    const pos = new Float32Array(200 * 3);
    for (let i = 0; i < 200; i++) { pos[i * 3] = (Math.random() - 0.5) * 5; pos[i * 3 + 1] = -2.8; pos[i * 3 + 2] = -Math.random() * 30; }
    return pos;
  }, []);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const arr = (ref.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 0; i < 200; i++) { arr[i * 3 + 2] -= delta * 4; if (arr[i * 3 + 2] < -30) arr[i * 3 + 2] = 0; }
    (ref.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });
  return (<points ref={ref}><bufferGeometry><bufferAttribute attach="attributes-position" args={[p, 3]} /></bufferGeometry><pointsMaterial size={0.04} color={0x889988} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.5} /></points>);
}

// ═══════════════════════════════════════════════════════════════
// ROUTER
// ═══════════════════════════════════════════════════════════════

function ActiveScene() {
  const theme = useThemeStore(s => s.theme);
  const scene = useThemeStore(s => s.scene);
  const themeDef = themes[theme];
  const sceneConfig = themeDef.scenes.find(s => s.id === scene) || themeDef.scenes[0];

  if (sceneConfig.component === 'space') return <SpaceScene />;
  if (sceneConfig.component === 'corridor') return <CorridorScene />;

  switch (theme) {
    case 'minimal': return <MinimalScene />;
    case 'punk':    return <PunkScene />;
    case 'scifi':   return <SciFiScene />;
    case 'retro':   return <RetroScene />;
    default:        return <MinimalScene />;
  }
}

// ═══════════════════════════════════════════════════════════════
// CANVAS
// ═══════════════════════════════════════════════════════════════

export default function ThreeStage() {
  const theme = useThemeStore(s => s.theme);
  const scene = useThemeStore(s => s.scene);
  const themeDef = themes[theme];
  const sc = themeDef.scenes.find(s => s.id === scene) || themeDef.scenes[0];
  const isCorridor = sc.component === 'corridor';

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
      <Canvas
        key={`${theme}-${scene}`}
        camera={isCorridor ? { position: [0, 0, 0], fov: 75 } : { position: [0, 0, 14], fov: 55 }}
        style={{ position: 'absolute', inset: 0 }}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
        dpr={[1, 1.5]}
        onCreated={({ gl }) => { gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); }); }}
      >
        <Suspense fallback={null}><ActiveScene /></Suspense>
      </Canvas>
    </div>
  );
}
