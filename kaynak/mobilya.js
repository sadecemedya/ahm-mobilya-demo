// Odanı Kur – temsili 3D mobilyalar (birim: metre, ön yüz +z)
import * as T from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* ---------- Dokular ---------- */
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7331);
function tuval(n, f) { const c = document.createElement("canvas"); c.width = c.height = n; f(c.getContext("2d"), n); return c; }
function doku(c, srgb = true) { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; }
const kumasBump = doku(tuval(256, (x, n) => {
  x.fillStyle = "#777"; x.fillRect(0, 0, n, n);
  for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) {
    const v = 90 + rnd() * 130 | 0; x.fillStyle = `rgb(${v},${v},${v})`;
    (i + j) % 2 ? x.fillRect(i * 4, j * 4 + 1, 4, 2.6) : x.fillRect(i * 4 + 1, j * 4, 2.6, 4);
  }
}), false);
function damar(x, px, py, w, h, ton, yon) {
  x.save(); x.beginPath(); x.rect(px, py, w, h); x.clip();
  const [H, S, L] = ton, l = L + (rnd() - .5) * 9;
  x.fillStyle = `hsl(${H + (rnd() - .5) * 5},${S}%,${l}%)`; x.fillRect(px, py, w, h);
  const boy = yon ? h : w, en = yon ? w : h, faz = rnd() * 9;
  for (let k = 0; k < en / 2.2; k++) {
    const o = rnd() * en; x.strokeStyle = `hsla(${H - 3},${S}%,${l - 6 - rnd() * 14}%,${.1 + rnd() * .22})`; x.lineWidth = .5 + rnd() * 1.4; x.beginPath();
    for (let s = 0; s <= 12; s++) { const u = s / 12 * boy, d = o + Math.sin(s * .55 + faz) * en * .05 + Math.sin(s * .2 + k) * 1.5; yon ? x.lineTo(px + d, py + u) : x.lineTo(px + u, py + d); }
    x.stroke();
  }
  x.strokeStyle = `hsla(${H},${S}%,${l - 24}%,.55)`; x.lineWidth = 1.4; x.strokeRect(px, py, w, h); x.restore();
}
const balik = ton => doku(tuval(1024, (x, N) => {
  const n = 5, u = N / (2 * n);
  for (let k = -2 * n; k < 2 * n; k++) for (let m = -2; m < 3; m++) {
    const y = k + m * 2 * n; damar(x, k * u, y * u, n * u, u, ton, false); damar(x, k * u, (y + 1) * u, u, n * u, ton, true);
  }
}));
const seramik = doku(tuval(1024, (x, N) => {
  x.fillStyle = "#e6e2dc"; x.fillRect(0, 0, N, N);
  for (let k = 0; k < 26; k++) {
    let a = rnd() * N, b = rnd() * N; const ac = .5 + rnd() * .5; x.strokeStyle = `rgba(140,130,120,${.04 + rnd() * .13})`; x.lineWidth = .6 + rnd() * 3; x.beginPath(); x.moveTo(a, b);
    for (let s = 0; s < 14; s++) { a += Math.cos(ac + (rnd() - .5) * 1.5) * 34; b += Math.sin(ac + (rnd() - .5) * 1.5) * 34; x.lineTo(a, b); } x.stroke();
  }
  x.strokeStyle = "#bdb7ae"; x.lineWidth = 4; x.strokeRect(0, 0, N, N);
}));
const ahsapDoku = ton => doku(tuval(512, (x, N) => damar(x, -2, -2, N + 4, N + 4, ton, false)));

export const ZEMIN = {
  mese: { ad: "Meşe parke", renk: "#c39a6b", yap: () => zeminMat(balik([33, 40, 62]), .9, .55) },
  ceviz: { ad: "Ceviz parke", renk: "#6d4a33", yap: () => zeminMat(balik([24, 32, 32]), .9, .5) },
  gri: { ad: "Gri parke", renk: "#a29b92", yap: () => zeminMat(balik([32, 8, 62]), .9, .55) },
  seramik: { ad: "Seramik", renk: "#e6e2dc", yap: () => zeminMat(seramik, 1.2, .22, 0) },
};
function zeminMat(map, boy, rough, aci = Math.PI / 4) {
  map.repeat.set(1 / boy, 1 / boy); map.rotation = aci;
  return new T.MeshStandardMaterial({ map, roughness: rough });
}

