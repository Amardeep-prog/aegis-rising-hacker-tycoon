/* ===== Aegis Rising :: Synthesized Sound Engine ===== */
const SFX = (() => {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gainPeak = 0.12, delay = 0) {
    if (!enabled) return;
    try {
      const c = getCtx();
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, c.currentTime + delay);
      gain.gain.setValueAtTime(0, c.currentTime + delay);
      gain.gain.linearRampToValueAtTime(gainPeak, c.currentTime + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(c.currentTime + delay);
      osc.stop(c.currentTime + delay + dur + 0.05);
    } catch (e) {}
  }

  return {
    setEnabled(v) { enabled = v; },
    isEnabled() { return enabled; },
    click() { tone(700, 0.05, 'triangle', 0.08); },
    coin() { tone(988, 0.08, 'square', 0.05); tone(1318, 0.1, 'square', 0.05, 0.05); },
    buy() { tone(523.25, 0.1, 'triangle', 0.14, 0); tone(659.25, 0.14, 'triangle', 0.14, 0.07); },
    unlock() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.22, 'triangle', 0.15, i * 0.09));
    },
    error() { tone(180, 0.18, 'sawtooth', 0.1); },
    milestone() {
      [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.3, 'triangle', 0.16, i * 0.1));
    }
  };
})();
