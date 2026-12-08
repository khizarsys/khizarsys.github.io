import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { angleDelta, BILLBOARD_SPOTS, catRuntime, ROAD_CURVE, ROAD_LENGTH, START_U } from '../../three/world';

/**
 * "Byte" — an ORIGINAL low-poly cartoon cat mascot built from primitives:
 * round head, big eyes, violet developer hoodie with cyan drawstrings,
 * headphones and a swishing tail.
 *
 * Behaviour (driven by the Zustand store):
 *  - idle: breathing, blinking, slow tail swish
 *  - goToProject(i): turns toward the road direction, walks along the
 *    CatmullRom road with a procedural walk cycle (dust under its feet),
 *    stops at the billboard, turns and looks up; then the store marks the
 *    billboard active (and opens the modal if requested).
 */

const FUR = '#f4a259';
const FUR_LIGHT = '#ffe2c2';
const HOODIE = '#6c47ff';
const PANTS = '#1d2340';
const PINK = '#ff8fab';

/* Reusable geometries (shared across all meshes) */
const sphere = new THREE.SphereGeometry(1, 20, 16);
const lowSphere = new THREE.SphereGeometry(1, 12, 10);
const cone = new THREE.ConeGeometry(1, 1, 4);
const capsule = new THREE.CapsuleGeometry(1, 1, 6, 12);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 14);

function Mat({ color, rough = 0.7, emissive }: { color: string; rough?: number; emissive?: string }) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={rough}
      flatShading={false}
      emissive={emissive ?? '#000000'}
      emissiveIntensity={emissive ? 2.2 : 0}
      toneMapped={!emissive}
    />
  );
}

