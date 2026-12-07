/* 3D print quote: reads ASCII or binary STL in the browser, estimates weight and price */
{
const f = document.getElementById("quote"); if (f) {
  const S = window.SITE, tk = window.XC.tk, out = document.getElementById("qOut"), info = document.getElementById("qInfo"), send = document.getElementById("qSend");
  let model = null;
  function parse(buf) {
    const dv = new DataView(buf), n = buf.byteLength >= 84 ? dv.getUint32(80, true) : 0;
    const tris = [];
    if (buf.byteLength === 84 + n * 50 && n > 0) {
      for (let i = 0; i < n; i++) { const o = 84 + i * 50 + 12, t = []; for (let k = 0; k < 9; k++) t.push(dv.getFloat32(o + k * 4, true)); tris.push(t); }
    } else {
      const txt = new TextDecoder().decode(buf), re = /vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g; let m, v = [];
      while ((m = re.exec(txt))) { v.push(+m[1], +m[2], +m[3]); if (v.length === 9) { tris.push(v); v = []; } }
    }
    if (!tris.length) throw new Error("No triangles found — is this a valid STL?");
    let vol = 0, area = 0; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const t of tris) {
      const [ax, ay, az, bx, by, bz, cx, cy, cz] = t;
      vol += (ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)) / 6;
      const ux = bx - ax, uy = by - ay, uz = bz - az, wx = cx - ax, wy = cy - ay, wz = cz - az;
      area += Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx) / 2;
      for (let k = 0; k < 9; k++) { const a = k % 3; mn[a] = Math.min(mn[a], t[k]); mx[a] = Math.max(mx[a], t[k]); }
    }
    return { tris: tris.length, vol: Math.abs(vol) / 1000, area: area / 100, size: mx.map((v, i) => v - mn[i]) };
  }
  function calc() {
    if (!model) return;
    const mat = S.print.materials[f.elements.mat.value], infill = +f.elements.infill.value / 100, walls = +f.elements.walls.value;
    // shell volume ≈ surface area × wall thickness (0.4 mm per line); interior gets infill
    const shell = Math.min(model.vol, model.area * walls * 0.04), inner = Math.max(0, model.vol - shell);
    const g = (shell + inner * infill) * mat.density * 1.05, qty = Math.max(1, +f.elements.qty.value || 1);
    const each = Math.max(S.print.minPrice, g * mat.perGram + S.print.setup);
    document.getElementById("infillV").textContent = f.elements.infill.value + "%";
    out.innerHTML = `<div class="r"><span>Estimated weight</span><b>${g.toFixed(1)} g each</b></div><div class="r"><span>Price each</span><b>${tk(each)}</b></div><div class="r tot"><span>Total × ${qty}</span><span class="price">${tk(each * qty)}</span></div><p class="muted" style="font-size:13px;margin:0">Estimate only — final price is confirmed after we check the file and slicing.</p>`;
    send.hidden = false;
    send.href = window.XC.wa(`Hi Xeno Minds! 3D print quote request:\nFile: ${model.name}\nSize: ${model.size.map(v => v.toFixed(1)).join(" × ")} mm\nMaterial: ${f.elements.mat.value}, infill ${f.elements.infill.value}%, ${walls} walls\nQty: ${qty}\nEstimate: ${g.toFixed(1)} g, ${tk(each * qty)}\n(I'll send the STL file here.)`);
  }
  f.elements.file.addEventListener("change", async e => {
    const file = e.target.files[0]; if (!file) return;
    try { model = { ...parse(await file.arrayBuffer()), name: file.name };
      info.innerHTML = `<b>${file.name}</b><br>${model.tris.toLocaleString()} triangles · ${model.size.map(v => v.toFixed(1)).join(" × ")} mm · ${model.vol.toFixed(2)} cm³`;
      if (Math.max(...model.size) > S.print.maxSize) info.innerHTML += `<br><span style="color:var(--warn)">Larger than our ${S.print.maxSize} mm bed — we can split it into parts; ask us.</span>`;
      calc();
    } catch (err) { model = null; info.textContent = err.message; out.innerHTML = ""; send.hidden = true; }
  });
  f.addEventListener("input", calc); f.addEventListener("submit", e => e.preventDefault());
}
}
