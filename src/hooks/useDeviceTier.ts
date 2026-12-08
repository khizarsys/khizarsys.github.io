import { useMemo } from 'react';

export type DeviceTier = 'high' | 'low' | 'none';

/**
 * Rough GPU/CPU capability estimate used to choose a lighter 3D scene.
 *  - none: WebGL unavailable -> list views only
 *  - low:  phones, few cores, low memory, or Save-Data
 *  - high: everything else
 */
export function getDeviceTier(): DeviceTier {
  if (typeof window === 'undefined') return 'high';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return 'none';
  } catch {
    return 'none';
  }
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const small = window.matchMedia('(max-width: 767px)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const cores = nav.hardwareConcurrency ?? 8;
  const mem = nav.deviceMemory ?? 8;
  if (nav.connection?.saveData) return 'low';
  if ((small && coarse) || cores <= 4 || mem <= 4) return 'low';
  return 'high';
}

export const useDeviceTier = () => useMemo(getDeviceTier, []);
