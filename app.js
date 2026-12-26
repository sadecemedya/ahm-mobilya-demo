(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const img = n => `img/${n}.webp`;
const tl = n => n.toLocaleString("tr-TR") + " TL";
const byId = id => URUNLER.find(u => u.id === id);
const wa = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const toast = msg => { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("on"), 2400); };

/* ---------- Menü ---------- */
const nav = $("#nav");
const onScroll = () => nav.classList.toggle("solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
$("#burger").onclick = () => { $("#burger").classList.toggle("on"); $("#mnav").classList.toggle("on"); };
$$("#mnav a").forEach(a => a.onclick = () => { $("#burger").classList.remove("on"); $("#mnav").classList.remove("on"); });

/* ---------- Hero: ışığı yak + sahnedeki ürün ---------- */
const hero = $("#hero"), slides = $$(".hero-slide");
let cur = 0, timer, r = 0, rTarget = 0, mx = 65, my = 50, tx = 65, ty = 50, moved = false;
function go(i) {
  slides[cur].classList.remove("is-on");
  cur = (i + slides.length) % slides.length;
  slides[cur].classList.add("is-on");
  const u = byId(slides[cur].dataset.id);
  $("#hbNo").textContent = String(cur + 1).padStart(2, "0");
  $("#hbType").textContent = u.turAd; $("#hbName").textContent = u.ad;
  $("#hbPrice").innerHTML = u.eski ? `<s>${tl(u.eski)}</s>${tl(u.fiyat)}` : tl(u.fiyat);
  clearTimeout(timer); timer = setTimeout(() => go(cur + 1), 7000);
}
go(0);
$("#heroNext").onclick = () => go(cur + 1);
$("#heroPrev").onclick = () => go(cur - 1);
$("#hbOpen").onclick = () => openModal(slides[cur].dataset.id);
const fine = matchMedia("(pointer:fine)").matches;
if (!fine) $("#heroHint").textContent = "Fotoğrafa dokunun, ışıklar yansın";
hero.addEventListener("pointermove", e => {
  if (e.target.closest(".hero-bar")) return;
  const b = hero.getBoundingClientRect();
  tx = (e.clientX - b.left) / b.width * 100; ty = (e.clientY - b.top) / b.height * 100;
  rTarget = Math.max(320, b.width * 0.26);
  if (!moved) { moved = true; $("#heroHint").classList.add("gone"); }
});
let t0 = performance.now(), heroVar = true;
new IntersectionObserver(([e]) => heroVar = e.isIntersecting).observe(hero);
(function loop(now) {
  if (!heroVar) { requestAnimationFrame(loop); return; }
  if (!moved || !fine) {
    const t = (now - t0) / 1000;
    tx = 66 + Math.sin(t * 0.45) * 16; ty = 50 + Math.sin(t * 0.7) * 12;
    rTarget = Math.max(300, innerWidth * (fine ? 0.26 : 0.5));
  }
  mx += (tx - mx) * 0.09; my += (ty - my) * 0.09; r += (rTarget - r) * 0.05;
  hero.style.setProperty("--mx", mx + "%"); hero.style.setProperty("--my", my + "%"); hero.style.setProperty("--r", r + "px");
  requestAnimationFrame(loop);
})(t0);
hero.addEventListener("click", e => { if (!e.target.closest("a,button,.hero-bar")) { hero.classList.toggle("lit"); $("#heroHint").classList.add("gone"); } });

/* ---------- Raf ---------- */
const shelf = $("#shelf");
function cardHTML(u) {
  const off = u.eski ? Math.round((1 - u.fiyat / u.eski) * 100) : 0;
  return `<button class="card" data-id="${u.id}">
    <div class="card-media">${off ? `<span class="badge">-%${off}</span>` : ""}
      <img src="${img(u.img[0])}" alt="${u.ad} ${u.turAd}" loading="lazy"><img src="${img(u.img[1])}" alt="" loading="lazy">
      </div>
    <div class="card-body"><div><div class="card-type">${u.turAd}</div><div class="card-name">${u.ad}</div></div>
      <div class="price">${u.fiyat ? `${u.eski ? `<s>${tl(u.eski)}</s>` : ""}<strong>${tl(u.fiyat)}</strong>` : `<span class="ask">Fiyat sorunuz</span>`}</div></div>
  </button>`;
}
function renderShelf(tur) {
  const list = tur === "all" ? URUNLER : URUNLER.filter(u => u.tur === tur);
  shelf.innerHTML = list.map(cardHTML).join(""); shelf.scrollLeft = 0;
  $$(".chip").forEach(c => c.classList.toggle("is-on", c.dataset.tur === tur));
}
renderShelf("all");
$$(".chip").forEach(c => c.onclick = () => renderShelf(c.dataset.tur));
$$(".room").forEach(r => r.onclick = () => { renderShelf(r.dataset.tur); $(".shelf-bar").scrollIntoView({ behavior: "smooth", block: "start" }); });
$("#shelfNext").onclick = () => shelf.scrollBy({ left: shelf.clientWidth * 0.8, behavior: "smooth" });
$("#shelfPrev").onclick = () => shelf.scrollBy({ left: -shelf.clientWidth * 0.8, behavior: "smooth" });
// sürükleyerek kaydır
let down = false, sx = 0, sl = 0, dragged = false;
shelf.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; dragged = false; sx = e.clientX; sl = shelf.scrollLeft; });
addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 6) { dragged = true; shelf.classList.add("drag"); } shelf.scrollLeft = sl - dx; });
addEventListener("pointerup", () => { down = false; shelf.classList.remove("drag"); });
shelf.addEventListener("click", e => { const c = e.target.closest(".card"); if (!c) return; if (dragged) { e.preventDefault(); return; } openModal(c.dataset.id); });

