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
    const radius = 22;
    const camX = Math.sin(t) * radius * 0.3;
    const camZ = 22 + Math.cos(t * 0.5) * 2;
    const camY = 14 + Math.sin(t * 0.3) * 1.2;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, 0, -2);
  });

  return (
    <>
      {/* Strong ambient light so buildings are visible */}
      <ambientLight color="#3b6fd4" intensity={2.5} />

      {/* Key directional light — cool bright blue from above-left */}
      <directionalLight
        color="#60a5fa"
        intensity={3.5}
        position={[-10, 20, 10]}
        castShadow={false}
      />

      {/* Fill light — purple tinge from right */}
      <directionalLight color="#a855f7" intensity={1.5} position={[12, 8, -8]} />

      {/* Front fill so camera-facing facades are lit */}
      <directionalLight color="#93c5fd" intensity={1.2} position={[0, 10, 30]} />

      {/* Far horizon atmospheric haze */}
      <fog attach="fog" args={['#0b1230', 30, 70]} />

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
