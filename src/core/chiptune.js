// Bass root, fifth and close voicings for the chiming upper voice.
const chords = {
  C:  [48,55,60,64,67], F: [41,48,60,65,69], G: [43,50,59,62,65],
  Am: [45,52,60,64,69], D: [38,45,60,66,69], Dm: [38,45,60,65,69],
  E:  [40,47,59,62,68], Em: [40,47,59,64,67], Fm: [41,48,60,65,68]
};

// Render one mono loop. The audio clock keeps time even when animation stalls.
export function renderRecord(ctx, song) {
  const rate = 22050;
  const beat = rate * 60 / song.bpm;
  const buffer = ctx.createBuffer(1, Math.round(song.bars.length * song.beats * beat), rate);
  const samples = buffer.getChannelData(0);

  function note(pitch, start, beats, level, voice) {
    const step = 440 * 2 ** ((pitch - 69) / 12) / rate;
    const offset = Math.round(start * beat);
    const length = Math.round(beats * beat);
    const decay = Math.exp(-(voice === "bell" ? 5 : 1.1) / length);
    const release = Math.min(rate * 0.04, length / 4);
    for (let i = 0; i < length; i++) {
      const phase = (i * step) % 1;
      const triangle = 1 - 4 * Math.abs(phase - 0.5);
      const pulse = phase < 0.5 ? 1 : -1;
      const wave = voice === "bass" ? triangle :
        voice === "bell" ? (phase < 0.25 ? 0.75 : -0.25) :
        pulse * 0.58 + triangle * 0.42;
      const envelope = Math.min(1, i / 100, (length - i) / release);
      samples[(offset + i) % samples.length] += level * envelope * wave;
      level *= decay;
    }
  }

  song.bars.forEach(([harmony, ...melody], index) => {
    const start = index * song.beats;
    const [first, second = first] = harmony.split(" ");
    let tick = 0;
    for (let i = 0; i < melody.length; i += 2) {
      const pitch = melody[i];
      const duration = melody[i + 1] / song.ticks;
      const at = start + tick / song.ticks;
      if (pitch) {
        note(pitch, at, duration * 0.96, 0.13, "lead");
        if (duration >= 1) note(pitch + 12, at + 0.035, 0.65, 0.035, "bell");
      }
      tick += melody[i + 1];
    }

    const a = chords[first], b = chords[second];
    if (song.beats === 3) {
      note(a[0], start, 2.8, 0.10, "bass");
      const pattern = index % 2 ? [1, 2, 4, 3, 2] : [1, 2, 3, 4, 3];
      pattern.forEach((key, i) => note(a[key], start + (i + 1) / 2, 0.68, 0.06, "bell"));
    } else {
      [a, b].forEach((chord, half) => {
        const at = start + half * 2;
        note(chord[half && a === b ? 1 : 0], at, 1.35, 0.115, "bass");
        note(chord[0] + 12, at + 1.66, 0.29, 0.06, "bass");
        for (const pitch of chord.slice(2)) note(pitch, at + 1, 0.56, 0.047, "bell");
        note(chord[4] + 12, at + 2 / 3, 0.25, 0.027, "bell");
      });
    }
  });
  return buffer;
}

export function playRecord(ctx, song) {
  const source = ctx.createBufferSource();
  source.buffer = renderRecord(ctx, song);
  source.loop = true;
  const volume = ctx.createGain();
  source.connect(volume).connect(ctx.destination);
  source.start();
  return () => {
    volume.gain.setTargetAtTime(0, ctx.currentTime, 0.009);
    source.stop(ctx.currentTime + 0.05);
  };
}
