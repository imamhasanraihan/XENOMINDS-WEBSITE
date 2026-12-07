/* Chotto Surprise design studio — geometry core (no dependencies).
   Fields (Float32 coverage 0..1 on a pixel grid) → contours (marching squares) → simplified polygons
   with holes → triangulated, watertight extrusions → binary STL / multi-colour 3MF (zip).
   Works in the browser (window.XGeo) and in Node (module.exports) so it can be tested. */
(function (root) {
"use strict";

/* ---------- exact Euclidean distance transform (Felzenszwalb) ---------- */
const INF = 1e20;
function edt1d(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = INF;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
}
/* distance (px) from every cell to the nearest cell where inside(i) is true */
function distanceTo(W, H, inside) {
  const g = new Float64Array(W * H), n = Math.max(W, H);
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let i = 0; i < W * H; i++) g[i] = inside(i) ? 0 : INF;
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = g[y * W + x]; edt1d(f, H, d, v, z); for (let y = 0; y < H; y++) g[y * W + x] = d[y]; }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = g[y * W + x]; edt1d(f, W, d, v, z); for (let x = 0; x < W; x++) g[y * W + x] = Math.sqrt(d[x]); }
  return g;
}
/* grow a coverage field outward by r px (round corners), result is coverage */
function dilate(field, W, H, r) {
  const dist = distanceTo(W, H, i => field[i] >= 0.5), out = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) out[i] = Math.max(field[i], Math.min(1, Math.max(0, r - dist[i] + 0.5)));
  return out;
}
/* shrink a coverage field inward by r px */
function erode(field, W, H, r) {
  const dist = distanceTo(W, H, i => field[i] < 0.5), out = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) out[i] = Math.min(field[i], Math.min(1, Math.max(0, dist[i] - r + 0.5)));
  return out;
}

/* ---------- marching squares → closed loops (pixel coordinates) ---------- */
function contours(field, W, H, iso = 0.5) {
  const pt = new Map(); // edge id -> [x, y]
  const segs = [];      // pairs of edge ids
  const val = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : field[y * W + x];
  const lerp = (v1, v2) => { const d = v2 - v1; return d === 0 ? 0.5 : Math.min(1, Math.max(0, (iso - v1) / d)); };
  // edges: horizontal H(x,y) between (x,y)-(x+1,y); vertical V(x,y) between (x,y)-(x,y+1); grid padded by 1
  const Wp = W + 2;
  const hid = (x, y) => ((y + 1) * Wp + (x + 1)) * 2, vid = (x, y) => ((y + 1) * Wp + (x + 1)) * 2 + 1;
  for (let y = -1; y < H; y++) for (let x = -1; x < W; x++) {
    const a = val(x, y), b = val(x + 1, y), c = val(x + 1, y + 1), d = val(x, y + 1);
    const idx = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0);
    if (idx === 0 || idx === 15) continue;
    const T = () => { const k = hid(x, y); if (!pt.has(k)) pt.set(k, [x + lerp(a, b), y]); return k; };
    const B = () => { const k = hid(x, y + 1); if (!pt.has(k)) pt.set(k, [x + lerp(d, c), y + 1]); return k; };
    const L = () => { const k = vid(x, y); if (!pt.has(k)) pt.set(k, [x, y + lerp(a, d)]); return k; };
    const R = () => { const k = vid(x + 1, y); if (!pt.has(k)) pt.set(k, [x + 1, y + lerp(b, c)]); return k; };
    const center = (a + b + c + d) / 4 > iso;
    switch (idx) {
      case 1: segs.push(L(), B()); break; case 2: segs.push(B(), R()); break; case 3: segs.push(L(), R()); break;
      case 4: segs.push(T(), R()); break;
      case 5: if (center) segs.push(T(), L(), R(), B()); else segs.push(T(), R(), L(), B()); break;
      case 6: segs.push(T(), B()); break; case 7: segs.push(T(), L()); break; case 8: segs.push(T(), L()); break;
      case 9: segs.push(T(), B()); break;
      case 10: if (center) segs.push(T(), R(), L(), B()); else segs.push(T(), L(), B(), R()); break;
      case 11: segs.push(T(), R()); break; case 12: segs.push(L(), R()); break; case 13: segs.push(R(), B()); break; case 14: segs.push(L(), B()); break;
    }
  }
  // stitch: every edge point is shared by exactly two segments
  const adj = new Map();
  for (let s = 0; s < segs.length; s += 2) {
    for (const [p, q] of [[segs[s], segs[s + 1]], [segs[s + 1], segs[s]]]) { let l = adj.get(p); if (!l) adj.set(p, l = []); l.push(q); }
  }
  const used = new Set(), loops = [];
  const key = (p, q) => p < q ? p + "_" + q : q + "_" + p;
  for (const [start, nbrs] of adj) {
    for (const first of nbrs) {
      if (used.has(key(start, first))) continue;
      const loop = [start]; let prev = start, cur = first; used.add(key(start, first));
      let guard = 0;
      while (cur !== start && guard++ < 1e7) {
        loop.push(cur);
        const l = adj.get(cur); let nxt = l[0] === prev ? l[1] : l[0];
        if (l.length > 2) { nxt = l.find(n => n !== prev && !used.has(key(cur, n))); if (nxt === undefined) break; }
        if (nxt === undefined) break;
        used.add(key(cur, nxt)); prev = cur; cur = nxt;
      }
      if (loop.length >= 3) loops.push(loop.map(k => pt.get(k)));
    }
  }
  return loops;
}

