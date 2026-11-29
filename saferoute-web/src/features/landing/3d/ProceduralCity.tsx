/**
 * ProceduralCity.tsx
 * Renders ~180 randomized box-geometry buildings in a seeded layout.
 * Uses useMemo so geometry is never regenerated per frame.
 */
import { useMemo } from 'react';
import * as THREE from 'three';

interface BuildingData {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  color: THREE.Color;
}

/** Deterministic pseudo-random from seed */
function seededRand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function generateBuildings(): BuildingData[] {
  const rand = seededRand(42);
  const buildings: BuildingData[] = [];
  const GRID = 26;
  const SPACING = 2.1;

  // More visible building colors — varied blues, purples, teals
  const colors = [
    new THREE.Color('#1a3a6e'),
    new THREE.Color('#1e2d5f'),
    new THREE.Color('#243580'),
    new THREE.Color('#162850'),
    new THREE.Color('#2a3875'),
    new THREE.Color('#1b2a5e'),
    new THREE.Color('#2d2060'),
    new THREE.Color('#1a3858'),
  ];

  for (let ix = -GRID / 2; ix < GRID / 2; ix++) {
    for (let iz = -GRID / 2; iz < GRID / 2; iz++) {
      // Skip the route corridor so buildings don't obscure it
      const wx = ix * SPACING;
      const wz = iz * SPACING;
      const nearRouteDist = Math.abs(wx - wz * 0.9); // approximate route diagonal
      if (nearRouteDist < 1.4) continue;

      const r = rand();
      if (r < 0.28) continue; // 28% empty plots

      const w = 0.6 + rand() * 0.7;
      const d = 0.6 + rand() * 0.7;
      const h = 0.4 + Math.pow(rand(), 2.2) * 7.5; // exponential height distribution
      const color = colors[Math.floor(rand() * colors.length)];

      buildings.push({ x: wx + (rand() - 0.5) * 0.4, z: wz + (rand() - 0.5) * 0.4, width: w, depth: d, height: h, color });
    }
  }
  return buildings;
}

export function ProceduralCity() {
  const buildings = useMemo(() => generateBuildings(), []);

  return (
    <group>
      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[64, 64]} />
        <meshStandardMaterial color="#0d1a2e" roughness={1} metalness={0} />
      </mesh>

      {/* Subtle grid road lines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[64, 64]} />
        <meshBasicMaterial color="#1a2a44" wireframe={false} transparent opacity={0.5} />
      </mesh>

      {buildings.map((b, i) => (
        <mesh
          key={i}
          position={[b.x, b.height / 2, b.z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[b.width, b.height, b.depth]} />
          <meshStandardMaterial
            color={b.color}
            roughness={0.7}
            metalness={0.3}
            emissive={b.color}
            emissiveIntensity={0.55}
          />
        </mesh>
      ))}

      {/* Tiny window lights on taller buildings */}
      {buildings
        .filter((b) => b.height > 3)
        .slice(0, 60)
        .map((b, i) => (
          <mesh key={`win-${i}`} position={[b.x, b.height * 0.7, b.z + b.depth / 2 + 0.01]}>
            <planeGeometry args={[0.08, 0.08]} />
            <meshBasicMaterial
              color={i % 3 === 0 ? '#38bdf8' : i % 3 === 1 ? '#a855f7' : '#fbbf24'}
              transparent
              opacity={0.5 + Math.sin(i) * 0.2}
            />
          </mesh>
        ))}
    </group>
  );
}
