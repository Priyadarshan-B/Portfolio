import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";

export default function ProceduralShuttle() {
  const shuttleRef = useRef();

  useFrame((state) => {
    if (!shuttleRef.current) return;

    // Slow majestic spin
    shuttleRef.current.rotation.y += 0.003;

    // Tiny floating motion
    shuttleRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 1.5) * 0.08;
  });

  return (
    <group ref={shuttleRef} position={[0, 0.3, 0]} scale={0.9}>
      {/* ===========================
          MAIN ORBITER BODY
      ============================ */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.72, 0.9, 6.2, 40]} />
        <meshPhysicalMaterial
          color="#f4f4f5"
          metalness={0.85}
          roughness={0.22}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* Nose cone */}
      <mesh position={[0, 3.8, 0]}>
        <coneGeometry args={[0.72, 1.9, 32]} />
        <meshPhysicalMaterial
          color="#111827"
          metalness={0.8}
          roughness={0.25}
        />
      </mesh>

      {/* Black cockpit section */}
      <mesh position={[0, 2.8, 0.55]}>
        <boxGeometry args={[0.7, 0.7, 0.15]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      {/* Cockpit windows */}
      {[-0.22, 0, 0.22].map((x, i) => (
        <mesh key={i} position={[x, 2.9, 0.66]}>
          <boxGeometry args={[0.14, 0.18, 0.05]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={0.8}
          />
        </mesh>
      ))}

      {/* ===========================
            DELTA WINGS
      ============================ */}

      {/* Left wing */}
      <mesh position={[-1.45, 0.2, 0]} rotation={[0, 0, 0.18]}>
        <boxGeometry args={[2.5, 1.1, 0.08]} />
        <meshPhysicalMaterial
          color="#d4d4d8"
          metalness={0.75}
          roughness={0.28}
        />
      </mesh>

      {/* Right wing */}
      <mesh position={[1.45, 0.2, 0]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[2.5, 1.1, 0.08]} />
        <meshPhysicalMaterial
          color="#d4d4d8"
          metalness={0.75}
          roughness={0.28}
        />
      </mesh>

      {/* ===========================
              VERTICAL TAIL
      ============================ */}

      <mesh position={[0, 1.4, -0.15]}>
        <boxGeometry args={[0.18, 1.5, 0.7]} />
        <meshPhysicalMaterial
          color="#d4d4d8"
          metalness={0.75}
          roughness={0.25}
        />
      </mesh>

      {/* Tail fin top */}
      <mesh position={[0, 2.15, -0.15]}>
        <boxGeometry args={[0.12, 0.6, 0.45]} />
        <meshStandardMaterial color="#27272a" />
      </mesh>

      {/* ===========================
           ENGINE SECTION
      ============================ */}

      {/* Engine housing */}
      <mesh position={[0, -3.15, 0]}>
        <cylinderGeometry args={[0.82, 0.72, 0.55, 32]} />
        <meshPhysicalMaterial
          color="#475569"
          metalness={0.95}
          roughness={0.4}
        />
      </mesh>

      {/* Main center nozzle */}
      <mesh position={[0, -3.75, 0]}>
        <cylinderGeometry args={[0.22, 0.35, 0.45, 24]} />
        <meshStandardMaterial color="#1e293b" metalness={0.9} />
      </mesh>

      {/* Left nozzle */}
      <mesh position={[-0.42, -3.68, 0]}>
        <cylinderGeometry args={[0.12, 0.2, 0.38, 20]} />
        <meshStandardMaterial color="#1e293b" metalness={0.9} />
      </mesh>

      {/* Right nozzle */}
      <mesh position={[0.42, -3.68, 0]}>
        <cylinderGeometry args={[0.12, 0.2, 0.38, 20]} />
        <meshStandardMaterial color="#1e293b" metalness={0.9} />
      </mesh>

      {/* ===========================
            SIDE BOOSTERS
      ============================ */}

      {/* Left booster */}
      <group position={[-1.25, 0.15, -0.15]}>
        <mesh>
          <cylinderGeometry args={[0.18, 0.22, 4.8, 20]} />
          <meshStandardMaterial color="#fafafa" />
        </mesh>

        <mesh position={[0, 2.8, 0]}>
          <coneGeometry args={[0.18, 0.55, 20]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>

        <mesh position={[0, -2.7, 0]}>
          <cylinderGeometry args={[0.08, 0.13, 0.3, 16]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>

      {/* Right booster */}
      <group position={[1.25, 0.15, -0.15]}>
        <mesh>
          <cylinderGeometry args={[0.18, 0.22, 4.8, 20]} />
          <meshStandardMaterial color="#fafafa" />
        </mesh>

        <mesh position={[0, 2.8, 0]}>
          <coneGeometry args={[0.18, 0.55, 20]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>

        <mesh position={[0, -2.7, 0]}>
          <cylinderGeometry args={[0.08, 0.13, 0.3, 16]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>

      {/* ===========================
         BODY PANEL DETAILS
      ============================ */}

      {[-2, -1, 0, 1, 2].map((y, i) => (
        <mesh key={i} position={[0, y, 0.82]}>
          <boxGeometry args={[0.7, 0.03, 0.03]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
      ))}

      {/* Navigation lights */}
      <mesh position={[-2.5, 0.15, 0]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={2}
        />
      </mesh>

      <mesh position={[2.5, 0.15, 0]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial
          color="#22c55e"
          emissive="#22c55e"
          emissiveIntensity={2}
        />
      </mesh>
    </group>
  );
}