/* ---------- polygon helpers ---------- */
function area(r) { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return s / 2; } // >0 = CCW (y up)
function simplify(r, tol) { // Douglas-Peucker on a closed ring
  if (r.length < 8) return r;
  let far = 0, fd = -1; for (let i = 1; i < r.length; i++) { const d = (r[i][0] - r[0][0]) ** 2 + (r[i][1] - r[0][1]) ** 2; if (d > fd) { fd = d; far = i; } }
  const dp = (pts) => {
    const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]], t2 = tol * tol;
    while (st.length) { const [a, b] = st.pop(); let mi = -1, md = t2; const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
      for (let i = a + 1; i < b; i++) { const [px, py] = pts[i]; let d; if (L === 0) d = (px - ax) ** 2 + (py - ay) ** 2; else { const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)); d = (ax + t * dx - px) ** 2 + (ay + t * dy - py) ** 2; } if (d > md) { md = d; mi = i; } }
      if (mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
    return pts.filter((_, i) => keep[i]);
  };
  const a = dp(r.slice(0, far + 1)), b = dp(r.slice(far).concat([r[0]]));
  const out = a.concat(b.slice(1, -1));
  return out.length >= 3 ? out : r;
}
function pointIn(pt, r) { let inside = false; const [x, y] = pt; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside; } return inside; }
function bbox(r) { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, y] of r) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return [a, b, c, d]; }

/* field → polygons in mm: [{outer, holes}], outer CCW, holes CW (y up)
   px→mm: x = (px - ox) / ppm, y = (oy - py) / ppm */
function fieldToPolys(field, W, H, ppm, ox = 0, oy = 0, opt = {}) {
  const tol = opt.tol ?? 0.35, minArea = (opt.minArea ?? 0.15) * ppm * ppm;
  let loops = contours(field, W, H).map(l => simplify(l, tol)).filter(l => l.length >= 3 && Math.abs(area(l)) >= minArea);
  loops = loops.map(l => l.map(([x, y]) => [(x - ox) / ppm, (oy - y) / ppm]));
  // nesting depth decides outer/hole
  const info = loops.map(l => ({ r: l, bb: bbox(l), a: Math.abs(area(l)), depth: 0, parent: -1 }));
  info.forEach((A, i) => {
    let best = -1, bestA = Infinity;
    info.forEach((Bo, j) => { if (i === j || Bo.a <= A.a) return; const [a0, b0, a1, b1] = Bo.bb; const p = A.r[0];
      if (p[0] < a0 || p[0] > a1 || p[1] < b0 || p[1] > b1) return; if (pointIn(p, Bo.r)) { A.depth++; if (Bo.a < bestA) { bestA = Bo.a; best = j; } } });
    A.parent = best;
  });
  const polys = [], map = new Map();
  info.forEach((A, i) => { if (A.depth % 2 === 0) { const r = area(A.r) > 0 ? A.r : A.r.slice().reverse(); map.set(i, polys.length); polys.push({ outer: r, holes: [] }); } });
  info.forEach(A => { if (A.depth % 2 === 1 && map.has(A.parent)) { const r = area(A.r) < 0 ? A.r : A.r.slice().reverse(); polys[map.get(A.parent)].holes.push(r); } });
  return polys;
}

