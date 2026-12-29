let audio: AudioContext | undefined;

/** The click of a light switch. It is made here, so there is no sound file to load. */
export function switchSound(on: boolean) {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    const now = audio.currentTime + 0.004;
    // A real switch clicks twice: once when it gives, once when it lands. Turning on ends higher, turning off lower.
    click(audio, now, 2100, 0.3);
    click(audio, now + 0.042, on ? 3300 : 1300, 0.5);
  } catch { /* No sound is fine. The theme still changes. */ }
}

function click(ctx: AudioContext, at: number, pitch: number, loud: number) {
  const length = Math.ceil(ctx.sampleRate * 0.03);
  const noise = ctx.createBuffer(1, length, ctx.sampleRate);
  const wave = noise.getChannelData(0);
  for (let i = 0; i < length; i++) wave[i] = (Math.random() * 2 - 1) * Math.exp((-9 * i) / length);
  const snap = new AudioBufferSourceNode(ctx, { buffer: noise });
  snap.connect(new BiquadFilterNode(ctx, { type: "bandpass", frequency: pitch, Q: 1.4 })).connect(new GainNode(ctx, { gain: loud })).connect(ctx.destination);
  snap.start(at);

  // The plastic under it.
  const body = new OscillatorNode(ctx, { frequency: pitch / 11 });
  const fade = new GainNode(ctx, { gain: 0 });
  fade.gain.setValueAtTime(loud * 0.28, at);
  fade.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
  body.connect(fade).connect(ctx.destination);
  body.start(at);
  body.stop(at + 0.06);
}
