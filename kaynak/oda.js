// Odanı Kur – 3D oda motoru + arayüz
import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { PARCA, STIL, ZEMIN, kumas, isik, lambader } from "./mobilya.js";

const $ = s => document.querySelector(s), { byId, tl, img, wa, toast } = window.AHM;
const sahneEl = $("#odaSahne"), cv = $("#odaTuval");
const sayi = n => n.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
const mobil = matchMedia("(pointer:coarse)").matches, azHareket = matchMedia("(prefers-reduced-motion:reduce)").matches;
const YUK = 2.7;

const DUVAR = [["Kırık beyaz", "#ece7df"], ["Bej", "#d8c8b2"], ["Vizon", "#b5a594"], ["Adaçayı", "#a3ab94"], ["Kiremit", "#b9795c"], ["Petrol", "#3f5a5f"], ["Antrasit", "#4b4a4a"]];
const ODALAR = {
  salon: { ad: "Salon", en: 6.6, boy: 4.6, sinir: [[3, 9], [2.6, 7]], tur: ["koltuk", "yemek", "tv"], parca: ["koltuk1", "tv", "masa", "koltuk2", "konsol", "sehpa", "berjer1", "berjer2", "lambader", "bitki"], acik: ["koltuk1", "tv", "masa", "koltuk2", "konsol", "sehpa", "lambader", "bitki"] },
  yatak: { ad: "Yatak odası", en: 5, boy: 4.2, sinir: [[2.6, 7], [2.6, 6]], tur: ["yatak"], parca: ["yatak", "komodin1", "komodin2", "dolap", "sifonyer", "bitki"], acik: ["yatak", "komodin1", "komodin2", "dolap", "sifonyer", "bitki"] },
};
const model = { koltuk: "truva", yemek: "gucci", tv: "tokyo", yatak: "kilyos" };
for (const t in model) if (window.AHM.state()[t]) model[t] = window.AHM.state()[t];
const D = { oda: "salon", saat: 14, duvar: DUVAR[0][1], zemin: "mese", bakis: "dis" };
for (const o of Object.values(ODALAR)) o.acik = new Set(o.acik);
const oda = () => ODALAR[D.oda];

/* ---------- Sahne ---------- */
const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
R.setPixelRatio(Math.min(devicePixelRatio, mobil ? 1.75 : 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02;
const S = new T.Scene(), kam = new T.PerspectiveCamera(30, 1, .05, 80);
S.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const gunes = new T.DirectionalLight("#fff", 3); gunes.castShadow = true; gunes.shadow.mapSize.setScalar(mobil ? 1024 : 2048); gunes.shadow.bias = -.0004; gunes.shadow.normalBias = .025; gunes.shadow.radius = 5; S.add(gunes, gunes.target);
const dolgu = new T.HemisphereLight("#fff", "#b79f86", .5); S.add(dolgu);
const avize = new T.PointLight("#ffc98a", 0, 14, 1.7); avize.castShadow = true; avize.shadow.mapSize.setScalar(mobil ? 512 : 1024); avize.shadow.bias = -.003; avize.shadow.normalBias = .03; avize.shadow.radius = 6; S.add(avize);
const lambaIsik = new T.PointLight("#ffb368", 0, 6, 1.8); S.add(lambaIsik);
const kabuk = new T.Group(), esya = new T.Group(); S.add(kabuk, esya);
let duvarlar = [], duvarMat = new T.MeshStandardMaterial({ roughness: .94 }), zeminMat = ZEMIN[D.zemin].yap(), gok = new T.MeshBasicMaterial(), pencere = { x: 0 }, halo;
const parcalar = {}; let kirli = 3, gorunur = false, secili = null, suruk = null;
R.shadowMap.autoUpdate = false; const TAM = R.getPixelRatio(); let oran = TAM, yavas = 0;
const ciz = (n = 2) => { kirli = Math.max(kirli, n); };
const golge = () => { R.shadowMap.needsUpdate = true; };

const mesh = (g, m, x, y, z, golge = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = golge; o.receiveShadow = true; return o; };
function temizle(g) { g.traverse(o => o.geometry?.dispose()); g.clear(); }
function perde(w, h, kat, derin, mat) { const g = new T.PlaneGeometry(w, h, kat * 10, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w + .5) * kat * Math.PI * 2) * derin); g.computeVertexNormals(); return new T.Mesh(g, mat); }
const perdeMat = Object.assign(kumas("#b9a994", 5), { side: T.DoubleSide }), tulMat = new T.MeshStandardMaterial({ color: "#fff", transparent: true, opacity: .34, side: T.DoubleSide, depthWrite: false });
const beyaz = new T.MeshStandardMaterial({ color: "#f3f0ea", roughness: .5 }), kasa = new T.MeshStandardMaterial({ color: "#2b2a29", roughness: .5 }), pirinc = new T.MeshStandardMaterial({ color: "#c79a4b", metalness: 1, roughness: .28 });
const halka = new T.MeshStandardMaterial({ color: "#fff3dd", emissive: "#ffc27a", emissiveIntensity: 0 }); halka.userData.guc = 4;
const halkaGrup = new T.Group();
{ const a = new T.Mesh(new T.TorusGeometry(.42, .016, 14, 90), halka); a.rotation.x = Math.PI / 2; const b = a.clone(); b.scale.setScalar(.62); b.position.set(.1, .2, 0); halkaGrup.add(a, b); for (let i = 0; i < 3; i++) { const t = new T.Mesh(new T.CylinderGeometry(.0025, .0025, .62, 6), pirinc); t.position.set(Math.cos(i * 2.1) * .42, .31, Math.sin(i * 2.1) * .42); halkaGrup.add(t); } S.add(halkaGrup); }