/* ---------- earcut (port of mapbox/earcut, ISC licence) ---------- */
function earcut(data, holeIndices, dim = 2) {
  const hasHoles = holeIndices && holeIndices.length, outerLen = hasHoles ? holeIndices[0] * dim : data.length;
  let outerNode = linkedList(data, 0, outerLen, dim, true); const triangles = [];
  if (!outerNode || outerNode.next === outerNode.prev) return triangles;
  let minX, minY, invSize;
  if (hasHoles) outerNode = eliminateHoles(data, holeIndices, outerNode, dim);
  if (data.length > 80 * dim) {
    minX = data[0]; minY = data[1]; let maxX = minX, maxY = minY;
    for (let i = dim; i < outerLen; i += dim) { const x = data[i], y = data[i + 1]; if (x < minX) minX = x; if (y < minY) minY = y; if (x > maxX) maxX = x; if (y > maxY) maxY = y; }
    invSize = Math.max(maxX - minX, maxY - minY); invSize = invSize !== 0 ? 32767 / invSize : 0;
  }
  earcutLinked(outerNode, triangles, dim, minX, minY, invSize, 0);
  return triangles;
}
function linkedList(data, start, end, dim, clockwise) {
  let last;
  if (clockwise === (signedArea(data, start, end, dim) > 0)) { for (let i = start; i < end; i += dim) last = insertNode(i / dim | 0, data[i], data[i + 1], last); }
  else { for (let i = end - dim; i >= start; i -= dim) last = insertNode(i / dim | 0, data[i], data[i + 1], last); }
  if (last && equals(last, last.next)) { removeNode(last); last = last.next; }
  return last;
}
function filterPoints(start, end) {
  if (!start) return start; if (!end) end = start;
  let p = start, again;
  do { again = false;
    if (!p.steiner && (equals(p, p.next) || triArea(p.prev, p, p.next) === 0)) { removeNode(p); p = end = p.prev; if (p === p.next) break; again = true; }
    else p = p.next;
  } while (again || p !== end);
  return end;
}
function earcutLinked(ear, triangles, dim, minX, minY, invSize, pass) {
  if (!ear) return;
  if (!pass && invSize) indexCurve(ear, minX, minY, invSize);
  let stop = ear;
  while (ear.prev !== ear.next) {
    const prev = ear.prev, next = ear.next;
    if (invSize ? isEarHashed(ear, minX, minY, invSize) : isEar(ear)) {
      triangles.push(prev.i, ear.i, next.i); removeNode(ear); ear = next.next; stop = next.next; continue;
    }
    ear = next;
    if (ear === stop) {
      if (!pass) earcutLinked(filterPoints(ear), triangles, dim, minX, minY, invSize, 1);
      else if (pass === 1) { ear = cureLocalIntersections(filterPoints(ear), triangles); earcutLinked(ear, triangles, dim, minX, minY, invSize, 2); }
      else if (pass === 2) splitEarcut(ear, triangles, dim, minX, minY, invSize);
      break;
    }
  }
}
function isEar(ear) {
  const a = ear.prev, b = ear, c = ear.next;
  if (triArea(a, b, c) >= 0) return false;
  const ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y;
  const x0 = Math.min(ax, bx, cx), y0 = Math.min(ay, by, cy), x1 = Math.max(ax, bx, cx), y1 = Math.max(ay, by, cy);
  let p = c.next;
  while (p !== a) { if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && triArea(p.prev, p, p.next) >= 0) return false; p = p.next; }
  return true;
}
function isEarHashed(ear, minX, minY, invSize) {
  const a = ear.prev, b = ear, c = ear.next;
  if (triArea(a, b, c) >= 0) return false;
  const ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y;
  const x0 = Math.min(ax, bx, cx), y0 = Math.min(ay, by, cy), x1 = Math.max(ax, bx, cx), y1 = Math.max(ay, by, cy);
  const minZ = zOrder(x0, y0, minX, minY, invSize), maxZ = zOrder(x1, y1, minX, minY, invSize);
  let p = ear.prevZ, n = ear.nextZ;
  const bad = q => q !== a && q !== c && q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1 && pointInTriangle(ax, ay, bx, by, cx, cy, q.x, q.y) && triArea(q.prev, q, q.next) >= 0;
  while (p && p.z >= minZ && n && n.z <= maxZ) { if (bad(p)) return false; p = p.prevZ; if (bad(n)) return false; n = n.nextZ; }
  while (p && p.z >= minZ) { if (bad(p)) return false; p = p.prevZ; }
  while (n && n.z <= maxZ) { if (bad(n)) return false; n = n.nextZ; }
  return true;
}
function cureLocalIntersections(start, triangles) {
  let p = start;
  do { const a = p.prev, b = p.next.next;
    if (!equals(a, b) && intersects(a, p, p.next, b) && locallyInside(a, b) && locallyInside(b, a)) { triangles.push(a.i, p.i, b.i); removeNode(p); removeNode(p.next); p = start = b; }
    p = p.next;
  } while (p !== start);
  return filterPoints(p);
}
function splitEarcut(start, triangles, dim, minX, minY, invSize) {
  let a = start;
  do { let b = a.next.next;
    while (b !== a.prev) {
      if (a.i !== b.i && isValidDiagonal(a, b)) {
        let c = splitPolygon(a, b); a = filterPoints(a, a.next); c = filterPoints(c, c.next);
        earcutLinked(a, triangles, dim, minX, minY, invSize, 0); earcutLinked(c, triangles, dim, minX, minY, invSize, 0); return;
      }
      b = b.next;
    }
    a = a.next;
  } while (a !== start);
}
function eliminateHoles(data, holeIndices, outerNode, dim) {
  const queue = [];
  for (let i = 0, len = holeIndices.length; i < len; i++) {
    const start = holeIndices[i] * dim, end = i < len - 1 ? holeIndices[i + 1] * dim : data.length;
    const list = linkedList(data, start, end, dim, false); if (!list) continue;
    if (list === list.next) list.steiner = true; queue.push(getLeftmost(list));
  }
  queue.sort((a, b) => a.x - b.x || a.y - b.y);
  for (const q of queue) outerNode = eliminateHole(q, outerNode);
  return outerNode;
}
function eliminateHole(hole, outerNode) {
  const bridge = findHoleBridge(hole, outerNode); if (!bridge) return outerNode;
  const bridgeReverse = splitPolygon(bridge, hole); filterPoints(bridgeReverse, bridgeReverse.next);
  return filterPoints(bridge, bridge.next);
}
function findHoleBridge(hole, outerNode) {
  let p = outerNode; const hx = hole.x, hy = hole.y; let qx = -Infinity, m;
  do {
    if (hy <= p.y && hy >= p.next.y && p.next.y !== p.y) {
      const x = p.x + (hy - p.y) * (p.next.x - p.x) / (p.next.y - p.y);
      if (x <= hx && x > qx) { qx = x; m = p.x < p.next.x ? p : p.next; if (x === hx) return m; }
    }
    p = p.next;
  } while (p !== outerNode);
  if (!m) return null;
  const stop = m, mx = m.x, my = m.y; let tanMin = Infinity; p = m;
  do {
    if (hx >= p.x && p.x >= mx && hx !== p.x && pointInTriangle(hy < my ? hx : qx, hy, mx, my, hy < my ? qx : hx, hy, p.x, p.y)) {
      const tan = Math.abs(hy - p.y) / (hx - p.x);
      if (locallyInside(p, hole) && (tan < tanMin || (tan === tanMin && (p.x > m.x || (p.x === m.x && sectorContainsSector(m, p)))))) { m = p; tanMin = tan; }
    }
    p = p.next;
  } while (p !== stop);
  return m;
}
function sectorContainsSector(m, p) { return triArea(m.prev, m, p.prev) < 0 && triArea(p.next, m, m.next) < 0; }
function indexCurve(start, minX, minY, invSize) {
  let p = start;
  do { if (p.z === 0) p.z = zOrder(p.x, p.y, minX, minY, invSize); p.prevZ = p.prev; p.nextZ = p.next; p = p.next; } while (p !== start);
  p.prevZ.nextZ = null; p.prevZ = null; sortLinked(p);
}
function sortLinked(list) {
  let numMerges, inSize = 1;
  do {
    let p = list, e, tail = null; list = null; numMerges = 0;
    while (p) {
      numMerges++; let q = p, pSize = 0;
      for (let i = 0; i < inSize; i++) { pSize++; q = q.nextZ; if (!q) break; }
      let qSize = inSize;
      while (pSize > 0 || (qSize > 0 && q)) {
        if (pSize !== 0 && (qSize === 0 || !q || p.z <= q.z)) { e = p; p = p.nextZ; pSize--; } else { e = q; q = q.nextZ; qSize--; }
        if (tail) tail.nextZ = e; else list = e; e.prevZ = tail; tail = e;
      }
      p = q;
    }
    tail.nextZ = null; inSize *= 2;
  } while (numMerges > 1);
  return list;
}
function zOrder(x, y, minX, minY, invSize) {
  x = (x - minX) * invSize | 0; y = (y - minY) * invSize | 0;
  x = (x | (x << 8)) & 0x00FF00FF; x = (x | (x << 4)) & 0x0F0F0F0F; x = (x | (x << 2)) & 0x33333333; x = (x | (x << 1)) & 0x55555555;
  y = (y | (y << 8)) & 0x00FF00FF; y = (y | (y << 4)) & 0x0F0F0F0F; y = (y | (y << 2)) & 0x33333333; y = (y | (y << 1)) & 0x55555555;
  return x | (y << 1);
}
function getLeftmost(start) { let p = start, l = start; do { if (p.x < l.x || (p.x === l.x && p.y < l.y)) l = p; p = p.next; } while (p !== start); return l; }
function pointInTriangle(ax, ay, bx, by, cx, cy, px, py) { return (cx - px) * (ay - py) >= (ax - px) * (cy - py) && (ax - px) * (by - py) >= (bx - px) * (ay - py) && (bx - px) * (cy - py) >= (cx - px) * (by - py); }
function isValidDiagonal(a, b) {
  return a.next.i !== b.i && a.prev.i !== b.i && !intersectsPolygon(a, b) &&
    (locallyInside(a, b) && locallyInside(b, a) && middleInside(a, b) && (triArea(a.prev, a, b.prev) || triArea(a, b.prev, b)) ||
     equals(a, b) && triArea(a.prev, a, a.next) > 0 && triArea(b.prev, b, b.next) > 0);
}
function triArea(p, q, r) { return (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y); }
function equals(p1, p2) { return p1.x === p2.x && p1.y === p2.y; }
function intersects(p1, q1, p2, q2) {
  const o1 = sign(triArea(p1, q1, p2)), o2 = sign(triArea(p1, q1, q2)), o3 = sign(triArea(p2, q2, p1)), o4 = sign(triArea(p2, q2, q1));
  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && onSegment(p1, p2, q1)) return true; if (o2 === 0 && onSegment(p1, q2, q1)) return true;
  if (o3 === 0 && onSegment(p2, p1, q2)) return true; if (o4 === 0 && onSegment(p2, q1, q2)) return true;
  return false;
}
function onSegment(p, q, r) { return q.x <= Math.max(p.x, r.x) && q.x >= Math.min(p.x, r.x) && q.y <= Math.max(p.y, r.y) && q.y >= Math.min(p.y, r.y); }
function sign(n) { return n > 0 ? 1 : n < 0 ? -1 : 0; }
function intersectsPolygon(a, b) { let p = a; do { if (p.i !== a.i && p.next.i !== a.i && p.i !== b.i && p.next.i !== b.i && intersects(p, p.next, a, b)) return true; p = p.next; } while (p !== a); return false; }
function locallyInside(a, b) { return triArea(a.prev, a, a.next) < 0 ? triArea(a, b, a.next) >= 0 && triArea(a, a.prev, b) >= 0 : triArea(a, b, a.prev) < 0 || triArea(a, a.next, b) < 0; }
function middleInside(a, b) { let p = a, inside = false; const px = (a.x + b.x) / 2, py = (a.y + b.y) / 2; do { if (((p.y > py) !== (p.next.y > py)) && p.next.y !== p.y && (px < (p.next.x - p.x) * (py - p.y) / (p.next.y - p.y) + p.x)) inside = !inside; p = p.next; } while (p !== a); return inside; }
function splitPolygon(a, b) {
  const a2 = new Node(a.i, a.x, a.y), b2 = new Node(b.i, b.x, b.y), an = a.next, bp = b.prev;
  a.next = b; b.prev = a; a2.next = an; an.prev = a2; b2.next = a2; a2.prev = b2; bp.next = b2; b2.prev = bp; return b2;
}
function insertNode(i, x, y, last) { const p = new Node(i, x, y); if (!last) { p.prev = p; p.next = p; } else { p.next = last.next; p.prev = last; last.next.prev = p; last.next = p; } return p; }
function removeNode(p) { p.next.prev = p.prev; p.prev.next = p.next; if (p.prevZ) p.prevZ.nextZ = p.nextZ; if (p.nextZ) p.nextZ.prevZ = p.prevZ; }
function Node(i, x, y) { this.i = i; this.x = x; this.y = y; this.prev = null; this.next = null; this.z = 0; this.prevZ = null; this.nextZ = null; this.steiner = false; }
function signedArea(data, start, end, dim) { let sum = 0; for (let i = start, j = end - dim; i < end; i += dim) { sum += (data[j] - data[i]) * (data[i + 1] + data[j + 1]); j = i; } return sum; }