/* ---------- Malzemeler ---------- */
export const kumas = (renk, k = 5) => { const b = kumasBump.clone(); b.repeat.set(k, k); return new T.MeshStandardMaterial({ color: renk, roughness: .95, bumpMap: b, bumpScale: 2.6 }); };
const lake = (renk, r = .38) => new T.MeshStandardMaterial({ color: renk, roughness: r });
const METAL = { altin: () => new T.MeshStandardMaterial({ color: "#c79a4b", metalness: 1, roughness: .24 }), siyah: () => new T.MeshStandardMaterial({ color: "#26231f", metalness: .7, roughness: .45 }), vizon: () => lake("#9c8d7b", .45) };
const cevizM = () => new T.MeshStandardMaterial({ map: ahsapDoku([22, 36, 30]), roughness: .45 });
const meseM = () => new T.MeshStandardMaterial({ map: ahsapDoku([33, 36, 64]), roughness: .5 });
const ayna = () => new T.MeshStandardMaterial({ color: "#a9adab", metalness: 1, roughness: .06, envMapIntensity: 1.6 });
export const isik = [];           // gece parlayan malzemeler
const led = () => { const m = new T.MeshStandardMaterial({ color: "#fff1d6", emissive: "#ffb95e", emissiveIntensity: 0 }); m.userData.guc = 3; isik.push(m); return m; };

/* ---------- Geometri ---------- */
function yumusak(w, h, d, r, sis = 0, n = 12) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  const say = s => Math.max(6, Math.min(26, Math.ceil(s / (r * .45)))); // kenarlar pürüzsüz kalsın
  let g = new T.BoxGeometry(w, h, d, say(w), Math.min(n, say(h)), say(d));
  g.deleteAttribute("uv"); g.deleteAttribute("normal"); g = mergeVertices(g, 1e-5);
  const p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(), H = new T.Vector3(w / 2, h / 2, d / 2);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    for (const a of ["x", "y", "z"]) { // köşe bölgesine nokta yığ
      const t = v[a] / H[a], q = Math.sign(t) * (1 - Math.pow(Math.max(0, 1 - Math.abs(t)), 1.35)); v[a] = q * H[a];
    }
    c.set(T.MathUtils.clamp(v.x, r - H.x, H.x - r), T.MathUtils.clamp(v.y, r - H.y, H.y - r), T.MathUtils.clamp(v.z, r - H.z, H.z - r));
    v.sub(c); if (v.lengthSq() > 1e-10) v.normalize().multiplyScalar(r); v.add(c);
    if (sis) {
      const X = 1 - (v.x / H.x) ** 2, Y = 1 - (v.y / H.y) ** 2, Z = 1 - (v.z / H.z) ** 2;
      const k = Math.min(w, h, d) === h ? ["y", X * Z] : Math.min(w, h, d) === d ? ["z", X * Y] : ["x", Y * Z];
      v[k[0]] += Math.sign(v[k[0]]) * sis * Math.max(0, k[1]);
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return kutuUV(g.toNonIndexed());
}
function kutuUV(g) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const n = b.clone().sub(a).cross(c.clone().sub(a)), X = Math.abs(n.x), Y = Math.abs(n.y), Z = Math.abs(n.z);
    [a, b, c].forEach((q, k) => { const [u, w] = Y >= X && Y >= Z ? [q.x, q.z] : X >= Z ? [q.z, q.y] : [q.x, q.y]; uv[(i + k) * 2] = u; uv[(i + k) * 2 + 1] = w; });
  }
  g.setAttribute("uv", new T.BufferAttribute(uv, 2)); return g;
}
const M = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; return m; };
const kutu = (w, h, d, mat, x, y, z, r = .008) => M(yumusak(w, h, d, r, 0, 3), mat, x, y, z);
const sil = (r1, r2, h, mat, x, y, z, n = 28) => M(new T.CylinderGeometry(r1, r2, h, n), mat, x, y, z);
const boru = (pts, r, mat) => M(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, "catmullrom", .1), 32, r, 8), mat);
const G = (...a) => { const g = new T.Group(); a.flat(9).filter(Boolean).forEach(o => g.add(o)); return g; };
function plaka(sekil, h, mat, y) { const m = M(kutuUV(new T.ExtrudeGeometry(sekil, { depth: h, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 3, curveSegments: 40 })), mat, 0, y, 0, -Math.PI / 2); return m; }
function yuvarlakD(w, d, r) { const s = new T.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; }

