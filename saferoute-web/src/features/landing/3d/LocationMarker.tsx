/**
 * LocationMarker.tsx
 * Animated cyan sphere moving along the demo route with a pulsing ring.
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshBasicMaterial } from 'three';
import type { Mesh } from 'three';
import type { Vec3 } from './demoCity3DRoute';

interface LocationMarkerProps {
  position: Vec3;
  reducedMotion: boolean;
}

export function LocationMarker({ position, reducedMotion }: LocationMarkerProps) {
  const ringRef = useRef<Mesh<any, MeshBasicMaterial>>(null);

  useFrame(({ clock }) => {
    if (!ringRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    const pulse = 1 + Math.sin(t * 3) * 0.35;
    ringRef.current.scale.setScalar(pulse);
    ringRef.current.material.opacity = 0.6 - Math.sin(t * 3) * 0.3;
  });

  return (
    <group position={position}>
      {/* Pulsing outer ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[0.28, 0.04, 8, 32]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.5} />
      </mesh>

      {/* Inner core sphere */}
      <mesh>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={1.4}
          roughness={0.2}
          metalness={0.6}
        />
      </mesh>

      {/* Bright core highlight */}
      <mesh>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Soft point light emanating from marker */}
      <pointLight color="#38bdf8" intensity={1.2} distance={4} decay={2} />
    </group>
  );
}
