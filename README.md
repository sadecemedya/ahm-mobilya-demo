# AHM Mobilya — Yeniden Tasarım Demosu

Sadece Medya tarafından AHM Mobilya (Samsun) için hazırlanmış tasarım önerisi. Tüm ürünler değil, seçili bir koleksiyon kullanılmıştır.

**Canlı demo:** https://sadecemedya.github.io/ahm-mobilya-demo/

## Öne çıkan yenilikler
- **Işığı yak açılışı:** Sahne karanlıkta açılır, imleç (mobilde otomatik/dokunma) odayı aydınlatır.
- **Düğün Paketi Stüdyosu:** 4 adımda yatak, yemek, koltuk ve TV ünitesi seçimi; anlık toplam, kampanya kazancı, senetli ödeme bölüşümü ve paketi WhatsApp'tan gönderme.
- **Sahneyi keşfet:** Fotoğraf üzerinde dokunulabilir noktalar + fotoğraftan anlık çıkarılan renk paleti.
- **Tarzını Bul:** 3 soruluk test ile kişiye özel ürün önerisi.
- **Ürün penceresi:** İki açıyı kaydırarak karşılaştırma, oda paleti, pakete ekleme.
- **Showroom randevusu:** Gün/saat seçip ziyaret veya görüntülü tur talebini WhatsApp'tan iletme.

Saf HTML/CSS/JS, kurulum gerektirmez. Ürün verisi: `data.js`.

## Etkileşimli bölümler (26.12.2026)

- **Odanı kur:** `kaynak/oda.js` + `kaynak/mobilya.js` (Three.js) → `node kaynak/derle.mjs <three kurulu node_modules>` ile `oda.js` üretilir. `oda.js` elle düzenlenmez. Bölüm yaklaşınca yüklenir. Parça ölçüleri `mobilya.js` içindeki `PARCA` listesinde, örnek değerlerdir; gerçek ölçüler gelince oradan değiştirilir.
- **Kumaş + kendi salonun:** `kumas.js`, `img/truva-kesim.webp` (dekupe), `img/truva-kumas.webp` (kumaş maskesi). Renkler `RENK` listesinde. Yüklenen fotoğraf tarayıcıdan çıkmaz.