/* ---------- Model tarzları (ürün fotoğraflarından) ---------- */
export const STIL = {
  "lizbon-k": { k: "#b9aea1", y: "#5d534a", m: "vizon", kol: .24 }, truva: { k: "#ddd2bf", y: "#8d8375", m: "vizon", kol: .25 },
  didim: { k: "#8b8077", y: "#c9bfb2", m: "bakir", kol: .22 }, "bons-k": { k: "#9d9b98", y: "#d3cec7", m: "ahsap", kol: .22 }, solo: { k: "#c8c0b8", y: "#8a7248", m: "altin", kol: .24, panel: 1 },
  kilyos: { k: "#e6dfd4", g: "#ece6dc", b: "kanal", m: "altin", led: 1, ort: "#b89a7a" }, atlas: { k: "#b5b0aa", g: "#b9b4ae", b: "panel", m: "altin", led: 1, ort: "#2d3a52" },
  asos: { k: "#ebe5db", g: "#d8c9b8", b: "yastik", m: "siyah", ort: "#b78f6c" }, panjurlu: { k: "#e8e0d3", g: "#e4dbcd", b: "dolgu", m: "altin", ort: "#d9cdbb" },
  gucci: { t: "#2f2b29", a: "#efebe4", k: "#cfc6ba", m: "altin", s: "oval", g: "#efebe4" }, imaj: { t: "#2a1f19", a: "#b3a08a", k: "#cfc1ad", m: "altin", s: "kose", g: "#b3a08a" },
  "bons-y": { t: "#cfc2b2", a: "#cfc2b2", k: "#a3a09c", m: "ahsap", s: "yuvar", g: "#cfc2b2" }, "lizbon-y": { t: "#e3dcd1", a: "#a99b89", k: "#d8d0c4", m: "vizon", s: "yuvar", g: "#cbbfae" }, calvin: { t: "mese", a: "#eee9e0", k: "#d9d3ca", m: "mese", s: "dort", g: "#eee9e0" },
  tokyo: { g: "#cfc4b4", u: "ceviz", m: "ceviz" }, salvador: { g: "#efeae2", u: "mese", m: "mese", kemer: 1 }, "lizbon-tv": { g: "#c9bdac", u: "#c9bdac", m: "vizon", led: 1 }, pera: { g: "#a99b8a", u: "ceviz", m: "ceviz", blok: 1 },
};
const ozel = m => m === "ceviz" || m === "ahsap" ? cevizM() : m === "mese" ? meseM() : m === "bakir" ? new T.MeshStandardMaterial({ color: "#8a4a2f", roughness: .4, metalness: .3 }) : METAL[m] ? METAL[m]() : lake(m);

