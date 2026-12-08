import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { distanceToRoad, mulberry32, ROAD_CURVE, ROAD_WIDTH } from '../../three/world';

/**
 * Low-poly night city around the winding road.
 * Every repeated object (dashes, lamps, buildings, trees, light pools) is an
 * InstancedMesh, so the whole environment costs only a handful of draw calls.
 */

const tmp = new THREE.Object3D();
const tmpColor = new THREE.Color();

/** Flat ribbon geometry that follows the curve. */
function useRoadGeometry(width: number, segments = 360, y = 0.01) {
  return useMemo(() => {
    const pts = ROAD_CURVE.getSpacedPoints(segments);
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    pts.forEach((p, i) => {
      const t = ROAD_CURVE.getTangentAt(i / segments);
      const n = new THREE.Vector3(-t.z, 0, t.x).normalize().multiplyScalar(width / 2);
      positions.push(p.x - n.x, y, p.z - n.z, p.x + n.x, y, p.z + n.z);
      uvs.push(0, i / 8, 1, i / 8);
      if (i < segments) {
        const a = i * 2;
        indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, [width, segments, y]);
}

/** Canvas texture of building windows (some lit). */
function useWindowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 64, 128);
    const rnd = mulberry32(7);
    for (let y = 6; y < 124; y += 10) {
      for (let x = 5; x < 60; x += 11) {
        const lit = rnd() > 0.62;
        if (!lit) continue;
        const warm = rnd() > 0.35;
        ctx.fillStyle = warm ? `rgba(255,${190 + rnd() * 40},${110 + rnd() * 40},1)` : 'rgba(120,230,255,1)';
        ctx.fillRect(x, y, 6, 5);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }, []);
}

/** Radial gradient used for soft light pools under street lamps. */
function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.25)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
}