/* ---------- Renk paleti (fotoğraftan) ---------- */
function palette(imgEl, n = 5) {
  const c = document.createElement("canvas"), w = 80, h = Math.round(80 * imgEl.naturalHeight / imgEl.naturalWidth) || 60;
  c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(imgEl, 0, 0, w, h);
  let d; try { d = x.getImageData(0, 0, w, h).data; } catch { return []; }
  const px = []; for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]);
  // basit k-ortalama
  let cs = []; for (let k = 0; k < 8; k++) cs.push(px[Math.floor((k + 0.5) / 8 * px.length)].slice());
  let groups;
  for (let it = 0; it < 8; it++) {
    groups = cs.map(() => []);
    px.forEach(p => { let bi = 0, bd = 1e9; cs.forEach((c, i) => { const dd = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (dd < bd) { bd = dd; bi = i; } }); groups[bi].push(p); });
    cs = groups.map((g, i) => g.length ? [0, 1, 2].map(j => g.reduce((s, p) => s + p[j], 0) / g.length) : cs[i]);
  }
  let res = cs.map((c, i) => ({ c, n: groups[i].length })).filter(o => o.n).sort((a, b) => b.n - a.n);
  const out = []; for (const o of res) { if (out.every(q => Math.hypot(...q.c.map((v, j) => v - o.c[j])) > 28)) out.push(o); if (out.length === n) break; }
  return out.map(o => o.c).sort((a, b) => (b[0] + b[1] + b[2]) - (a[0] + a[1] + a[2]))
    .map(c => "#" + c.map(v => Math.round(v).toString(16).padStart(2, "0")).join(""));
}
function paintPalette(box, imgEl, labels = true) {
  const go = () => { box.innerHTML = palette(imgEl).map(h => `<span style="background:${h}" title="${h.toUpperCase()}">${labels ? `<em>${h.toUpperCase()}</em>` : ""}</span>`).join(""); };
  imgEl.complete && imgEl.naturalWidth ? go() : imgEl.addEventListener("load", go, { once: true });
}

/* ---------- Sahne ---------- */
paintPalette($("#palette"), $("#sceneImg"));
const spotCard = $("#spotCard");
$$(".spot").forEach(s => s.onclick = e => {
  e.stopPropagation();
  const was = s.classList.contains("on");
  $$(".spot").forEach(x => x.classList.remove("on"));
  if (was) { spotCard.classList.remove("on"); return; }
  s.classList.add("on");
  const u = s.dataset.id && byId(s.dataset.id);
  spotCard.innerHTML = u
    ? `<h4>${u.ad} ${u.turAd}</h4><p>Altın kolçak detaylı, krem kumaş.</p>
       <div class="sc-row"><strong>${tl(u.fiyat)}</strong><button class="btn btn-dark" data-open="${u.id}">İncele</button></div>`
    : `<h4>${s.querySelector("span").textContent}</h4><p>${s.dataset.info}</p>`;
  spotCard.classList.add("on");
  const ob = spotCard.querySelector("[data-open]"); if (ob) ob.onclick = () => openModal(ob.dataset.open);
});
$("#scene").addEventListener("click", e => { if (!e.target.closest(".spot,.spot-card")) { spotCard.classList.remove("on"); $$(".spot").forEach(x => x.classList.remove("on")); } });