/* ---------- Parçalar ---------- */
function koltuk(s, W, n) {
  const f = kumas(s.k), y = kumas(s.y, 14), m = ozel(s.m), D = .96, kol = s.kol, ic = W - kol * 2, cw = ic / n, a = [];
  a.push(M(yumusak(W - .06, .2, D - .1, .09), f, 0, .25, 0), kutu(W - .14, .035, D - .16, m, 0, .135, 0, .015));
  for (let i = 0; i < n; i++) {
    const x = -ic / 2 + cw * (i + .5);
    a.push(M(yumusak(cw + .012, .2, .74, .075, .022), f, x, .4, .1));
    a.push(M(yumusak(cw + .02, .46, .24, .11, .035), f, x, .65, -.29, -.17));
  }
  for (const k of [-1, 1]) {
    a.push(M(yumusak(kol, .4, D - .06, s.panel ? .1 : .115, .018), f, k * (W / 2 - kol / 2), .43, .01, 0, 0, s.panel ? 0 : -k * .07));
    if (s.panel) a.push(M(yumusak(.1, .3, .02, .05), m, k * (W / 2 - kol / 2), .43, D / 2 - .012));
    for (const z of [-.34, .34]) a.push(boru([[k * (W / 2 - .36), .125, z], [k * (W / 2 - .22), .1, z * 1.05], [k * (W / 2 - .13), .005, z * 1.14]], .017, m));
  }
  const yp = (x, r) => M(yumusak(.42, .42, .15, .055, .05), y, x, .67, -.02, -.32, r, .06);
  if (n > 1) a.push(yp(-ic / 2 + .2, .3), yp(ic / 2 - .2, -.35)); return G(a);
}
function berjer(s) {
  const f = kumas(s.k), m = ozel(s.m), a = [M(yumusak(.62, .2, .64, .08, .02), f, 0, .39, .05), sil(.3, .34, .05, m, 0, .025, 0, 40), sil(.035, .035, .24, m, 0, .16, 0)];
  const g = new T.Shape(); g.absarc(0, 0, .42, Math.PI * .02, Math.PI * .98, false); g.absarc(0, 0, .29, Math.PI * .98, Math.PI * .02, true);
  const e = new T.ExtrudeGeometry(g, { depth: .3, bevelEnabled: true, bevelSize: .035, bevelThickness: .06, bevelSegments: 8, curveSegments: 36 });
  a.push(M(kutuUV(e), f, 0, .32, .06, -Math.PI / 2, 0, 0), M(yumusak(.6, .14, .7, .06), f, 0, .25, .03));
  a[3].geometry.computeVertexNormals(); return G(a);
}
function sehpa(s) {
  const m = ozel(s.m); return G(plaka(yuvarlakD(1.1, .62, .16), .045, lake(s.panel ? "#33291f" : "#d9cfc1", .2), .33), [[-.4, -.2], [.4, -.2], [-.4, .2], [.4, .2]].map(([x, z]) => sil(.017, .012, .33, m, x, .165, z)),
    M(yumusak(.3, .03, .22, .012), lake("#e9e3d8"), .24, .4, .04, 0, .3), sil(.055, .04, .15, lake("#7d6d5c", .7), -.22, .455, -.04), M(new T.SphereGeometry(.06, 20, 14), lake("#a8553c", .8), .24, .455, .05));
}
function tvUnite(s) {
  const W = 2, g = lake(s.g), u = ozel(s.u), a = [kutu(W, .4, .42, g, 0, .38, 0, .03), kutu(W + .02, .03, .44, u, 0, .59, 0, .012)];
  for (let i = 0; i < 4; i++) {
    const x = -W / 2 + W / 8 + i * W / 4; a.push(kutu(W / 4 - .012, .36, .014, g, x, .38, .213, .005));
    if (s.kemer) for (let k = -4; k <= 4; k++) { const h = Math.sqrt(1 - (k / 4.7) ** 2) * .24; a.push(kutu(.026, h, .014, g, x + k * .034, .22 + h / 2, .224, .006)); }
    else a.push(kutu(.16, .012, .02, u, x, .52, .222, .004));
  }
  if (s.blok) a.push(kutu(.34, .18, .32, u, -.55, .09, 0), kutu(.34, .18, .32, u, .55, .09, 0)); else for (const x of [-.85, 0, .85]) for (const z of [-.14, .14]) a.push(sil(.024, .016, .18, u, x, .09, z));
  if (s.led) a.push(kutu(W - .1, .012, .02, led(), 0, .175, .2, .004));
  const ek = lake("#0b0c0e", .12); a.push(kutu(1.45, .83, .035, lake("#17171a", .5), 0, 1.09, -.06, .01), M(new T.PlaneGeometry(1.42, .8), ek, 0, 1.09, -.041), kutu(.5, .02, .2, lake("#17171a"), 0, .615, -.03), kutu(.06, .09, .03, lake("#17171a"), 0, .65, -.05));
  a.push(sil(.05, .06, .2, lake("#b7a48e", .8), .86, .705, .02)); return G(a);
}
function sandalye(s) {
  const f = kumas(s.k, 14), m = ozel(s.m), a = [M(yumusak(.47, .09, .46, .04, .012), f, 0, .47, .01)];
  const g = new T.Shape(); g.absarc(0, 0, .27, Math.PI * .1, Math.PI * .9, false); g.absarc(0, 0, .215, Math.PI * .9, Math.PI * .1, true);
  a.push(M(kutuUV(new T.ExtrudeGeometry(g, { depth: .22, bevelEnabled: true, bevelSize: .014, bevelThickness: .03, bevelSegments: 5, curveSegments: 26 })), f, 0, .6, .03, -Math.PI / 2));
  for (const x of [-1, 1]) a.push(boru([[x * .2, .45, .19], [x * .225, .005, .21]], .014, m), boru([[x * .225, .72, -.1], [x * .2, .44, -.17], [x * .225, .005, -.23]], .014, m)); return G(a);
}
function masa(s) {
  const t = ozel(s.t), m = ozel(s.m), ay = lake(s.a), a = [], sek = s.s === "oval" ? new T.Shape().absellipse(0, 0, .95, .5, 0, Math.PI * 2) : yuvarlakD(1.9, .95, s.s === "kose" ? .03 : s.s === "yuvar" ? .22 : .07);
  if (s.t[0] === "#") { t.roughness = .18; } a.push(plaka(sek, .04, t, .71));
  if (s.s === "dort") for (const x of [-.8, .8]) for (const z of [-.36, .36]) a.push(sil(.034, .024, .71, ay, x, .355, z));
  else if (s.s === "kose") a.push(kutu(.95, .66, .36, ay, 0, .36, 0, .02), kutu(1.02, .04, .44, m, 0, .02, 0, .01), kutu(.03, .66, .37, m, -.25, .36, 0), kutu(.03, .66, .37, m, .25, .36, 0));
  else for (const x of [-.5, .5]) a.push(sil(.17, s.s === "oval" ? .17 : .12, .69, ay, x, .36, 0, 36), sil(.185, .185, .03, m, x, .015, 0, 36));
  a.push(sil(.07, .045, .17, lake("#8a7763", .7), .1, .845, 0));
  const dal = lake("#6b7a52", .9); for (let i = 0; i < 7; i++) a.push(boru([[.1, .9, 0], [.1 + Math.cos(i * 2.4) * .07, 1.07, Math.sin(i * 2.4) * .07], [.1 + Math.cos(i * 2.4) * .16, 1.16 + (i % 3) * .03, Math.sin(i * 2.4) * .16]], .004, dal), M(new T.SphereGeometry(.026, 10, 8), lake("#eee5d4", .9), .1 + Math.cos(i * 2.4) * .16, 1.17 + (i % 3) * .03, Math.sin(i * 2.4) * .16));
  for (const [x, z, r] of [[-.45, .66, Math.PI], [.45, .66, Math.PI], [-.45, -.66, 0], [.45, -.66, 0], [-1.13, 0, Math.PI / 2], [1.13, 0, -Math.PI / 2]]) { const c = sandalye(s); c.position.set(x, 0, z); c.rotation.y = r; a.push(c); } return G(a);
}
function konsol(s) {
  const g = lake(s.g), m = ozel(s.m), W = 1.8, a = [kutu(W, .56, .44, g, 0, .5, 0, .03)];
  for (let i = 0; i < 4; i++) { const x = -W / 2 + W / 8 + i * W / 4; a.push(kutu(W / 4 - .012, .52, .014, g, x, .5, .223, .005), kutu(.014, .2, .02, m, x + (i % 2 ? -1 : 1) * .17, .5, .234, .005)); }
  for (const x of [-.75, .75]) for (const z of [-.15, .15]) a.push(sil(.017, .012, .22, m, x, .11, z));
  a.push(sil(.4, .4, .03, m, 0, 1.4, -.2, 60), sil(.375, .375, .026, ayna(), 0, 1.4, -.194, 60)); a.slice(-2).forEach(o => o.rotation.x = Math.PI / 2);
  a.push(sil(.06, .05, .24, lake("#6f6256", .8), -.62, .9, 0), sil(.045, .055, .15, lake("#d8c7ae", .8), -.46, .855, .03)); return G(a);
}
function yatak(s) {
  const f = kumas(s.k), g = lake(s.g), m = ozel(s.m), W = 1.78, a = [M(yumusak(W, .28, 2.1, .07), f, 0, .2, .06), M(yumusak(W - .1, .22, 2, .07, .015), kumas("#f4f1ec", 16), 0, .42, .06)];
  a.push(M(yumusak(W - .02, .1, 1.35, .045, .03), kumas("#f1ece4", 12), 0, .55, .4), M(yumusak(W + .03, .075, .6, .035, .02), kumas(s.ort, 12), 0, .592, .72));
  for (const k of [-1, 1]) { a.push(M(yumusak(W + .03, .3, .05, .02), kumas("#f1ece4", 12), 0, .43, 1.09), M(yumusak(.72, .17, .44, .075, .03), kumas("#faf8f4", 16), k * .43, .6, -.66, .28), M(yumusak(.46, .14, .34, .06, .035), kumas(s.ort, 16), k * .3, .69, -.4, .62)); }
  const H = 1.12;
  if (s.b === "yastik") for (const k of [-1, 1]) a.push(M(yumusak(W / 2, .62, .16, .07, .03), f, k * W / 4, .82, -1.03));
  else if (s.b === "kanal") for (let i = 0; i < 9; i++) a.push(M(yumusak(W / 9 + .004, H - .1, .13, .06), f, -W / 2 + W / 18 + i * W / 9, H / 2 + .04, -1.03));
  else if (s.b === "dolgu") for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) a.push(M(yumusak(W / 5 + .004, .3, .14, .06, .025), f, -W / 2 + W / 10 + i * W / 5, .32 + j * .29, -1.03));
  else a.push(M(yumusak(W, H, .12, .05), f, 0, H / 2, -1.04), kutu(W - .5, .5, .05, g, 0, .85, -.98, .02), kutu(.02, H - .1, .03, m, -.68, H / 2, -.98), kutu(.02, H - .1, .03, m, .68, H / 2, -.98));
  if (s.led) a.push(kutu(W - .1, .015, .02, led(), 0, H + .02, -1.06, .004)); return G(a);
}
function komodin(s) {
  const g = lake(s.g), m = ozel(s.m), iki = led(); iki.userData.guc = 2.2; iki.color.set("#f3e7d2");
  return G(kutu(.5, .4, .4, g, 0, .28, 0, .025), kutu(.48, .185, .014, g, 0, .38, .203, .005), kutu(.48, .185, .014, g, 0, .185, .203, .005), kutu(.14, .012, .02, m, 0, .38, .214, .004), kutu(.14, .012, .02, m, 0, .185, .214, .004), kutu(.44, .08, .34, m, 0, .04, 0),
    sil(.06, .07, .02, m, 0, .49, 0), sil(.012, .012, .2, m, 0, .59, 0), sil(.09, .12, .17, iki, 0, .74, 0));
}
function dolap(s) {
  const W = 2.4, g = lake(s.g), m = ozel(s.m), a = [kutu(W, 2.14, .6, g, 0, 1.1, 0, .015), kutu(W - .06, .05, .54, m, 0, .025, 0)];
  for (let i = 0; i < 6; i++) { const x = -W / 2 + W / 12 + i * W / 6, orta = i === 2 || i === 3; a.push(kutu(W / 6 - .008, 2.09, .016, orta ? ayna() : g, x, 1.1, .304, .004), kutu(.014, .5, .022, m, x + (i % 2 ? -1 : 1) * .15, 1.08, .32, .004));
    if (!orta) for (let k = -2; k <= 2; k++) a.push(kutu(.012, 2.02, .008, g, x + k * .055, 1.1, .313, .003)); } return G(a);
}
function sifonyer(s) {
  const g = lake(s.g), m = ozel(s.m), W = 1.2, a = [kutu(W, .72, .45, g, 0, .44, 0, .025), kutu(W - .06, .08, .4, m, 0, .04, 0)];
  for (let j = 0; j < 3; j++) for (const k of [-1, 1]) a.push(kutu(W / 2 - .012, .225, .014, g, k * W / 4, .2 + j * .235, .228, .005), kutu(.15, .012, .02, m, k * W / 4, .2 + j * .235, .24, .004));
  a.push(sil(.36, .36, .03, m, 0, 1.3, -.19, 60), sil(.337, .337, .026, ayna(), 0, 1.3, -.184, 60)); a.slice(-2).forEach(o => o.rotation.x = Math.PI / 2);
  a.push(sil(.045, .055, .16, lake("#b89a7a", .8), .42, .88, 0)); return G(a);
}
export function lambader() { const m = METAL.altin(), k = led(); k.userData.guc = 2.6; k.color.set("#f5ead6"); return G(sil(.14, .15, .025, m, 0, .0125, 0, 40), sil(.012, .012, 1.45, m, 0, .74, 0), sil(.15, .21, .28, k, 0, 1.55, 0, 40)); }
export function bitki() {
  const a = [sil(.17, .12, .32, lake("#cfc5b6", .85), 0, .16, 0, 36), sil(.155, .155, .02, lake("#3b2c21", 1), 0, .315, 0)], y = new T.MeshStandardMaterial({ color: "#4d6a42", roughness: .7, side: T.DoubleSide });
  const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.075, .18, 0, .46); s.quadraticCurveTo(-.075, .18, 0, 0); const base = new T.ShapeGeometry(s, 10), bp = base.attributes.position;
  for (let i = 0; i < bp.count; i++) { const h = bp.getY(i); bp.setZ(i, -h * h * 1.1 + Math.abs(bp.getX(i)) * .5); } base.computeVertexNormals();
  for (let i = 0; i < 26; i++) { const o = M(base, y); o.position.y = .4 + i * .03; o.rotation.set(-.35 - (26 - i) * .022, i * 2.4, 0, "YXZ"); o.scale.setScalar(.75 + (i % 4) * .1); a.push(o); }
  a.push(sil(.012, .018, .85, lake("#5d4a35", .9), 0, .7, 0)); return G(a);
}