function odaKur() {
  temizle(kabuk); duvarlar = []; const W = oda().en, B = oda().boy, k = .12;
  const z = mesh(new T.BoxGeometry(W + k * 2, .12, B + k * 2), beyaz, 0, -.0602, 0, false); kabuk.add(z);
  const fg = new T.PlaneGeometry(W, B), uv = fg.attributes.uv, ps = fg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i), ps.getY(i));
  const f = mesh(fg, zeminMat, 0, .001, 0, false); f.rotation.x = -Math.PI / 2; f.name = "zemin"; kabuk.add(f);
  pencere = D.oda === "salon" ? { x: Math.max(-W / 2 + 1.5, Math.min(0, -W / 2 + 2.35)), w: Math.min(2.2, W - 1.4), y0: .95, y1: 2.3 } : { x: -W / 2 + 1.05, w: 1.3, y0: .95, y1: 2.3 };
  const duvar = (uz, delik, poz, ry, n) => {
    const g = new T.Group(), s = new T.Shape(); s.moveTo(-uz / 2, 0); s.lineTo(uz / 2, 0); s.lineTo(uz / 2, YUK); s.lineTo(-uz / 2, YUK); s.closePath();
    if (delik) { const h = new T.Path(), a = delik.x - delik.w / 2, b = delik.x + delik.w / 2; h.moveTo(a, delik.y0); h.lineTo(a, delik.y1); h.lineTo(b, delik.y1); h.lineTo(b, delik.y0); h.closePath(); s.holes.push(h); }
    g.add(mesh(new T.ExtrudeGeometry(s, { depth: k, bevelEnabled: false }), duvarMat, 0, 0, -k), mesh(new T.BoxGeometry(uz, .09, .016), beyaz, 0, .045, .008, false));
    if (delik) {
      const { x, w, y0, y1 } = delik, h = y1 - y0, c = (y0 + y1) / 2;
      for (const q of [-1, 0, 1]) g.add(mesh(new T.BoxGeometry(.045, h, .05), kasa, x + q * (w / 2 - .02), c, -.05)); for (const q of [-1, 1]) g.add(mesh(new T.BoxGeometry(w, .045, .05), kasa, x, c + q * (h / 2 - .02), -.05));
      g.add(mesh(new T.BoxGeometry(w + .1, .03, .17), beyaz, x, y0 - .012, .03)); const cam = new T.Mesh(new T.PlaneGeometry(w, h), gok); cam.position.set(x, c, -.09); g.add(cam);
      const t = perde(w + .3, 2.5, 16, .018, tulMat); t.position.set(x, 1.27, .1); g.add(t);
      for (const q of [-1, 1]) { const p = perde(.42, 2.5, 5, .035, perdeMat); p.position.set(x + q * (w / 2 + .22), 1.27, .13); p.castShadow = p.receiveShadow = true; g.add(p); }
      const r = mesh(new T.CylinderGeometry(.012, .012, w + 1, 12), pirinc, x, 2.54, .12); r.rotation.z = Math.PI / 2; g.add(r);
    }
    g.position.set(...poz); g.rotation.y = ry; g.userData.n = n; duvarlar.push(g); kabuk.add(g);
  };
  duvar(W, pencere, [0, 0, -B / 2], 0, [0, 1]); duvar(B, null, [-W / 2, 0, 0], Math.PI / 2, [1, 0]); duvar(B, null, [W / 2, 0, 0], -Math.PI / 2, [-1, 0]); duvar(W, null, [0, 0, B / 2], Math.PI, [0, -1]);
  const tavan = new T.Group(); tavan.add(mesh(new T.BoxGeometry(W + k * 2, .1, B + k * 2), beyaz, 0, YUK + .05, 0)); tavan.userData.tavan = 1; duvarlar.push(tavan); kabuk.add(tavan);
  // her yüzey ayrı gizlenebilsin diye malzemeler kopyalanır
  duvarlar.forEach(g => { const m = new Map(); g.traverse(o => { if (o.isMesh && o.material !== duvarMat) { if (!m.has(o.material)) { const c = o.material.clone(); c.userData.asil = o.material; m.set(o.material, c); } o.material = m.get(o.material); } else if (o.isMesh) { o.material = duvarMat.clone(); } }); });
  const sc = gunes.shadow.camera, r = Math.hypot(W, B) / 2 + .6; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 1; sc.far = 26; sc.updateProjectionMatrix();
  boya(); saatUygula(); golgeKirli = 4;
}
function boya() { duvarMat.color.set(D.duvar); duvarlar.forEach(g => g.traverse(o => { if (o.isMesh && o.geometry.type === "ExtrudeGeometry") o.material.color.set(D.duvar); })); ciz(); }

