/* Hero: living PCB traces — yellow signals (Xeno Minds) and pink signals (Chotto Surprise) */
{
const cv = document.getElementById("trace");
if (cv) {
  const ctx = cv.getContext("2d"), reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let W, H, dpr, paths = [], pulses = [], mouse = { x: -999, y: -999 }, running = true, raf;
  const G = 28;
  function build() {
    dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paths = []; pulses = [];
    const n = Math.round(W * H / 26000) + 10;
    for (let i = 0; i < n; i++) {
      let x = Math.round(Math.random() * W / G) * G, y = Math.round(Math.random() * H / G) * G;
      const pts = [[x, y]], seg = 3 + (Math.random() * 5 | 0);
      let dir = Math.random() < .5 ? [1, 0] : [0, 1]; if (Math.random() < .5) dir = dir.map(v => -v);
      for (let s = 0; s < seg; s++) {
        const len = G * (2 + (Math.random() * 6 | 0)); x += dir[0] * len; y += dir[1] * len; pts.push([x, y]);
        const r = Math.random(); // turn 45° or 90°
        if (r < .45) dir = [dir[0] || (Math.random() < .5 ? 1 : -1), dir[1] || (Math.random() < .5 ? 1 : -1)];
        else if (r < .8) dir = dir[0] && dir[1] ? (Math.random() < .5 ? [dir[0], 0] : [0, dir[1]]) : [dir[1], dir[0]];
        const l = Math.hypot(...dir); dir = dir.map(v => v / l);
      }
      let L = 0; const segs = []; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); segs.push(d); L += d; }
      paths.push({ pts, segs, L, pink: pts[0][0] > W * .55 });
    }
    for (let i = 0; i < Math.min(paths.length, 36); i++) pulses.push({ p: paths[i * 7 % paths.length], t: Math.random(), v: .0015 + Math.random() * .003 });
  }
  function at(path, t) {
    let d = t * path.L;
    for (let k = 0; k < path.segs.length; k++) { if (d <= path.segs[k]) { const a = path.pts[k], b = path.pts[k + 1], f = d / path.segs[k]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; } d -= path.segs[k]; }
    return path.pts[path.pts.length - 1];
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1.6; ctx.lineJoin = "round";
    for (const p of paths) {
      ctx.strokeStyle = p.pink ? "rgba(255,93,143,.16)" : "rgba(255,212,0,.13)";
      ctx.beginPath(); p.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
      for (const e of [p.pts[0], p.pts[p.pts.length - 1]]) { // pads
        const near = Math.hypot(e[0] - mouse.x, e[1] - mouse.y) < 120;
        ctx.fillStyle = near ? (p.pink ? "#ff5d8f" : "#ffd400") : "rgba(255,255,255,.12)";
        ctx.beginPath(); ctx.arc(e[0], e[1], near ? 4.5 : 3.2, 0, 7); ctx.fill();
      }
    }
    for (const u of pulses) {
      if (!reduce) { u.t += u.v; if (u.t > 1) { u.t = 0; u.p = paths[Math.random() * paths.length | 0]; } }
      const [x, y] = at(u.p, u.t), c = u.p.pink ? "255,93,143" : "255,212,0";
      const g = ctx.createRadialGradient(x, y, 0, x, y, 16); g.addColorStop(0, `rgba(${c},.95)`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(${c},.55)`; ctx.lineWidth = 2; ctx.beginPath(); // short trail
      for (let k = 0; k <= 6; k++) { const q = at(u.p, Math.max(0, u.t - k * .006)); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.lineWidth = 1.6;
    }
    if (running && !reduce) raf = requestAnimationFrame(draw);
  }
  addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; if (reduce) draw(); }, { passive: true });
  const ro = new ResizeObserver(() => { build(); if (reduce) draw(); }); ro.observe(cv);
  const vis = new IntersectionObserver(([e]) => { running = e.isIntersecting; cancelAnimationFrame(raf); if (running) draw(); }); vis.observe(cv);
  build(); draw();
}
}
