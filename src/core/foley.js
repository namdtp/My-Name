// Tiếng động trong vườn và trong nhà, tổng hợp hoàn toàn bằng Web Audio.
// kit do audio.js đưa vào: tone(...) cho nốt ngắn, noise(play, ms) cho tràng tiếng động,
// burst/ping để đặt tiếng xì và tiếng rung vào tràng đó, live() trả AudioContext khi được phép kêu (quietly() cũng vậy nhưng không tính là một tiếng vừa kêu).
const rand = (a, b) => a + Math.random() * (b - a);

export function makeFoley({ tone, noise, burst, ping, live, quietly, out }) {
  let lastStepAt = 0;
  let tv = null;

  // Một tiếng chuông nhỏ: bồi âm lệch của kim loại, ngân ngắn dần khi càng cao
  const bell = (bus, freq, at, gain, ring = 0.7) => {
    [[1, 1, 1], [2.01, 0.55, 0.7], [2.76, 0.4, 0.5], [5.4, 0.18, 0.25]].forEach(([mult, amp, len]) => {
      if (freq * mult < 12000) ping(bus, freq * mult, ring * len, { at, gain: gain * amp });
    });
  };
  // Một cái chạm gỗ: tiếng "cạch" rất ngắn và phần thân trầm
  const knock = (bus, at, gain, pitch) => {
    burst(bus, { at, dur: 0.022, freq: 2100 * pitch, q: 0.9, gain: gain * 1.5, attack: 0.002 });
    ping(bus, 980 * pitch, 0.035, { at, type: "triangle", gain: gain * 0.7, slideTo: 700 * pitch });
    ping(bus, 215 * pitch, 0.09, { at, gain: gain * 1.1, slideTo: 140 * pitch });
  };
  // Gỗ đặc nện xuống mặt bàn: "cộp" trầm và chắc, không có lớp ồn cao nên không lẹt xẹt
  const thock = (bus, at, force, pitch) => {
    burst(bus, { at, dur: 0.018, type: "lowpass", freq: 620 * pitch, q: 0.6, gain: 0.09 * force, attack: 0.001 });
    ping(bus, 165 * pitch, 0.17, { at, gain: 0.15 * force, slideTo: 88 * pitch, attack: 0.002 });  // mặt bàn
    ping(bus, 335 * pitch, 0.085, { at, gain: 0.085 * force, slideTo: 270 * pitch, attack: 0.002 }); // thân quân cờ
    ping(bus, 590 * pitch, 0.04, { at, gain: 0.035 * force, attack: 0.002 });
  };
  // Giọt nước: bọt khí dưới mặt nước nên cao độ vút lên
  const drop = (bus, at, freq, gain, dur = 0.07) => ping(bus, freq, dur, { at, gain, slideTo: freq * 1.9 });

  function meow(pitch = 1) {
    const ac = live();
    if (!ac) return;
    try {
      const mew = Math.random() < 0.35; // thỉnh thoảng chỉ "meo" cụt
      const t0 = ac.currentTime + 0.01, dur = (mew ? 0.3 : 0.62) * rand(0.92, 1.1), f0 = 520 * pitch * rand(0.95, 1.06);
      const voice = ac.createOscillator(), breath = ac.createOscillator(), wobble = ac.createOscillator(), wobbleBy = ac.createGain();
      const throat = ac.createGain(), body = ac.createGain();
      voice.type = "sawtooth";
      breath.type = "triangle";
      // Cao độ: nhấc lên ở "m-e", rồi buông dài ở "o"
      for (const osc of [voice, breath]) {
        osc.frequency.setValueAtTime(f0 * 0.82, t0);
        osc.frequency.exponentialRampToValueAtTime(f0 * 1.28, t0 + dur * 0.28);
        osc.frequency.linearRampToValueAtTime(f0 * 1.2, t0 + dur * 0.5);
        osc.frequency.exponentialRampToValueAtTime(f0 * (mew ? 1.02 : 0.74), t0 + dur);
      }
      wobble.frequency.value = 7.5;
      wobbleBy.gain.value = f0 * 0.018;
      wobble.connect(wobbleBy);
      wobbleBy.connect(voice.frequency);
      wobbleBy.connect(breath.frequency);
      throat.gain.value = 1;
      voice.connect(throat);
      breath.connect(throat);
      // Khoang miệng: ngậm "m", mở "ê-a", rồi chúm lại "o"
      [[420, 1050, 520, 1], [1500, 2350, 980, 0.75], [3100, 3500, 2700, 0.22]].forEach(([shut, open, round, amp]) => {
        const formant = ac.createBiquadFilter(), g = ac.createGain();
        formant.type = "bandpass";
        formant.Q.value = 5;
        formant.frequency.setValueAtTime(shut, t0);
        formant.frequency.linearRampToValueAtTime(open, t0 + dur * 0.32);
        formant.frequency.linearRampToValueAtTime(round, t0 + dur * 0.92);
        g.gain.value = amp;
        throat.connect(formant).connect(g).connect(body);
      });
      body.gain.setValueAtTime(0.0001, t0);
      body.gain.linearRampToValueAtTime(0.03, t0 + dur * 0.1);
      body.gain.linearRampToValueAtTime(0.085, t0 + dur * 0.34);
      body.gain.linearRampToValueAtTime(0.05, t0 + dur * 0.7);
      body.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      body.connect(out(ac));
      for (const osc of [voice, breath, wobble]) { osc.start(t0); osc.stop(t0 + dur + 0.02); }
    } catch (_) {}
  }

  return {
    meow,
    /** Gừ gừ khi được vuốt: hơi thở trầm rung khoảng 25 lần mỗi giây. */
    purr() {
      noise((bus) => {
        for (let i = 0; i < 34; i++) {
          const swell = Math.sin(Math.PI * (i + 1) / 35);
          burst(bus, { at: 0.55 + i * 0.04, dur: 0.03, type: "lowpass", freq: i % 17 < 9 ? 260 : 200, q: 0.8, gain: 0.07 * swell, attack: 0.006 });
        }
      }, 2400);
    },
    /** Bước chân: tuyết lạo xạo, cỏ sột soạt hoặc sàn gỗ. */
    step(ground = "wood") {
      const now = performance.now();
      if (now - lastStepAt < 230) return;
      lastStepAt = now;
      noise((bus) => {
        const p = rand(0.88, 1.12);
        if (ground === "wood") {
          burst(bus, { dur: 0.03, type: "lowpass", freq: 900 * p, q: 0.7, gain: 0.048, attack: 0.003 });
          ping(bus, 150 * p, 0.06, { gain: 0.051, slideTo: 95 * p });
        } else if (ground === "snow") {
          // gót lún xuống rồi mũi chân nén tuyết
          burst(bus, { dur: 0.07, freq: 1250 * p, sweep: 800 * p, q: 0.8, gain: 0.048, attack: 0.012 });
          burst(bus, { at: 0.065, dur: 0.08, freq: 2300 * p, sweep: 1500 * p, q: 1.1, gain: 0.035, attack: 0.012 });
        } else {
          burst(bus, { dur: 0.09, freq: 1900 * p, sweep: 1200 * p, q: 0.7, gain: 0.032, attack: 0.02 });
        }
      }, 500);
    },
    /** Mở cửa: chốt cửa khẽ bật, chùm chuông treo leng keng. */
    door() {
      noise((bus) => {
        knock(bus, 0, 0.022, 0.8);
        [[2093, 0.07], [2637, 0.15], [2349, 0.26], [3136, 0.33], [2637, 0.47], [2093, 0.62]].forEach(([freq, at], i) =>
          bell(bus, freq * rand(0.99, 1.01), at + rand(0, 0.02), 0.026 * (1 - i * 0.12)));
      }, 1900);
    },
    /** Sột soạt khi rẽ cành lá hoặc lớp tuyết để vào vườn. */
    rustle() {
      noise((bus) => {
        for (let i = 0; i < 9; i++) {
          burst(bus, { at: i * 0.075 + rand(0, 0.04), dur: rand(0.05, 0.13), freq: rand(2200, 4800), sweep: rand(1600, 3000), q: 0.7, gain: rand(0.014, 0.034), attack: 0.015 });
        }
      }, 1300);
    },
    /** Ném: vung tay thật khẽ. */
    toss() {
      noise((bus) => burst(bus, { dur: 0.16, freq: 700, sweep: 1500, q: 1.2, gain: 0.014, attack: 0.07 }), 500);
    },
    /** Viên sỏi chìm xuống nước: một tiếng "tõm" trầm, tròn, rồi vài giọt rơi lại. */
    splash() {
      noise((bus) => {
        const p = rand(0.86, 1.16);
        burst(bus, { dur: 0.045, type: "lowpass", freq: 1000 * p, q: 0.6, gain: 0.03, attack: 0.004 }); // chạm mặt nước
        ping(bus, 145 * p, 0.12, { gain: 0.07, slideTo: 88 * p });
        // Bọt khí khép lại sau viên sỏi: phần làm nên chữ "tõm"
        ping(bus, 205 * p, 0.27, { at: 0.05, gain: 0.115, slideTo: 450 * p });
        ping(bus, 410 * p, 0.14, { at: 0.055, gain: 0.05, slideTo: 880 * p });
        burst(bus, { at: 0.06, dur: 0.3, type: "lowpass", freq: 750, sweep: 380, q: 0.6, gain: 0.012, attack: 0.05 });
        for (let i = 0; i < 2; i++) drop(bus, 0.36 + i * rand(0.12, 0.17), rand(480, 720), 0.02 - i * 0.008, 0.07);
      }, 1200);
    },
    /** Cho cá ăn: hạt thức ăn rơi lách tách trên mặt nước, rồi cá ngoi lên đớp. */
    nibble() {
      noise((bus) => {
        for (let i = 0; i < 11; i++) {
          const at = rand(0, 0.42);
          drop(bus, at, rand(1700, 2900), rand(0.006, 0.014), 0.022);
          if (i % 3 === 0) burst(bus, { at, dur: 0.01, freq: 4200, q: 0.8, gain: 0.012, attack: 0.001 });
        }
        for (let i = 0, at = 0.66; i < 4; i++, at += rand(0.09, 0.2)) drop(bus, at, rand(560, 760), rand(0.016, 0.026), 0.04);
      }, 1700);
    },
    /** Cá quẫy xa xa dưới ao. */
    fish(near = 1) {
      noise((bus) => {
        drop(bus, 0, rand(260, 360), 0.034 * near, 0.09);
        burst(bus, { at: 0.03, dur: 0.16, freq: 1900, sweep: 1000, q: 0.7, gain: 0.012 * near, attack: 0.03 });
        drop(bus, 0.2, rand(700, 1000), 0.012 * near, 0.045);
      }, 700);
    },
    /** Quân cờ gỗ nện xuống bàn; ăn quân thì gạt quân kia trước rồi nện mạnh hơn. */
    pieceMove(capture = false) {
      noise((bus) => {
        const p = rand(0.95, 1.06);
        if (capture) thock(bus, 0, 0.45, 1.3 * p);
        thock(bus, capture ? 0.11 : 0, capture ? 1.35 : 1, p);
      }, 700);
    },
    /** Tiếng "tách" khi bấm một nút hay một lựa chọn. */
    tap() {
      noise((bus) => {
        burst(bus, { dur: 0.012, freq: 3200, q: 0.9, gain: 0.05, attack: 0.001 });
        ping(bus, 1250, 0.03, { type: "triangle", gain: 0.036, slideTo: 900 });
      }, 300);
    },
    /** Khối trong máy điện tử khóa vào chỗ. */
    blockLock() {
      tone(340, 0.045, "triangle", 0.05, 0, 240);
    },
    /** Gửi thư: bút chạy trên giấy, gấp thư, vuốt mép phong bì. Trả về { ms, stop() }. */
    writeLetter() {
      let bus = null;
      const ms = 2100;
      noise((b) => {
        bus = b;
        let at = 0;
        while (at < 1.15) { // từng nét bút dài ngắn khác nhau
          const dur = rand(0.045, 0.13);
          burst(b, { at, dur, freq: rand(2900, 3900), sweep: rand(3400, 5200), q: 1.5, gain: rand(0.016, 0.028), attack: 0.012 });
          at += dur + (Math.random() < 0.2 ? 0.11 : 0.02);
        }
        for (const [when, len] of [[1.32, 0.16], [1.52, 0.13]]) {
          burst(b, { at: when, dur: len, freq: 1700, sweep: 3600, q: 0.6, gain: 0.04, attack: 0.03 });
          for (let i = 0; i < 4; i++) burst(b, { at: when + i * 0.03, dur: 0.014, freq: rand(3000, 5200), q: 0.8, gain: 0.03, attack: 0.002 });
        }
        burst(b, { at: 1.74, dur: 0.26, freq: 2400, sweep: 1300, q: 0.8, gain: 0.024, attack: 0.06 });
        ping(b, 170, 0.09, { at: 2, gain: 0.05, slideTo: 105 });
      }, ms + 300);
      return { ms: bus ? ms : 0, stop: () => bus?.stop() };
    },
    /** Chuyển kênh: xoẹt nhiễu rồi bắt được sóng. */
    tvSwitch() {
      noise((bus) => {
        knock(bus, 0, 0.016, 1.2);
        burst(bus, { at: 0.02, dur: 0.24, type: "highpass", freq: 1500, q: 0.5, gain: 0.045, attack: 0.005 });
        ping(bus, 1750, 0.14, { at: 0.2, type: "triangle", gain: 0.008, slideTo: 950 });
      }, 800);
    },
    /** Rè rè nền của chiếc TV cũ. Gọi mỗi khung hình với độ gần (0–1); ngừng gọi thì tự lịm. */
    tvHum(near) {
      const ac = near > 0 ? quietly() : null;
      if (!ac) return;
      try {
        const now = ac.currentTime;
        if (!tv) {
          const len = Math.floor(ac.sampleRate * 2.4), buf = ac.createBuffer(1, len, ac.sampleRate), data = buf.getChannelData(0);
          let gate = 1;
          for (let i = 0; i < len; i++) {
            if (i % 900 === 0) gate = 0.55 + Math.random() * 0.45; // sóng chập chờn
            const t = i / ac.sampleRate;
            data[i] = (Math.random() * 2 - 1) * 0.5 * gate + 0.16 * Math.sign(Math.sin(2 * Math.PI * 100 * t)) + (Math.random() < 0.0004 ? 0.9 : 0);
          }
          const source = ac.createBufferSource(), band = ac.createBiquadFilter(), gain = ac.createGain();
          source.buffer = buf;
          source.loop = true;
          band.type = "bandpass";
          band.frequency.value = 2100;
          band.Q.value = 0.5;
          gain.gain.value = 0;
          source.connect(band).connect(gain).connect(out(ac));
          source.start();
          tv = { gain, ac };
        }
        tv.gain.gain.cancelScheduledValues(now);
        tv.gain.gain.setTargetAtTime(0.03 * near * near, now, 0.12);
        tv.gain.gain.setTargetAtTime(0, now + 0.4, 0.12);
      } catch (_) { tv = null; }
    },
    /** Đồ trang trí trên cây thông khẽ chạm nhau. */
    ornaments() {
      noise((bus) => { for (let i = 0; i < 5; i++) bell(bus, [1760, 2093, 2349, 2637, 3136][Math.floor(rand(0, 5))], i * rand(0.09, 0.17), 0.01, 0.8); }, 2000);
    },
    /** Cú đêm gọi từ xa. */
    owl() {
      noise((bus) => [[0, 0.2], [0.34, 0.14], [0.56, 0.5]].forEach(([at, dur]) => ping(bus, 372, dur, { at, gain: 0.02, slideTo: 338 })), 1600);
    },
    /** Chim nhỏ líu ríu ban ngày. */
    chirp() {
      noise((bus) => { const f = rand(2600, 3400); for (let i = 0; i < 3 + Math.floor(rand(0, 3)); i++) ping(bus, f * rand(0.94, 1.08), 0.07, { at: i * 0.12, gain: 0.011, slideTo: f * rand(1.15, 1.4) }); }, 1200);
    }
  };
}