export function Road({ lowTier }: { lowTier: boolean }) {
  const road = useRoadGeometry(ROAD_WIDTH);
  const shoulder = useRoadGeometry(ROAD_WIDTH + 0.8, 360, 0.005);
  const windows = useWindowTexture();
  const glowTex = useGlowTexture();

  /* ------------------------------ layout ------------------------------ */
  const layout = useMemo(() => {
    const rnd = mulberry32(42);
    const len = ROAD_CURVE.getLength();

    // Lane dashes along the centre line
    const dashCount = Math.floor(len / 1.6);
    const dashes = Array.from({ length: dashCount }, (_, i) => {
      const u = (i + 0.5) / dashCount;
      const p = ROAD_CURVE.getPointAt(u);
      const t = ROAD_CURVE.getTangentAt(u);
      return { p, rot: Math.atan2(t.x, t.z) };
    });

    // Street lamps on alternating sides
    const lampCount = Math.floor(len / 7);
    const lamps = Array.from({ length: lampCount }, (_, i) => {
      const u = (i + 0.3) / lampCount;
      const p = ROAD_CURVE.getPointAt(u);
      const t = ROAD_CURVE.getTangentAt(u);
      const n = new THREE.Vector3(-t.z, 0, t.x).normalize();
      const side = i % 2 ? 1 : -1;
      const pos = p.clone().addScaledVector(n, side * (ROAD_WIDTH / 2 + 0.6));
      return { pos, rot: Math.atan2(-n.x * side, -n.z * side), arm: n.clone().multiplyScalar(-side) };
    });

    // Buildings: scattered away from the road
    const buildings: { x: number; z: number; w: number; d: number; h: number; hue: number }[] = [];
    const target = lowTier ? 55 : 130;
    let guard = 0;
    while (buildings.length < target && guard++ < 4000) {
      const x = (rnd() - 0.5) * 70;
      const z = 14 - rnd() * 90;
      const dist = distanceToRoad(x, z);
      if (dist < 9.5) continue;
      const w = 1.6 + rnd() * 2.6;
      const d = 1.6 + rnd() * 2.6;
      const h = 2 + rnd() * (dist > 18 ? 11 : 6);
      buildings.push({ x, z, w, d, h, hue: rnd() });
    }

    // Trees: closer to the road than buildings
    const trees: { x: number; z: number; s: number }[] = [];
    const treeTarget = lowTier ? 45 : 110;
    guard = 0;
    while (trees.length < treeTarget && guard++ < 4000) {
      const x = (rnd() - 0.5) * 40;
      const z = 12 - rnd() * 80;
      const dist = distanceToRoad(x, z);
      if (dist < ROAD_WIDTH / 2 + 1.6 || dist > 10) continue;
      trees.push({ x, z, s: 0.7 + rnd() * 0.6 });
    }
    return { dashes, lamps, buildings, trees };
  }, [lowTier]);

  /* --------------------------- instance refs --------------------------- */
  const dashRef = useRef<THREE.InstancedMesh>(null);
  const poleRef = useRef<THREE.InstancedMesh>(null);
  const armRef = useRef<THREE.InstancedMesh>(null);
  const bulbRef = useRef<THREE.InstancedMesh>(null);
  const poolRef = useRef<THREE.InstancedMesh>(null);
  const bldRef = useRef<THREE.InstancedMesh>(null);
  const roofRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const leafRef = useRef<THREE.InstancedMesh>(null);
  const leaf2Ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const { dashes, lamps, buildings, trees } = layout;

    dashes.forEach((d, i) => {
      tmp.position.set(d.p.x, 0.02, d.p.z);
      tmp.rotation.set(0, d.rot, 0);
      tmp.scale.set(1, 1, 1);
      tmp.updateMatrix();
      dashRef.current!.setMatrixAt(i, tmp.matrix);
    });

    lamps.forEach((l, i) => {
      tmp.rotation.set(0, 0, 0);
      tmp.position.set(l.pos.x, 1.6, l.pos.z);
      tmp.scale.set(1, 1, 1);
      tmp.updateMatrix();
      poleRef.current!.setMatrixAt(i, tmp.matrix);

      const armPos = l.pos.clone().addScaledVector(l.arm, 0.45);
      tmp.position.set(armPos.x, 3.15, armPos.z);
      tmp.rotation.set(0, Math.atan2(l.arm.x, l.arm.z), 0);
      tmp.updateMatrix();
      armRef.current!.setMatrixAt(i, tmp.matrix);

      const bulb = l.pos.clone().addScaledVector(l.arm, 0.85);
      tmp.position.set(bulb.x, 3.05, bulb.z);
      tmp.rotation.set(0, 0, 0);
      tmp.updateMatrix();
      bulbRef.current!.setMatrixAt(i, tmp.matrix);

      tmp.position.set(bulb.x, 0.03, bulb.z);
      tmp.rotation.set(-Math.PI / 2, 0, 0);
      tmp.scale.set(4.2, 4.2, 4.2);
      tmp.updateMatrix();
      poolRef.current!.setMatrixAt(i, tmp.matrix);
      tmp.scale.set(1, 1, 1);
    });

    buildings.forEach((b, i) => {
      tmp.position.set(b.x, b.h / 2, b.z);
      tmp.rotation.set(0, (b.hue - 0.5) * 0.6, 0);
      tmp.scale.set(b.w, b.h, b.d);
      tmp.updateMatrix();
      bldRef.current!.setMatrixAt(i, tmp.matrix);
      tmpColor.setHSL(0.66 + b.hue * 0.12, 0.35, 0.09 + b.hue * 0.05);
      bldRef.current!.setColorAt(i, tmpColor);

      // Neon roof trim on some buildings
      tmp.position.set(b.x, b.h + 0.04, b.z);
      tmp.scale.set(b.w * 1.02, 0.08, b.d * 1.02);
      tmp.updateMatrix();
      roofRef.current!.setMatrixAt(i, tmp.matrix);
      tmpColor.set(b.hue > 0.5 ? '#00e5ff' : '#8b5cf6').multiplyScalar(b.hue > 0.2 ? 1.4 : 0);
      roofRef.current!.setColorAt(i, tmpColor);
    });

    trees.forEach((t, i) => {
      tmp.rotation.set(0, t.x * 3, 0);
      tmp.position.set(t.x, 0.35 * t.s, t.z);
      tmp.scale.set(t.s, t.s, t.s);
      tmp.updateMatrix();
      trunkRef.current!.setMatrixAt(i, tmp.matrix);
      tmp.position.set(t.x, 1.25 * t.s, t.z);
      tmp.updateMatrix();
      leafRef.current!.setMatrixAt(i, tmp.matrix);
      tmp.position.set(t.x, 1.95 * t.s, t.z);
      tmp.scale.set(t.s * 0.72, t.s * 0.72, t.s * 0.72);
      tmp.updateMatrix();
      leaf2Ref.current!.setMatrixAt(i, tmp.matrix);
      tmpColor.setHSL(0.42 + (t.s - 0.7) * 0.15, 0.55, 0.16 + (t.s - 0.7) * 0.1);
      leafRef.current!.setColorAt(i, tmpColor);
      leaf2Ref.current!.setColorAt(i, tmpColor);
    });

    [dashRef, poleRef, armRef, bulbRef, poolRef, bldRef, roofRef, trunkRef, leafRef, leaf2Ref].forEach((r) => {
      const m = r.current!;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
    });
  }, [layout]);

  // Subtle lamp shimmer
  const bulbMat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    if (bulbMat.current) {
      const f = 0.92 + Math.sin(clock.elapsedTime * 7.3) * 0.04 + Math.sin(clock.elapsedTime * 13.1) * 0.03;
      bulbMat.current.color.setRGB(2.4 * f, 1.9 * f, 1.2 * f);
    }
  });

  const { dashes, lamps, buildings, trees } = layout;

  return (
    <group>
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -26]} receiveShadow={false}>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial color="#0a0d1f" roughness={1} />
      </mesh>

      {/* Road shoulder (glowing edge) + asphalt */}
      <mesh geometry={shoulder}>
        <meshBasicMaterial color="#1b3550" />
      </mesh>
      <mesh geometry={road}>
        <meshStandardMaterial color="#14162a" roughness={0.85} metalness={0.1} />
      </mesh>

      {/* Lane dashes */}
      <instancedMesh ref={dashRef} args={[undefined, undefined, dashes.length]}>
        <boxGeometry args={[0.12, 0.01, 0.7]} />
        <meshBasicMaterial color={[1.6, 1.5, 1.1]} toneMapped={false} />
      </instancedMesh>

      {/* Street lamps */}
      <instancedMesh ref={poleRef} args={[undefined, undefined, lamps.length]}>
        <cylinderGeometry args={[0.05, 0.08, 3.2, 6]} />
        <meshStandardMaterial color="#2a2f4a" metalness={0.6} roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={armRef} args={[undefined, undefined, lamps.length]}>
        <boxGeometry args={[0.06, 0.06, 0.9]} />
        <meshStandardMaterial color="#2a2f4a" metalness={0.6} roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={bulbRef} args={[undefined, undefined, lamps.length]}>
        <sphereGeometry args={[0.14, 10, 8]} />
        <meshBasicMaterial ref={bulbMat} color={[2.4, 1.9, 1.2]} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={poolRef} args={[undefined, undefined, lamps.length]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={glowTex}
          color="#ffcf8a"
          transparent
          opacity={0.35}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>

      {/* Buildings with lit windows + neon roof trims */}
      <instancedMesh ref={bldRef} args={[undefined, undefined, buildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          map={windows}
          emissiveMap={windows}
          emissive="#ffffff"
          emissiveIntensity={lowTier ? 0.9 : 1.3}
          roughness={0.8}
        />
      </instancedMesh>
      <instancedMesh ref={roofRef} args={[undefined, undefined, buildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Low-poly trees */}
      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]}>
        <cylinderGeometry args={[0.07, 0.1, 0.7, 5]} />
        <meshStandardMaterial color="#3b2a2a" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={leafRef} args={[undefined, undefined, trees.length]}>
        <coneGeometry args={[0.6, 1.3, 6]} />
        <meshStandardMaterial flatShading roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={leaf2Ref} args={[undefined, undefined, trees.length]}>
        <coneGeometry args={[0.6, 1.1, 6]} />
        <meshStandardMaterial flatShading roughness={0.9} />
      </instancedMesh>
    </group>
  );
}