/* ---------- Eşyalar ---------- */
function pisir(g) { // aynı malzemeleri tek geometride birleştir
  g.updateMatrixWorld(true); const gr = new Map();
  g.traverse(o => { if (!o.isMesh) return; let q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const a of Object.keys(q.attributes)) if (!["position", "normal", "uv"].includes(a)) q.deleteAttribute(a); q.applyMatrix4(o.matrixWorld); const m = o.material, k = JSON.stringify([m.color?.getHex(), m.roughness, m.metalness, m.map?.uuid || 0, m.emissive?.getHex(), m.side, !!m.bumpMap, m.type]); if (!gr.has(k)) gr.set(k, [m, []]); gr.get(k)[1].push(q); });
  const c = new T.Group(); for (const [m, l] of gr.values()) { const o = new T.Mesh(mergeGeometries(l), m); o.castShadow = o.receiveShadow = true; c.add(o); } return c;
}
const golgeDoku = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.filter = "blur(11px)"; x.fillStyle = "#000"; x.fillRect(24, 24, 80, 80); return new T.CanvasTexture(c); })();
const golgeMat = new T.MeshBasicMaterial({ map: golgeDoku, transparent: true, opacity: .42, depthWrite: false });
const kirmizi = new T.LineBasicMaterial({ color: "#e3291c" }), siyahC = new T.LineBasicMaterial({ color: "#111" });
const stilAdi = id => PARCA[id].tur ? model[PARCA[id].tur] : "-";
function parcaAl(id) {
  let p = parcalar[id]; const st = stilAdi(id);
  if (p && p.st === st) return p;
  const eski = p; if (eski) { esya.remove(eski.g); eski.g.traverse(o => o.geometry?.dispose()); }
  const b = PARCA[id], g = new T.Group(), ic = pisir(b.yap(STIL[st])); g.add(ic);
  const gl = new T.Mesh(new T.PlaneGeometry(b.w * 1.45, b.d * 1.6), golgeMat); gl.rotation.x = -Math.PI / 2; gl.position.y = .013; g.add(gl);
  const x = b.w / 2 + .03, z = b.d / 2 + .03, cg = new T.BufferGeometry().setFromPoints([[-x, -z], [x, -z], [x, z], [-x, z]].map(([a, c]) => new T.Vector3(a, .02, c)));
  const cizgi = new T.LineLoop(cg, siyahC); cizgi.visible = false; g.add(cizgi);
  g.userData.id = id; p = parcalar[id] = { id, st, g, ic, cizgi, x: 0, z: 0, r: 0, kon: false, dus: 1, ...(eski ? { x: eski.x, z: eski.z, r: eski.r, kon: eski.kon } : {}) };
  g.position.set(p.x, 0, p.z); g.rotation.y = p.r * Math.PI / 2; return p;
}
const boyut = (id, r) => r % 2 ? [PARCA[id].d, PARCA[id].w] : [PARCA[id].w, PARCA[id].d];
const kutu = (id, x, z, r) => { const [w, d] = boyut(id, r); return [x - w / 2, z - d / 2, x + w / 2, z + d / 2]; };
const carpis = (a, b, m = 0) => a[0] < b[2] + m - .001 && a[2] > b[0] - m + .001 && a[1] < b[3] + m - .001 && a[3] > b[1] - m + .001;
const konan = () => [...oda().acik].map(i => parcalar[i]).filter(p => p?.kon);

