/* XenoMinds LFR — whole-robot interactive 3D exploded view (three.js r160)
   Body, top deck, wheel rims and tyres are the real print files (assets/lfr/*.mesh.json: int16 vertices + uint16 triangles, base64, converted from the 3MF/STL).
   The v8 sensor-array PCB outline, holes and every part position come from the board drawing (assets/lfr/lfr.json).
   Frame: millimetres, "body frame" = the CAD frame: x right, y forward, z up; body underside z=0 is 22.5 mm above the floor. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import * as BGU from "three/addons/utils/BufferGeometryUtils.js";

const root = document.getElementById("v3d");
if (root) init().catch(err => { console.error(err); const l = root.querySelector(".load"); if (l) l.innerHTML = "<span>3D view couldn't start on this device.</span>"; });

async function init() {
  const stage = root.querySelector(".stage"), ASSET = (document.body.dataset.root || "") + "assets/lfr/";
  const loadMsg = t => { const b = root.querySelector(".load .msg"); if (b) b.textContent = t; };
  const small = innerWidth < 700;

  /* ---------- renderer / scene ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(small ? 1.5 : 2, devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.append(renderer.domElement);
  const labelR = new CSS2DRenderer(); Object.assign(labelR.domElement.style, { position: "absolute", inset: "0", pointerEvents: "none" }); stage.append(labelR.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.03).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 2, 6000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .07; controls.minDistance = 30; controls.maxDistance = 1600;
  controls.autoRotate = true; controls.autoRotateSpeed = .5;
  const key = new THREE.DirectionalLight(0xfff1dc, 2.4); key.position.set(180, 420, 260); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -280, right: 280, top: 280, bottom: -280, near: 20, far: 1400 }); key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = .5; key.shadow.radius = 4;
  scene.add(key);
  const under = new THREE.DirectionalLight(0xdfe8ff, 1.0); under.position.set(-160, -260, 220); scene.add(under);
  const rimL = new THREE.DirectionalLight(0xffd400, .45); rimL.position.set(-300, 120, -300); scene.add(rimL);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x444040, .35));

  // body frame → world (y-up). Floor (body z = -22.5) lands on world y = 0; robot centred on its length; front = world -z.
  const robot = new THREE.Group(); robot.rotation.x = -Math.PI / 2; robot.position.set(0, 22.5, 95); scene.add(robot);

  /* ---------- helpers ---------- */
  const merge = gs => BGU.mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g));
  const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const orient = (obj, ax, ay, az) => { obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(...ax), V(...ay), V(...az))); return obj; };
  function canvasTex(w, h, draw, srgb = true) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; }
  const texLoad = url => new Promise((res, rej) => new THREE.TextureLoader().load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); res(t); }, undefined, rej));
  async function binMesh(name) { // int16 positions (0.01 mm) + uint16 triangle indices
    const j = await (await fetch(ASSET + name + ".mesh.json")).json(), bin = atob(j.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const buf = u8.buffer, dv = new DataView(buf);
    const nv = dv.getUint32(0, true), nt = dv.getUint32(4, true), p = new Int16Array(buf, 8, nv * 3);
    const pos = new Float32Array(nv * 3); for (let i = 0; i < pos.length; i++) pos[i] = p[i] / 100;
    const end = 8 + nv * 6, off = end + (end % 4 ? 4 - end % 4 : 0);
    let g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, off, nt * 3), 1));
    if (BGU.toCreasedNormals) g = BGU.toCreasedNormals(g, Math.PI / 5); else { g = g.toNonIndexed(); g.computeVertexNormals(); }
    return g;
  }
  function shapeFrom(pts, holes = []) {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    for (const [x, y, d] of holes) { const h = new THREE.Path(); h.absarc(x, y, d / 2, 0, Math.PI * 2, true); s.holes.push(h); }
    return s;
  }
  // flat face of a shape with uv spanning a rectangle; down=true faces -z and reads correctly from below
  function face(shape, box, down, z) {
    const g = new THREE.ShapeGeometry(shape, 16), p = g.attributes.position, uv = g.attributes.uv, w = box.xmax - box.xmin, h = box.ymax - box.ymin;
    for (let i = 0; i < p.count; i++) uv.setXY(i, down ? (box.xmax - p.getX(i)) / w : (p.getX(i) - box.xmin) / w, (p.getY(i) - box.ymin) / h);
    if (down) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0, -1); }
    g.translate(0, 0, z); return g;
  }

  /* ---------- materials ---------- */
  const std = (color, roughness, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  const phys = (color, roughness, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...extra });
  const M = {
    pla: std(0x1b1b1e, .58), plaY: std(0xffc400, .5), tpu: phys(0x101012, .78, { clearcoat: .15 }),
    plastic: phys(0x0e0e10, .42, { clearcoat: .5, clearcoatRoughness: .3 }),
    detLens: phys(0x050506, .06, { clearcoat: 1, clearcoatRoughness: .04 }),
    emLens: phys(0x8cc8ff, .04, { transmission: .92, thickness: 1.6, ior: 1.5, attenuationColor: new THREE.Color(0x2a7bff), attenuationDistance: 2.2, clearcoat: 1 }),
    die: std(0x222222, .4, { emissive: 0xa45cff, emissiveIntensity: 0 }), recess: std(0x030303, .9),
    tin: std(0xdcdde0, .26, { metalness: 1 }), gold: std(0xf0c050, .2, { metalness: 1 }), steel: std(0xb4b7bc, .3, { metalness: 1 }),
    chrome: std(0xffffff, .05, { metalness: 1 }), brass: std(0xcaa04a, .32, { metalness: 1 }), copper: std(0xc8744a, .3, { metalness: 1 }),
    resBody: phys(0xd9c39b, .5, { clearcoat: .45, clearcoatRoughness: .4 }), hdr: std(0x111112, .65), fr4: std(0xa8b27a, .7),
    mask: phys(0x17622b, .45, { clearcoat: .6 }), modPcb: phys(0x1c4fb4, .45, { clearcoat: .5 }), chip: std(0x161616, .6),
    redLed: phys(0xff2a2a, .1, { transmission: .5, thickness: 2, emissive: 0xff1010, emissiveIntensity: .8, clearcoat: 1 }),
    nano: phys(0x1659a8, .45, { clearcoat: .5 }), tb: phys(0xb52525, .45, { clearcoat: .5 }), lipo: phys(0x2b5fd0, .35, { clearcoat: .7 }),
    wireR: std(0xd4202a, .5), wireB: std(0x151515, .5), strap: std(0x0c0c0c, .95), xt60: std(0xffc400, .5), cap: std(0xb08a55, .55),
  };
  const BANDS = { k: phys(0x121212, .55, { clearcoat: .45 }), n: phys(0x6b3a1e, .55, { clearcoat: .45 }), o: phys(0xe8731f, .55, { clearcoat: .45 }), r: phys(0xc0262d, .55, { clearcoat: .45 }), g: std(0xc9992c, .32, { metalness: .85 }) };

  /* ---------- board data ---------- */
  loadMsg("Loading board data…");
  const L = await (await fetch(ASSET + "lfr.json")).json();
  const ZB = -7.5, T = 1.6, ZT = ZB + T, FLOOR = -22.5;      // PCB underside 15 mm above the floor (README)

  /* ---------- PCB (v8 outline) ---------- */
  const mountHoles = L.holes.filter(h => h[2] > 2);
  const pcbShape = shapeFrom(L.outline, L.holes);
  const pcbGeo = new THREE.ExtrudeGeometry(pcbShape, { depth: T, bevelEnabled: false, curveSegments: 16 }); pcbGeo.translate(0, 0, ZB);
  const pcb = new THREE.Group(); pcb.add(mesh(pcbGeo, [M.mask, M.fr4]));
  loadMsg("Loading PCB artwork…");
  const [botMap, topMap] = await Promise.all([texLoad(ASSET + "pcb-bottom.png"), texLoad(ASSET + "pcb-top.png")]);
  pcb.add(mesh(face(pcbShape, L.tex, true, ZB - .02), phys(0xffffff, .45, { map: botMap, clearcoat: .6, clearcoatRoughness: .3 })));
  pcb.add(mesh(face(pcbShape, L.tex, false, ZT + .02), phys(0xffffff, .45, { map: topMap, clearcoat: .6, clearcoatRoughness: .3 })));
  const fil = new THREE.ConeGeometry(.95, .75, 16, 1, true); fil.rotateX(Math.PI / 2); fil.translate(0, 0, ZT + .37);
  const fills = new THREE.InstancedMesh(fil, M.tin, L.pads.length), dm = new THREE.Object3D();
  L.pads.forEach(([x, y], i) => { dm.position.set(x, y, 0); dm.updateMatrix(); fills.setMatrixAt(i, dm.matrix); }); fills.castShadow = true; pcb.add(fills);
  robot.add(pcb);

  /* ---------- TCRT5000L (built lens-up along +y, length along x, emitter at -x) ---------- */
  function tcrtGeos(leadLen) {
    const at = (g, x, y, z) => g.clone().translate(x, y, z);
    const body = new RoundedBoxGeometry(10.2, 5.6, 5.8, 3, .35).translate(0, 2.8, 0);
    const turret = new THREE.CylinderGeometry(2.45, 2.55, 1.2, 40), rib = new THREE.BoxGeometry(.9, 1.2, 4.6);
    const feet = [[-4.4, -2.2], [4.4, -2.2], [-4.4, 2.2], [4.4, 2.2]].map(([x, z]) => new THREE.BoxGeometry(.9, .45, .9).translate(x, -.22, z));
    const plastic = merge([body, at(turret, -2.75, 6.2, 0), at(turret, 2.75, 6.2, 0), at(rib, 0, 6.2, 0), ...feet]);
    const ring = new THREE.CylinderGeometry(1.85, 1.85, .2, 32), recess = merge([at(ring, -2.75, 6.715, 0), at(ring, 2.75, 6.715, 0)]);
    const dome = () => { const g = new THREE.SphereGeometry(1.62, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, .82, 1); return merge([g, new THREE.CylinderGeometry(1.62, 1.62, .9, 40).translate(0, -.45, 0)]); };
    const leads = merge([-1.27, 1.27].flatMap(z => [-2.75, 2.75].map(x => new THREE.BoxGeometry(.5, leadLen, .5).translate(x, -leadLen / 2 - .2, z))));
    return { plastic, recess, emDome: at(dome(), -2.75, 6.75, 0), detDome: at(dome(), 2.75, 6.75, 0), leads, die: new THREE.BoxGeometry(.45, .3, .45).translate(-2.75, 6.6, 0) };
  }
  const tcrt = g => { const o = new THREE.Group(); o.add(mesh(g.plastic, M.plastic), mesh(g.recess, M.recess), mesh(g.emDome, M.emLens), mesh(g.detDome, M.detLens), mesh(g.leads, M.tin), new THREE.Mesh(g.die, M.die)); return o; };
  const tg = tcrtGeos(6.4);
  const glowTex = canvasTex(64, 64, (c, w) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(220,170,255,1)"); g.addColorStop(.35, "rgba(170,90,255,.5)"); g.addColorStop(1, "rgba(120,40,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const glowMat = new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  const sensors = L.sensors.map(([x, y]) => {
    const s = orient(tcrt(tg), [0, -1, 0], [0, 0, -1], [1, 0, 0]);       // long side along y, emitter forward, lenses face the floor
    s.position.set(x, y, ZB - 3); const gl = new THREE.Sprite(glowMat); gl.scale.set(9, 9, 1); gl.position.set(-2.75, 7.6, 0); s.add(gl);
    robot.add(s); return s;
  });

  /* ---------- resistors ---------- */
  const prof = [[0, -3.15], [.85, -3.15], [1.12, -3.02], [1.22, -2.65], [1.2, -2.1], [1.04, -1.7], [1.0, -1.2], [1.0, 1.2], [1.04, 1.7], [1.2, 2.1], [1.22, 2.65], [1.12, 3.02], [.85, 3.15], [0, 3.15]];
  const rAt = y => { for (let k = 1; k < prof.length; k++) if (y <= prof[k][1]) { const [r0, y0] = prof[k - 1], [r1, y1] = prof[k]; return r0 + (r1 - r0) * (y - y0) / ((y1 - y0) || 1); } return 1; };
  const resGeo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 36); resGeo.rotateX(Math.PI / 2);
  const bandGeos = [-2.4, -1.45, -.6, 2.4].map(y => { const r = rAt(y) + .02; return new THREE.CylinderGeometry(r, r, .45, 36, 1, true).rotateX(Math.PI / 2).translate(0, 0, y); });
  const leadGeo = hs => merge([1, -1].map(s => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 3.0], [0, 0, hs - .6], [0, .25, hs - .13], [0, .6, hs], [0, 4.35, hs]].map(([x, y, z]) => V(x, y, z * s))), 30, .25, 10)));
  const leads428 = leadGeo(4.28), leads508 = leadGeo(5.08);
  const CODES = { "330": "oong", "10k": "nkog", "1k": "nkrg" };
  const resistor = (val, leads) => { const g = new THREE.Group(); g.add(mesh(resGeo, M.resBody), mesh(leads, M.tin)); [...CODES[val]].forEach((c, k) => g.add(mesh(bandGeos[k], BANDS[c]))); return g; };
  const r330 = L.r330.map(([x, y]) => { const r = orient(resistor("330", leads428), [0, 1, 0], [0, 0, 1], [1, 0, 0]); r.position.set(x, y, ZB - 1.25); robot.add(r); return r; });
  const r10k = new THREE.Group(); L.r10k.forEach(([x, y]) => { const r = orient(resistor("10k", leads508), [-1, 0, 0], [0, 0, 1], [0, 1, 0]); r.position.set(x, y, ZB - 1.25); r10k.add(r); }); robot.add(r10k);
  const pwrR = orient(resistor("1k", leads428), [0, 1, 0], [0, 0, 1], [1, 0, 0]); pwrR.position.set(L.pwrR[0], L.pwrR[1], ZB - 1.25); robot.add(pwrR);

  /* ---------- pin headers: plastic from z0-2.5 to z0, pins from zLo to zHi ---------- */
  function header(n, z0, zLo, zHi) {
    const g = new THREE.Group(), X = k => (k - (n - 1) / 2) * 2.54;
    g.add(mesh(merge(Array.from({ length: n }, (_, k) => new RoundedBoxGeometry(2.5, 2.5, 2.5, 1, .2).translate(X(k), 0, z0 - 1.25))), M.hdr));
    g.add(mesh(merge(Array.from({ length: n }, (_, k) => new THREE.BoxGeometry(.64, .64, zHi - zLo).translate(X(k), 0, (zLo + zHi) / 2))), M.gold));
    return g;
  }

  /* ---------- HW-178 module (chip side towards the floor) ---------- */
  const MW = 40.6, MD = 17.8, [mx, my] = L.module, MZ = ZB - 2.5;
  const modBox = { xmin: -MW / 2, xmax: MW / 2, ymin: -MD / 2, ymax: MD / 2 };
  const modShape = shapeFrom([[-MW / 2, -MD / 2], [MW / 2, -MD / 2], [MW / 2, MD / 2], [-MW / 2, MD / 2]], [[-MW / 2 + 1.8, MD / 2 - 1.8, 2.2], [MW / 2 - 1.8, -MD / 2 + 1.8, 2.2]]);
  const modTex = canvasTex(Math.round(MW * 24), Math.round(MD * 24), (c, w, h) => {
    const X = x => (MW / 2 - x) * 24, Y = y => (MD / 2 - y) * 24;                       // as seen from below
    c.fillStyle = "#1d52b8"; c.fillRect(0, 0, w, h);
    const pad = (x, y) => { c.fillStyle = "#d8dadf"; c.beginPath(); c.arc(X(x), Y(y), 20, 0, 7); c.fill(); c.fillStyle = "#222"; c.beginPath(); c.arc(X(x), Y(y), 9, 0, 7); c.fill(); };
    c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
    for (let k = 0; k < 16; k++) { const x = -(k - 7.5) * 2.54; pad(x, 7.67); c.fillStyle = "#fff"; c.font = "600 20px Inter, Arial"; c.fillText("C" + k, X(x), Y(5.4)); }
    ["SIG", "S3", "S2", "S1", "S0", "EN", "VCC", "GND"].forEach((s, k) => { const x = -(k - 3.5) * 2.54; pad(x, -7.67); c.fillStyle = "#fff"; c.font = "600 20px Inter, Arial"; c.fillText(s, X(x), Y(-5.4)); });
    c.font = "700 34px Inter, Arial"; c.textAlign = "left"; c.fillText("HW-178", 16, Y(1.8)); c.textAlign = "right"; c.fillText("16CH MUX", w - 16, Y(1.8));
  });
  const module = new THREE.Group();
  const mg = new THREE.ExtrudeGeometry(modShape, { depth: T, bevelEnabled: false }); mg.translate(0, 0, MZ - T);
  module.add(mesh(mg, [M.modPcb, M.fr4]), mesh(face(modShape, modBox, true, MZ - T - .02), phys(0xffffff, .42, { map: modTex, clearcoat: .5 })));
  const chipTex = canvasTex(410, 265, (c, w) => { c.fillStyle = "#161616"; c.fillRect(0, 0, w, 265); c.fillStyle = "#8a8a8a"; c.font = "600 44px Arial"; c.textAlign = "center"; c.fillText("CD74HC4067", w / 2, 110); c.font = "500 32px Arial"; c.fillText("M96 · 2KCK", w / 2, 170); c.beginPath(); c.arc(40, 220, 14, 0, 7); c.fill(); });
  const chip = new THREE.Group();                                               // built upright (feet at -z), then flipped
  chip.add(mesh(new RoundedBoxGeometry(8.2, 5.3, 1.75, 2, .15), M.chip));
  chip.add(mesh(merge(Array.from({ length: 24 }, (_, n) => { const k = n % 12, s = n < 12 ? 1 : -1, x = (k - 5.5) * .65;
    return merge([new THREE.BoxGeometry(.24, .55, .18).translate(x, s * 2.92, .35), new THREE.BoxGeometry(.24, .18, 1.15).translate(x, s * 3.2, -.225), new THREE.BoxGeometry(.24, .6, .18).translate(x, s * 3.45, -.79)]); })), M.tin));
  const cfg = new THREE.PlaneGeometry(8, 5.1); cfg.translate(0, 0, .885); chip.add(new THREE.Mesh(cfg, std(0xffffff, .6, { map: chipTex })));
  chip.rotation.x = Math.PI; chip.position.z = MZ - T - .89; module.add(chip);    // marking faces the floor
  for (const x of [-8, 8]) { const cp = mesh(new RoundedBoxGeometry(1.6, .8, .8, 1, .1), M.cap); cp.position.set(x, -4.2, MZ - T - .4); module.add(cp); }
  const hC = header(16, ZB, MZ - T - 1.4, ZT + 1.5); hC.position.y = 7.67; module.add(hC);
  const hK = header(8, ZB, MZ - T - 1.4, ZT + 1.5); hK.position.y = -7.67; module.add(hK);
  module.position.set(mx, my, 0); robot.add(module);

  /* ---------- J1, power LED, ball caster ---------- */
  const j1 = header(8, ZB, ZB - 8.5, ZT + 1.5); j1.position.set(L.j1[0], L.j1[1], 0); robot.add(j1);
  const led = new THREE.Group();
  { const dome = new THREE.SphereGeometry(2.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2); dome.rotateX(-Math.PI / 2); dome.translate(0, 0, -5);
    const lb = merge([new THREE.CylinderGeometry(2.5, 2.5, 5, 32).rotateX(Math.PI / 2).translate(0, 0, -2.5), dome, new THREE.CylinderGeometry(2.9, 2.9, 1, 32).rotateX(Math.PI / 2).translate(0, 0, -.5)]);
    const lg = mesh(lb, M.redLed); lg.position.z = ZB - 1; led.add(lg);
    led.add(mesh(merge([-1.27, 1.27].map(x => new THREE.BoxGeometry(.5, .5, 4).translate(x, 0, ZB + .8))), M.tin));
    const ls = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff3030, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .8 })); ls.scale.set(14, 14, 1); ls.position.z = ZB - 7; led.add(ls); }
  led.position.set(L.led[0], L.led[1], 0); robot.add(led);
  const casterHoles = L.holes.filter(h => Math.abs(h[2] - 3) < .05), cy = casterHoles.reduce((a, h) => a + h[1], 0) / Math.max(1, casterHoles.length);
  const caster = new THREE.Group();
  caster.add(mesh(new RoundedBoxGeometry(20, 8, 2, 2, .6).translate(0, 0, ZB - 1), M.pla));
  caster.add(mesh(new THREE.CylinderGeometry(7.6, 7, 5, 32).rotateX(Math.PI / 2).translate(0, 0, ZB - 4.5), M.pla));
  caster.add(mesh(new THREE.SphereGeometry(6.5, 40, 24).translate(0, 0, FLOOR + 6.5), M.chrome));
  for (const x of [-7, 7]) caster.add(mesh(new THREE.CylinderGeometry(2.6, 2.6, 1.6, 24).rotateX(Math.PI / 2).translate(x, 0, ZT + .8), M.steel));
  caster.position.set(0, cy, 0); robot.add(caster);

  /* ---------- printed array cover (black + yellow) on the PCB top ---------- */
  const covShape = shapeFrom(L.outline, mountHoles.map(h => [h[0], h[1], 3.4]));
  const cover = new THREE.Group();
  const plate = new THREE.ExtrudeGeometry(covShape, { depth: 2.2, bevelEnabled: false, curveSegments: 16 }); plate.translate(0, 0, -2.2);
  cover.add(mesh(plate, M.pla));
  { let area = 0; const pts = L.outline; for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % pts.length]; area += a * d - c * b; }
    const sgn = area > 0 ? 1 : -1, lips = [];
    for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length], dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy); if (len < .3) continue;
      const nx = -dy / len * sgn, ny = dx / len * sgn, g = new THREE.BoxGeometry(len + 1.2, 1.6, -2.2 - ZT);
      g.rotateZ(Math.atan2(dy, dx)); g.translate((x1 + x2) / 2 + nx * .8, (y1 + y2) / 2 + ny * .8, (ZT - 2.2) / 2); lips.push(g); }
    cover.add(mesh(merge(lips), M.pla)); }
  const tb = L.tex, cS = 8;
  const covTex = canvasTex(Math.round((tb.xmax - tb.xmin) * cS), Math.round((tb.ymax - tb.ymin) * cS), (c, w, h) => {
    const X = x => (x - tb.xmin) * cS, Y = y => (tb.ymax - y) * cS;
    c.fillStyle = "#1b1b1e"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffc400"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `700 ${11 * cS}px "Space Grotesk", Arial Black, sans-serif`; c.fillText("XENOMINDS", X(0), Y(197));
    c.save(); c.translate(X(0), Y(150)); c.rotate(-Math.PI / 2); c.font = `700 ${4.6 * cS}px Inter, Arial, sans-serif`; c.fillText("16-CH IR ARRAY", 0, 0); c.restore();
  });
  cover.add(mesh(face(covShape, tb, false, .02), std(0xffffff, .55, { map: covTex })));
  robot.add(cover);

  /* ---------- the real printed parts ---------- */
  loadMsg("Loading your printed body and wheels…");
  const [gBody, gText, gDeck, gRim, gTyre] = await Promise.all(["body", "body_text", "deck", "rim", "tyre"].map(binMesh));
  const body = new THREE.Group(); body.add(mesh(gBody, M.pla), mesh(gText, M.plaY)); robot.add(body);
  const deck = new THREE.Group(); deck.add(mesh(gDeck, M.pla)); deck.position.z = 33.5; robot.add(deck);
  const AX = 15, WX = 84.05;                       // axle height (body frame) and rim inner face → 201.6 mm over the tyres
  const wheels = [1, -1].map(s => { const w = new THREE.Group(), spin = new THREE.Group(); spin.add(mesh(gRim, M.pla)); const ty = mesh(gTyre, M.tpu); ty.position.z = 1.25; spin.add(ty);
    w.add(spin); w.rotation.y = s * Math.PI / 2; w.position.set(s * WX, 0, AX); robot.add(w); return { w, spin, tyre: ty, s }; });

  /* ---------- 25GA-370 motors ---------- */
  function motor(s) {
    const g = new THREE.Group(), cyl = (r, len, x0, mat, seg = 40) => mesh(new THREE.CylinderGeometry(r, r, len, seg).rotateZ(Math.PI / 2).translate(s * (x0 - len / 2), 0, 0), mat);
    g.add(cyl(12.5, 21, 74, M.brass), cyl(12.7, 1.2, 74.2, M.steel), cyl(12.2, 31, 53, M.steel), cyl(11.8, 3, 22, M.hdr), cyl(2, 20, 94, M.steel, 16));
    for (const y of [-4, 4]) g.add(mesh(new THREE.BoxGeometry(1.2, 2.5, .4).translate(s * 18.4, y, 6), M.copper));
    for (const y of [-8.5, 8.5]) g.add(mesh(new THREE.CylinderGeometry(2.7, 2.7, 1.8, 24).rotateZ(Math.PI / 2).translate(s * 82.9, y, 0), M.steel));
    g.add(mesh(new THREE.TorusGeometry(12.9, .55, 6, 48).rotateY(Math.PI / 2).translate(s * 40, 0, 0), M.hdr));   // zip tie
    g.position.z = AX; robot.add(g); return g;
  }
  const motors = [motor(1), motor(-1)];

  /* ---------- extension board (Nano + TB6612FNG) on the 4 posts (66 × 46 mm) ---------- */
  const ext = new THREE.Group();
  ext.add(mesh(new RoundedBoxGeometry(70, 50, 1.6, 2, .5).translate(0, 44, 9.8), M.mask));
  ext.add(mesh(merge([-7.6, 7.6].map(dx => new THREE.BoxGeometry(2.5, 38.1, 8.4).translate(-16 + dx, 44, 14.8))), M.hdr));
  ext.add(mesh(new RoundedBoxGeometry(18, 43, 1.6, 2, .4).translate(-16, 44, 19.8), M.nano));
  ext.add(mesh(new THREE.BoxGeometry(7, 7, 1.2).translate(-16, 46, 21.2), M.chip), mesh(new THREE.BoxGeometry(8, 6, 3).translate(-16, 63, 22.1), M.steel));
  ext.add(mesh(merge([-8.9, 8.9].map(dx => new THREE.BoxGeometry(2.5, 20.3, 7.4).translate(18 + dx, 40, 14.3))), M.hdr));
  ext.add(mesh(new RoundedBoxGeometry(20, 20, 1.6, 2, .4).translate(18, 40, 18.8), M.tb), mesh(new THREE.BoxGeometry(5, 7, 1).translate(18, 40, 20.1), M.chip));
  robot.add(ext);

  /* ---------- top deck parts: 3S LiPo, OLED, buzzer, switch ---------- */
  const top = new THREE.Group(), DZ = 33.5 + 3;
  const lipoTex = canvasTex(512, 256, (c, w, h) => { c.fillStyle = "#2b5fd0"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffd400"; c.font = "800 64px Arial"; c.fillText("3S LiPo", 28, 100); c.fillStyle = "#fff"; c.font = "600 40px Arial"; c.fillText("11.1V  1300mAh", 28, 170); c.font = "500 30px Arial"; c.fillText("75C", 28, 220); });
  top.add(mesh(new RoundedBoxGeometry(73, 35, 24, 3, 2.5).translate(0, 3, DZ + 12), M.lipo));
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(56, 26), phys(0xffffff, .35, { map: lipoTex, clearcoat: .7 })); lp.position.set(-6, 3, DZ + 24.05); top.add(lp);
  top.add(mesh(merge([new THREE.BoxGeometry(75, 16, .8).translate(0, 3, DZ + 24.5), ...[-1, 1].flatMap(s => [new THREE.BoxGeometry(.8, 16, 24).translate(s * 37.3, 3, DZ + 12.2), new THREE.BoxGeometry(8, 16, .8).translate(s * 41, 3, DZ + .4)])]), M.strap));
  for (const [dx, m] of [[4, M.wireR], [-4, M.wireB]]) top.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(dx, -14.5, DZ + 8), V(dx, -20, DZ + 9), V(dx * .6, -24, DZ + 6)]), 20, 1.1, 8), m));
  top.add(mesh(new RoundedBoxGeometry(16, 8, 8, 2, 1).translate(0, -27, DZ + 5), M.xt60));
  const oledTex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); c.fillStyle = "#7fd4ff"; c.font = "700 30px monospace"; c.fillText("XENOMINDS", 26, 46); c.font = "20px monospace"; c.fillText("LINE  +0.0 mm", 30, 84); c.fillText("PID  RUN 12.4V", 30, 112); });
  top.add(mesh(new RoundedBoxGeometry(27, 27.3, 1.2, 2, .3).translate(0, 42, DZ + 6), M.modPcb));
  top.add(mesh(new THREE.BoxGeometry(26, 19, 1.2).translate(0, 43.5, DZ + 7.2), phys(0x050505, .05, { clearcoat: 1 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(22, 11), new THREE.MeshBasicMaterial({ map: oledTex })); scr.position.set(0, 44, DZ + 7.82); top.add(scr);
  top.add(mesh(new THREE.BoxGeometry(10, 2.5, 2.5).translate(0, 30.5, DZ + 7.9), M.hdr));
  top.add(mesh(new THREE.CylinderGeometry(6, 6, 9.5, 32).rotateX(Math.PI / 2).translate(-40, 42, DZ + 4.75), M.hdr), mesh(new THREE.CylinderGeometry(1.2, 1.2, .3, 16).rotateX(Math.PI / 2).translate(-40, 42, DZ + 9.6), M.recess));
  top.add(mesh(new THREE.CylinderGeometry(3.6, 3.6, 2.4, 6).rotateX(Math.PI / 2).translate(40, 42, DZ + 1.2), M.steel), mesh(new THREE.CylinderGeometry(.9, 1.3, 9, 12).rotateX(Math.PI / 2 - .35).translate(41.5, 42, DZ + 6.5), M.chrome));
  robot.add(top);

  /* ---------- floor with a line track ---------- */
  const PW = 700, PH = 700, TW = 700, TH = 1400, FY = 95, A1 = 48, A2 = 14;
  const lineX = v => A1 * Math.sin(2 * Math.PI * 2 * v) + A2 * Math.sin(2 * Math.PI * 5 * v + 1);
  const floorTex = canvasTex(1024, 2048, (c, w, h) => {
    c.fillStyle = "#efeee9"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * .035})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    c.fillStyle = "#141414";
    for (let py = 0; py < h; py++) { const v = 1 - (py + .5) / h, x = lineX(v), half = 9.5; c.fillRect((x - half) / TW * w + w / 2, py, half * 2 / TW * w, 1.3); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(PW / TW, PH / TH);
  const fade = canvasTex(256, 256, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, w * .2, w / 2, w / 2, w * .5); g.addColorStop(0, "#fff"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, w, w); }, false);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), std(0xffffff, .92, { map: floorTex, alphaMap: fade, transparent: true, depthWrite: false }));
  floor.receiveShadow = true; floor.position.set(0, FY, FLOOR); robot.add(floor);
  const coneGeo = new THREE.ConeGeometry(4.2, 1, 28, 1, true); coneGeo.translate(0, -.5, 0);   // apex at the lens, base on the floor (world space)
  const coneMat = new THREE.MeshBasicMaterial({ color: 0xb06bff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const spotGeo = new THREE.CircleGeometry(4.2, 32).rotateX(-Math.PI / 2);
  const beams = sensors.map(() => { const cm = new THREE.Mesh(coneGeo, coneMat), sp = new THREE.Mesh(spotGeo, new THREE.MeshBasicMaterial({ color: 0xc89bff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(cm, sp); return { cm, sp }; });

  /* ---------- labels ---------- */
  const labels = [];
  function label(text, parent, x, y, z, dark) { const d = document.createElement("div"); d.className = "lbl" + (dark ? " dk" : ""); d.textContent = text; const o = new CSS2DObject(d); o.position.set(x, y, z); parent.add(o); labels.push(d); return o; }
  label("3S LiPo · OLED · buzzer · switch", top, -50, 20, DZ + 28);
  label("Printed top deck", deck, 66, 58, 4, true);
  label("XENOMINDS printed body", body, -78, 100, 4);
  label("Nano + TB6612FNG board", ext, 40, 70, 12, true);
  label("25GA-370 · 12 V · 500 RPM", motors[0], 50, 0, 14);
  label("75 mm wheel + TPU tyre", wheels[0].w, 0, 38, 10, true);
  label("Array cover (black + yellow)", cover, -96, 120, 1);
  label("v8 PCB · 201.6 mm wide", pcb, 100, 112, ZB, true);
  label("HW-178 16-ch mux + 16 × 10 kΩ", module, 22, -6, ZB - 6);
  label("330 Ω × 16", r330[3], 0, 3, 0, true);
  label("TCRT5000L × 16", sensors[13], 0, 6, -10);
  label("J1: SIG S3 S2 S1 S0 EN VCC GND", j1, -12, -3, ZB - 8, true);
  label("Ball caster", caster, 12, 0, FLOOR + 6);

  /* ---------- explode ---------- */
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, cl = t => Math.min(1, Math.max(0, t));
  const parts = [], rec = (o, d, delay = 0) => parts.push({ o, p: o.position.clone(), d: V(...d), delay });
  rec(top, [0, 0, 150], .05); rec(deck, [0, 0, 105], .05); rec(ext, [0, 0, 62], .1); rec(body, [0, 0, 36]);
  motors.forEach(m => rec(m, [0, 0, 72], .1)); wheels.forEach(w => { rec(w.w, [w.s * 60, 0, 36], .05); rec(w.tyre, [0, 0, 18], .3); });
  rec(cover, [0, 0, 16], .1); rec(caster, [0, 0, -30], .2);
  r330.forEach((r, i) => rec(r, [0, 0, -12], .15 + i * .006)); rec(r10k, [0, 0, -12], .2); rec(pwrR, [0, 0, -12], .2); rec(led, [0, 0, -14], .2);
  rec(module, [0, 0, -24], .18); rec(j1, [0, 0, -16], .18);
  sensors.forEach((s, i) => rec(s, [0, 0, -34], .22 + Math.abs(i - 7.5) * .012));
  rec(floor, [0, 0, -70]);
  let E = 0, ET = 0, irOn = true;
  const slider = root.querySelector("#explode"), btnE = root.querySelector("#btnExplode"), btnIR = root.querySelector("#btnIR");
  function applyExplode(e) {
    for (const q of parts) q.o.position.copy(q.p).addScaledVector(q.d, ease(cl((e - q.delay) / (1 - q.delay))));
    const k = cl((e - .35) / .5); labels.forEach(d => d.style.opacity = k);
  }
  slider.addEventListener("input", () => { ET = E = +slider.value / 100; applyExplode(E); btnE.textContent = E > .5 ? "Assemble" : "Explode"; });
  btnE.addEventListener("click", () => { ET = E > .5 ? 0 : 1; btnE.textContent = ET ? "Assemble" : "Explode"; });
  btnIR.addEventListener("click", () => { irOn = !irOn; btnIR.setAttribute("aria-pressed", irOn); btnIR.textContent = irOn ? "IR on" : "IR off"; });

  /* ---------- camera views (world: robot front = -z, floor y = 0) ---------- */
  const sW = i => { const [x, y] = L.sensors[i]; return V(x, 22.5 + ZB - 8, 95 - y); };
  const VIEWS = { iso: [[330, 250, 330], [0, 30, -10]], under: [[110, -250, -170], [0, 10, -105]], side: [[470, 70, -20], [0, 30, -20]],
    front: [[0, 70, -560], [0, 25, -40]], top: [[0, 640, -1], [0, 0, -20]], sensor: [[sW(9).x + 40, 6, sW(9).z - 55], [sW(9).x, sW(9).y - 4, sW(9).z]] };
  camera.position.set(...VIEWS.iso[0]); controls.target.set(...VIEWS.iso[1]);
  let tw = null;
  function goView(n) { const [p, t] = VIEWS[n]; tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: V(...p), t1: V(...t), s: performance.now() }; controls.autoRotate = false; if (n === "sensor" && ET < .5) { ET = 1; btnE.textContent = "Assemble"; } }
  root.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => goView(b.dataset.view)));
  let idleT; controls.addEventListener("start", () => { controls.autoRotate = false; tw = null; clearTimeout(idleT); idleT = setTimeout(() => controls.autoRotate = true, 9000); });

  /* ---------- readout ---------- */
  const ro = root.querySelector("#readout"), rPos = root.querySelector("#rPos"), rErr = root.querySelector("#rErr");
  ro.innerHTML = Array.from({ length: 16 }, (_, i) => `<i title="S${i}"></i>`).join(""); const bars = [...ro.children];
  const XMAX = Math.max(...L.sensors.map(s => Math.abs(s[0])));

  /* ---------- loop ---------- */
  function size() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); labelR.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(stage); size(); applyExplode(0);
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches; if (reduce) controls.autoRotate = false;
  setTimeout(() => { ET = 1; btnE.textContent = "Assemble"; }, reduce ? 0 : 1800);
  let last = performance.now(), visible = true, frame = 0, wheelA = 0;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(root);
  const tmp = V(0, 0, 0), fpos = V(0, 0, 0), SPEED = 120;      // mm/s
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now; if (!visible) return;
    if (Math.abs(ET - E) > .0005) { E += (ET - E) * Math.min(1, dt * (reduce ? 60 : 1.6)); if (Math.abs(ET - E) < .002) E = ET; applyExplode(E); slider.value = Math.round(E * 100); }
    if (tw) { const k = ease(cl((now - tw.s) / 1100)); camera.position.lerpVectors(tw.p0, tw.p1, k); controls.target.lerpVectors(tw.t0, tw.t1, k); if (k >= 1) tw = null; }
    const drive = reduce ? 0 : dt * SPEED;
    floorTex.offset.y = (floorTex.offset.y + drive / TH) % 1; wheelA += drive / 37.6;
    wheels.forEach(w => w.spin.rotation.z = -w.s * wheelA);
    floor.getWorldPosition(fpos);
    let sw = 0, sxw = 0;
    sensors.forEach((s, i) => {
      const lens = tmp.set(-2.75, 8.1, 0); s.localToWorld(lens);
      const dist = Math.max(.1, lens.y - fpos.y), [x, y] = L.sensors[i];
      const v = ((y - FY) / PH + .5) * floorTex.repeat.y + floorTex.offset.y, lx = lineX(((v % 1) + 1) % 1);
      const r = Math.exp(-((x - lx) ** 2) / (2 * 7 ** 2));
      const { cm, sp } = beams[i]; cm.position.copy(lens); cm.scale.set(.25 + dist * .07, dist, .25 + dist * .07); cm.material.opacity = irOn ? .085 : 0;
      sp.position.set(lens.x, fpos.y + .05, lens.z); sp.scale.setScalar(.5 + dist * .06); sp.material.opacity = irOn ? (1 - r) * .5 : 0;
      bars[i].style.height = Math.max(2, r * 100) + "%"; bars[i].style.opacity = irOn ? 1 : .25; sw += r; sxw += r * x;
    });
    M.die.emissiveIntensity = irOn ? 3 : 0; glowMat.opacity = irOn ? .9 : 0;
    if (frame++ % 6 === 0) { const pos = sw > .05 ? sxw / sw : 0; rPos.textContent = (pos >= 0 ? "+" : "") + pos.toFixed(1) + " mm"; rErr.textContent = Math.round(pos / XMAX * 1000); }
    controls.update(); renderer.render(scene, camera); labelR.render(scene, camera);
    if (frame === 2) { const l = root.querySelector(".load"); if (l) { l.style.opacity = 0; setTimeout(() => l.remove(), 600); } }
  }
  window.__lfr3d = true;
  requestAnimationFrame(loop);
}
