// Synthesised WebAudio sound for Gobble Run v2. One job: every gobble,
// jump, pickup, stumble and warning, made with oscillators only — no
// audio files, no network. v2 adds golden-corn and near-miss chimes.

export function createSound() {
  let audio = null;
  let muted = false;
  let hum = null;

  function ensure() {
    if (!audio) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      audio = new AudioContext();
    }
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function gobble() {
    // Two quick low blips: the turkey's signature.
    tone(220, 0.09, 'square', 0.12, 160);
    setTimeout(() => tone(200, 0.09, 'square', 0.12, 140), 110);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      if (muted) this.stopHum();
      return muted;
    },
    startHum() {
      if (muted) return;
      const ctx = ensure();
      if (!ctx || hum) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 55;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      hum = { osc, gain };
    },
    stopHum() {
      if (!hum) return;
      try {
        hum.osc.stop();
      } catch (e) {
        void e;
      }
      hum = null;
    },
    jump() {
      tone(320, 0.16, 'sine', 0.14, 620);
    },
    dash() {
      tone(500, 0.18, 'sawtooth', 0.1, 900);
    },
    pickup() {
      tone(660, 0.09, 'sine', 0.14, 880);
      setTimeout(() => tone(880, 0.1, 'sine', 0.12), 70);
    },
    golden() {
      tone(660, 0.09, 'sine', 0.14, 880);
      setTimeout(() => tone(880, 0.09, 'sine', 0.14), 70);
      setTimeout(() => tone(1320, 0.14, 'sine', 0.14), 140);
    },
    nearMiss() {
      tone(990, 0.07, 'sine', 0.1, 1180);
    },
    stumble() {
      tone(180, 0.25, 'sawtooth', 0.16, 70);
      gobble();
    },
    hide() {
      tone(440, 0.2, 'sine', 0.08, 330);
    },
    farmerClose() {
      tone(140, 0.3, 'sawtooth', 0.14, 110);
      setTimeout(() => tone(140, 0.3, 'sawtooth', 0.14, 110), 320);
    },
    stageClear() {
      tone(523, 0.12, 'sine', 0.14);
      setTimeout(() => tone(659, 0.12, 'sine', 0.14), 120);
      setTimeout(() => tone(784, 0.2, 'sine', 0.14), 240);
    },
    escape() {
      tone(523, 0.15, 'sine', 0.16);
      setTimeout(() => tone(659, 0.15, 'sine', 0.16), 140);
      setTimeout(() => tone(784, 0.15, 'sine', 0.16), 280);
      setTimeout(() => tone(1046, 0.3, 'sine', 0.16), 420);
    },
    caught() {
      tone(330, 0.3, 'sawtooth', 0.14, 165);
      setTimeout(() => tone(220, 0.5, 'sawtooth', 0.14, 110), 300);
    },
  };
}
