import * as THREE from 'three';
import { projects } from '../data/portfolio';

/**
 * Shared geometry/state for the "Project City Road" scene.
 * Everything here is plain data so the road, cat, billboards and camera
 * rig can all agree on positions without React re-renders.
 */

/** The winding road (XZ plane, heading toward -Z). */
export const ROAD_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 0, 10),
    new THREE.Vector3(2.5, 0, 2),
    new THREE.Vector3(-3.5, 0, -8),
    new THREE.Vector3(3.5, 0, -19),
    new THREE.Vector3(-3, 0, -30),
    new THREE.Vector3(2.5, 0, -41),
    new THREE.Vector3(-1.5, 0, -52),
    new THREE.Vector3(0, 0, -62),
  ],
  false,
  'catmullrom',
  0.5,
);
export const ROAD_LENGTH = ROAD_CURVE.getLength();
export const ROAD_WIDTH = 3.4;

/** Where the cat waits before any project is chosen. */
export const START_U = 0.035;

/** Billboard placements: evenly spaced along the road, alternating sides. */
export interface BillboardSpot {
  u: number; // curve parameter (0..1, arc-length) where the cat stops
  stop: THREE.Vector3; // cat stop point on the road
  position: THREE.Vector3; // billboard base position
  rotationY: number; // billboard faces the road
  side: 1 | -1;
}

export function computeBillboardSpots(count = projects.length): BillboardSpot[] {
  const spots: BillboardSpot[] = [];
  for (let i = 0; i < count; i++) {
    const u = 0.17 + (i * 0.7) / Math.max(1, count - 1);
    const stop = ROAD_CURVE.getPointAt(u);
    const tangent = ROAD_CURVE.getTangentAt(u);
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize(); // right-hand side
    const side = (i % 2 === 0 ? 1 : -1) as 1 | -1;
    const position = stop.clone().addScaledVector(normal, side * 5.2).addScaledVector(tangent, -1.2);
    // Face the stop point (slightly angled back toward the approaching camera)
    const look = stop.clone().addScaledVector(tangent, -3);
    const rotationY = Math.atan2(look.x - position.x, look.z - position.z);
    spots.push({ u, stop, position, rotationY, side });
  }
  return spots;
}

export const BILLBOARD_SPOTS = computeBillboardSpots();

/** Pre-sampled road points for fast "distance to road" checks. */
const SAMPLES = ROAD_CURVE.getSpacedPoints(240);
export function distanceToRoad(x: number, z: number) {
  let min = Infinity;
  for (const p of SAMPLES) {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < min) min = d;
  }
  return Math.sqrt(min);
}

/** Deterministic PRNG so the city layout is identical on every load. */
export function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mutable runtime state of the cat, read by the camera rig every frame. */
export const catRuntime = {
  u: START_U,
  position: ROAD_CURVE.getPointAt(START_U),
  heading: 0,
  walking: false,
  /** 0..1 how much the cat is looking up at a billboard */
  lookUp: 0,
};

/** Angle helper: shortest signed difference between two angles. */
export function angleDelta(from: number, to: number) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
