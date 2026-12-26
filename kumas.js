// Kumaş değiştirme + kendi salonunda deneme (her şey tarayıcıda, fotoğraf sunucuya gitmez)
(() => {
const $ = s => document.querySelector(s), { wa, toast } = window.AHM, N = 1080;
const RENK = [["Krem", null], ["Vizon", "#a08a75"], ["Taş grisi", "#97958f"], ["Hardal", "#c08a2e"], ["Kiremit", "#a9502f"], ["Bordo", "#6b1f2a"], ["Zümrüt", "#235a49"], ["Petrol", "#1f4e5c"], ["Lacivert", "#25314f"], ["Antrasit", "#3d3d40"]];
const cv = $("#ksTuval"), x = cv.getContext("2d"), kutu = $("#ks");
const yeni = (w = N, h = N) => Object.assign(document.createElement("canvas"), { width: w, height: h });
let kes, mas, src, zemin, secim = 6, eski = null, yeniK = null, gecis = 1, foto = null, basladi = false;
const poz = { x: .5, y: .66, b: .62 };
const yukle = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });

function boya(i) { // koltuğun ışığını ve dokusunu koruyup yalnız kumaşın rengini değiştirir
  const c = yeni(), g = c.getContext("2d"), hex = RENK[i][1]; if (!hex) { g.putImageData(src, 0, 0); return c; }
  const C = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16)), o = g.createImageData(N, N), S = src.data, O = o.data, T = new Float32Array(256); for (let l = 0; l < 256; l++) T[l] = Math.pow(l / 222, 1.3);
  const parl = 10 * (1 - (C[0] + C[1] + C[2]) / 765);
  for (let p = 0; p < S.length; p += 4) { const k = mas[p] / 255; O[p + 3] = S[p + 3]; if (!k) { O[p] = S[p]; O[p + 1] = S[p + 1]; O[p + 2] = S[p + 2]; continue; } const l = T[.3 * S[p] + .59 * S[p + 1] + .11 * S[p + 2] | 0], e = parl * l * l; for (let j = 0; j < 3; j++) O[p + j] = S[p + j] * (1 - k) + (C[j] * l + e) * k; }
  g.putImageData(o, 0, 0); return c;
}
const GOLGE = [[150, 830], [240, 905], [420, 850], [1000, 700], [1040, 660], [860, 640], [300, 740]];
function koltukCiz(g, k, w, h) {
  const b = poz.b * w / 930, X = poz.x * w - 575 * b, Y = poz.y * h - 660 * b;
  g.save(); g.translate(X, Y); g.scale(b, b);
  g.filter = `blur(${(22 * b).toFixed(1)}px)`; g.fillStyle = "rgba(18,12,8,.62)"; g.beginPath(); GOLGE.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); g.filter = `blur(${(7 * b).toFixed(1)}px)`; g.fillStyle = "rgba(10,7,5,.5)"; g.beginPath(); [[170, 835], [250, 862], [1000, 690], [1010, 668], [500, 760]].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill();
  g.filter = `brightness(${$("#ksIsik").value}%)`; g.drawImage(k, 0, 0); g.restore();
}
function ciz() {
  if (!kes) return; const w = cv.width, h = cv.height; x.filter = "none";
  const kat = k => { if (foto) { x.drawImage(foto, 0, 0, w, h); koltukCiz(x, k, w, h); } else { x.drawImage(zemin, 0, 0); x.drawImage(k, 0, 0); } };
  if (gecis < 1 && eski) { kat(eski); x.save(); x.beginPath(); const mx = foto ? poz.x * w : 575, my = foto ? poz.y * h : 620; x.arc(mx, my, gecis * w * .75, 0, 7); x.clip(); kat(yeniK); x.restore(); } else kat(yeniK);
}
let anim = 0;
function sec(i, sessiz) {
  secim = i; eski = yeniK; yeniK = boya(i); document.querySelectorAll("#ksKartela button").forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", k === i); });
  $("#ksAd").textContent = RENK[i][0]; $("#ksWa").href = wa(`Merhaba, Truva koltuk takımını ${RENK[i][0].toLocaleLowerCase("tr")} renk kumaşla görmek istiyorum. Bu renkte kumaşınız var mı?`);
  if (sessiz || !eski || matchMedia("(prefers-reduced-motion:reduce)").matches) { gecis = 1; ciz(); return; }
  const t0 = performance.now(), no = ++anim; (function f(t) { if (no !== anim) return; const u = Math.min(1, Math.max(0, (t - t0) / 700)); gecis = u * u * (3 - 2 * u); ciz(); if (u < 1) requestAnimationFrame(f); })(t0);
}
async function basla() {
  if (basladi) return; basladi = true;
  const [a, b, z] = await Promise.all(["img/truva-kesim.webp", "img/truva-kumas.webp", "img/truva-1.webp"].map(yukle));
  const oku = i => { const g = yeni().getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0, N, N); return g.getImageData(0, 0, N, N); };
  src = oku(a); mas = oku(b).data; zemin = z; kes = true;
  // kartela: her renk gerçek kumaş dokusundan
  RENK.forEach((r, i) => { const c = yeni(150, 120), d = document.createElement("button"); d.type = "button"; d.title = r[0]; d.setAttribute("aria-label", r[0]); const g = c.getContext("2d"); g.drawImage(boya(i), 600, 620, 125, 100, 0, 0, 150, 120); d.style.backgroundImage = `url(${c.toDataURL("image/jpeg", .85)})`; d.onclick = () => { otomatik = false; sec(i); }; $("#ksKartela").append(d); });
  sec(0, true);
}
let otomatik = true;
new IntersectionObserver((e, o) => { if (e.some(q => q.isIntersecting)) { o.disconnect(); basla(); } }, { rootMargin: "700px" }).observe(kutu);
// ilk kez görününce renk kendiliğinden bir kez değişir
new IntersectionObserver((e, o) => { if (e.some(q => q.intersectionRatio > .55)) { o.disconnect(); setTimeout(async () => { await basla(); if (otomatik && kes) sec(6); }, 700); } }, { threshold: .6 }).observe(kutu);

