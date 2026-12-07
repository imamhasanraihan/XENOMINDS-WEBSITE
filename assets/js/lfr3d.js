/* XenoMinds LFR v4 — 16-channel IR array, interactive 3D exploded view (three.js r160)
   Units: millimetres. Board centre = origin, +z = front edge (sensor side), components hang below (-y).
   Optional: drop real KiCad renders at assets/img/pcb-bottom.png / pcb-top.png (196×70 mm aspect) to replace the procedural PCB art. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const root = document.getElementById("v3d");
if (root) init().catch(err => { console.error(err); const l = root.querySelector(".load"); if (l) l.innerHTML = "<span>3D view couldn't start on this device.</span>"; });

async function init() {
  const stage = root.querySelector(".stage"), IMG = (document.body.dataset.root || "") + "assets/img/";
  try { await Promise.race([Promise.all([document.fonts.load('700 60px "Space Grotesk"'), document.fonts.load('600 20px Inter')]), new Promise(r => setTimeout(r, 1500))]); } catch {}

  /* ---------- renderer / scene ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(innerWidth < 700 ? 1.5 : 2, devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.append(renderer.domElement);
  const labelR = new CSS2DRenderer(); Object.assign(labelR.domElement.style, { position: "absolute", inset: "0", pointerEvents: "none" }); stage.append(labelR.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.03).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 4000);
  camera.position.set(190, -40, 300);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, -22, 0); controls.enableDamping = true; controls.dampingFactor = .07;
  controls.minDistance = 40; controls.maxDistance = 900; controls.autoRotate = true; controls.autoRotateSpeed = .55;

  const key = new THREE.DirectionalLight(0xfff1dc, 2.4); key.position.set(120, 260, 160); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 10, far: 700 });
  const small = innerWidth < 700; key.shadow.camera.updateProjectionMatrix(); key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = .4; key.shadow.radius = 4;
  scene.add(key);
  const under = new THREE.DirectionalLight(0xdfe8ff, 1.15); under.position.set(-120, -220, 200); scene.add(under);
  const rim = new THREE.DirectionalLight(0xffd400, .5); rim.position.set(-200, 60, -240); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x444040, .35));

  /* ---------- helpers ---------- */
  const merge = gs => mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g));
  const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g = g.clone(); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
  const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  function canvasTex(w, h, draw, srgb = true) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; }
  function roundRect(w, d, r, holes = []) {
    const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    for (const [hx, hy, hr] of holes) { const p = new THREE.Path(); p.absarc(hx, hy, hr, 0, Math.PI * 2, true); s.holes.push(p); }
    return s;
  }
  function facePlane(shape, w, d, down) { // flat textured face; uv spans the board rectangle
    const g = new THREE.ShapeGeometry(shape, 24), uv = g.attributes.uv, p = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + d / 2) / d);
    g.rotateX(down ? Math.PI / 2 : -Math.PI / 2); return g;
  }
  function loadOverride(name, fallback) { // real KiCad render if present, else procedural
    return new Promise(res => { new THREE.TextureLoader().load(IMG + name, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, () => res(fallback)); });
  }

  /* ---------- materials ---------- */
  const M = {
    plastic: new THREE.MeshPhysicalMaterial({ color: 0x0e0e10, roughness: .42, clearcoat: .5, clearcoatRoughness: .3 }),
    detLens: new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: .06, clearcoat: 1, clearcoatRoughness: .04 }),
    emLens: new THREE.MeshPhysicalMaterial({ color: 0x8cc8ff, roughness: .04, transmission: .92, thickness: 1.6, ior: 1.5, attenuationColor: new THREE.Color(0x2a7bff), attenuationDistance: 2.2, clearcoat: 1 }),
    die: new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xa45cff, emissiveIntensity: 0, roughness: .4 }),
    recess: new THREE.MeshStandardMaterial({ color: 0x030303, roughness: .9 }),
    tin: new THREE.MeshStandardMaterial({ color: 0xdcdde0, metalness: 1, roughness: .26 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xf0c050, metalness: 1, roughness: .2 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xcaa04a, metalness: 1, roughness: .32 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x9a9ca0, metalness: 1, roughness: .35 }),
    resBody: new THREE.MeshPhysicalMaterial({ color: 0xd9c39b, roughness: .5, clearcoat: .45, clearcoatRoughness: .4 }),
    hdr: new THREE.MeshStandardMaterial({ color: 0x111112, roughness: .65 }),
    fr4: new THREE.MeshStandardMaterial({ color: 0xbfae73, roughness: .75 }),
    mask: new THREE.MeshPhysicalMaterial({ color: 0x0c0c0d, roughness: .5, clearcoat: .6 }),
    modPcb: new THREE.MeshPhysicalMaterial({ color: 0x1c4fb4, roughness: .45, clearcoat: .5 }),
    chip: new THREE.MeshStandardMaterial({ color: 0x161616, roughness: .6 }),
    cap: new THREE.MeshStandardMaterial({ color: 0xb08a55, roughness: .55 }),
  };
  const band = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .55, clearcoat: .45 });
  const BANDS = { k: band(0x121212), n: band(0x6b3a1e), o: band(0xe8731f), r: band(0xc0262d), g: new THREE.MeshStandardMaterial({ color: 0xc9992c, metalness: .85, roughness: .32 }) };

  /* ---------- layout (mm) ---------- */
  const W = 196, D = 70, T = 1.6, PITCH = 11.4, ZS = 26, ZR = 10, ZM = -21, ZH = -31.8;
  const SX = i => (i - 7.5) * PITCH, CX = k => (k - 7.5) * 2.54, KX = k => (k - 3.5) * 2.54, HX = k => (k - 3) * 2.54;
  const HOLES = [[-92, 32], [92, 32], [-92, -30.5], [92, -30.5]];
  const joints = []; // through-hole positions (x,z) for solder fillets on top side

  /* ---------- PCB ---------- */
  const pcbShape = roundRect(W, D, 3, HOLES.map(([x, z]) => [x, -z, 1.65]));
  const pcbGeo = new THREE.ExtrudeGeometry(pcbShape, { depth: T, bevelEnabled: false, curveSegments: 20 });
  pcbGeo.rotateX(-Math.PI / 2); pcbGeo.translate(0, -T / 2, 0);
  const pcb = new THREE.Group(); pcb.add(mesh(pcbGeo, [M.mask, M.fr4]));
  const S = 10, CW = W * S, CH = D * S;
  const bx = x => (x + W / 2) * S, bzB = z => (D / 2 - z) * S, bzT = z => (z + D / 2) * S;

  // signal routing (shared by both faces)
  const xs = i => SX(i) + 5.7, laneZ = i => -1.8 - (i < 8 ? 7 - i : i - 8) * 1.3;
  // component side (bottom): silkscreen
  const botTex = canvasTex(CW, CH, (c, w, h) => {
    c.fillStyle = "#0d0d0f"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .025})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    const Y = "#ffd400"; c.strokeStyle = Y; c.fillStyle = Y; c.lineWidth = .22 * S; c.textAlign = "center"; c.textBaseline = "middle";
    const hole = (x, z, r = .5) => { c.fillStyle = "#000"; c.beginPath(); c.arc(bx(x), bzB(z), r * S, 0, 7); c.fill(); c.strokeStyle = "#26262a"; c.lineWidth = .3 * S; c.stroke(); c.strokeStyle = Y; c.fillStyle = Y; c.lineWidth = .22 * S; };
    const rect = (x, z, w2, d2) => c.strokeRect(bx(x - w2 / 2), bzB(z + d2 / 2), w2 * S, d2 * S);
    const txt = (s, x, z, sz, rot = 0, wt = 600) => { c.save(); c.translate(bx(x), bzB(z)); c.rotate(rot); c.font = `${wt} ${sz * S}px Inter, Arial, sans-serif`; c.fillText(s, 0, 0); c.restore(); };
    for (let i = 0; i < 16; i++) {
      const x = SX(i); rect(x, ZS, 10.8, 6.4);
      c.beginPath(); c.arc(bx(x - 2.75), bzB(ZS), 2.3 * S, 0, 7); c.stroke(); c.beginPath(); c.arc(bx(x + 2.75), bzB(ZS), 2.3 * S, 0, 7); c.stroke();
      txt("S" + (i + 1), x, ZS - 4.6, 1.5);
      for (const dx of [-2.9, 2.9]) { rect(x + dx, ZR, 2.8, 7.4); hole(x + dx, ZR + 5.08); hole(x + dx, ZR - 5.08); }
      txt("R" + (2 * i + 1), x - 2.9, ZR, 1.05, -Math.PI / 2); txt("R" + (2 * i + 2), x + 2.9, ZR, 1.05, -Math.PI / 2);
      for (const ex of [-2.75, 2.75]) for (const ez of [-1.27, 1.27]) hole(x + ex, ZS + ez, .45);
      c.setLineDash([.5 * S, .4 * S]); c.beginPath(); c.moveTo(bx(xs(i)), bzB(3)); c.lineTo(bx(xs(i)), bzB(-.5)); c.stroke(); c.setLineDash([]);
      hole(xs(i), 3, .45); hole(xs(i), -.5, .45);
    }
    rect(0, ZM, 41.4, 18.6); txt("U1  HW-178  CD74HC4067", 0, ZM, 1.9, 0, 700);
    for (let k = 0; k < 16; k++) hole(CX(k), ZM + 7.62); for (let k = 0; k < 8; k++) hole(KX(k), ZM - 7.62);
    rect(0, ZH, 18.8, 2.9); const hl = ["SIG", "S3", "S2", "S1", "S0", "VCC", "GND"];
    for (let k = 0; k < 7; k++) { hole(HX(k), ZH); txt(hl[k], HX(k), ZH - 2.35, .95, 0, 700); }
    txt("J1", -12, ZH, 1.4);
    for (const [x, z] of HOLES) { c.fillStyle = "#000"; c.beginPath(); c.arc(bx(x), bzB(z), 1.65 * S, 0, 7); c.fill(); c.strokeStyle = Y; c.beginPath(); c.arc(bx(x), bzB(z), 3.1 * S, 0, 7); c.stroke(); }
    c.fillStyle = Y; c.font = `700 ${5.2 * S}px "Space Grotesk", Arial Black, sans-serif`; c.textAlign = "left"; c.fillText("XENOMINDS", bx(-90), bzB(-14));
    c.font = `600 ${2.3 * S}px Inter, Arial, sans-serif`; c.fillText("LFR v4 · 16-CH IR SENSOR ARRAY", bx(-89.6), bzB(-20.5));
    c.fillText("TCRT5000L ×16  ·  MUX: HW-178", bx(-89.6), bzB(-24.4));
    c.textAlign = "right"; c.font = `700 ${3 * S}px "Space Grotesk", Arial, sans-serif`; c.fillText("FRONT ▲", bx(89), bzB(-15));
    c.font = `600 ${1.9 * S}px Inter, Arial, sans-serif`; c.fillText("Designed in Bangladesh", bx(89.5), bzB(-20.5)); c.fillText("Single-layer · 1.6 mm", bx(89.5), bzB(-24.4));
  });
  // solder side (top): tinned pads + copper traces under black mask
  const topTex = canvasTex(CW, CH, (c, w, h) => {
    c.fillStyle = "#0e0e10"; c.fillRect(0, 0, w, h);
    c.lineCap = "round"; c.lineJoin = "round";
    const P = pts => { c.beginPath(); pts.forEach(([x, z], i) => i ? c.lineTo(bx(x), bzT(z)) : c.moveTo(bx(x), bzT(z))); c.stroke(); };
    const trace = (pts, wd = .9) => { c.strokeStyle = "#1d1d21"; c.lineWidth = (wd + .25) * S; P(pts); c.strokeStyle = "#26262b"; c.lineWidth = wd * S; P(pts); };
    const pad = (x, z, r = 1.05) => { joints.push([x, z]); const g = c.createRadialGradient(bx(x) - .3 * S, bzT(z) - .3 * S, .1, bx(x), bzT(z), r * S); g.addColorStop(0, "#f4f5f7"); g.addColorStop(1, "#8d8f94"); c.fillStyle = g; c.beginPath(); c.arc(bx(x), bzT(z), r * S, 0, 7); c.fill(); };
    trace([[-93, 31.5], [96.5, 31.5], [96.5, -34], [HX(6), -34], [HX(6), ZH]], 2.2);            // GND bus
    trace([[93, 1.5], [-96.5, 1.5], [-96.5, -34], [HX(5), -34], [HX(5), ZH]], 1.8);              // VCC bus
    for (let i = 0; i < 16; i++) {
      const x = SX(i);
      trace([[x - 2.75, ZS + 1.27], [x - 2.75, 31.5]], 1); trace([[x + 2.75, ZS + 1.27], [x + 2.75, 31.5]], 1);
      trace([[x - 2.75, ZS - 1.27], [x - 2.75, 18], [x - 2.9, 17], [x - 2.9, ZR + 5.08]]);
      trace([[x + 2.75, ZS - 1.27], [x + 2.75, 18], [x + 2.9, 17], [x + 2.9, ZR + 5.08]]);
      trace([[x - 2.9, ZR - 5.08], [x - 2.9, 1.5]]); trace([[x + 2.9, ZR - 5.08], [x + 2.9, 1.5]]);
      const zl = laneZ(i), cx = CX(i);
      trace([[x + 2.9, ZR + 5.08], [xs(i) - .6, ZR + 5.08], [xs(i), ZR + 4.5], [xs(i), 3]], .7);
      trace([[xs(i), -.5], [xs(i), zl + .5], [xs(i) + (cx < xs(i) ? -.5 : .5), zl], [cx + (cx < xs(i) ? .5 : -.5), zl], [cx, zl - .5], [cx, ZM + 7.62]], .7);
      for (const ex of [-2.75, 2.75]) for (const ez of [-1.27, 1.27]) pad(x + ex, ZS + ez, .95);
      pad(x - 2.9, ZR + 5.08); pad(x - 2.9, ZR - 5.08); pad(x + 2.9, ZR + 5.08); pad(x + 2.9, ZR - 5.08); pad(xs(i), 3, .9); pad(xs(i), -.5, .9);
    }
    for (let k = 0; k < 5; k++) trace([[KX(k), ZM - 7.62], [KX(k), ZH + 1.6], [HX(k), ZH + .9], [HX(k), ZH]], .8);
    trace([[KX(6), ZM - 7.62], [KX(6), ZH + 1.4], [HX(5), ZH]], .9);
    trace([[KX(7), ZM - 7.62], [KX(7), ZH + 1.4], [HX(6), ZH]], .9);
    trace([[KX(5), ZM - 7.62], [KX(5), ZM - 5.2], [KX(7) + 1.8, ZM - 5.2], [KX(7) + 1.8, ZM - 7.62], [KX(7), ZM - 7.62]], .7); // EN → GND
    for (let k = 0; k < 16; k++) pad(CX(k), ZM + 7.62, .95); for (let k = 0; k < 8; k++) pad(KX(k), ZM - 7.62, .95); for (let k = 0; k < 7; k++) pad(HX(k), ZH, .95);
    for (const [x, z] of HOLES) { c.fillStyle = "#9a9ca1"; c.beginPath(); c.arc(bx(x), bzT(z), 3.1 * S, 0, 7); c.fill(); }
    c.fillStyle = "#2a2a2e"; c.font = `700 ${3 * S}px "Space Grotesk", Arial, sans-serif`; c.textAlign = "center"; c.fillText("XENOMINDS · LFR v4", bx(-50), bzT(-24));
  });
  const [botMap, topMap] = await Promise.all([loadOverride("pcb-bottom.png", botTex), loadOverride("pcb-top.png", topTex)]);
  const botFace = mesh(facePlane(pcbShape, W, D, true), new THREE.MeshPhysicalMaterial({ map: botMap, roughness: .48, clearcoat: .55, clearcoatRoughness: .35 }));
  botFace.position.y = -T / 2 - .02;
  const topFace = mesh(facePlane(pcbShape, W, D, false), new THREE.MeshPhysicalMaterial({ map: topMap, roughness: .45, clearcoat: .6, clearcoatRoughness: .3, metalness: .05 }));
  topFace.position.y = T / 2 + .02;
  pcb.add(botFace, topFace);
  // solder fillets on the solder side
  const fil = new THREE.ConeGeometry(.95, .75, 18, 1, true); fil.translate(0, T / 2 + .37, 0);
  const filM = new THREE.InstancedMesh(fil, M.tin, joints.length), dm = new THREE.Object3D();
  joints.forEach(([x, z], i) => { dm.position.set(x, 0, z); dm.updateMatrix(); filM.setMatrixAt(i, dm.matrix); });
  filM.castShadow = true; pcb.add(filM);
  scene.add(pcb);

  /* ---------- TCRT5000L (built lens-up, then flipped) ---------- */
  function tcrtGeos(leadLen) {
    const body = new RoundedBoxGeometry(10.2, 5.6, 5.8, 3, .35).translate(0, 2.8, 0);
    const turret = new THREE.CylinderGeometry(2.45, 2.55, 1.2, 40);
    const rib = new THREE.BoxGeometry(.9, 1.2, 4.6); // divider between emitter & detector (optical barrier)
    const feet = [[-4.4, -2.2], [4.4, -2.2], [-4.4, 2.2], [4.4, 2.2]].map(([x, z]) => new THREE.BoxGeometry(.9, .45, .9).translate(x, -.22, z));
    const plastic = merge([body, at(turret, -2.75, 6.2, 0), at(turret, 2.75, 6.2, 0), at(rib, 0, 6.2, 0), ...feet]);
    const recess = merge([at(new THREE.CylinderGeometry(1.85, 1.85, .2, 32), -2.75, 6.715, 0), at(new THREE.CylinderGeometry(1.85, 1.85, .2, 32), 2.75, 6.715, 0)]);
    const dome = () => { const g = new THREE.SphereGeometry(1.62, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, .82, 1); return merge([g, new THREE.CylinderGeometry(1.62, 1.62, .9, 40).translate(0, -.45, 0)]); };
    const leads = merge([-1.27, 1.27].flatMap(z => [-2.75, 2.75].map(x => new THREE.BoxGeometry(.5, leadLen, .5).translate(x, -leadLen / 2 - .2, z))));
    return { plastic, recess, emDome: at(dome(), -2.75, 6.75, 0), detDome: at(dome(), 2.75, 6.75, 0), leads, die: new THREE.BoxGeometry(.45, .3, .45).translate(-2.75, 6.6, 0) };
  }
  function tcrt(geos) {
    const g = new THREE.Group();
    g.add(mesh(geos.plastic, M.plastic), mesh(geos.recess, M.recess), mesh(geos.emDome, M.emLens), mesh(geos.detDome, M.detLens), mesh(geos.leads, M.tin), new THREE.Mesh(geos.die, M.die));
    return g;
  }
  const tg = tcrtGeos(6.4);
  const glowTex = canvasTex(64, 64, (c, w) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(220,170,255,1)"); g.addColorStop(.35, "rgba(170,90,255,.5)"); g.addColorStop(1, "rgba(120,40,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const glowMat = new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  const sensors = [];
  for (let i = 0; i < 16; i++) {
    const s = tcrt(tg); s.rotation.x = Math.PI; // lenses face the floor
    const holder = new THREE.Group(); holder.add(s); holder.position.set(SX(i), -T / 2 - 3, ZS);
    const gl = new THREE.Sprite(glowMat); gl.scale.set(9, 9, 1); gl.position.set(-2.75, -7.6, 0); holder.add(gl);
    scene.add(holder); sensors.push(holder);
  }

  /* ---------- resistors ---------- */
  const prof = [[0, -3.15], [.85, -3.15], [1.12, -3.02], [1.22, -2.65], [1.2, -2.1], [1.04, -1.7], [1.0, -1.2], [1.0, 1.2], [1.04, 1.7], [1.2, 2.1], [1.22, 2.65], [1.12, 3.02], [.85, 3.15], [0, 3.15]];
  const rAt = y => { for (let k = 1; k < prof.length; k++) if (y <= prof[k][1]) { const [r0, y0] = prof[k - 1], [r1, y1] = prof[k]; return r0 + (r1 - r0) * (y - y0) / ((y1 - y0) || 1); } return 1; };
  const resGeo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 36); resGeo.rotateX(Math.PI / 2);
  const bandGeo = y => { const r = rAt(y) + .02; return new THREE.CylinderGeometry(r, r, .45, 36, 1, true).rotateX(Math.PI / 2).translate(0, 0, y); };
  const BY = [-2.4, -1.45, -.6, 2.4];
  const bandGeos = BY.map(bandGeo);
  const leadPath = s => new THREE.CatmullRomCurve3([[0, 0, 3.0], [0, 0, 4.4], [0, .2, 4.9], [0, .7, 5.08], [0, 4.35, 5.08]].map(([x, y, z]) => new THREE.Vector3(x, y, z * s)));
  const resLeads = merge([new THREE.TubeGeometry(leadPath(1), 30, .25, 10), new THREE.TubeGeometry(leadPath(-1), 30, .25, 10)]);
  const COLORS = { "330": ["o", "o", "n", "g"], "10k": ["n", "k", "o", "g"] };
  const resistors = [];
  function resistor(val) { const g = new THREE.Group(); g.add(mesh(resGeo, M.resBody), mesh(resLeads, M.tin)); COLORS[val].forEach((c, k) => g.add(mesh(bandGeos[k], BANDS[c]))); return g; }
  for (let i = 0; i < 16; i++) for (const [dx, v] of [[-2.9, "330"], [2.9, "10k"]]) {
    const r = resistor(v); r.position.set(SX(i) + dx, -T / 2 - 1.25, ZR); if (v === "10k") r.rotation.y = Math.PI; scene.add(r); resistors.push(r);
  }
  // jumper wires (component side) where signals hop over the VCC bus
  const jp = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 2.6, 3], [0, -.4, 3], [0, -.9, 2.2], [0, -.9, .3], [0, -.4, -.5], [0, 2.6, -.5]].map(p => new THREE.Vector3(...p))), 30, .22, 8);
  const jumpers = new THREE.Group(); for (let i = 0; i < 16; i++) { const m = mesh(jp, M.tin); m.position.set(xs(i), -T / 2, 0); jumpers.add(m); }
  scene.add(jumpers);

  /* ---------- pin headers ---------- */
  function header(n, pitch, lo, hi) { // pins run from local y=lo to y=hi; plastic spans ±1.25
    const plastic = merge(Array.from({ length: n }, (_, k) => new RoundedBoxGeometry(2.5, 2.5, 2.5, 1, .2).translate((k - (n - 1) / 2) * pitch, 0, 0)));
    const pins = merge(Array.from({ length: n }, (_, k) => new THREE.BoxGeometry(.64, hi - lo, .64).translate((k - (n - 1) / 2) * pitch, (lo + hi) / 2, 0)));
    const g = new THREE.Group(); g.add(mesh(plastic, M.hdr), mesh(pins, M.gold)); return g;
  }

  /* ---------- HW-178 module ---------- */
  const MW = 40.6, MD = 17.8, MS = 24;
  const modShape = roundRect(MW, MD, .8, [[-MW / 2 + 1.8, MD / 2 - 1.8, 1.1], [MW / 2 - 1.8, -MD / 2 + 1.8, 1.1]]);
  const modGeo = new THREE.ExtrudeGeometry(modShape, { depth: T, bevelEnabled: false }); modGeo.rotateX(-Math.PI / 2); modGeo.translate(0, -T / 2, 0);
  const modTex = canvasTex(MW * MS, MD * MS, (c, w, h) => {
    const mx = x => (x + MW / 2) * MS, mz = z => (MD / 2 - z) * MS;
    c.fillStyle = "#1d52b8"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#2a63cc"; c.lineWidth = .35 * MS; for (let k = 0; k < 16; k++) { c.beginPath(); c.moveTo(mx(CX(k)), mz(7.62)); c.lineTo(mx(CX(k) * .3), mz(3)); c.stroke(); }
    const pad = (x, z) => { c.fillStyle = "#d8dadf"; c.beginPath(); c.arc(mx(x), mz(z), .85 * MS, 0, 7); c.fill(); c.fillStyle = "#222"; c.beginPath(); c.arc(mx(x), mz(z), .4 * MS, 0, 7); c.fill(); };
    for (let k = 0; k < 16; k++) pad(CX(k), 7.62); for (let k = 0; k < 8; k++) pad(KX(k), -7.62);
    c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `600 ${.95 * MS}px Inter, Arial`; for (let k = 0; k < 16; k++) c.fillText("C" + k, mx(CX(k)), mz(5.6));
    ["SIG", "S3", "S2", "S1", "S0", "EN", "VCC", "GND"].forEach((s, k) => c.fillText(s, mx(KX(k)), mz(-5.6)));
    c.font = `700 ${1.5 * MS}px Inter, Arial`; c.textAlign = "left"; c.fillText("HW-178", mx(-19.5), mz(2.6)); c.textAlign = "right"; c.fillText("16CH MUX", mx(19.5), mz(2.6));
    c.strokeStyle = "#fff"; c.lineWidth = .15 * MS; c.strokeRect(mx(-5.1), mz(3.4), 10.2 * MS, 6.8 * MS);
  });
  const modBot = mesh(facePlane(modShape, MW, MD, true), new THREE.MeshPhysicalMaterial({ map: modTex, roughness: .42, clearcoat: .5 })); modBot.position.y = -T / 2 - .02;
  const chipTex = canvasTex(410, 265, (c, w, h) => { c.fillStyle = "#161616"; c.fillRect(0, 0, w, h); c.fillStyle = "#8a8a8a"; c.font = "600 44px Arial"; c.textAlign = "center"; c.fillText("CD74HC4067", w / 2, 110); c.font = "500 32px Arial"; c.fillText("M96 · 2KCK", w / 2, 170); c.beginPath(); c.arc(40, 220, 14, 0, 7); c.fill(); });
  const chipBody = new RoundedBoxGeometry(8.2, 1.75, 5.3, 2, .15);
  const chipLeads = merge(Array.from({ length: 24 }, (_, n) => { const k = n % 12, s = n < 12 ? 1 : -1, x = (k - 5.5) * .65; return merge([new THREE.BoxGeometry(.24, .18, .55).translate(x, .35, s * 2.92), new THREE.BoxGeometry(.24, 1.15, .18).translate(x, -.225, s * 3.2), new THREE.BoxGeometry(.24, .18, .6).translate(x, -.79, s * 3.45)]); }));
  const chip = new THREE.Group(); chip.add(mesh(chipBody, M.chip), mesh(chipLeads, M.tin));
  const chipFace = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 5.1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: chipTex, roughness: .6 })); chipFace.position.y = .885; chip.add(chipFace);
  chip.rotation.x = Math.PI; chip.position.y = -T / 2 - .89; // upside-down: marking faces the floor
  const mod = new THREE.Group(); mod.add(mesh(modGeo, [M.modPcb, M.fr4]), modBot, chip);
  for (const [x, z] of [[-8, 0], [8, 0]]) { const cap = mesh(new RoundedBoxGeometry(1.6, .8, .8, 1, .1), M.cap); cap.position.set(x, -T / 2 - .4, z); mod.add(cap); }
  const hC = header(16, 2.54, -3.95, 4.35); hC.position.set(0, T / 2 + 1.25, 7.62); mod.add(hC);
  const hK = header(8, 2.54, -3.95, 4.35); hK.position.set(0, T / 2 + 1.25, -7.62); mod.add(hK);
  mod.position.set(0, -T / 2 - 2.5 - T / 2, ZM); scene.add(mod);
  const j1 = header(7, 2.54, -4.35, 7.25); j1.rotation.x = Math.PI; j1.position.set(0, -T / 2 - 1.25, ZH); scene.add(j1);

  /* ---------- standoffs + screws ---------- */
  const stand = new THREE.Group(), screws = new THREE.Group();
  const hex = new THREE.CylinderGeometry(2.75, 2.75, 6, 6); hex.translate(0, 3, 0);
  const screw = merge([new THREE.CylinderGeometry(2.7, 2.75, 1.6, 32).translate(0, -.8, 0), new THREE.CylinderGeometry(1.45, 1.45, 7, 20).translate(0, 3.5, 0)]);
  const slot = merge([new THREE.BoxGeometry(2.6, .5, .5), new THREE.BoxGeometry(.5, .5, 2.6)]).translate(0, -1.55, 0);
  for (const [x, z] of HOLES) {
    const s = mesh(hex, M.brass); s.position.set(x, T / 2, z); stand.add(s);
    const sc = new THREE.Group(); sc.add(mesh(screw, M.steel), new THREE.Mesh(slot, M.recess)); sc.position.set(x, -T / 2, z); screws.add(sc);
  }
  scene.add(stand, screws);

  /* ---------- 3D-printed back cover (black + yellow) ---------- */
  const CWd = W + 4.8, CDp = D + 4.8, CTOP = T / 2 + 6;
  const covShape = roundRect(CWd, CDp, 4, HOLES.map(([x, z]) => [x, -z, 1.7]));
  const plate = new THREE.ExtrudeGeometry(covShape, { depth: 2, bevelEnabled: true, bevelThickness: .4, bevelSize: .4, bevelSegments: 3, curveSegments: 20 });
  plate.rotateX(-Math.PI / 2); plate.translate(0, CTOP, 0);
  const wallShape = roundRect(CWd, CDp, 4); wallShape.holes.push(new THREE.Path(roundRect(CWd - 3.6, CDp - 3.6, 2.2).getPoints(48)));
  const walls = new THREE.ExtrudeGeometry(wallShape, { depth: CTOP + 1.6, bevelEnabled: false, curveSegments: 20 }); walls.rotateX(-Math.PI / 2); walls.translate(0, -1.6, 0);
  const layerBump = canvasTex(8, 64, (c, w, h) => { for (let y = 0; y < h; y++) { const v = 128 + 110 * Math.sin(y / h * Math.PI * 2 * 4); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, y, w, 1); } }, false);
  layerBump.wrapS = layerBump.wrapT = THREE.RepeatWrapping; layerBump.repeat.set(1, 1 / 0.8); // 4 layers per 0.8 mm → 0.2 mm layers
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: .62, bumpMap: layerBump, bumpScale: 1.2 });
  const covTex = canvasTex(Math.round(CWd * 10), Math.round(CDp * 10), (c, w, h) => {
    c.fillStyle = "#17171a"; c.fillRect(0, 0, w, h);
    const Y = "#ffcc00", cx = x => (x + CWd / 2) * 10, cz = z => (z + CDp / 2) * 10;
    c.fillStyle = Y; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x0 = s * (CWd / 2 - 8 - k * 5.5); c.beginPath(); c.moveTo(cx(x0), cz(-12)); c.lineTo(cx(x0 + s * 3), cz(0)); c.lineTo(cx(x0), cz(12)); c.lineTo(cx(x0 - s * 2.2), cz(12)); c.lineTo(cx(x0 + s * .8), cz(0)); c.lineTo(cx(x0 - s * 2.2), cz(-12)); c.fill(); }
    c.textAlign = "center"; c.textBaseline = "middle"; c.font = `700 ${15 * 10}px "Space Grotesk", Arial Black, sans-serif`; c.fillText("XENOMINDS", cx(0), cz(-3));
    c.font = `600 ${3.6 * 10}px Inter, Arial, sans-serif`; c.fillStyle = "#d6d2c4"; c.fillText("LFR v4  ·  16-CHANNEL IR SENSOR ARRAY", cx(0), cz(12.5));
    for (const [x, z] of HOLES) { c.fillStyle = "#0b0b0c"; c.beginPath(); c.arc(cx(x), cz(z), 1.7 * 10, 0, 7); c.fill(); c.strokeStyle = Y; c.lineWidth = 6; c.beginPath(); c.arc(cx(x), cz(z), 3.4 * 10, 0, 7); c.stroke(); }
  });
  const topBump = canvasTex(256, 256, (c, w) => { c.fillStyle = "#808080"; c.fillRect(0, 0, w, w); c.strokeStyle = "#d0d0d0"; c.lineWidth = 3; for (let k = -w; k < w * 2; k += 8) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + w, w); c.stroke(); } }, false);
  topBump.wrapS = topBump.wrapT = THREE.RepeatWrapping; topBump.repeat.set(CWd / 14.4, CDp / 14.4);
  const cover = new THREE.Group();
  cover.add(mesh(plate, wallMat), mesh(walls, wallMat));
  const covFace = mesh(facePlane(covShape, CWd, CDp, false), new THREE.MeshStandardMaterial({ map: covTex, roughness: .58, bumpMap: topBump, bumpScale: .5 }));
  covFace.position.y = CTOP + 2.42; cover.add(covFace);
  scene.add(cover);

  /* ---------- loose TCRT5000L specimen (full-length leads) ---------- */
  const spec = tcrt(tcrtGeos(15)); spec.scale.setScalar(2.4); spec.position.set(158, -40, 10); spec.rotation.set(.35, 0, -.25);
  const specGlow = new THREE.Sprite(glowMat); specGlow.scale.set(6, 6, 1); specGlow.position.set(-2.75, 7.6, 0); spec.add(specGlow);
  scene.add(spec);

  /* ---------- floor with a line track ---------- */
  const FW = 520, FH = 1040, A1 = 38, A2 = 11;
  const lineX = v => A1 * Math.sin(2 * Math.PI * 2 * v) + A2 * Math.sin(2 * Math.PI * 5 * v + 1);
  const floorTex = canvasTex(1024, 2048, (c, w, h) => {
    c.fillStyle = "#efeee9"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * .035})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    c.fillStyle = "#141414";
    for (let py = 0; py < h; py++) { const v = 1 - (py + .5) / h, x = lineX(v), half = 9.5; c.fillRect((x - half) / FW * w + w / 2, py, half * 2 / FW * w, 1.2); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  const fade = canvasTex(256, 256, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, w * .18, w / 2, w / 2, w * .5); g.addColorStop(0, "#fff"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, w, w); }, false);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH * .5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: floorTex, alphaMap: fade, transparent: true, roughness: .92, depthWrite: false }));
  floorTex.repeat.set(1, .5); floor.receiveShadow = true; scene.add(floor);
  // IR cones + reflection spots
  const coneGeo = new THREE.ConeGeometry(4.2, 1, 28, 1, true); coneGeo.translate(0, -.5, 0); // apex at lens, base on the floor
  const coneMat = new THREE.MeshBasicMaterial({ color: 0xb06bff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const spotGeo = new THREE.CircleGeometry(4.2, 32).rotateX(-Math.PI / 2);
  const beams = sensors.map(() => { const cm = new THREE.Mesh(coneGeo, coneMat); const sp = new THREE.Mesh(spotGeo, new THREE.MeshBasicMaterial({ color: 0xc89bff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(cm, sp); return { cm, sp }; });

  /* ---------- labels ---------- */
  const labels = [];
  function label(text, parent, x, y, z, dark) { const d = document.createElement("div"); d.className = "lbl" + (dark ? " dk" : ""); d.textContent = text; const o = new CSS2DObject(d); o.position.set(x, y, z); parent.add(o); labels.push(d); return o; }
  label("3D-printed XENOMINDS back cover", cover, -60, CTOP + 3, -CDp / 2);
  label("M3 brass standoffs ×4", stand, 92, 7, -30.5, true);
  label("Single-layer PCB · 1.6 mm FR-4", pcb, -W / 2 + 10, 0, D / 2, true);
  label("330 Ω + 10 kΩ resistors ×32", resistors[2], 0, -2, 0);
  label("HW-178 (CD74HC4067) 16-ch mux", mod, -24, -4, 0, true);
  label("7-pin output: SIG S0–S3 VCC GND", j1, 14, 6, 0);
  label("TCRT5000L IR sensors ×16", sensors[13], 0, -14, 3);
  label("TCRT5000L close-up (full-length leads)", spec, 0, 18, 0, true);

  /* ---------- explode logic ---------- */
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, cl = t => Math.min(1, Math.max(0, t));
  const base = new Map(); const rec = (o, dy, delay = 0) => base.set(o, { y: o.position.y, dy, delay });
  rec(cover, 44); rec(stand, 20); rec(screws, -20, .1); rec(pcb, 0); rec(jumpers, -8, .05); rec(j1, -14, .1); rec(mod, -26, .15);
  resistors.forEach((r, k) => rec(r, -14, .12 + (k % 32) * .004)); sensors.forEach((s, i) => rec(s, -38, .2 + Math.abs(i - 7.5) * .012));
  let E = 0, ET = 0, irOn = true;
  const slider = root.querySelector("#explode"), btnE = root.querySelector("#btnExplode"), btnIR = root.querySelector("#btnIR");
  function applyExplode(e) {
    for (const [o, b] of base) o.position.y = b.y + b.dy * ease(cl((e - b.delay) / (1 - b.delay)));
    const k = cl((e - .35) / .5); labels.forEach(d => d.style.opacity = k);
    spec.visible = e > .3; spec.scale.setScalar(2.4 * ease(cl((e - .3) / .6)) + .001);
    floor.position.y = -T / 2 - 3 - 7.35 - 6 - 70 * ease(e);
  }
  slider.addEventListener("input", () => { ET = E = +slider.value / 100; applyExplode(E); btnE.textContent = E > .5 ? "Assemble" : "Explode"; });
  btnE.addEventListener("click", () => { ET = E > .5 ? 0 : 1; btnE.textContent = ET ? "Assemble" : "Explode"; });
  btnIR.addEventListener("click", () => { irOn = !irOn; btnIR.setAttribute("aria-pressed", irOn); btnIR.textContent = irOn ? "IR on" : "IR off"; });

  /* ---------- camera presets ---------- */
  const VIEWS = { iso: [[190, 120, 280], [0, -10, 0]], under: [[90, -250, 150], [0, -20, 10]], side: [[340, -25, 40], [0, -25, 0]], front: [[0, -30, 360], [0, -25, 0]], sensor: [[SX(9) + 30, -62, ZS + 55], [SX(9), -30, ZS]] };
  let tw = null;
  function goView(n) { const [p, t] = VIEWS[n]; tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...p), t1: new THREE.Vector3(...t), s: performance.now() }; controls.autoRotate = false; if (n === "sensor" && ET < .5) { ET = 1; btnE.textContent = "Assemble"; } }
  root.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => goView(b.dataset.view)));
  let idleT; controls.addEventListener("start", () => { controls.autoRotate = false; tw = null; clearTimeout(idleT); idleT = setTimeout(() => controls.autoRotate = true, 9000); });

  /* ---------- sensor readout ---------- */
  const ro = root.querySelector("#readout"), rPos = root.querySelector("#rPos"), rErr = root.querySelector("#rErr");
  ro.innerHTML = Array.from({ length: 16 }, (_, i) => `<i title="S${i + 1}"></i>`).join(""); const bars = [...ro.children];

  /* ---------- resize + loop ---------- */
  function size() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); labelR.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(stage); size();
  applyExplode(0);
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (reduce) controls.autoRotate = false;
  setTimeout(() => { ET = 1; btnE.textContent = "Assemble"; }, reduce ? 0 : 1400);
  let last = performance.now(), visible = true, frame = 0;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(root);
  const tmp = new THREE.Vector3();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now; if (!visible) return;
    if (Math.abs(ET - E) > .0005) { E += (ET - E) * Math.min(1, dt * (reduce ? 60 : 1.8)); if (Math.abs(ET - E) < .002) E = ET; applyExplode(E); slider.value = Math.round(E * 100); }
    if (tw) { const k = ease(cl((now - tw.s) / 1100)); camera.position.lerpVectors(tw.p0, tw.p1, k); controls.target.lerpVectors(tw.t0, tw.t1, k); if (k >= 1) tw = null; }
    spec.rotation.y += dt * .5;
    // track motion + readings
    if (!reduce) floorTex.offset.y = (floorTex.offset.y + dt * .035) % 1;
    const vS = (.5 - ZS / FH * 2) * .5 + floorTex.offset.y; // floor plane spans FH/2, texture repeat .5
    const lx = lineX(((vS % 1) + 1) % 1);
    let sw = 0, sx = 0;
    sensors.forEach((s, i) => {
      const lens = tmp.set(-2.75, -8.1, 0); s.localToWorld(lens);
      const dist = Math.max(.1, lens.y - floor.position.y), r = Math.exp(-((SX(i) - lx) ** 2) / (2 * 7.5 ** 2));
      const { cm, sp } = beams[i]; cm.position.copy(lens); cm.scale.set(.25 + dist * .07, dist, .25 + dist * .07);
      cm.material.opacity = irOn ? .085 : 0; sp.position.set(lens.x, floor.position.y + .05, lens.z); sp.scale.setScalar(.5 + dist * .06);
      sp.material.opacity = irOn ? (1 - r) * .55 : 0;
      bars[i].style.height = Math.max(2, r * 100) + "%"; bars[i].style.opacity = irOn ? 1 : .25;
      sw += r; sx += r * SX(i);
    });
    M.die.emissiveIntensity = irOn ? 3 : 0; glowMat.opacity = irOn ? .9 : 0;
    if (frame++ % 6 === 0) { const pos = sw > .05 ? sx / sw : 0; rPos.textContent = (pos >= 0 ? "+" : "") + pos.toFixed(1) + " mm"; rErr.textContent = Math.round(pos / (7.5 * PITCH) * 1000); }
    controls.update(); renderer.render(scene, camera); labelR.render(scene, camera);
    if (frame === 2) { const l = root.querySelector(".load"); l.style.opacity = 0; setTimeout(() => l.remove(), 600); window.__lfr3d = true; }
  }
  requestAnimationFrame(loop);
}
