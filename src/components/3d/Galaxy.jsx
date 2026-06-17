import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function Galaxy({
  count = 100000,           
  radius = 18,   
  branches = 4,            
  spin = 1.8,              
  randomness = 0.5,
  randomnessPower = 3,
  insideColor = "#fff4e6", 
  outsideColor = "#3d5a73", 
  dustColor = "#2b1408"    
}) {
  const pointsRef = useRef(null);

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const colorInside = new THREE.Color(insideColor);
    const colorOutside = new THREE.Color(outsideColor);
    const colorDust = new THREE.Color(dustColor);

    // Split stars into THREE groups for perfect density
    const bulgeCount = Math.floor(count * 0.10); // 10% for the bright, dense center cluster
    const coreCount = Math.floor(count * 0.25);  // 15% for the flat spiral core

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      if (i < bulgeCount) {
        // -----------------------------
        // 1. THE DENSE CENTRAL BULGE (NEW)
        // -----------------------------
        // Tightly packed cluster right at the center to create that glowing pinpoint
        const rBulge = Math.pow(Math.random(), 3) * 1.8; 
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);
        
        positions[i3] = rBulge * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = (rBulge * Math.sin(phi) * Math.sin(theta)) * 0.6; // Slightly flattened sphere
        positions[i3 + 2] = rBulge * Math.cos(phi);

        // Bulge stars are pure intense white/gold
        colors[i3] = colorInside.r;
        colors[i3 + 1] = colorInside.g;
        colors[i3 + 2] = colorInside.b;

      } else {
        const isCore = i < coreCount;
        
        // -----------------------------
        // 2 & 3. FLAT SPIRAL CORE & DUSTY ARMS
        // -----------------------------
        // Core stars stay within radius 3.5; outer stars push outward past 1.5
        const rBase = isCore ? (Math.pow(Math.random(), 2) * 3.5) : (Math.pow(Math.random(), 2) * radius + 1.5);
        const r = rBase;

        const branchAngle = ((i % branches) / branches) * Math.PI * 2;
        const spinAngle = r * spin;

        // Calculate deviation from the perfect spiral line
        const randomDirection = Math.random() < 0.5 ? 1 : -1;
        const offsetMultiplier = Math.pow(Math.random(), randomnessPower) * randomness * r;
        const randomOffset = randomDirection * offsetMultiplier;

        // Y-axis thickness: Flat core, outer disk tapers off
        const verticalSpread = isCore ? 0.15 : (Math.exp(-r * 0.5) * 0.8 + 0.05); 
        
        const randomX = randomOffset;
        const randomY = (Math.random() - 0.5) * verticalSpread * randomness * 2; 
        const randomZ = Math.pow(Math.random(), randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * randomness * r;

        positions[i3] = Math.cos(branchAngle + spinAngle) * r + randomX;
        positions[i3 + 1] = randomY;
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * r + randomZ;

        // Base gradient from Golden Core to Dusty Blue Edge
        const mixed = colorInside.clone().lerp(colorOutside, r / radius);

        // Realistic Dust Lanes Logic
        if (!isCore && randomDirection === -1 && r > 2.5) {
            const dustIntensity = Math.min(1, Math.abs(offsetMultiplier) / (randomness * r));
            mixed.lerp(colorDust, dustIntensity * 1.5);
        }

        colors[i3] = mixed.r;
        colors[i3 + 1] = mixed.g;
        colors[i3 + 2] = mixed.b;
      }
    }
    
    return { positions, colors };
  }, [count, radius, branches, spin, randomness, randomnessPower, insideColor, outsideColor, dustColor]);

  useFrame((state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.015;
      pointsRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.1) * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={positions.length / 3} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} count={colors.length / 3} />
      </bufferGeometry>
      <pointsMaterial 
        size={0.035} 
        sizeAttenuation 
        depthWrite={false} 
        blending={THREE.AdditiveBlending} 
        vertexColors 
        transparent 
        opacity={0.85} 
      />
    </points>
  );
}