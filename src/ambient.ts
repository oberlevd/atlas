export const soundscapes = { orbit: 'Глубокий космос', rain: 'Тихий дождь', ocean: 'Океанские волны' } as const;
type Preset = keyof typeof soundscapes;

export function createAmbient() {
  let context: AudioContext;
  let preset: Preset = 'orbit';
  try {
    const saved = localStorage.getItem('atlas-sound') ?? '';
    if (Object.hasOwn(soundscapes, saved)) preset = saved as Preset;
  } catch {}
  let current: { gain: GainNode; sources: AudioScheduledSourceNode[] };
  function replace() {
    const now = context.currentTime;
    if (current) {
      current.gain.gain.cancelScheduledValues(now);
      current.gain.gain.setTargetAtTime(0, now, .12);
      for (const source of current.sources) source.stop(now + .7);
    }
    const gain = context.createGain();
    gain.gain.value = 0;
    gain.connect(context.destination);
    gain.gain.setTargetAtTime(preset === 'orbit' ? .06 : .23, now, .22);
    const sources: AudioScheduledSourceNode[] = [];
    if (preset === 'orbit') {
      for (const frequency of [55, 82.4, 138.6]) {
        const tone = context.createOscillator();
        tone.frequency.value = frequency;
        const level = context.createGain();
        level.gain.value = .24;
        tone.connect(level).connect(gain);
        sources.push(tone);
      }
    } else {
      const buffer = context.createBuffer(1, context.sampleRate * 6, context.sampleRate);
      const samples = buffer.getChannelData(0);
      let noise = 0;
      for (let i = 0; i < samples.length; i++) {
        noise = .95 * noise + .12 * (Math.random() * 2 - 1);
        samples[i] = noise * Math.min(1, i / 600, (samples.length - i) / 600);
      }
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.frequency.value = preset === 'rain' ? 3500 : 470;
      const swell = context.createGain();
      swell.gain.value = preset === 'rain' ? .83 : .55;
      const oscillator = context.createOscillator();
      oscillator.frequency.value = preset === 'rain' ? .35 : .14;
      const depth = context.createGain();
      depth.gain.value = preset === 'rain' ? .11 : .43;
      oscillator.connect(depth).connect(swell.gain);
      source.connect(filter).connect(swell).connect(gain);
      sources.push(source, oscillator);
    }
    sources[0].onended = () => gain.disconnect();
    for (const source of sources) source.start();
    current = { gain, sources };
  }
  return {
    get context() { return context; },
    get preset() { return preset; },
    get playing() { return context?.state === 'running'; },
    async toggle() {
      if (context?.state === 'running') return context.suspend();
      context ??= new AudioContext();
      if (!current) replace();
      await context.resume();
    },
    select(value: string) {
      if (!Object.hasOwn(soundscapes, value) || value === preset) return;
      preset = value as Preset;
      try { localStorage.setItem('atlas-sound', preset); } catch {}
      if (context) replace();
    },
  };
}
