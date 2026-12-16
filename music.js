/* Background music: your mp3 if set in config.js, otherwise a soft built-in melody. */
const Music = (() => {
  let audio, ctx, gain, timer, step = 0;
  const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 880, 739.99, 440, 523.25, 659.25, 523.25, 493.88, 587.33, 783.99, 587.33];
  function tick() {
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = notes[step++ % notes.length];
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.08, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.4);
    o.connect(g).connect(gain);
    o.start(t);
    o.stop(t + 2.5);
  }
  return {
    play() {
      if (WEDDING.music) {
        audio = audio || Object.assign(new Audio(WEDDING.music), { loop: true });
        audio.play().catch(() => {});
        return;
      }
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        gain = ctx.createGain();
        gain.connect(ctx.destination);
      }
      ctx.resume();
      clearInterval(timer);
      timer = setInterval(tick, 700);
    },
    pause() {
      if (audio) audio.pause();
      clearInterval(timer);
      if (ctx) ctx.suspend();
    },
  };
})();
