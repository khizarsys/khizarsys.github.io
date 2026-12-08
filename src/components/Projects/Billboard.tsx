import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Project } from '../../data/portfolio';
import { useStore } from '../../store/useStore';
import { BOARD_H, BOARD_W, createBillboardTexture, createTitleTexture } from '../../three/billboardTexture';
import type { BillboardSpot } from '../../three/world';

const W = 5.2;
const H = (W * BOARD_H) / BOARD_W;
const BASE = 2.1; // height of the bottom edge of the screen

/**
 * One billboard per project: poles, frame, neon edge tubes, a screen showing
 * the first screenshot, and the project name in neon text.
 *  - idle: occasional neon flicker
 *  - hover: brighter + slight scale, cursor shows "View"
 *  - active (cat arrived): strong pulse
 */
export function Billboard({ project, index, spot }: { project: Project; index: number; spot: BillboardSpot }) {
  const group = useRef<THREE.Group>(null);
  const screenMat = useRef<THREE.MeshBasicMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [titleTex, setTitleTex] = useState<THREE.Texture | null>(null);
  const titleMat = useRef<THREE.MeshBasicMaterial>(null);
  const goToProject = useStore((s) => s.goToProject);
  const setCursorLabel = useStore((s) => s.setCursorLabel);
  const active = useStore((s) => s.activeBillboard === index);
  const terminal = project.theme === 'terminal';
  const accent = useMemo(() => new THREE.Color(project.accent), [project.accent]);
  // One shared material for the 4 neon tubes (animated in useFrame)
  const neonMat = useMemo(() => new THREE.MeshBasicMaterial({ color: accent, toneMapped: false }), [accent]);
  useEffect(() => () => neonMat.dispose(), [neonMat]);

  // Build the screen texture (screenshot or gradient placeholder)
  useEffect(() => {
    let alive = true;
    let tex: THREE.Texture | null = null;
    let title: THREE.Texture | null = null;
    createBillboardTexture(project).then((t) => {
      if (!alive) return t.dispose();
      tex = t;
      setTexture(t);
    });
    createTitleTexture(project, index).then((t) => {
      if (!alive) return t.dispose();
      title = t;
      setTitleTex(t);
    });
    return () => {
      alive = false;
      tex?.dispose();
      title?.dispose();
    };
  }, [project, index]);

  // Flicker / hover / pulse animation
  const flicker = useRef({ next: Math.random() * 4 + 2, until: 0 });
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const f = flicker.current;
    let intensity = 1.6;
    if (t > f.next) {
      f.until = t + 0.08 + Math.random() * 0.25;
      f.next = t + 3 + Math.random() * 6;
    }
    if (t < f.until) intensity = Math.random() > 0.5 ? 0.25 : 1.4;
    if (hovered) intensity = 2.6;
    if (active) intensity = 2.4 + Math.sin(t * 6) * 1.2;

    neonMat.color.copy(accent).multiplyScalar(intensity);
    if (titleMat.current) titleMat.current.color.setScalar(0.55 + intensity * 0.5);
    if (screenMat.current) {
      const b = active ? 0.95 + Math.sin(t * 6) * 0.07 : hovered ? 1.02 : 0.82;
      screenMat.current.color.setScalar(b);
    }
    if (light.current) light.current.intensity = THREE.MathUtils.damp(light.current.intensity, active || hovered ? 14 : 5, 4, dt);
    const s = hovered || active ? 1.05 : 1;
    if (group.current) group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, s, 6, dt));
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    setCursorLabel('View');
  };
  const out = () => {
    setHovered(false);
    setCursorLabel(null);
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    goToProject(index, true);
  };

  const frameColor = terminal ? '#0b1a0f' : '#151933';

  return (
    <group position={spot.position} rotation={[0, spot.rotationY, 0]}>
      <group ref={group}>
        {/* Poles */}
        {[-W * 0.32, W * 0.32].map((x) => (
          <mesh key={x} position={[x, BASE / 2, -0.12]}>
            <boxGeometry args={[0.16, BASE, 0.16]} />
            <meshStandardMaterial color="#232845" metalness={0.7} roughness={0.35} />
          </mesh>
        ))}
        {/* Frame (backing) */}
        <mesh position={[0, BASE + H / 2, -0.12]}>
          <boxGeometry args={[W + 0.35, H + 0.35, 0.18]} />
          <meshStandardMaterial color={frameColor} metalness={0.5} roughness={0.5} />
        </mesh>

        {/* Screen (clickable) */}
        <mesh
          position={[0, BASE + H / 2, 0]}
          onPointerOver={over}
          onPointerOut={out}
          onClick={click}
        >
          <planeGeometry args={[W, H]} />
          {/* keyed by texture: the shader must recompile once the map exists */}
          <meshBasicMaterial key={texture ? texture.uuid : 'blank'} ref={screenMat} map={texture} color={texture ? '#ffffff' : '#0b1030'} toneMapped={false} />
        </mesh>

        {/* Neon edge tubes */}
        <group position={[0, BASE + H / 2, 0.02]}>
          {[
            [0, H / 2 + 0.12, W + 0.3, 0.05],
            [0, -H / 2 - 0.12, W + 0.3, 0.05],
            [W / 2 + 0.12, 0, 0.05, H + 0.3],
            [-W / 2 - 0.12, 0, 0.05, H + 0.3],
          ].map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0]} material={neonMat}>
              <boxGeometry args={[w, h, 0.05]} />
            </mesh>
          ))}
        </group>

        {/* Project name in neon (canvas texture, glows through bloom) */}
        {titleTex && (
          <mesh position={[0, BASE + H + 0.75, 0.02]} onPointerOver={over} onPointerOut={out} onClick={click}>
            <planeGeometry args={[W * 1.05, (W * 1.05) / 4]} />
            <meshBasicMaterial ref={titleMat} map={titleTex} transparent depthWrite={false} toneMapped={false} />
          </mesh>
        )}

        {/* Light spill onto the road */}
        <pointLight ref={light} position={[0, BASE + H / 2, 1.6]} color={project.accent} intensity={5} distance={9} decay={1.6} />
      </group>
    </group>
  );
}