/* Otomatik yerleşim: her parça tercih ettiği yere en yakın boş yeri bulur */
function tercih(id, W, B) {
  const a = oda().acik, yem = a.has("masa"), bol = yem && W > 5.6, zE = bol ? Math.min(4.1, W - 2.7) : W, sol = -W / 2, x1 = sol + Math.max(1.25, zE / 2 + .1);
  switch (id) {
    case "koltuk1": return [[x1, -B / 2 + .5, 0], "duvar"];
    case "tv": return [[sol + .23, Math.min(.25, B / 2 - 1), 1], "duvar"];
    case "koltuk2": return [bol ? [sol + zE - .45, .35, 3] : [W / 2 - .5, .4, 3], bol ? "serbest" : "duvar"];
    case "sehpa": return [[x1 - .1, Math.min(.35, -B / 2 + 1.75), 0], "serbest"];
    case "masa": return [bol ? [W / 2 - 1.1, .25, 1] : [0, B / 2 - 1, 0], "serbest"];
    case "konsol": return [[W / 2 - 1, -B / 2 + .24, 0], "duvar"];
    case "berjer1": return [[x1 - .75, B / 2 - .6, 2], "serbest"];
    case "berjer2": return [[x1 + .5, B / 2 - .6, 2], "serbest"];
    case "lambader": return [[sol + .3, -B / 2 + .3, 0], "duvar"];
    case "yatak": return [[sol + 1.12, .35, 1], "duvar"];
    case "komodin1": { const y = parcalar.yatak; return [y?.kon ? [y.x - 1.12 + .21, y.z - 1.2, 1] : [sol + .3, -B / 2 + .4, 1], "duvar"]; }
    case "komodin2": { const y = parcalar.yatak; return [y?.kon ? [y.x - 1.12 + .21, y.z + 1.2, 1] : [sol + .3, B / 2 - .4, 1], "duvar"]; }
    case "dolap": return [[W / 2 - 1.25, -B / 2 + .32, 0], "duvar"];
    case "sifonyer": return [[W / 2 - .24, .5, 3], "duvar"];
    default: return [D.oda === "salon" ? [sol + .35, B / 2 - .35, 1] : [W / 2 - .35, B / 2 - .35, 0], "duvar"];
  }
}
function yerlestir(hemen) {
  const W = oda().en, B = oda().boy, dolu = [];
  Object.values(parcalar).forEach(p => p.kon = false);
  for (const id of oda().parca) {
    if (!oda().acik.has(id)) continue; const p = parcaAl(id), [t, tip] = tercih(id, W, B), pay = id === "masa" || id === "koltuk2" ? .12 : .03; let en = null, enK = 1e9;
    const dene = (x, z, r) => {
      const [w, d] = boyut(id, r), X = W / 2 - w / 2, Z = B / 2 - d / 2; if (X < 0 || Z < 0) return; x = T.MathUtils.clamp(x, -X, X); z = T.MathUtils.clamp(z, -Z, Z);
      const k = Math.hypot(x - t[0], z - t[1]) + (r === t[2] ? 0 : 1.6); if (k >= enK) return; const b = kutu(id, x, z, r); if (dolu.some(q => carpis(b, q, pay))) return; en = [x, z, r]; enK = k;
    };
    dene(...t);
    for (let r = 0; r < 4; r++) {
      for (let u = -W / 2; u <= W / 2; u += .08) { if (r === 0) dene(u, -B, 0); if (r === 2 && tip !== "duvar") dene(u, B, 2); } for (let u = -B / 2; u <= B / 2; u += .08) { if (r === 1) dene(-W, u, 1); if (r === 3) dene(W, u, 3); }
      if (tip === "serbest") for (let x = -W / 2; x <= W / 2; x += .16) for (let z = -B / 2; z <= B / 2; z += .16) dene(x, z, r);
    }
    if (en) { const yeni = !p.g.parent; [p.x, p.z, p.r] = en; p.kon = true; dolu.push(kutu(id, ...en)); if (yeni || hemen) { p.g.position.set(p.x, 0, p.z); p.g.rotation.y = p.r * Math.PI / 2; } }
  }
  yansit();
}
function yansit() {
  for (const p of Object.values(parcalar)) { const v = oda().parca.includes(p.id) && oda().acik.has(p.id) && p.kon; if (v && !p.g.parent) { esya.add(p.g); p.g.position.set(p.x, 0, p.z); p.g.rotation.y = p.r * Math.PI / 2; } else if (!v && p.g.parent) { esya.remove(p.g); if (secili === p.id) sec(null); } }
  haliKoy(); denetle(); golgeKirli = 4; ciz(60);
}
function haliKoy() {
  golgeKirli = 4;
  if (halo) { S.remove(halo); halo.geometry.dispose(); halo = null; } const m = D.oda === "salon" ? parcalar.sehpa : parcalar.yatak; if (!m?.kon) return;
  const W = oda().en, B = oda().boy, w = D.oda === "salon" ? 2.7 : 1.9, d = D.oda === "salon" ? 1.9 : 2.7, x = T.MathUtils.clamp(m.x + (D.oda === "salon" ? 0 : .55), -W / 2 + w / 2 + .1, W / 2 - w / 2 - .1), z = T.MathUtils.clamp(m.z, -B / 2 + d / 2 + .1, B / 2 - d / 2 - .1);
  if (W < w + .2 || B < d + .2) return; halo = mesh(new T.BoxGeometry(w, .012, d), haliMat, x, .006, z, false); S.add(halo);
}
const haliMat = (() => { // bordürlü düz dokuma halı
  const c = document.createElement("canvas"); c.width = 900; c.height = 640; const x = c.getContext("2d"); x.fillStyle = "#cfc4b3"; x.fillRect(0, 0, 900, 640);
  for (let y = 0; y < 640; y += 3) { x.fillStyle = `rgba(${y % 2 ? "90,75,60" : "255,250,240"},${.05 + Math.random() * .1})`; x.fillRect(0, y, 900, 2); }
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(110,95,78,${Math.random() * .07})`; x.fillRect(Math.random() * 900, Math.random() * 640, 30 + Math.random() * 160, 3 + Math.random() * 14); }
  x.strokeStyle = "#8f7f6c"; x.lineWidth = 7; x.strokeRect(34, 34, 832, 572); x.lineWidth = 2; x.strokeRect(50, 50, 800, 540);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return new T.MeshStandardMaterial({ map: t, roughness: 1 });
})();

/* ---------- Denetim: sığıyor mu? ---------- */
function denetle() {
  const l = konan(), kotu = new Set(); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (carpis(kutu(l[i].id, l[i].x, l[i].z, l[i].r), kutu(l[j].id, l[j].x, l[j].z, l[j].r), -.02)) { kotu.add(l[i]); kotu.add(l[j]); }
  Object.values(parcalar).forEach(p => { p.cizgi.material = kotu.has(p) ? kirmizi : siyahC; p.cizgi.visible = kotu.has(p) || secili === p.id; });
  const sigmayan = oda().parca.filter(i => oda().acik.has(i) && !parcalar[i]?.kon).map(i => PARCA[i].ad), alan = oda().en * oda().boy, bos = Math.max(0, 1 - l.reduce((s, p) => s + PARCA[p.id].w * PARCA[p.id].d, 0) / alan);
  const k = $("#odaSonuc"), sorun = sigmayan.length || kotu.size; k.classList.toggle("kotu", !!sorun);
  k.innerHTML = sigmayan.length ? `<b>${sigmayan.length} parça sığmıyor</b><span>${sigmayan.join(", ")}. Odayı büyütün ya da parça çıkarın.</span>` : kotu.size ? `<b>Üst üste gelen parça var</b><span>${[...kotu].map(p => PARCA[p.id].ad).join(", ")}</span>` : l.length ? `<b>Hepsi sığıyor</b><span>${sayi(+alan.toFixed(1))} m² odada zeminin %${Math.round(bos * 100)} kadarı boş kalıyor.</span>` : `<b>Oda boş</b><span>Aşağıdan parça ekleyin.</span>`;
  parcaCiz();
}

/* ---------- Gün ışığı ---------- */
const renk = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t);
function saatUygula() {
  const s = D.saat, gun = 1 - T.MathUtils.smoothstep(s, 17.3, 20), altin = Math.exp(-(((s - 18) / 1.3) ** 2)), sabah = Math.exp(-(((s - 8) / 1.5) ** 2)), u = (s - 13) / 6;
  gunes.position.set(pencere.x - u * 5.5, 2.2 + 5 * Math.max(.12, Math.cos(u * 1.35)), -oda().boy / 2 - 5); gunes.target.position.set(pencere.x * .4, 0, .3);
  gunes.intensity = 5.6 * gun; gunes.color.copy(renk("#fff4e2", "#ff9d4d", Math.max(altin, sabah * .45)));
  S.environmentIntensity = .07 + .34 * gun; dolgu.intensity = .12 + .62 * gun; dolgu.color.copy(renk("#8fa3cc", "#fff3e4", gun));
  const g = 1 - T.MathUtils.smoothstep(gun, .15, .8); avize.intensity = 17 * g; lambaIsik.intensity = 5 * g;
  [...isik, halka].forEach(m => { m.emissiveIntensity = (m.userData.guc || 3) * g; }); halka.emissiveIntensity = 4 * g;
  Object.values(parcalar).forEach(p => p.ic.traverse(o => { if (o.material?.userData.guc) o.material.emissiveIntensity = o.material.userData.guc * g; }));
  const gk = renk(renk("#101a30", "#dbe9f3", gun), "#ffb576", altin * .75); gok.color.copy(gk); duvarlar.forEach(d => d.traverse(o => { if (o.material?.isMeshBasicMaterial) o.material.color.copy(gk); }));
  tulMat.opacity = .34; sahneEl.style.background = `#${renk(renk("#1b1c22", "#e4dfd8", gun), "#d9b493", altin * .55).getHexString()}`; sahneEl.classList.toggle("gece", gun < .45);
  golgeKirli = 4; const sa = Math.floor(s), dk = Math.round((s - sa) * 4) * 15 % 60; $("#odaSaatYazi").textContent = `${String(sa).padStart(2, "0")}:${String(dk).padStart(2, "0")}`; ciz();
}

/* ---------- Kamera ---------- */
const K = { th: .62, fi: .92, uz: 11, y: .75, X: 0, Z: 0 }, H = { ...K }, I = { x: 0, z: 0, yaw: 0, pit: -.12 }, J = { ...I }; let ic = false, fov = 30;
function bakis(b) {
  D.bakis = b; document.querySelectorAll("#odaBakis button").forEach(x => x.classList.toggle("on", x.dataset.b === b)); const W = oda().en, B = oda().boy; ic = b === "ic"; sec(null);
  if (ic) { Object.assign(J, { x: W / 2 - .55, z: B / 2 - .45, yaw: Math.atan2(W * .8, B * .8), pit: -.16 }); Object.assign(I, J); }
  else { H.th = b === "ust" ? 0 : .62; H.fi = b === "ust" ? .02 : .92; uzaklik(); }
  $("#odaIpucu").classList.remove("gitti"); $("#odaIpucu").textContent = ic ? "Sürükleyerek etrafa bakın, yere dokunup yürüyün" : "Mobilyayı seçip sürükleyin, boş yerden tutup odayı çevirin"; ciz(90);
}
function uzaklik() { const W = oda().en + .4, B = oda().boy + .4, as = kam.aspect, t = Math.tan(15 * Math.PI / 180); H.uz = D.bakis === "ust" ? Math.max(B / 2 / t * 1.36, W / 2 / t / as * 1.3) + 1 : Math.max((W * .82 + B * .58) / 2 / t / as * 1.02, (W * .3 + B * .5 + YUK * .72) / 2 / t * 1.0) + 1.6; H.y = D.bakis === "ust" ? 0 : .8; }
function kamera(dt) {
  const e = 1 - Math.exp(-dt * 7); let hareket = 0; const it = (o, h) => { for (const k in o) { const f = h[k] - o[k]; o[k] += f * e; hareket += Math.abs(f); } };
  if (ic) { it(I, J); kam.position.set(I.x, 1.5, I.z); kam.rotation.set(I.pit, I.yaw, 0, "YXZ"); }
  else { it(K, H); kam.position.set(Math.sin(K.th) * Math.sin(K.fi) * K.uz, K.y + Math.cos(K.fi) * K.uz, Math.cos(K.th) * Math.sin(K.fi) * K.uz); kam.lookAt(0, K.y, 0); }
  const nf = ic ? (kam.aspect < 1 ? 78 : 62) : 30; if (Math.abs(fov - nf) > .01) { fov = nf; kam.fov = fov; kam.updateProjectionMatrix(); }
  const W = oda().en, B = oda().boy; duvarlar.forEach(g => { let gizli; if (g.userData.tavan) gizli = !ic; else { const [a, b] = g.userData.n; gizli = !ic && (a ? (kam.position.x + a * W / 2) * a < .3 : (kam.position.z + b * B / 2) * b < .3); } if (g.userData.gizli !== gizli) { g.userData.gizli = gizli; g.traverse(o => { if (o.isMesh) { o.material.colorWrite = !gizli; o.material.depthWrite = !gizli && !o.material.transparent; } }); } });
  halkaGrup.visible = true; return hareket > .002;
}

/* ---------- Döngü ---------- */
let once = 0, golgeKirli = 3;
function dongu(t) {
  requestAnimationFrame(dongu); if (!gorunur) return; const dt = Math.min(.12, (t - once) / 1000 || .016); once = t; let h = kamera(dt);
  let es = false; for (const p of Object.values(parcalar)) if (p.g.parent) {
    const h0 = h; h = false;
    const e = 1 - Math.exp(-dt * (suruk?.id === p.id ? 30 : 9)), g = p.g, dx = p.x - g.position.x, dz = p.z - g.position.z; let dr = p.r * Math.PI / 2 - g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); g.position.x += dx * e; g.position.z += dz * e; g.rotation.y += dr * e; if (Math.abs(dx) + Math.abs(dz) + Math.abs(dr) > .001) h = true;
    p.g.visible = !(p.bekle > 0); if (p.bekle > 0) { p.bekle -= dt; h = true; } else if (p.dus > 0) { p.dus = azHareket ? 0 : Math.max(0, p.dus - dt / .55); const q = p.dus; p.ic.position.y = q * q * 1.5 + (suruk?.id === p.id ? .05 : 0); h = true; } else { const y = suruk?.id === p.id ? .05 : 0, f = y - p.ic.position.y; p.ic.position.y += f * e; if (Math.abs(f) > .001) h = true; }
    es ||= h; h ||= h0;
  }
  if (es || golgeKirli > 0) { golge(); golgeKirli--; }
  const lm = parcalar.lambader; if (lm?.kon && lm.g.parent) { lambaIsik.visible = true; lambaIsik.position.set(lm.g.position.x, 1.5, lm.g.position.z); } else if (D.oda === "yatak" && parcalar.komodin1?.kon) { lambaIsik.visible = true; lambaIsik.position.set(parcalar.komodin1.g.position.x + .1, .85, parcalar.komodin1.g.position.z); } else lambaIsik.visible = false;
  const od = D.oda === "salon" ? (parcalar.masa?.kon ? parcalar.masa.g.position : parcalar.sehpa?.kon ? parcalar.sehpa.g.position : null) : null; halkaGrup.position.set(od?.x ?? .3, 2.05, od?.z ?? .2); avize.position.set(halkaGrup.position.x, 1.98, halkaGrup.position.z);
  if (h) kirli = Math.max(kirli, 2); if (kirli-- > 0) {
    // zayıf ekran kartında hareket sırasında çözünürlük düşer, durunca tam çizilir
    if (h) { yavas = dt > .03 ? yavas + 1 : Math.max(0, yavas - 1); if (yavas > 10 && oran > .8) { oran = Math.max(.8, oran * .8); yavas = 0; oranla(); } } else if (kirli <= 0 && oran !== TAM) { oranla(TAM); }
    R.render(S, kam); etiketler();
  } else kirli = 0;
}
const pv = new T.Vector3();
function ekran(x, y, z) { pv.set(x, y, z).project(kam); return [(pv.x + 1) / 2 * sahneEl.clientWidth, (1 - pv.y) / 2 * sahneEl.clientHeight]; }
function koy(el, [x, y]) { el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
function etiketler() {
  const W = oda().en, B = oda().boy, pay = D.bakis === "ust" ? 1.02 : .42, e = $("#olcuEn"), b = $("#olcuBoy"), a = $("#odaArac"); e.hidden = b.hidden = ic;
  if (!ic) { koy(e, ekran(0, 0, (Math.cos(K.th) >= 0 ? 1 : -1) * (B / 2 + pay))); koy(b, ekran((Math.sin(K.th) >= -.01 ? 1 : -1) * (W / 2 + pay), 0, 0)); e.textContent = sayi(W) + " m"; b.textContent = sayi(B) + " m"; }
  const p = secili && parcalar[secili]; a.hidden = !p; sahneEl.classList.toggle("secili", !!p); if (p && sahneEl.clientWidth < 700) koy(a, [sahneEl.clientWidth / 2, sahneEl.clientHeight - 100]); else if (p) { const [x, y] = ekran(p.g.position.x, PARCA[p.id].h + .3, p.g.position.z); koy(a, [T.MathUtils.clamp(x, 125, sahneEl.clientWidth - 125), Math.max(92, y)]); }
}
function oranla(o = oran) { R.setPixelRatio(o); }
function boyutla() { const w = sahneEl.clientWidth, h = sahneEl.clientHeight; R.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); uzaklik(); ciz(); }

