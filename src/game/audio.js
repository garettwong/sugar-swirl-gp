/**
 * Procedural Web Audio API sound engine & cheerful dessert chiptune BGM.
 * Unlocks cleanly on first user gesture.
 */
export function createAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let sfxGain = null;
  let bgmGain = null;
  let engineOsc = null;
  let engineFilter = null;
  let engineGain = null;
  let driftOsc = null;
  let driftGain = null;
  let muted = false;
  let musicEnabled = true;
  let bgmTimer = null;
  let bgmStep = 0;

  const melody = [
    523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
    523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 0,
    587.33, 698.46, 880.0, 698.46, 1046.5, 880.0, 783.99, 659.25,
    698.46, 783.99, 880.0, 987.77, 1046.5, 0, 783.99, 0,
  ];
  const bass = [
    261.63, 0, 329.63, 0, 261.63, 0, 392.0, 0,
    220.0, 0, 261.63, 0, 246.94, 0, 196.0, 0,
    293.66, 0, 349.23, 0, 261.63, 0, 329.63, 0,
    293.66, 0, 392.0, 0, 261.63, 0, 261.63, 0,
  ];

  function unlock() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.45;
    masterGain.connect(ctx.destination);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.72;
    sfxGain.connect(masterGain);

    bgmGain = ctx.createGain();
    bgmGain.gain.value = musicEnabled ? 0.24 : 0;
    bgmGain.connect(masterGain);

    // Bubbly cute engine purr
    engineOsc = ctx.createOscillator();
    engineOsc.type = 'triangle';
    engineOsc.frequency.value = 72;
    engineFilter = ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 340;
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engineOsc.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(sfxGain);
    engineOsc.start();

    // Soft drift sizzle oscillator
    driftOsc = ctx.createOscillator();
    driftOsc.type = 'sawtooth';
    driftOsc.frequency.value = 260;
    const dFilter = ctx.createBiquadFilter();
    dFilter.type = 'bandpass';
    dFilter.frequency.value = 920;
    dFilter.Q.value = 2.0;
    driftGain = ctx.createGain();
    driftGain.gain.value = 0;
    driftOsc.connect(dFilter);
    dFilter.connect(driftGain);
    driftGain.connect(sfxGain);
    driftOsc.start();

    startBgmLoop();
  }

  function startBgmLoop() {
    if (bgmTimer) return;
    bgmTimer = window.setInterval(() => {
      if (!ctx || ctx.state !== 'running' || muted || !musicEnabled) return;
      const now = ctx.currentTime;
      const note = melody[bgmStep % melody.length];
      if (note > 0) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g);
        g.connect(bgmGain);
        osc.start(now);
        osc.stop(now + 0.18);
      }
      const bNote = bass[bgmStep % bass.length];
      if (bNote > 0) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(bNote, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.15, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(g);
        g.connect(bgmGain);
        osc.start(now);
        osc.stop(now + 0.24);
      }
      bgmStep++;
    }, 180);
  }

  function playTone(freq0, freq1, duration, type = 'sine', gainVal = 0.25) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq0, now);
    if (freq1 !== freq0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq1), now + duration);
    }
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    unlock,
    setMuted(m) {
      muted = m;
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.45, ctx.currentTime, 0.04);
      }
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      this.setMuted(!muted);
      return muted;
    },
    setMusicEnabled(enabled) {
      musicEnabled = enabled;
      if (bgmGain && ctx) {
        bgmGain.gain.setTargetAtTime(musicEnabled ? 0.24 : 0, ctx.currentTime, 0.06);
      }
    },
    isMusicEnabled() {
      return musicEnabled;
    },
    updateContinuous(speedRatio, drifting, driftLevel, boosting, activeRace) {
      if (!ctx || !engineOsc || !engineGain) return;
      const now = ctx.currentTime;
      if (!activeRace || muted) {
        engineGain.gain.setTargetAtTime(0, now, 0.08);
        driftGain.gain.setTargetAtTime(0, now, 0.06);
        return;
      }
      const targetFreq = 68 + speedRatio * 145 + (boosting ? 65 : 0);
      engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
      engineFilter.frequency.setTargetAtTime(280 + speedRatio * 680 + (boosting ? 500 : 0), now, 0.08);
      engineGain.gain.setTargetAtTime(0.06 + speedRatio * 0.14, now, 0.06);

      if (drifting && speedRatio > 0.28) {
        driftOsc.frequency.setTargetAtTime(230 + driftLevel * 95, now, 0.05);
        driftGain.gain.setTargetAtTime(0.055 + driftLevel * 0.025, now, 0.05);
      } else {
        driftGain.gain.setTargetAtTime(0, now, 0.05);
      }
    },
    playCountdown(isGo = false) {
      if (isGo) {
        playTone(523.25, 1046.5, 0.28, 'triangle', 0.3);
        setTimeout(() => playTone(783.99, 1046.5, 0.24, 'sine', 0.24), 40);
      } else {
        playTone(440, 440, 0.18, 'triangle', 0.24);
      }
    },
    playBoing() {
      playTone(170, 420, 0.2, 'sine', 0.28);
      setTimeout(() => playTone(380, 220, 0.14, 'triangle', 0.14), 55);
    },
    playStar() {
      playTone(783.99, 987.77, 0.1, 'sine', 0.22);
      setTimeout(() => playTone(1046.5, 1318.5, 0.16, 'sine', 0.22), 65);
    },
    playBoost() {
      playTone(260, 880, 0.34, 'sawtooth', 0.18);
      playTone(520, 1200, 0.32, 'triangle', 0.22);
    },
    playJam() {
      playTone(220, 85, 0.24, 'sawtooth', 0.18);
    },
    playLap(finalLap = false) {
      const notes = finalLap ? [587.33, 739.99, 880, 1174.66] : [523.25, 659.25, 783.99];
      notes.forEach((n, i) => {
        setTimeout(() => playTone(n, n * 1.01, 0.18, 'triangle', 0.24), i * 85);
      });
    },
    playFinish(won = true) {
      const notes = won
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : [440, 523.25, 659.25, 783.99];
      notes.forEach((n, i) => {
        setTimeout(() => playTone(n, n, 0.28, 'triangle', 0.26), i * 110);
      });
    },
    playClick() {
      playTone(620, 820, 0.08, 'sine', 0.16);
    },
  };
}