/** Small dust puffs kicked up while walking (one Points draw call). */
function Dust({ emitting }: { emitting: React.RefObject<boolean> }) {
  const COUNT = 48;
  const points = useRef<THREE.Points>(null);
  const data = useMemo(
    () => ({
      pos: new Float32Array(COUNT * 3),
      col: new Float32Array(COUNT * 3),
      vel: new Float32Array(COUNT * 3),
      life: new Float32Array(COUNT),
      next: 0,
      timer: 0,
    }),
    [],
  );

  useFrame((_, dt) => {
    const d = data;
    d.timer += dt;
    if (emitting.current && d.timer > 0.045) {
      d.timer = 0;
      const i = d.next;
      d.next = (d.next + 1) % COUNT;
      const p = catRuntime.position;
      d.pos[i * 3] = p.x + (Math.random() - 0.5) * 0.35;
      d.pos[i * 3 + 1] = 0.05;
      d.pos[i * 3 + 2] = p.z + (Math.random() - 0.5) * 0.35;
      d.vel[i * 3] = (Math.random() - 0.5) * 0.4;
      d.vel[i * 3 + 1] = 0.25 + Math.random() * 0.35;
      d.vel[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
      d.life[i] = 1;
    }
    for (let i = 0; i < COUNT; i++) {
      if (d.life[i] <= 0) {
        d.col[i * 3] = d.col[i * 3 + 1] = d.col[i * 3 + 2] = 0;
        continue;
      }
      d.life[i] -= dt * 1.4;
      d.pos[i * 3] += d.vel[i * 3] * dt;
      d.pos[i * 3 + 1] += d.vel[i * 3 + 1] * dt;
      d.pos[i * 3 + 2] += d.vel[i * 3 + 2] * dt;
      const a = Math.max(0, d.life[i]) * 0.55;
      d.col[i * 3] = 0.75 * a;
      d.col[i * 3 + 1] = 0.7 * a;
      d.col[i * 3 + 2] = 0.9 * a;
    }
    const g = points.current!.geometry;
    g.attributes.position.needsUpdate = true;
    g.attributes.color.needsUpdate = true;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[data.col, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.16} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

export function Cat() {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group[]>([]);
  const emitting = useRef(false);

  const setCatWalking = useStore((s) => s.setCatWalking);
  const arrive = useStore((s) => s.arrive);

  /** Internal controller state */
  const ctl = useRef({
    targetIndex: -1,
    targetU: START_U,
    phase: 0,
    blinkAt: 2,
    speed: 0,
    turning: false,
    request: -1,
  });

  // Place the cat at the start, facing down the road.
  useEffect(() => {
    const p = ROAD_CURVE.getPointAt(catRuntime.u);
    const t = ROAD_CURVE.getTangentAt(catRuntime.u);
    catRuntime.position.copy(p);
    catRuntime.heading = Math.atan2(t.x, t.z);
    root.current?.position.copy(p);
  }, []);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const t = clock.elapsedTime;
    const c = ctl.current;
    const s = useStore.getState();

    /* ---- react to new walk requests ---- */
    if (s.walkRequest !== c.request) {
      c.request = s.walkRequest;
      if (s.catTarget >= 0 && s.catTarget < BILLBOARD_SPOTS.length) {
        c.targetIndex = s.catTarget;
        c.targetU = BILLBOARD_SPOTS[s.catTarget].u;
        if (Math.abs(c.targetU - catRuntime.u) > 0.0015) {
          c.turning = true;
          catRuntime.walking = true;
          setCatWalking(true);
        } else {
          arrive(c.targetIndex);
        }
      }
    }

    /* ---- locomotion ---- */
    const du = c.targetU - catRuntime.u;
    const dir = Math.sign(du);
    let desiredHeading = catRuntime.heading;
    if (catRuntime.walking) {
      const tan = ROAD_CURVE.getTangentAt(THREE.MathUtils.clamp(catRuntime.u, 0, 1));
      desiredHeading = Math.atan2(tan.x * dir, tan.z * dir);
      const diff = Math.abs(angleDelta(catRuntime.heading, desiredHeading));
      if (c.turning && diff < 0.25) c.turning = false;

      if (!c.turning) {
        // Speed scales with remaining distance so long walks stay snappy.
        const remaining = Math.abs(du) * ROAD_LENGTH;
        const maxSpeed = THREE.MathUtils.clamp(remaining / 2.2, 3.2, 8.5);
        c.speed = THREE.MathUtils.damp(c.speed, Math.min(maxSpeed, remaining * 2.2 + 0.6), 3, dt);
        const step = (c.speed * dt) / ROAD_LENGTH;
        if (Math.abs(du) <= step) {
          catRuntime.u = c.targetU;
          catRuntime.walking = false;
          c.speed = 0;
          arrive(c.targetIndex);
        } else {
          catRuntime.u += step * dir;
        }
        catRuntime.position.copy(ROAD_CURVE.getPointAt(THREE.MathUtils.clamp(catRuntime.u, 0, 1)));
      }
    } else if (c.targetIndex >= 0) {
      // Standing at a billboard: face it.
      const bb = BILLBOARD_SPOTS[c.targetIndex].position;
      desiredHeading = Math.atan2(bb.x - catRuntime.position.x, bb.z - catRuntime.position.z);
    }
    catRuntime.heading += angleDelta(catRuntime.heading, desiredHeading) * (1 - Math.exp(-(catRuntime.walking ? 8 : 4) * dt));
    emitting.current = catRuntime.walking && !c.turning;

    const r = root.current!;
    r.position.copy(catRuntime.position);
    r.rotation.y = catRuntime.heading;

    /* ---- procedural animation ---- */
    const walkAmount = emitting.current ? Math.min(1, c.speed / 2.5) : c.turning ? 0.5 : 0;
    c.phase += dt * (c.turning ? 9 : 4 + c.speed * 2.2);
    const swing = Math.sin(c.phase) * 0.75 * walkAmount;

    legL.current!.rotation.x = swing;
    legR.current!.rotation.x = -swing;
    armL.current!.rotation.x = -swing * 0.8;
    armR.current!.rotation.x = swing * 0.8;
    armL.current!.rotation.z = 0.25;
    armR.current!.rotation.z = -0.25;

    // Bob while walking, breathe while idle
    body.current!.position.y = Math.abs(Math.sin(c.phase)) * 0.07 * walkAmount;
    body.current!.rotation.z = Math.sin(c.phase) * 0.05 * walkAmount;
    const breathe = 1 + Math.sin(t * 2.2) * 0.025 * (1 - walkAmount);
    torso.current!.scale.set(1 / Math.sqrt(breathe), breathe, 1 / Math.sqrt(breathe));

    // Look up at the billboard after arriving
    const wantLook = !catRuntime.walking && c.targetIndex >= 0 ? 1 : 0;
    catRuntime.lookUp = THREE.MathUtils.damp(catRuntime.lookUp, wantLook, 3, dt);
    head.current!.rotation.x = -0.42 * catRuntime.lookUp + Math.sin(c.phase * 2) * 0.03 * walkAmount;
    head.current!.rotation.z = Math.sin(t * 0.8) * 0.05 * (1 - walkAmount);

    // Blink every few seconds
    if (t > c.blinkAt) c.blinkAt = t + 2.5 + Math.random() * 3;
    const blinkT = c.blinkAt - t;
    eyes.current!.scale.y = blinkT < 0.13 ? Math.max(0.08, Math.abs(blinkT - 0.065) / 0.065) : 1;

    // Tail swish (faster while walking)
    const tailSpeed = 2 + walkAmount * 5;
    tail.current.forEach((seg, i) => {
      seg.rotation.y = Math.sin(t * tailSpeed - i * 0.6) * (0.25 + walkAmount * 0.1);
      seg.rotation.x = 0.32 + Math.sin(t * tailSpeed * 0.5 - i * 0.4) * 0.06;
    });
  });

  return (
    <>
      <group ref={root} scale={1.15}>
        {/* Soft contact shadow */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <circleGeometry args={[0.5, 24]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.45} depthWrite={false} />
        </mesh>

        <group ref={body}>
          {/* Legs (pivot at the hip) */}
          {[
            [legL, -0.13],
            [legR, 0.13],
          ].map(([ref, x]) => (
            <group key={x as number} ref={ref as React.RefObject<THREE.Group>} position={[x as number, 0.34, 0]}>
              <mesh geometry={capsule} position={[0, -0.14, 0]} scale={[0.085, 0.1, 0.085]}>
                <Mat color={PANTS} />
              </mesh>
              <mesh geometry={sphere} position={[0, -0.29, 0.05]} scale={[0.1, 0.06, 0.14]}>
                <Mat color={FUR_LIGHT} />
              </mesh>
            </group>
          ))}

          {/* Torso in a hoodie */}
          <group ref={torso} position={[0, 0.58, 0]}>
            <mesh geometry={capsule} scale={[0.27, 0.16, 0.22]}>
              <Mat color={HOODIE} rough={0.85} />
            </mesh>
            {/* Kangaroo pocket */}
            <mesh geometry={sphere} position={[0, -0.08, 0.17]} scale={[0.17, 0.08, 0.06]}>
              <Mat color="#5b3be0" rough={0.9} />
            </mesh>
            {/* Drawstrings (cyan, glowing) */}
            {[-0.06, 0.06].map((x) => (
              <mesh key={x} geometry={cyl} position={[x, 0.1, 0.205]} scale={[0.012, 0.16, 0.012]}>
                <Mat color="#00e5ff" emissive="#00e5ff" />
              </mesh>
            ))}
            {/* Hood behind the neck */}
            <mesh position={[0, 0.2, -0.1]} rotation={[0.9, 0, 0]}>
              <torusGeometry args={[0.17, 0.07, 10, 20]} />
              <Mat color={HOODIE} rough={0.85} />
            </mesh>
          </group>

          {/* Arms (pivot at the shoulder) */}
          {[
            [armL, -0.3],
            [armR, 0.3],
          ].map(([ref, x]) => (
            <group key={x as number} ref={ref as React.RefObject<THREE.Group>} position={[x as number, 0.74, 0]}>
              <mesh geometry={capsule} position={[0, -0.15, 0]} scale={[0.07, 0.11, 0.07]}>
                <Mat color={HOODIE} rough={0.85} />
              </mesh>
              <mesh geometry={lowSphere} position={[0, -0.31, 0]} scale={0.08}>
                <Mat color={FUR_LIGHT} />
              </mesh>
            </group>
          ))}

          {/* Head */}
          <group ref={head} position={[0, 0.9, 0]}>
            <group position={[0, 0.33, 0]}>
              <mesh geometry={sphere} scale={[0.42, 0.37, 0.38]}>
                <Mat color={FUR} />
              </mesh>
              {/* Tabby stripes */}
              {[-0.12, 0, 0.12].map((x) => (
                <mesh key={x} geometry={sphere} position={[x, 0.3, 0.12]} scale={[0.03, 0.07, 0.03]} rotation={[0.5, 0, 0]}>
                  <Mat color="#d97a2b" />
                </mesh>
              ))}
              {/* Muzzle */}
              <mesh geometry={sphere} position={[0, -0.12, 0.29]} scale={[0.17, 0.11, 0.1]}>
                <Mat color={FUR_LIGHT} />
              </mesh>
              <mesh geometry={sphere} position={[0, -0.07, 0.38]} scale={[0.035, 0.025, 0.025]}>
                <Mat color={PINK} />
              </mesh>
              {/* Whiskers */}
              {[-1, 1].map((side) =>
                [-0.03, 0.02].map((y, j) => (
                  <mesh
                    key={`${side}${j}`}
                    geometry={cyl}
                    position={[side * 0.24, -0.1 + y, 0.3]}
                    rotation={[0, 0, Math.PI / 2 + side * (j ? 0.12 : -0.08)]}
                    scale={[0.005, 0.2, 0.005]}
                  >
                    <meshBasicMaterial color="#ffffff" transparent opacity={0.8} />
                  </mesh>
                )),
              )}
              {/* Ears */}
              {[-1, 1].map((side) => (
                <group key={side} position={[side * 0.24, 0.3, 0]} rotation={[0, 0, -side * 0.35]}>
                  <mesh geometry={cone} scale={[0.13, 0.24, 0.07]} rotation={[0, Math.PI / 4, 0]}>
                    <Mat color={FUR} />
                  </mesh>
                  <mesh geometry={cone} position={[0, -0.01, 0.03]} scale={[0.08, 0.16, 0.03]} rotation={[0, Math.PI / 4, 0]}>
                    <Mat color={PINK} />
                  </mesh>
                </group>
              ))}
              {/* Big eyes */}
              <group ref={eyes} position={[0, 0.02, 0]}>
                {[-1, 1].map((side) => (
                  <group key={side} position={[side * 0.15, 0, 0.29]}>
                    <mesh geometry={sphere} scale={[0.1, 0.12, 0.07]}>
                      <meshStandardMaterial color="#ffffff" roughness={0.3} />
                    </mesh>
                    <mesh geometry={sphere} position={[0, -0.01, 0.045]} scale={[0.07, 0.09, 0.04]}>
                      <meshStandardMaterial color="#141428" roughness={0.2} />
                    </mesh>
                    <mesh geometry={lowSphere} position={[side * -0.02, 0.035, 0.08]} scale={0.022}>
                      <meshBasicMaterial color="#ffffff" />
                    </mesh>
                  </group>
                ))}
              </group>
              {/* Developer headphones */}
              <mesh position={[0, 0.02, -0.02]} rotation={[0, 0, 0]}>
                <torusGeometry args={[0.43, 0.035, 8, 32, Math.PI]} />
                <meshStandardMaterial color="#20243f" metalness={0.6} roughness={0.35} />
              </mesh>
              {[-1, 1].map((side) => (
                <group key={side} position={[side * 0.43, -0.02, -0.02]} rotation={[0, 0, Math.PI / 2]}>
                  <mesh geometry={cyl} scale={[0.12, 0.09, 0.12]}>
                    <meshStandardMaterial color="#20243f" metalness={0.5} roughness={0.4} />
                  </mesh>
                  <mesh position={[0, side * 0.047, 0]}>
                    <torusGeometry args={[0.085, 0.012, 6, 24]} />
                    <Mat color="#00e5ff" emissive="#00e5ff" />
                  </mesh>
                </group>
              ))}
            </group>
          </group>

          {/* Tail: chain of nested segments */}
          <group position={[0, 0.48, -0.2]}>
            <TailChain refs={tail} />
          </group>
        </group>
      </group>
      <Dust emitting={emitting} />
    </>
  );
}

/** Recursive tail: each segment is parented to the previous one. */
function TailChain({ refs }: { refs: React.RefObject<THREE.Group[]> }) {
  const SEGMENTS = 6;
  const build = (i: number): React.ReactNode => {
    if (i >= SEGMENTS) return null;
    const r = 0.065 - i * 0.006;
    return (
      <group
        ref={(g) => {
          if (g) refs.current[i] = g;
        }}
        position={i === 0 ? [0, 0, 0] : [0, 0, -0.11]}
      >
        <mesh geometry={sphere} position={[0, 0, -0.055]} scale={[r, r, 0.075]}>
          <Mat color={i === SEGMENTS - 1 ? '#d97a2b' : FUR} />
        </mesh>
        {build(i + 1)}
      </group>
    );
  };
  return <>{build(0)}</>;
}