/* ---------- Parça kataloğu: ölçüler örnek ölçülerdir ---------- */
export const PARCA = {
  koltuk1: { ad: "Üçlü koltuk", tur: "koltuk", w: 2.35, d: .96, h: .9, yap: s => koltuk(s, 2.35, 3) },
  koltuk2: { ad: "İkinci üçlü koltuk", tur: "koltuk", w: 2.35, d: .96, h: .9, yap: s => koltuk(s, 2.35, 3) },
  berjer1: { ad: "Berjer", tur: "koltuk", w: .92, d: .86, h: .75, yap: berjer }, berjer2: { ad: "İkinci berjer", tur: "koltuk", w: .92, d: .86, h: .75, yap: berjer },
  sehpa: { ad: "Orta sehpa", tur: "koltuk", w: 1.1, d: .62, h: .5, yap: sehpa },
  tv: { ad: "TV ünitesi", tur: "tv", w: 2.02, d: .46, h: 1.5, yap: tvUnite },
  masa: { ad: "Masa ve 6 sandalye", tur: "yemek", w: 2.75, d: 1.8, h: 1.1, yap: masa },
  konsol: { ad: "Konsol ve ayna", tur: "yemek", w: 1.8, d: .48, h: 1.8, yap: konsol },
  yatak: { ad: "Karyola", tur: "yatak", w: 1.85, d: 2.24, h: 1.12, yap: yatak },
  komodin1: { ad: "Komodin", tur: "yatak", w: .5, d: .42, h: .8, yap: komodin }, komodin2: { ad: "İkinci komodin", tur: "yatak", w: .5, d: .42, h: .8, yap: komodin },
  dolap: { ad: "Altı kapaklı dolap", tur: "yatak", w: 2.4, d: .64, h: 2.17, yap: dolap }, sifonyer: { ad: "Şifonyer ve ayna", tur: "yatak", w: 1.2, d: .48, h: 1.65, yap: sifonyer },
  lambader: { ad: "Lambader", w: .42, d: .42, h: 1.7, yap: lambader }, bitki: { ad: "Bitki", w: .5, d: .5, h: 1.5, yap: bitki },
};
