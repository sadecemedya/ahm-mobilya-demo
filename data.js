// AHM Mobilya – demo ürün seçkisi (fiyatlar ahmmobilya.com'dan, 19.12.2026)
const WA = "903622669796";
const URUNLER = [
  // Yatak odaları
  { id: "kilyos", ad: "Kilyos", tur: "yatak", turAd: "Yatak Odası", fiyat: 119500, eski: 149500, img: ["kilyos-1", "kilyos-2"], ton: "acik", detay: "sade" },
  { id: "atlas", ad: "Atlas", tur: "yatak", turAd: "Yatak Odası", fiyat: 119500, eski: 149500, img: ["atlas-1", "atlas-2"], ton: "gri", detay: "altin" },
  { id: "asos", ad: "Asos", tur: "yatak", turAd: "Yatak Odası", fiyat: 109500, eski: 149500, img: ["asos-1", "asos-2"], ton: "acik", detay: "sade" },
  { id: "panjurlu", ad: "Panjurlu", tur: "yatak", turAd: "Yatak Odası", fiyat: 149900, eski: null, img: ["panjurlu-1", "panjurlu-2"], ton: "koyu", detay: "ahsap" },
  // Yemek odaları
  { id: "gucci", ad: "Gucci Premium", tur: "yemek", turAd: "Yemek Odası", fiyat: 164900, eski: null, img: ["gucci-2", "gucci-1"], ton: "gri", detay: "altin" },
  { id: "imaj", ad: "İmaj", tur: "yemek", turAd: "Yemek Odası", fiyat: 145200, eski: null, img: ["imaj-2", "imaj-1"], ton: "koyu", detay: "altin" },
  { id: "bons-y", ad: "Bons", tur: "yemek", turAd: "Yemek Odası", fiyat: 129800, eski: null, img: ["bons-yemek-1", "bons-yemek-2"], ton: "acik", detay: "sade" },
  { id: "lizbon-y", ad: "Lizbon", tur: "yemek", turAd: "Yemek Odası", fiyat: 119900, eski: null, img: ["lizbon-yemek-2", "lizbon-yemek-1"], ton: "gri", detay: "sade" },
  { id: "calvin", ad: "Calvin", tur: "yemek", turAd: "Yemek Odası", fiyat: 89900, eski: null, img: ["calvin-1", "calvin-2"], ton: "acik", detay: "ahsap" },
  // Koltuk takımları
  { id: "lizbon-k", ad: "Lizbon", tur: "koltuk", turAd: "Koltuk Takımı", fiyat: 124500, eski: null, img: ["lizbon-koltuk-1", "lizbon-koltuk-2"], ton: "gri", detay: "sade" },
  { id: "truva", ad: "Truva", tur: "koltuk", turAd: "Koltuk Takımı", fiyat: 114500, eski: null, img: ["truva-1", "truva-2"], ton: "acik", detay: "sade" },
  { id: "didim", ad: "Didim", tur: "koltuk", turAd: "Koltuk Takımı", fiyat: 109500, eski: 110500, img: ["didim-1", "didim-2"], ton: "koyu", detay: "ahsap" },
  { id: "bons-k", ad: "Bons", tur: "koltuk", turAd: "Koltuk Takımı", fiyat: 104900, eski: 110500, img: ["bons-koltuk-1", "bons-koltuk-2"], ton: "acik", detay: "sade" },
  { id: "solo", ad: "Solo Gold Luxury", tur: "koltuk", turAd: "Koltuk Takımı", fiyat: 104500, eski: 125000, img: ["solo-2", "solo-1"], ton: "acik", detay: "altin" },
  // TV üniteleri
  { id: "tokyo", ad: "Tokyo", tur: "tv", turAd: "TV Ünitesi", fiyat: 39900, eski: 44750, img: ["tokyo-tv", "tokyo-tv"], ton: "koyu", detay: "ahsap" },
  { id: "salvador", ad: "Salvador", tur: "tv", turAd: "TV Ünitesi", fiyat: 29900, eski: null, img: ["salvador-tv", "salvador-tv"], ton: "acik", detay: "sade" },
  { id: "lizbon-tv", ad: "Lizbon", tur: "tv", turAd: "TV Ünitesi", fiyat: null, eski: null, img: ["lizbon-tv", "lizbon-tv"], ton: "gri", detay: "altin" },
  { id: "pera", ad: "Pera Ceviz", tur: "tv", turAd: "TV Ünitesi", fiyat: null, eski: null, img: ["pera-tv", "pera-tv"], ton: "koyu", detay: "ahsap" },
];
const TURLER = [
  { id: "yatak", ad: "Yatak Odası", no: "01" },
  { id: "yemek", ad: "Yemek Odası", no: "02" },
  { id: "koltuk", ad: "Koltuk Takımı", no: "03" },
  { id: "tv", ad: "TV Ünitesi", no: "04" },
];
