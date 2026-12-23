// Bass root, fifth and close voicings for the chiming upper voice.
const chords = {
  C:  [48,55,60,64,67], F: [41,48,60,65,69], G: [43,50,59,62,65],
  Am: [45,52,60,64,69], D: [38,45,60,66,69], Dm: [38,45,60,65,69],
  Cmaj7: [48,55,59,64,67], Dm7: [38,45,60,65,69], Em7: [40,47,59,62,67], Fmaj7: [41,48,57,60,64],
  G7: [43,50,59,62,65], Am7: [45,52,60,64,67], A7: [45,52,61,64,67],
  E:  [40,47,59,62,68], Em: [40,47,59,64,67], Fm: [41,48,60,65,68]
};

// Keep the music behind the dialogue and leave game effects unchanged.
const recordGain = 0.05 * 10 ** (3 / 20); // +3 dB above the ambient mix
const tempoScale = 0.85;

// Render one mono loop, pausing after each bar. The audio clock keeps time even when animation stalls.
function* renderBars(ctx, song) {
  const rate = 22050;
  const beat = rate * 60 / (song.bpm * tempoScale);
  const buffer = ctx.createBuffer(1, Math.round(song.bars.length * song.beats * beat), rate);
  const samples = buffer.getChannelData(0);

  function note(pitch, start, beats, level, voice) {
    const step = 440 * 2 ** ((pitch - 69) / 12) / rate;
    const offset = Math.round(start * beat);
    // Let the lead ring softly into the next note, including across the loop.
    const duration = Math.round(beats * beat);
    const tail = voice === "lead" ? Math.min(Math.round(rate * 0.13), Math.floor(duration / 2)) : 0;
    const length = duration + tail;
    const attack = Math.min(rate * (voice === "bell" ? 0.014 : 0.032), duration / 6);
    const release = tail || Math.min(rate * 0.1, length / 3);
    const decay = Math.exp(-(voice === "bell" ? 3.6 : 1.1) / duration);
    level *= recordGain;
    for (let i = 0; i < length; i++) {
      const phase = (i * step) % 1;
      const triangle = 1 - 4 * Math.abs(phase - 0.5);
      // Rounded pulse and a quiet octave replace the sharp square-wave edges.
      const pulse = Math.max(-1, Math.min(1, triangle * 2));
      const octave = 1 - 2 * Math.abs(triangle);
      const wave = voice === "bass" ? triangle * 0.8 :
        voice === "bell" ? triangle * 0.44 + octave * 0.1 :
        triangle * 0.78 + pulse * 0.22;
      const ramp = Math.min(1, i / attack, (length - i) / release);
      const envelope = ramp * ramp * (3 - 2 * ramp);
      samples[(offset + i) % samples.length] += level * envelope * wave;
      level *= decay;
    }
  }

  for (const [index, [harmony, ...melody]] of song.bars.entries()) {
    const start = index * song.beats;
    const [first, second = first] = harmony.split(" ");
    let tick = 0;
    for (let i = 0; i < melody.length; i += 2) {
      const pitch = melody[i];
      const duration = melody[i + 1] / song.ticks;
      const at = start + tick / song.ticks;
      if (pitch) {
        note(pitch, at, duration, 0.13, "lead");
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
    yield;
  }
  return buffer;
}

export function renderRecord(ctx, song) {
  const bars = renderBars(ctx, song);
  let step = bars.next();
  while (!step.done) step = bars.next();
  return step.value;
}

// Dựng dần từng ô nhịp, nghỉ giữa chừng để khung hình không khựng.
export async function renderRecordSoftly(ctx, song) {
  const bars = renderBars(ctx, song);
  for (;;) {
    const until = performance.now() + 5;
    while (performance.now() < until) {
      const step = bars.next();
      if (step.done) return step.value;
    }
    await new Promise((next) => setTimeout(next, 12));
  }
}

export function playRecord(ctx, song, destination = ctx.destination) {
  const source = ctx.createBufferSource();
  source.buffer = renderRecord(ctx, song);
  source.loop = true;
  const volume = ctx.createGain();
  volume.gain.value = 2.8; // about -32 LUFS on the bar's music bus, a touch above the background music
  source.connect(volume).connect(destination);
  source.start();
  return () => {
    volume.gain.setTargetAtTime(0, ctx.currentTime, 0.009);
    source.stop(ctx.currentTime + 0.05);
  };
}