/* ---------- Seçme ve sürükleme ---------- */
const ray = new T.Raycaster(), nk = new T.Vector2(), yer = new T.Plane(new T.Vector3(0, 1, 0), 0), vur = new T.Vector3();
const isin = e => { const b = cv.getBoundingClientRect(); nk.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(nk, kam); };
function bul(e) { isin(e); for (const h of ray.intersectObjects(esya.children, true)) { if (h.object.isLine || h.object.material === golgeMat) continue; let o = h.object; while (o && !o.userData.id) o = o.parent; if (o) return o.userData.id; } return null; }
function olcu(p) { const [x0, z0, x1, z1] = kutu(p.id, p.x, p.z, p.r), W = oda().en / 2, B = oda().boy / 2, c = v => Math.max(0, Math.round(v * 100)), b = PARCA[p.id]; return `${Math.round(b.w * 100)} × ${Math.round(b.d * 100)} cm · duvara ${Math.min(c(x0 + W), c(W - x1), c(z0 + B), c(B - z1))} cm`; }
function sec(id) { secili = id; const p = parcalar[id]; if (p) { $("#aracAd").textContent = PARCA[id].ad + (PARCA[id].tur ? ` · ${byId(p.st).ad}` : ""); $("#aracOlcu").textContent = olcu(p); } Object.values(parcalar).forEach(q => { q.cizgi.visible = q.id === id || q.cizgi.material === kirmizi; }); ciz(20); }
let bas = null; const parmak = new Map(); let tut = 0;
cv.addEventListener("touchstart", e => { if (e.touches.length > 1 || (secili && !ic && bul(e.touches[0]) === secili) || ic) e.preventDefault(); }, { passive: false });
cv.addEventListener("pointerdown", e => {
  parmak.set(e.pointerId, e); cv.setPointerCapture(e.pointerId); if (parmak.size === 2) { const [a, b] = [...parmak.values()]; tut = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); suruk = null; bas = null; return; }
  bas = { x: e.clientX, y: e.clientY, th: H.th, fi: H.fi, yaw: J.yaw, pit: J.pit, git: false }; if (ic) return; const id = bul(e); bas.id = id;
  if (id && (e.pointerType === "mouse" || id === secili)) { const p = parcalar[id]; ray.ray.intersectPlane(yer, vur); suruk = { id, dx: p.x - vur.x, dz: p.z - vur.z }; }
});
cv.addEventListener("pointermove", e => {
  if (parmak.has(e.pointerId)) parmak.set(e.pointerId, e);
  if (parmak.size === 2) { const [a, b] = [...parmak.values()], u = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (!ic) H.uz = T.MathUtils.clamp(H.uz * tut / u, 5, 26); tut = u; ciz(20); return; }
  if (!bas) { if (e.pointerType === "mouse" && !ic) cv.style.cursor = bul(e) ? "move" : "grab"; return; }
  const dx = e.clientX - bas.x, dy = e.clientY - bas.y; if (!bas.git && Math.hypot(dx, dy) < 5) return; bas.git = true; $("#odaIpucu").classList.add("gitti");
  if (suruk) {
    const p = parcalar[suruk.id]; if (secili !== p.id) sec(p.id); isin(e); if (!ray.ray.intersectPlane(yer, vur)) return; const [w, d] = boyut(p.id, p.r), X = oda().en / 2 - w / 2, Z = oda().boy / 2 - d / 2; let x = T.MathUtils.clamp(vur.x + suruk.dx, -X, X), z = T.MathUtils.clamp(vur.z + suruk.dz, -Z, Z);
    if (X - Math.abs(x) < .12) x = Math.sign(x) * X; if (Z - Math.abs(z) < .12) z = Math.sign(z) * Z; p.x = x; p.z = z; $("#aracOlcu").textContent = olcu(p); denetle(); if (p.id === "sehpa" || p.id === "yatak") haliKoy();
  } else if (ic) { J.yaw = bas.yaw + dx * .0042; J.pit = T.MathUtils.clamp(bas.pit + dy * .003, -.9, .5); }
  else { H.th = bas.th - dx * .0065; if (D.bakis === "ust") { if (Math.abs(dy) > 30) { D.bakis = "dis"; document.querySelectorAll("#odaBakis button").forEach(x => x.classList.toggle("on", x.dataset.b === "dis")); } } H.fi = T.MathUtils.clamp(bas.fi - dy * .005, .02, 1.42); }
  ciz(30);
});
const birak = e => {
  parmak.delete(e.pointerId); if (bas && !bas.git && e.type === "pointerup") { if (ic) { isin(e); if (ray.ray.intersectPlane(yer, vur)) { J.x = T.MathUtils.clamp(vur.x, -oda().en / 2 + .4, oda().en / 2 - .4); J.z = T.MathUtils.clamp(vur.z, -oda().boy / 2 + .4, oda().boy / 2 - .4); } } else sec(bas.id === secili ? null : bas.id); }
  bas = null; suruk = null; ciz(40);
};
cv.addEventListener("pointerup", birak); cv.addEventListener("pointercancel", birak);
function dondur() { const p = parcalar[secili]; if (!p) return; p.r = (p.r + 1) % 4; const [w, d] = boyut(p.id, p.r); p.x = T.MathUtils.clamp(p.x, -Math.max(0, oda().en / 2 - w / 2), Math.max(0, oda().en / 2 - w / 2)); p.z = T.MathUtils.clamp(p.z, -Math.max(0, oda().boy / 2 - d / 2), Math.max(0, oda().boy / 2 - d / 2)); $("#aracOlcu").textContent = olcu(p); denetle(); ciz(60); }
$("#aracDondur").onclick = dondur; $("#aracKaldir").onclick = () => { oda().acik.delete(secili); parcalar[secili].kon = false; sec(null); yansit(); };
cv.addEventListener("keydown", e => { if (!secili) return; const p = parcalar[secili], a = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, -.05], ArrowDown: [0, .05] }[e.key]; if (a) { e.preventDefault(); const [w, d] = boyut(p.id, p.r); p.x = T.MathUtils.clamp(p.x + a[0], w / 2 - oda().en / 2, oda().en / 2 - w / 2); p.z = T.MathUtils.clamp(p.z + a[1], d / 2 - oda().boy / 2, oda().boy / 2 - d / 2); $("#aracOlcu").textContent = olcu(p); denetle(); ciz(30); } else if (e.key === "r" || e.key === "R") dondur(); });

