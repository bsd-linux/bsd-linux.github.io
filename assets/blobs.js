// Drifting blobs: steady speed, heading wanders randomly, bounces off the edges.
// window.Blobs: speed(mult) ramps the pace; edges() sends them to the screen edges; drift() resumes.
(() => {
  const layer = document.querySelector('.blobs');
  if (!layer) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BASE = 48; // px per second
  let mult = 1, want = 1, mode = 'drift';
  const W = () => innerWidth, H = () => innerHeight;
  const blobs = [...layer.children].map((el) => {
    const s = el.offsetWidth;
    return { el, s, x: Math.random() * (W() - s / 2) - s / 4, y: Math.random() * (H() - s / 2) - s / 4,
             a: Math.random() * Math.PI * 2, tx: 0, ty: 0 };
  });
  const place = (b) => { b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`; };
  blobs.forEach(place);

  window.Blobs = {
    speed(m) { want = m; },
    edges() {
      // push each blob mostly off-screen, hugging a different edge/corner
      const spots = [[0, 0], [1, 1], [1, 0], [0, 1]];
      blobs.forEach((b, i) => {
        const [cx, cy] = spots[i % spots.length];
        b.tx = cx * W() - b.s / 2 + (cx ? b.s * 0.12 : -b.s * 0.12);
        b.ty = cy * H() - b.s / 2 + (cy ? b.s * 0.12 : -b.s * 0.12);
      });
      mode = 'edges';
    },
    drift() { mode = 'drift'; want = 1; },
  };
  if (still) { window.Blobs.edges = () => {}; return; }

  let last = performance.now();
  const step = (now) => {
    const dt = Math.min((now - last) / 1000, 0.1); last = now;
    mult += (want - mult) * Math.min(1, dt * 2);
    for (const b of blobs) {
      if (mode === 'edges') {
        const k = Math.min(1, dt * 1.6);
        b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k;
      } else {
        b.a += (Math.random() - 0.5) * 1.4 * dt;
        const v = BASE * mult;
        b.x += Math.cos(b.a) * v * dt; b.y += Math.sin(b.a) * v * dt;
        const minX = -b.s / 2, maxX = W() - b.s / 2, minY = -b.s / 2, maxY = H() - b.s / 2;
        if (b.x < minX || b.x > maxX) { b.a = Math.PI - b.a; b.x = Math.max(minX, Math.min(maxX, b.x)); }
        if (b.y < minY || b.y > maxY) { b.a = -b.a; b.y = Math.max(minY, Math.min(maxY, b.y)); }
      }
      place(b);
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
})();