/* ---------- Ürün penceresi ---------- */
const modal = $("#modal"); let mId = null;
function openModal(id) {
  const u = byId(id); if (!u) return; mId = id;
  $("#mType").textContent = u.turAd; $("#mTitle").textContent = u.ad + " " + u.turAd;
  const single = u.img[0] === u.img[1];
  $("#mCompare").classList.toggle("single", single); $("#mHint").style.display = single ? "none" : "";
  $("#mImgA").src = img(u.img[0]); $("#mImgB").src = img(u.img[1]); $("#mImgA").alt = u.ad;
  setSlider(50); $("#mSlider").value = 50;
  const off = u.eski ? Math.round((1 - u.fiyat / u.eski) * 100) : 0;
  $("#mPrice").innerHTML = u.fiyat ? `<strong>${tl(u.fiyat)}</strong>${u.eski ? `<s>${tl(u.eski)}</s><em>-%${off}</em>` : ""}` : `<strong style="font-size:28px">Fiyat sorunuz</strong>`;
  $("#mAsk").href = wa(`Merhaba, ${u.ad} ${u.turAd} hakkında bilgi almak istiyorum.`);
  $("#mAdd").textContent = state[u.tur] === u.id ? "Pakette ✓ (paketi gör)" : "Düğün paketine ekle";
  paintPalette($("#mPal"), $("#mImgA"), false);
  modal.classList.add("on"); modal.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
}
function closeModal() { modal.classList.remove("on"); modal.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; }
$$("[data-close]").forEach(b => b.onclick = closeModal);
addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
function setSlider(v) { $("#mB").style.clipPath = `inset(0 0 0 ${v}%)`; $("#mHandle").style.left = v + "%"; }
$("#mSlider").oninput = e => setSlider(e.target.value);
$("#mAdd").onclick = () => {
  const u = byId(mId); state[u.tur] = u.id; save(); renderStudio(); closeModal();
  $("#paket").scrollIntoView({ behavior: "smooth" }); toast(`${u.ad} ${u.turAd} paketinize eklendi`);
};