/* ---------- extrusion: polys → indexed, watertight mesh ---------- */
function extrude(polys, z0, z1) {
  const pos = [], idx = [];
  for (const { outer, holes } of polys) {
    const rings = [outer, ...holes], flat = [], holeIdx = [];
    let n = 0; for (const r of rings) { if (r !== outer) holeIdx.push(n); for (const [x, y] of r) { flat.push(x, y); n++; } }
    const base = pos.length / 3;
    for (let i = 0; i < n; i++) pos.push(flat[2 * i], flat[2 * i + 1], z1); // top ring vertices
    for (let i = 0; i < n; i++) pos.push(flat[2 * i], flat[2 * i + 1], z0); // bottom ring vertices
    const tri = earcut(flat, holeIdx);
    for (let t = 0; t < tri.length; t += 3) {
      let a = tri[t], b = tri[t + 1], c = tri[t + 2];
      const cz = (flat[2 * b] - flat[2 * a]) * (flat[2 * c + 1] - flat[2 * a + 1]) - (flat[2 * b + 1] - flat[2 * a + 1]) * (flat[2 * c] - flat[2 * a]);
      if (cz < 0) { const s = b; b = c; c = s; }
      idx.push(base + a, base + b, base + c);         // top faces up
      idx.push(base + n + a, base + n + c, base + n + b); // bottom faces down
    }
    let off = 0;
    for (const r of rings) {
      const m = r.length;
      for (let i = 0; i < m; i++) {
        const p = off + i, q = off + (i + 1) % m;
        const pt = base + p, qt = base + q, pb = base + n + p, qb = base + n + q;
        idx.push(pb, qb, qt, pb, qt, pt); // outward for CCW outer / CW holes
      }
      off += m;
    }
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
}
function merge(meshes) {
  let np = 0, ni = 0; meshes.forEach(m => { np += m.pos.length; ni += m.idx.length; });
  const pos = new Float32Array(np), idx = new Uint32Array(ni); let po = 0, io = 0;
  meshes.forEach(m => { pos.set(m.pos, po); for (let i = 0; i < m.idx.length; i++) idx[io + i] = m.idx[i] + po / 3; po += m.pos.length; io += m.idx.length; });
  return { pos, idx };
}
function volume(m) { let v = 0; const p = m.pos, I = m.idx; for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
  v += (p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c])) / 6; } return v; }

