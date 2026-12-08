import { AdaptiveDpr, Float, RoundedBox } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

/** Canvas texture: a code editor on the laptop screen. */
function useCodeTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#0b0e22';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#141838';
    ctx.fillRect(0, 0, 512, 26);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(16 + i * 16, 13, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    const lines: [string, string][] = [
      ['#8b5cf6', 'const developer = {'],
      ['#e6e8ff', "  name: 'Khizar Hayat',"],
      ['#00e5ff', "  stack: ['Django', 'React', 'Flutter'],"],
      ['#e6e8ff', "  ai: ['Gemini', 'OpenAI'],"],
      ['#22d3a6', '  openToWork: true,'],
      ['#8b5cf6', '};'],
      ['#6b7299', ''],
      ['#6b7299', '// let\'s build something meaningful'],
      ['#00e5ff', 'developer.connect(you);'],
    ];
    ctx.font = '17px "JetBrains Mono", monospace';
    lines.forEach(([col, text], i) => {
      ctx.fillStyle = '#3a4070';
      ctx.fillText(String(i + 1).padStart(2, ' '), 12, 56 + i * 28);
      ctx.fillStyle = col;
      ctx.fillText(text, 48, 56 + i * 28);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

/** Low-poly laptop built from primitives that turns toward the mouse. */
function Laptop() {
  const group = useRef<THREE.Group>(null);
  const tex = useCodeTexture();
  useFrame(({ pointer }, dt) => {
    const g = group.current!;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pointer.x * 0.6 - 0.25, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * 0.3 + 0.15, 3, dt);
  });
  return (
    <Float speed={2} rotationIntensity={0.25} floatIntensity={0.8}>
      <group ref={group} position={[0, -0.4, 0]}>
        {/* Base */}
        <RoundedBox args={[3.2, 0.14, 2.1]} radius={0.06} position={[0, 0, 0]}>
          <meshStandardMaterial color="#1c2140" metalness={0.8} roughness={0.3} />
        </RoundedBox>
        {/* Keyboard + trackpad */}
        <mesh position={[0, 0.075, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.7, 1]} />
          <meshStandardMaterial color="#0d1026" />
        </mesh>
        <mesh position={[0, 0.075, 0.65]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.9, 0.5]} />
          <meshStandardMaterial color="#262b50" />
        </mesh>
        {/* Glowing edge strip */}
        <mesh position={[0, 0.02, 1.06]}>
          <boxGeometry args={[3, 0.02, 0.01]} />
          <meshBasicMaterial color={[0, 2.2, 2.6]} toneMapped={false} />
        </mesh>
        {/* Screen (hinged at the back) */}
        <group position={[0, 0.07, -1.03]} rotation={[-0.25, 0, 0]}>
          <RoundedBox args={[3.2, 2.05, 0.1]} radius={0.06} position={[0, 1.02, 0]}>
            <meshStandardMaterial color="#1c2140" metalness={0.8} roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 1.04, 0.056]}>
            <planeGeometry args={[2.95, 1.82]} />
            <meshBasicMaterial map={tex} toneMapped={false} />
          </mesh>
        </group>
        {/* Screen glow on the desk */}
        <pointLight position={[0, 1, 0.6]} color="#00e5ff" intensity={6} distance={5} />
      </group>
    </Float>
  );
}

export default function Laptop3D({ active }: { active: boolean }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 1.6, 5.6], fov: 40 }}
      eventSource={typeof document !== 'undefined' ? document.body : undefined}
      eventPrefix="client"
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} color="#c4b5fd" />
      <directionalLight position={[-4, 2, -2]} intensity={0.8} color="#00e5ff" />
      <Laptop />
      <AdaptiveDpr pixelated />
    </Canvas>
  );
}