/* ---------- Düğün paketi stüdyosu ---------- */
let state = { yatak: null, yemek: null, koltuk: null, tv: null }, active = "yatak";
try { Object.assign(state, JSON.parse(localStorage.getItem("ahm-paket") || "{}")); } catch {}
const save = () => { try { localStorage.setItem("ahm-paket", JSON.stringify(state)); } catch {} };
function renderStudio() {
  $("#steps").innerHTML = TURLER.map(t => { const u = state[t.id] && byId(state[t.id]);
    return `<button class="step ${t.id === active ? "on" : ""} ${u ? "done" : ""}" data-t="${t.id}"><b>${t.no}</b><span>${t.ad}</span><small>${u ? u.ad : "Seçilmedi"}</small></button>`; }).join("");
  $$(".step").forEach(s => s.onclick = () => { active = s.dataset.t; renderStudio(); });
  $("#picks").innerHTML = URUNLER.filter(u => u.tur === active).map(u =>
    `<button class="pick ${state[u.tur] === u.id ? "on" : ""}" data-id="${u.id}"><img src="${img(u.img[0])}" alt="${u.ad}" loading="lazy"><div><h4>${u.ad}</h4><p>${u.fiyat ? tl(u.fiyat) : "Fiyat sorunuz"}</p></div></button>`).join("");
  $$(".pick").forEach(p => p.onclick = () => {
    const u = byId(p.dataset.id);
    state[u.tur] = state[u.tur] === u.id ? null : u.id; save();
    if (state[u.tur]) { const i = TURLER.findIndex(t => t.id === active); const next = TURLER.slice(i + 1).concat(TURLER.slice(0, i)).find(t => !state[t.id]); if (next) setTimeout(() => { active = next.id; renderStudio(); }, 420); }
    renderStudio();
  });
  // özet
  const sel = TURLER.map(t => state[t.id] && byId(state[t.id])).filter(Boolean);
  $("#sumCollage").innerHTML = sel.length ? sel.map(u => `<img src="${img(u.img[0])}" alt="${u.ad}">`).join("") : `<div class="sum-empty">Henüz ürün seçmediniz.</div>`;
  $("#sumList").innerHTML = sel.map(u => `<li><span>${u.turAd}</span><b>${u.ad} · ${u.fiyat ? tl(u.fiyat) : "Fiyat sorunuz"}</b></li>`).join("");
  const total = sel.reduce((s, u) => s + (u.fiyat || 0), 0), saveAmt = sel.reduce((s, u) => s + (u.eski ? u.eski - u.fiyat : 0), 0);
  const asks = sel.filter(u => !u.fiyat).length;
  $("#sumTotal").textContent = tl(total) + (asks ? " +" : "");
  $("#sumSave").textContent = tl(saveAmt); $("#sumSaveRow").style.display = saveAmt ? "" : "none";
  const ay = +$("#senetRange").value; $("#senetAy").textContent = ay + " ay";
  $("#senetTutar").textContent = total ? tl(Math.ceil(total / ay / 10) * 10) : "—";
  $("#pbCount").textContent = sel.length + " ürün"; $("#pbTotal").textContent = tl(total);
  const send = $("#sumSend"); send.classList.toggle("off", !sel.length);
  send.href = wa(`Merhaba, AHM Mobilya sitesinden düğün paketimi oluşturdum:\n${sel.map(u => `• ${u.ad} ${u.turAd} – ${u.fiyat ? tl(u.fiyat) : "fiyat soruyorum"}`).join("\n")}\nToplam: ${tl(total)}${asks ? " + fiyatı sorulacak ürün" : ""}\nSenetli ödeme: ${ay} ay için bilgi almak istiyorum.`);
}
$("#senetRange").oninput = renderStudio;
$("#sumReset").onclick = () => { state = { yatak: null, yemek: null, koltuk: null, tv: null }; active = "yatak"; save(); renderStudio(); };
renderStudio();
$("#pbGo").onclick = () => $("#summary").scrollIntoView({ behavior: "smooth", block: "start" });
new IntersectionObserver(es => es.forEach(e => $("#packBar").classList.toggle("on", e.isIntersecting))).observe($(".studio-main"));

/* ---------- 3D oda (oda.js yaklaşınca yüklenir) ---------- */
window.AHM = { byId, tl, img, wa, toast, state: () => state, pakete(ids) { if (!ids.length) { toast("Odada takım yok"); return; } ids.forEach(id => state[byId(id).tur] = id); save(); renderStudio(); toast("Odadaki takımlar paketinize eklendi"); } };
let odaSoz;
const odaYukle = () => odaSoz ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = "oda.js?v=4"; s.onload = () => window.AHM_ODA ? ($("#odaBekle").remove(), ok(window.AHM_ODA)) : no(); s.onerror = no; document.body.append(s); }).catch(() => { $("#odaBekle").textContent = "Bu cihaz 3 boyutlu görünümü açamadı. Odanızın ölçüsünü WhatsApp'tan yazın, yerleşimi biz çıkaralım."; });
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); odaYukle(); } }, { rootMargin: "900px" }).observe($("#oda"));
$("#mOda").onclick = async () => { const id = mId; closeModal(); $("#oda").scrollIntoView({ behavior: "smooth" }); (await odaYukle())?.modelSec(id); };

