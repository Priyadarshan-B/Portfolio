import React, { Suspense, useRef, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Howl } from "howler";
import { Galaxy } from "./Galaxy";
import { Starfield } from "./Starfield";
import { SECTORS } from "../../data/projects";

// --- PRELOAD AUDIO ---
const SFX = {
  locked: new Howl({ src: ["/sounds/target_locked.mp3"], volume: 0.08, rate: 0.7 }),
};

function CameraInitializer() {
  const { camera, size } = useThree();

  useEffect(() => {
    const timer = setTimeout(() => {
      camera.aspect = size.width / size.height;
      camera.updateProjectionMatrix();
      window.dispatchEvent(new Event("resize"));
    }, 100);

    return () => clearTimeout(timer);
  }, [camera, size]);

  return null;
}

export function AstronautRig() {
  const { camera, gl } = useThree();

  const target = useRef({
    x: 0,
    y: 4,
    z: 28,
  });

  const mouse = useRef({ x: 0, y: 0 });
  const lastInteraction = useRef(0);
  const isManualMode = useRef(false);

  useEffect(() => {
    const canvas = gl.domElement;

    const handleMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      lastInteraction.current = performance.now();
      isManualMode.current = true;
    };

    const handleWheel = (e) => {
      e.preventDefault();
      const zoomSpeed = e.ctrlKey ? 0.008 : 0.02;
      target.current.z += e.deltaY * zoomSpeed;
      target.current.z = THREE.MathUtils.clamp(target.current.z, 10, 70);
      lastInteraction.current = performance.now();
      isManualMode.current = true;
    };

    // canvas.addEventListener("mousemove", handleMove);
    canvas.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      // canvas.removeEventListener("mousemove", handleMove);
      canvas.removeEventListener("wheel", handleWheel);
    };
  }, [gl]);

  useFrame((state) => {
    const now = performance.now();
    const IDLE_TIMEOUT = 2500; 

    if (isManualMode.current && now - lastInteraction.current > IDLE_TIMEOUT) {
      isManualMode.current = false;
    }

    if (isManualMode.current) {
      target.current.x = mouse.current.x * 20;
      target.current.y = 8 + mouse.current.y * 12;
    } else {
      const t = state.clock.elapsedTime * 0.15;
      target.current.x = Math.sin(t) * 10 + Math.sin(t * 0.45) * 4;
      target.current.y = 6 + Math.cos(t * 0.7) * 2;

      const autoZoomTarget = 28 + Math.sin(t * 0.5) * 2;
      target.current.z = THREE.MathUtils.lerp(target.current.z, autoZoomTarget, 0.01);
    }

    const lerpFactor = isManualMode.current ? 0.06 : 0.02;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, target.current.x, lerpFactor);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, target.current.y, lerpFactor);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, target.current.z, lerpFactor);

    camera.lookAt(0, 0, 0);
  });
  
  return null;
}

const SECTOR_STAR_POSITIONS = {
  enterprise: [-10, 0.2, -6],
  fullstack: [11, -0.1, 5],
  backend: [-6, -0.2, 9],
  frontend: [8, 0.3, -8],
};

const SECTOR_COLORS = {
  enterprise: "#d946ef", 
  fullstack: "#38bdf8", 
  backend: "#34d399", 
  frontend: "#fbbf24", 
};

export function GalaxyScene({ onSectorClick }) {
  // NEW: State to track which sector is currently being locked onto
  const [lockingSector, setLockingSector] = useState(null);

  const handleSectorSelect = (sectorId) => {
    // Prevent clicking other planets while one is already locking
    if (lockingSector) return;

    setLockingSector(sectorId);
    SFX.locked.play(); // Play the high-quality lock sound

    // Wait 1.2 seconds for the animation/sound to play before actually navigating
    setTimeout(() => {
      setLockingSector(null);
      onSectorClick(sectorId);
    }, 1200);
  };

  return (
    <Canvas
      camera={{
        position: [0, 14, 38],
        fov: 55,
        near: 0.1,
        far: 500,
      }}
      resize={{ scroll: false, debounce: { scroll: 50, resize: 0 } }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
      }}
      dpr={[1, Math.min(window.devicePixelRatio || 1, 2)]}
    >
      <color attach="background" args={["#020205"]} />
      <fog attach="fog" args={["#020205", 25, 90]} />

      <Suspense fallback={null}>
        <CameraInitializer />
        <AstronautRig />
        <Starfield />

        <group position={[0, 0, 0]}>
          <Galaxy />
        </group>

        {Object.values(SECTORS).map((sector) => {
          const pos = SECTOR_STAR_POSITIONS[sector.id];
          const color = SECTOR_COLORS[sector.id];
          const isLocking = lockingSector === sector.id;

          return (
            <group key={sector.id} position={pos}>
              {/* Core Star */}
              <mesh>
                <sphereGeometry args={[0.2, 16, 16]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>

              {/* Additive Blending Glow Halo */}
              <mesh>
                <sphereGeometry args={[0.6, 16, 16]} />
                <meshBasicMaterial
                  color={color}
                  transparent
                  opacity={0.6}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>

              {/* Responsive HTML Label & Target Lock Animation */}
              <Html center zIndexRange={[100, 0]} distanceFactor={20}>
                
                {/* TARGET LOCK ANIMATION (Only shows when clicked) */}
                {isLocking && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
                    {/* Hexagon Clip Area */}
                    <div className="w-24 h-24 absolute border-2 border-red-500 opacity-90 shadow-[0_0_15px_#ef4444]" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}></div>
                    {/* Spinning Dashed Ring */}
                    <div className="w-16 h-16 absolute border-[2px] border-dashed border-red-400 rounded-full animate-[spin_1s_linear_infinite]"></div>
                    {/* Crosshairs */}
                    <div className="w-32 h-[1px] absolute bg-red-500 opacity-80"></div>
                    <div className="h-32 w-[1px] absolute bg-red-500 opacity-80"></div>
                    
                    {/* Status Text Overlay */}
                    <div className="absolute -top-16 whitespace-nowrap bg-black/80 border border-red-500 text-red-400 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.3em] backdrop-blur-md animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.4)]">
                      Target Locked
                    </div>
                  </div>
                )}

                {/* NORMAL HOVER LABEL (Hides when locking) */}
                <div
                  onClick={() => handleSectorSelect(sector.id)}
                  className={`cursor-pointer group select-none flex flex-col items-center mt-12 transition-all duration-300 ${isLocking ? 'opacity-0 scale-150' : 'opacity-100 scale-100'}`}
                >
                  <div
                    className={`text-sm font-bold font-mono tracking-[0.2em] uppercase text-white drop-shadow-[0_0_10px_${color}] bg-black/50 px-4 py-2 rounded-lg backdrop-blur-md border border-white/20 group-hover:bg-black/80 group-hover:border-[${color}] group-hover:text-white transition-all whitespace-nowrap`}
                  >
                    {sector.name}
                  </div>
                  <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-[10px] text-cyan-200 font-mono tracking-widest uppercase bg-black/80 px-2 py-1 border border-cyan-500/50 rounded">
                      Initiate Scan
                    </p>
                  </div>
                </div>
              </Html>
            </group>
          );
        })}

        <ambientLight intensity={0.2} />
      </Suspense>
    </Canvas>
  );
}