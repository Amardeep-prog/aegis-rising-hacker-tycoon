/* ===== Aegis Rising :: Particle Background ===== */
(function () {
  const canvas = document.getElementById('sparkCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];
  const COUNT = 60;

  function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  window.addEventListener('resize', resize);
  resize();

  function makeParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.6 + 0.4,
      speedY: Math.random() * 0.15 + 0.03,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.03 + 0.01,
      hue: Math.random() < 0.75 ? 45 : 350
    };
  }
  for (let i = 0; i < COUNT; i++) particles.push(makeParticle());

  function loop() {
    ctx.clearRect(0, 0, W, H);
    const grad = ctx.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, Math.max(W, H) * 0.9);
    grad.addColorStop(0, 'rgba(47,95,179,0.06)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    particles.forEach(p => {
      p.y += p.speedY;
      p.twinkle += p.twinkleSpeed;
      if (p.y > H) { Object.assign(p, makeParticle(), { y: -5 }); }
      const alpha = (Math.sin(p.twinkle) * 0.5 + 0.5) * 0.85;
      ctx.beginPath();
      ctx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${alpha})`;
      ctx.shadowColor = `hsla(${p.hue}, 100%, 65%, ${alpha})`;
      ctx.shadowBlur = 5;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(loop);
  }
  loop();
})();