/* ---------- Tarzını bul ---------- */
const SORULAR = [
  { k: "ton", q: "Evinizde hangi renkler ağır basıyor?", o: [
    { v: "acik", t: "Açık renkler", s: "Krem, beyaz, bej", img: "kilyos-1" },
    { v: "gri", t: "Gri tonlar", s: "Füme, taş grisi", img: "lizbon-koltuk-1" },
    { v: "koyu", t: "Koyu tonlar", s: "Ceviz, antrasit", img: "imaj-1" }] },
  { k: "detay", q: "Hangi detayı seversiniz?", o: [
    { v: "altin", t: "Altın metal", s: "Ayak ve kulplarda", img: "solo-1" },
    { v: "sade", t: "Sade", s: "Düz kapak, az detay", img: "asos-2" },
    { v: "ahsap", t: "Ahşap", s: "Ceviz görünüm", img: "panjurlu-1" }] },
  { k: "oda", q: "Önce hangi odaya bakıyorsunuz?", o: [
    { v: "yatak", t: "Yatak odası", s: "Karyola, dolap, şifonyer", img: "atlas-1" },
    { v: "yemek", t: "Yemek odası", s: "Masa, sandalye, konsol", img: "gucci-2" },
    { v: "koltuk", t: "Salon", s: "Koltuk takımı", img: "didim-1" }] },
];
let qi = 0, ans = {};
function renderQuiz() {
  const box = $("#quiz"); $("#quizBar").style.width = (qi / SORULAR.length * 100) + "%";
  if (qi < SORULAR.length) {
    const s = SORULAR[qi];
    box.innerHTML = `<p class="q-step">Soru ${qi + 1} / ${SORULAR.length}</p><h3 class="q-title">${s.q}</h3><div class="q-opts">${s.o.map(o =>
      `<button class="q-opt" data-v="${o.v}"><div class="q-sw" style="background-image:url(${img(o.img)})"></div><b>${o.t}</b><small>${o.s}</small></button>`).join("")}</div>`;
    $$(".q-opt", box).forEach(b => b.onclick = () => { ans[s.k] = b.dataset.v; qi++; renderQuiz(); });
    return;
  }
  const score = u => (u.ton === ans.ton ? 2 : 0) + (u.detay === ans.detay ? 1.5 : 0) + (u.tur === ans.oda ? 2.5 : 0) + (u.fiyat ? 0.1 : 0);
  const top = [...URUNLER].sort((a, b) => score(b) - score(a)).slice(0, 3);
  
  box.innerHTML = `<div class="q-res"><p class="q-step">Sonuç</p><h3 class="q-title">Size en yakın üç model</h3>
    
    <div class="q-res-grid">${top.map(cardHTML).join("")}</div>
    <div class="q-again"><button class="btn btn-dark" id="qPack">Üçünü de pakete ekle</button><button class="btn btn-line" id="qAgain">Baştan başla</button></div></div>`;
  $$(".q-res .card", box).forEach(c => c.onclick = () => openModal(c.dataset.id));
  $("#qAgain").onclick = () => { qi = 0; ans = {}; renderQuiz(); };
  $("#qPack").onclick = () => { top.forEach(u => state[u.tur] = u.id); save(); renderStudio(); $("#paket").scrollIntoView({ behavior: "smooth" }); toast("Ürünler paketinize eklendi"); };
}
renderQuiz();

/* ---------- Showroom randevu ---------- */
const days = $("#days"), gun = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"], ayAd = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
let pickDay = null, pickSlot = null;
for (let i = 1, n = 0; n < 6; i++) {
  const d = new Date(); d.setDate(d.getDate() + i);
  const b = document.createElement("button"); b.type = "button";
  b.innerHTML = `${gun[d.getDay()]}<b>${d.getDate()}</b>${ayAd[d.getMonth()]}`;
  b.dataset.d = `${d.getDate()} ${ayAd[d.getMonth()]} ${gun[d.getDay()]}`;
  b.onclick = () => { $$("button", days).forEach(x => x.classList.remove("on")); b.classList.add("on"); pickDay = b.dataset.d; };
  days.appendChild(b); n++;
}
$$("#slots button").forEach(b => b.onclick = () => { $$("#slots button").forEach(x => x.classList.remove("on")); b.classList.add("on"); pickSlot = b.dataset.s; });
$("#visit").onsubmit = e => {
  e.preventDefault();
  if (!pickDay || !pickSlot) { toast("Lütfen bir gün ve saat seçin"); return; }
  const tip = $("#visit").tip.value;
  const sel = TURLER.map(t => state[t.id] && byId(state[t.id])).filter(Boolean);
  open(wa(`Merhaba, ${pickDay} günü saat ${pickSlot} için ${tip.toLowerCase()} planlamak istiyorum.${sel.length ? `\nİlgilendiğim ürünler: ${sel.map(u => u.ad + " " + u.turAd).join(", ")}` : ""}`), "_blank");
};
})();
/* Kendi WhatsApp düğmesi olan bölümlerde yüzen düğme gizlenir */
(() => { const w = document.querySelector(".wa-float"), g = new Set(); const o = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? g.add(e.target) : g.delete(e.target)); w.classList.toggle("gizli", g.size > 0); }, { rootMargin: "-45% 0px -45% 0px" }); document.querySelectorAll("#oda,#kumas").forEach(s => o.observe(s)); })();
