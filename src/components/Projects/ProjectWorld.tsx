import { AdaptiveDpr, AdaptiveEvents } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';
import { projects } from '../../data/portfolio';
import { useStore } from '../../store/useStore';
import { Starfield } from '../../three/Starfield';
import { BILLBOARD_SPOTS, catRuntime, ROAD_CURVE } from '../../three/world';
import { Billboard } from './Billboard';
import { Cat } from './Cat';
import { Road } from './Road';

/**
 * Camera rig with three framings, blended with frame-rate independent damping:
 *  1. follow   - behind the cat while it walks
 *  2. present  - cat + billboard framed once the cat has arrived
 *  3. focus    - close-up of the billboard while the detail modal is open
 * The pointer adds a little parallax.
 */
function CameraRig({ mobile }: { mobile: boolean }) {
  const camPos = useRef(new THREE.Vector3(0, 5, 18));
  const look = useRef(new THREE.Vector3(0, 1, 0));
  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  const v = new THREE.Vector3();

  useFrame(({ camera, pointer }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const s = useStore.getState();
    const cat = catRuntime.position;
    const dist = mobile ? 1.35 : 1;

    if (s.modalProject !== null && BILLBOARD_SPOTS[s.modalProject]) {
      // 3. focus on the billboard
      const spot = BILLBOARD_SPOTS[s.modalProject];
      const fwd = v.set(Math.sin(spot.rotationY), 0, Math.cos(spot.rotationY));
      desiredPos.copy(spot.position).addScaledVector(fwd, 6.5 * dist).setY(3.8);
      desiredLook.copy(spot.position).setY(3.7);
    } else if (!catRuntime.walking && s.catTarget >= 0 && s.activeBillboard >= 0) {
      // 2. present: behind the cat, looking at the billboard
      const spot = BILLBOARD_SPOTS[s.catTarget];
      const toBoard = v.copy(spot.position).sub(cat).setY(0).normalize();
      const tangent = ROAD_CURVE.getTangentAt(spot.u);
      desiredPos
        .copy(cat)
        .addScaledVector(toBoard, -5.2 * dist)
        .addScaledVector(tangent, 2.2 * dist)
        .setY(2.6 + (mobile ? 1 : 0));
      desiredLook.copy(cat).lerp(spot.position, 0.55).setY(3.1);
    } else {
      // 1. follow behind the cat
      const h = catRuntime.heading;
      const fwd = v.set(Math.sin(h), 0, Math.cos(h));
      desiredPos
        .copy(cat)
        .addScaledVector(fwd, -6.2 * dist)
        .setY(3.4 + (mobile ? 1.2 : 0));
      desiredLook.copy(cat).addScaledVector(fwd, 3).setY(1.1);
    }

    // Pointer parallax
    desiredPos.x += pointer.x * 0.6;
    desiredPos.y += pointer.y * 0.3;

    const k = 1 - Math.exp(-2.4 * dt);
    camPos.current.lerp(desiredPos, k);
    look.current.lerp(desiredLook, 1 - Math.exp(-3.2 * dt));
    camera.position.copy(camPos.current);
    camera.lookAt(look.current);
  });
  return null;
}

export default function ProjectWorld({ active, lowTier, mobile }: { active: boolean; lowTier: boolean; mobile: boolean }) {
  const setCursorLabel = useStore((s) => s.setCursorLabel);
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, lowTier ? 1.25 : 1.6]}
      camera={{ position: [0, 5, 18], fov: mobile ? 62 : 50, near: 0.1, far: 140 }}
      gl={{ antialias: !lowTier, powerPreference: 'high-performance' }}
      onPointerMissed={() => setCursorLabel(null)}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <color attach="background" args={['#05060f']} />
      <fogExp2 attach="fog" args={['#080b1e', lowTier ? 0.032 : 0.026]} />

      <ambientLight intensity={0.45} color="#7b86ff" />
      <hemisphereLight args={['#4b5bd6', '#0a0b18', 0.6]} />
      <directionalLight position={[-12, 18, 8]} intensity={0.7} color="#b7c4ff" />
      {/* Moon */}
      <mesh position={[-28, 26, -70]}>
        <sphereGeometry args={[3.2, 24, 16]} />
        <meshBasicMaterial color={[1.6, 1.6, 1.9]} toneMapped={false} fog={false} />
      </mesh>

      <Starfield count={lowTier ? 900 : 2000} radius={90} speed={0.002} />
      <Road lowTier={lowTier} />
      {/* Billboards suspend while their neon font loads; the rest of the scene renders meanwhile */}
      <Suspense fallback={null}>
        {projects.map((p, i) =>
          BILLBOARD_SPOTS[i] ? <Billboard key={p.slug} project={p} index={i} spot={BILLBOARD_SPOTS[i]} /> : null,
        )}
      </Suspense>
      <Cat />
      <CameraRig mobile={mobile} />

      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
      {!lowTier && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.9} luminanceThreshold={0.6} luminanceSmoothing={0.3} mipmapBlur />
          <Vignette offset={0.3} darkness={0.7} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