/* ---------- Panel ---------- */
let sonPanel = "";
function parcaCiz() { const h = oda().parca.map(i => `<button type="button" data-p="${i}" aria-pressed="${oda().acik.has(i)}" class="${oda().acik.has(i) ? parcalar[i]?.kon ? "on" : "on yok" : ""}">${PARCA[i].ad}</button>`).join(""), k = h + JSON.stringify(model); if (k === sonPanel) return; sonPanel = k; $("#odaParca").innerHTML = h; modelCiz(); }
$("#odaParca").onclick = e => { const i = e.target.dataset.p; if (!i) return; const a = oda().acik; if (a.has(i)) { a.delete(i); if (parcalar[i]) parcalar[i].kon = false; yansit(); } else { a.add(i); tekYer(i); } };
function tekYer(id) { // diğerlerini oynatmadan boş yer bul; yoksa hepsini yeniden diz
  const p = parcaAl(id), W = oda().en, B = oda().boy, [t] = tercih(id, W, B), dolu = konan().filter(q => q !== p).map(q => kutu(q.id, q.x, q.z, q.r)); let en = null, k0 = 1e9;
  for (let r = 0; r < 4; r++) { const [w, d] = boyut(id, r), X = W / 2 - w / 2, Z = B / 2 - d / 2; if (X < 0 || Z < 0) continue; for (let x = -X; x <= X + .001; x += Math.max(.06, X / 30)) for (let z = -Z; z <= Z + .001; z += Math.max(.06, Z / 30)) { const k = Math.hypot(x - t[0], z - t[1]) + (r === t[2] ? 0 : 1.6); if (k < k0 && !dolu.some(q => carpis(kutu(id, x, z, r), q, .02))) { k0 = k; en = [x, z, r]; } } }
  p.dus = 1; if (en) { [p.x, p.z, p.r] = en; p.kon = true; yansit(); } else yerlestir(); saatUygula();
}
function modelCiz() {
  $("#odaModel").innerHTML = oda().tur.map(t => { const l = URUNLER.filter(u => u.tur === t), s = byId(model[t]); return `<div class="om"><p><b>${s.turAd}</b><span>${s.ad} · ${s.fiyat ? tl(s.fiyat) : "Fiyat sorunuz"}</span></p><div class="om-list">${l.map(u => `<button type="button" data-m="${u.id}" class="${u.id === s.id ? "on" : ""}" aria-label="${u.ad} ${u.turAd}"><img src="${img(u.img[0])}" alt="" loading="lazy"></button>`).join("")}</div></div>`; }).join("");
  const top = oda().tur.map(t => byId(model[t])).filter(kullan), s = top.reduce((a, u) => a + (u.fiyat || 0), 0); $("#odaToplam").innerHTML = `<span>Odadaki takımlar</span><strong>${tl(s)}${top.some(u => !u.fiyat) ? " +" : ""}</strong>`;
}
const kullan = u => oda().parca.some(i => PARCA[i].tur === u.tur && oda().acik.has(i));
$("#odaModel").onclick = e => { const b = e.target.closest("[data-m]"); if (b) modelSec(b.dataset.m); };
function modelSec(id) { const u = byId(id); model[u.tur] = id; if (!oda().tur.includes(u.tur)) odaSec(u.tur === "yatak" ? "yatak" : "salon"); if (!kullan(u)) oda().parca.filter(i => PARCA[i].tur === u.tur).slice(0, 2).forEach(i => oda().acik.add(i)); let i = 0, yeniden = false; for (const p of oda().parca) if (PARCA[p].tur === u.tur && oda().acik.has(p)) { const q = parcaAl(p); q.dus = 1; q.bekle = i++ * .06; if (!q.kon) yeniden = true; } if (yeniden) yerlestir(); yansit(); saatUygula(); }
function kaydirici() { const [a, b] = oda().sinir, e = $("#odaEn"), y = $("#odaBoy"); e.min = a[0]; e.max = a[1]; e.value = oda().en; y.min = b[0]; y.max = b[1]; y.value = oda().boy; yaz(); }
const yaz = () => { $("#odaEnY").textContent = sayi(oda().en) + " m"; $("#odaBoyY").textContent = sayi(oda().boy) + " m"; };
for (const [i, k] of [["#odaEn", "en"], ["#odaBoy", "boy"]]) $(i).oninput = e => { oda()[k] = +e.target.value; yaz(); sec(null); odaKur(); yerlestir(); if (!ic) uzaklik(); };
function odaSec(o) { D.oda = o; document.querySelectorAll("#odaSec button").forEach(b => b.classList.toggle("on", b.dataset.o === o)); sec(null); kaydirici(); odaKur(); yerlestir(true); dusur(); saatUygula(); if (D.bakis === "ic") bakis("ic"); else uzaklik(); }
function dusur() { let i = 0; for (const id of oda().parca) { const p = parcalar[id]; if (p?.kon) { p.dus = 1; p.bekle = azHareket ? 0 : .12 + i++ * .11; p.g.visible = azHareket; } } ciz(200); }
document.querySelectorAll("#odaSec button").forEach(b => b.onclick = () => odaSec(b.dataset.o)); document.querySelectorAll("#odaBakis button").forEach(b => b.onclick = () => bakis(b.dataset.b));
$("#odaDuvar").innerHTML = DUVAR.map(([a, h], i) => `<button type="button" class="${i ? "" : "on"}" style="background:${h}" data-h="${h}" title="${a}" aria-label="Duvar: ${a}"></button>`).join("");
$("#odaZemin").innerHTML = Object.entries(ZEMIN).map(([k, z], i) => `<button type="button" class="${i ? "" : "on"}" style="background:${z.renk}" data-z="${k}" title="${z.ad}" aria-label="Zemin: ${z.ad}"></button>`).join("");
const isaret = (k, b) => k.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
$("#odaDuvar").onclick = e => { const h = e.target.dataset.h; if (h) { D.duvar = h; isaret(e.currentTarget, e.target); boya(); } };
$("#odaZemin").onclick = e => { const z = e.target.dataset.z; if (z) { D.zemin = z; isaret(e.currentTarget, e.target); zeminMat = ZEMIN[z].yap(); kabuk.getObjectByName("zemin").material = zeminMat; ciz(); } };
$("#odaSaat").oninput = e => { D.saat = +e.target.value; saatUygula(); };
$("#odaDiz").onclick = () => { sec(null); yerlestir(); };
$("#odaPakete").onclick = () => window.AHM.pakete(oda().tur.map(t => byId(model[t])).filter(kullan).map(u => u.id));
$("#odaWa").onclick = () => { const l = oda().tur.map(t => byId(model[t])).filter(kullan); open(wa(`Merhaba, sitenizde odamı kurdum.\n${oda().ad}: ${sayi(oda().en)} × ${sayi(oda().boy)} m\n${l.map(u => `• ${u.ad} ${u.turAd}`).join("\n")}\nParçalar: ${konan().filter(p => PARCA[p.id].tur).map(p => PARCA[p.id].ad.toLocaleLowerCase("tr")).join(", ")}\nBu ölçülere uyar mı, bilgi alabilir miyim?`), "_blank", "noopener"); };
$("#odaFoto").onclick = () => { R.render(S, kam); const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; const x = c.getContext("2d"); x.fillStyle = sahneEl.style.background; x.fillRect(0, 0, c.width, c.height); x.drawImage(cv, 0, 0); const a = document.createElement("a"); a.download = "ahm-mobilya-odam.jpg"; a.href = c.toDataURL("image/jpeg", .92); a.click(); toast("Oda görseli indirildi"); };

/* ---------- Başlat ---------- */
new ResizeObserver(boyutla).observe(sahneEl); boyutla(); odaSec("salon"); Object.assign(K, H, { th: H.th + .9, uz: H.uz * 1.25 });
let ilk = true; new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; if (gorunur) { ciz(); if (ilk && e.intersectionRatio > .35) { ilk = false; Object.assign(K, { th: H.th + .9, uz: H.uz * 1.25 }); dusur(); } } }, { threshold: [0, .4] }).observe(sahneEl);
sahneEl.classList.add("hazir"); requestAnimationFrame(dongu);
window.AHM_ODA = { R, S, kam, avize, modelSec, odaSec, bakis, D, ODALAR, kare: () => { kirli = 2; }, K, H, I, J, konan };
