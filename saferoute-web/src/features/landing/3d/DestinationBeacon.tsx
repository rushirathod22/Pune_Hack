/**
 * DestinationBeacon.tsx
 * Pulsing purple/cyan beacon cone at the route destination.
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshBasicMaterial } from 'three';
import type { Mesh } from 'three';
import { ROUTE_END } from './demoCity3DRoute';

export function DestinationBeacon() {
  const outerRef = useRef<Mesh<any, MeshBasicMaterial>>(null);
  const innerRef = useRef<Mesh<any, MeshBasicMaterial>>(null);
  const beamRef  = useRef<Mesh<any, MeshBasicMaterial>>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (outerRef.current) {
      const s = 1 + Math.sin(t * 2.2) * 0.25;
      outerRef.current.scale.setScalar(s);
      outerRef.current.material.opacity = 0.35 - Math.sin(t * 2.2) * 0.15;
    }

    if (innerRef.current) {
      innerRef.current.rotation.y = t * 1.5;
    }

    if (beamRef.current) {
      beamRef.current.material.opacity = 0.12 + Math.sin(t * 2) * 0.08;
    }
  });

  const [bx, by, bz] = ROUTE_END;

  return (
    <group position={[bx, by, bz]}>
      {/* Vertical beam pillar */}
      <mesh ref={beamRef} position={[0, 4, 0]}>
        <cylinderGeometry args={[0.08, 0.4, 8, 12, 1, true]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.18} side={2} />
      </mesh>

      {/* Outer pulsing ring */}
      <mesh ref={outerRef}>
        <torusGeometry args={[0.52, 0.06, 8, 32]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.35} />
      </mesh>

      {/* Rotating inner marker */}
      <mesh ref={innerRef}>
        <torusGeometry args={[0.28, 0.05, 8, 32]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.7} />
      </mesh>

      {/* Core sphere */}
      <mesh>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial
          color="#c084fc"
          emissive="#a855f7"
          emissiveIntensity={1.5}
          roughness={0.3}
          metalness={0.5}
        />
      </mesh>

      {/* Destination point light */}
      <pointLight color="#a855f7" intensity={2} distance={6} decay={2} />
    </group>
  );
}