/* ---------- STL (binary) ---------- */
function stl(meshes) {
  const m = merge(meshes), nt = m.idx.length / 3, buf = new ArrayBuffer(84 + nt * 50), dv = new DataView(buf);
  const hdr = "Chotto Surprise design studio"; for (let i = 0; i < hdr.length; i++) dv.setUint8(i, hdr.charCodeAt(i));
  dv.setUint32(80, nt, true); let o = 84; const p = m.pos;
  for (let t = 0; t < nt; t++) {
    const a = m.idx[3 * t] * 3, b = m.idx[3 * t + 1] * 3, c = m.idx[3 * t + 2] * 3;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    for (const v of [nx, ny, nz]) { dv.setFloat32(o, v, true); o += 4; }
    for (const k of [a, b, c]) for (let j = 0; j < 3; j++) { dv.setFloat32(o, p[k + j], true); o += 4; }
    dv.setUint16(o, 0, true); o += 2;
  }
  return new Uint8Array(buf);
}

/* ---------- 3MF (one object with one coloured part per body) ---------- */
const xmlEsc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
function threeMF(parts, title = "Chotto Surprise design") {
  // parts: [{name, color:'#RRGGBB', mesh}]
  const f = n => (Math.round(n * 1000) / 1000).toString();
  let res = `<basematerials id="1">${parts.map(p => `<base name="${xmlEsc(p.name)}" displaycolor="${p.color.toUpperCase()}FF"/>`).join("")}</basematerials>`;
  parts.forEach((p, i) => {
    const m = p.mesh, v = [], t = [];
    for (let k = 0; k < m.pos.length; k += 3) v.push(`<vertex x="${f(m.pos[k])}" y="${f(m.pos[k + 1])}" z="${f(m.pos[k + 2])}"/>`);
    for (let k = 0; k < m.idx.length; k += 3) t.push(`<triangle v1="${m.idx[k]}" v2="${m.idx[k + 1]}" v3="${m.idx[k + 2]}"/>`);
    res += `<object id="${i + 2}" type="model" name="${xmlEsc(p.name)}" pid="1" pindex="${i}"><mesh><vertices>${v.join("")}</vertices><triangles>${t.join("")}</triangles></mesh></object>`;
  });
  const top = parts.length + 2;
  res += `<object id="${top}" type="model" name="${xmlEsc(title)}"><components>${parts.map((_, i) => `<component objectid="${i + 2}"/>`).join("")}</components></object>`;
  const model = `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">${xmlEsc(title)}</metadata><metadata name="Application">Chotto Surprise design studio</metadata><resources>${res}</resources><build><item objectid="${top}"/></build></model>`;
  const ct = `<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>`;
  const rels = `<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`;
  return zip([["[Content_Types].xml", ct], ["_rels/.rels", rels], ["3D/3dmodel.model", model]]);
}

/* ---------- tiny ZIP writer (stored, CRC32) ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function utf8(s) { return typeof TextEncoder !== "undefined" ? new TextEncoder().encode(s) : Uint8Array.from(Buffer.from(s, "utf8")); }
function zip(files) {
  const chunks = [], central = []; let off = 0;
  for (const [name, content] of files) {
    const nm = utf8(name), data = typeof content === "string" ? utf8(content) : content, crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
    chunks.push(new Uint8Array(h.buffer), nm, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), nm);
    off += 30 + nm.length + data.length;
  }
  const cdSize = central.reduce((s, a) => s + a.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
  const all = [...chunks, ...central, new Uint8Array(e.buffer)], out = new Uint8Array(all.reduce((s, a) => s + a.length, 0));
  let p = 0; for (const a of all) { out.set(a, p); p += a.length; }
  return out;
}

const api = { distanceTo, dilate, erode, contours, fieldToPolys, simplify, area, pointIn, earcut, extrude, merge, volume, stl, threeMF, zip, crc32 };
if (typeof module !== "undefined" && module.exports) module.exports = api; else root.XGeo = api;
})(typeof window !== "undefined" ? window : globalThis);
