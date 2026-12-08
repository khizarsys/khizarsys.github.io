import { useEffect } from 'react';

/**
 * Optional ambient sound (OFF by default).
 * Plays /sounds/ambient.mp3 if present, otherwise a soft procedural pad
 * generated with the Web Audio API (no asset needed).
 */
export function useAmbientSound(on: boolean) {
  useEffect(() => {
    if (!on) return;
    let stopped = false;
    let audio: HTMLAudioElement | null = null;
    let ctx: AudioContext | null = null;

    const startPad = () => {
      ctx = new AudioContext();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      filter.connect(master).connect(ctx.destination);
      // A calm minor chord with gentle detune + LFO "breathing".
      [110, 164.81, 220, 261.63].forEach((f, i) => {
        const osc = ctx!.createOscillator();
        osc.type = i % 2 ? 'triangle' : 'sine';
        osc.frequency.value = f;
        osc.detune.value = (i - 1.5) * 6;
        const g = ctx!.createGain();
        g.gain.value = 0.25;
        const lfo = ctx!.createOscillator();
        lfo.frequency.value = 0.07 + i * 0.03;
        const lfoGain = ctx!.createGain();
        lfoGain.gain.value = 0.12;
        lfo.connect(lfoGain).connect(g.gain);
        osc.connect(g).connect(filter);
        osc.start();
        lfo.start();
      });
    };

    fetch('/sounds/ambient.mp3', { method: 'HEAD' })
      .then((r) => {
        if (stopped) return;
        const type = r.headers.get('content-type') ?? '';
        if (r.ok && type.includes('audio')) {
          audio = new Audio('/sounds/ambient.mp3');
          audio.loop = true;
          audio.volume = 0.25;
          audio.play().catch(startPad);
        } else startPad();
      })
      .catch(() => !stopped && startPad());

    return () => {
      stopped = true;
      audio?.pause();
      ctx?.close();
    };
  }, [on]);
}