/* ---------- Kendi salonu ---------- */
function fotoKoy(im, ayar) {
  const k = Math.min(1, 1600 / Math.max(im.width, im.height)); foto = yeni(Math.round(im.width * k), Math.round(im.height * k)); const g = foto.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, foto.width, foto.height);
  cv.width = foto.width; cv.height = foto.height; Object.assign(poz, foto.height > foto.width ? { x: .5, y: .68, b: .82 } : { x: .5, y: .68, b: .56 }, ayar);
  // koltuğun parlaklığını fotoğrafın alt yarısına yaklaştır
  const d = g.getImageData(0, foto.height >> 1, foto.width, foto.height >> 1).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 164) { s += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; n++; }
  $("#ksIsik").value = Math.max(62, Math.min(108, Math.round(58 + s / n * .3))); $("#ksBoyut").value = poz.b * 100;
  kutu.classList.add("kendi"); $("#ksAyar").hidden = $("#ksIpucu").hidden = false; otomatik = false; ciz();
  if (innerWidth <= 900) kutu.scrollIntoView({ behavior: "smooth", block: "center" });
}
$("#ksDosya").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { await basla(); fotoKoy(await createImageBitmap(f)); } catch { toast("Bu dosya açılamadı. JPG ya da PNG deneyin."); } };
$("#ksOrnek").onclick = async () => { await basla(); fotoKoy(await yukle("img/ornek-salon.webp"), { x: .52, y: .74, b: .84 }); };
$("#ksGeri").onclick = () => { foto = null; cv.width = cv.height = N; kutu.classList.remove("kendi"); $("#ksAyar").hidden = $("#ksIpucu").hidden = true; ciz(); };
$("#ksBoyut").oninput = e => { poz.b = e.target.value / 100; ciz(); }; $("#ksIsik").oninput = ciz;
const olcek = () => { const b = cv.getBoundingClientRect(), k = Math.min(b.width / cv.width, b.height / cv.height); return [cv.width * k, cv.height * k]; };
const par = new Map(); let tut = 0;
cv.onpointerdown = e => { if (!foto) return; cv.setPointerCapture(e.pointerId); par.set(e.pointerId, [e.clientX, e.clientY]); if (par.size === 2) { const [a, b] = [...par.values()]; tut = Math.hypot(a[0] - b[0], a[1] - b[1]); } };
const boy = v => { poz.b = Math.max(.25, Math.min(1.3, v)); $("#ksBoyut").value = poz.b * 100; };
cv.onpointermove = e => { const o = par.get(e.pointerId); if (!foto || !o) return; par.set(e.pointerId, [e.clientX, e.clientY]); if (par.size === 2) { const [a, b] = [...par.values()], u = Math.hypot(a[0] - b[0], a[1] - b[1]); boy(poz.b * u / tut); tut = u; } else { const [w, h] = olcek(); poz.x = Math.max(0, Math.min(1, poz.x + (e.clientX - o[0]) / w)); poz.y = Math.max(.1, Math.min(1.1, poz.y + (e.clientY - o[1]) / h)); } $("#ksIpucu").hidden = true; ciz(); };
cv.onpointerup = cv.onpointercancel = e => par.delete(e.pointerId);
cv.addEventListener("wheel", e => { if (!foto) return; e.preventDefault(); boy(poz.b * (e.deltaY < 0 ? 1.05 : .95)); ciz(); }, { passive: false });
$("#ksPaylas").onclick = async () => {
  await basla(); ciz(); const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .92)), f = new File([blob], `truva-${RENK[secim][0].toLocaleLowerCase("tr").replace(/ /g, "-")}.jpg`, { type: "image/jpeg" });
  if (matchMedia("(pointer:coarse)").matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast("Görsel indirildi");
};
})();
