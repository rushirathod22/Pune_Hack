/**
 * CityScene.tsx
 * Composes ProceduralCity, GlowingRoute, LocationMarker, DestinationBeacon.
 * Handles smooth slow camera orbit via useFrame.
 * Must be rendered as a child of <Canvas>.
 */
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ProceduralCity } from './ProceduralCity';
import { GlowingRoute } from './GlowingRoute';
import { LocationMarker } from './LocationMarker';
import { DestinationBeacon } from './DestinationBeacon';
import type { Vec3 } from './demoCity3DRoute';

interface CitySceneProps {
  routeProgress: number;
  markerPos: Vec3;
  reducedMotion: boolean;
}

export function CityScene({ routeProgress, markerPos, reducedMotion }: CitySceneProps) {
  const { camera } = useThree();
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    timeRef.current += delta * 0.08; // very slow orbit
    const t = timeRef.current;
    const radius = 28;
    const camX = Math.sin(t) * radius * 0.4;
    const camZ = 28 + Math.cos(t * 0.5) * 2;
    const camY = 18 + Math.sin(t * 0.3) * 1.5;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, 1, 0);
  });

  return (
    <>
      {/* Ambient blue-tinted light for overall scene mood */}
      <ambientLight color="#1e3a5f" intensity={0.9} />

      {/* Key directional light — cool blue from above-left */}
      <directionalLight
        color="#3b82f6"
        intensity={0.8}
        position={[-10, 20, 10]}
        castShadow={false}
      />

      {/* Fill light — slight purple tinge from below-right */}
      <directionalLight color="#7c3aed" intensity={0.3} position={[12, 4, -8]} />

      {/* Far horizon atmospheric haze */}
      <fog attach="fog" args={['#0b0d21', 28, 65]} />

      {/* City */}
      <ProceduralCity />

      {/* Route reveal */}
      <GlowingRoute progress={routeProgress} />

      {/* Moving location marker */}
      <LocationMarker position={markerPos} reducedMotion={reducedMotion} />

      {/* Destination beacon */}
      <DestinationBeacon />
    </>
  );
}
