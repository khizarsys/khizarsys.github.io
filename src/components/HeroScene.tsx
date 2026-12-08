import { AdaptiveDpr } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Starfield } from '../three/Starfield';

/**
 * Hero 3D background: twinkling starfield + glowing wireframe
 * icosahedron that tilts toward the mouse and breathes.
 */
function Shape({ mobile }: { mobile: boolean }) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const { pointer, viewport } = useThree();

  const wire = useMemo(() => new THREE.IcosahedronGeometry(1.7, 1), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(wire), [wire]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const g = group.current!;
    // Mouse-reactive rotation with damping
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, t * 0.15 + pointer.x * 0.6, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * 0.45 + Math.sin(t * 0.3) * 0.1, 3, dt);
    g.position.y = Math.sin(t * 0.8) * 0.12;
    const s = 1 + Math.sin(t * 1.2) * 0.025;
    g.scale.setScalar(s);
    inner.current!.rotation.y = -t * 0.4;
    inner.current!.rotation.z = t * 0.2;
    ring.current!.rotation.z = t * 0.25;
  });

  // Desktop: shape sits on the right; mobile: centered & smaller behind text
  const x = mobile ? 0 : Math.min(viewport.width * 0.3, 4);
  const scale = mobile ? 0.62 : 1;

  return (
    <group position={[x, mobile ? 2.3 : 0.1, 0]} scale={scale}>
      <group ref={group}>
        <lineSegments geometry={edges}>
          <lineBasicMaterial color="#00e5ff" transparent opacity={0.9} toneMapped={false} />
        </lineSegments>
        <points geometry={wire}>
          <pointsMaterial color="#b8f6ff" size={0.07} sizeAttenuation toneMapped={false} />
        </points>
        <mesh ref={inner}>
          <octahedronGeometry args={[0.85, 0]} />
          <meshBasicMaterial color="#8b5cf6" wireframe transparent opacity={0.85} toneMapped={false} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.45, 2]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={0.18} />
        </mesh>
      </group>
      <mesh ref={ring} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[2.5, 0.008, 8, 160]} />
        <meshBasicMaterial color="#8b5cf6" toneMapped={false} />
      </mesh>
    </group>
  );
}

function CameraRig() {
  useFrame(({ camera, pointer }, dt) => {
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.4, 2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.y * 0.25, 2, dt);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene({ active, mobile, lowTier }: { active: boolean; mobile: boolean; lowTier: boolean }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, lowTier ? 1.25 : 1.75]}
      camera={{ position: [0, 0, 7], fov: 50 }}
      gl={{ antialias: !lowTier, powerPreference: 'high-performance', alpha: true }}
      eventSource={typeof document !== 'undefined' ? document.body : undefined}
      eventPrefix="client"
    >
      <AdaptiveDpr pixelated />
      <Starfield count={lowTier ? 1200 : 2600} />
      <Shape mobile={mobile} />
      <CameraRig />
      {!lowTier && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={1.1} luminanceThreshold={0.15} luminanceSmoothing={0.4} mipmapBlur />
          <Vignette offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
