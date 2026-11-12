// Ortak Sepet: birkaç aile birlikte toptan alışveriş yapınca kim kaç koli, kim ne öder?
// Para her yerde kuruş (tam sayı). Yuvarlarken "en büyük kalan" yöntemiyle toplam her zaman tam tutar.

// Bir tutarı ağırlıklara göre tam sayılara böl; toplam tam olarak 'toplam' olur.
export function enBuyukKalan(toplam, agirliklar) {
  const W = agirliklar.reduce((a, b) => a + b, 0);
  if (W <= 0) return agirliklar.map(() => 0);
  const ham = agirliklar.map(w => (toplam * w) / W);
  const taban = ham.map(Math.floor);
  let kalan = toplam - taban.reduce((a, b) => a + b, 0);
  const sira = ham.map((h, i) => [h - taban[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i] of sira) { if (kalan <= 0) break; taban[i]++; kalan--; }
  return taban;
}

// --- Bir ürün ---
// urun: { ad, birim, koliAdet (bir kolide kaç birim), koliFiyat (kuruş), perakende (kuruş/birim) }
// istekler: her ailenin istediği birim sayısı
// artan: 'dagit' (artan birimler isteyenlere bölüştürülür, herkes aldığı kadar öder)
//        'ortak' (kimse fazladan mal almaz; artanın parası isteyenlere bölünür, artan mal ortakta kalır)
export function urunHesabi(urun, istekler, artan = 'dagit') {
  const T = istekler.reduce((a, b) => a + b, 0);
  const koli = T > 0 ? Math.ceil(T / urun.koliAdet) : 0;
  const alinan = koli * urun.koliAdet;
  const fazla = alinan - T;
  const maliyet = koli * urun.koliFiyat;
  let alacak = istekler.slice();
  if (artan === 'dagit' && fazla > 0) {
    const ek = enBuyukKalan(fazla, istekler);
    alacak = istekler.map((q, i) => q + ek[i]);
  }
  const odeme = enBuyukKalan(maliyet, artan === 'dagit' ? alacak : istekler);
  const perakendeToplam = T * urun.perakende;
  return {
    T, koli, alinan, fazla, maliyet, alacak, odeme,
    birimToptan: urun.koliFiyat / urun.koliAdet,
    perakendeToplam,
    // Koli dolmadığı için toptan almak perakendeden pahalıya mı geliyor?
    pahali: maliyet > perakendeToplam,
    tamKoliIcin: fazla,                     // bu kadar birim daha istenirse artan kalmaz
  };
}

// --- Bütün alışveriş ---
// aileler: [{ ad }], siparis[aile][urun] = birim sayısı, ortakMasraf: nakliye vb. (kuruş)
export function hesapla({ urunler, aileler, siparis, ortakMasraf = 0, artan = 'dagit' }) {
  const n = aileler.length;
  const urunSonuc = urunler.map((u, j) => urunHesabi(u, aileler.map((_, i) => Math.max(0, Math.round(siparis[i]?.[j] || 0))), artan));
  const araToplam = aileler.map((_, i) => urunSonuc.reduce((s, r) => s + r.odeme[i], 0));
  // Ortak masrafı herkesin alışveriş tutarına göre böl
  const masrafPay = enBuyukKalan(Math.max(0, Math.round(ortakMasraf)), araToplam.some(x => x > 0) ? araToplam : aileler.map(() => 1));
  // Tasarrufu, ailenin eline geçen malın perakende değeriyle karşılaştırıyorum.
  // (Artan dağıtılınca bazı aileler istediğinden fazla alıyor; sadece istediklerine bakmak onları zararda gösterirdi.)
  const aileSonuc = aileler.map((a, i) => {
    const perakende = urunler.reduce((s, u, j) => s + urunSonuc[j].alacak[i] * u.perakende, 0);
    const istedigi = urunler.reduce((s, u, j) => s + Math.max(0, Math.round(siparis[i]?.[j] || 0)) * u.perakende, 0);
    const odeyecek = araToplam[i] + (n ? masrafPay[i] : 0);
    return { ad: a.ad, araToplam: araToplam[i], masraf: masrafPay[i], odeyecek, perakende, istedigi, fazlaDeger: perakende - istedigi, tasarruf: perakende - odeyecek };
  });
  const toplamOdeme = aileSonuc.reduce((s, a) => s + a.odeyecek, 0);
  const toplamPerakende = aileSonuc.reduce((s, a) => s + a.perakende, 0);
  return {
    urunSonuc, aileSonuc, toplamOdeme, toplamPerakende,
    tasarruf: toplamPerakende - toplamOdeme,
    tasarrufOrani: toplamPerakende > 0 ? (toplamPerakende - toplamOdeme) / toplamPerakende : 0,
    koliToplam: urunSonuc.reduce((s, r) => s + r.koli, 0),
  };
}

export const tl = k => (k / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';

// "149,90" / "1.250" -> kuruş
export function kurus(yazi) {
  let s = String(yazi).trim().replace(/\s|TL|₺/gi, '');
  if (!s) return null;
  if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(parseFloat(s) * 100);
}

// --- Uydurma örnek: bir apartmanın ortak alışverişi (fiyatlar uydurma) ---
export const ORNEK = {
  urunler: [
    { ad: 'Pirinç', birim: 'kg', koliAdet: 10, koliFiyat: 52000, perakende: 6500 },
    { ad: 'Ayçiçek yağı 5 L', birim: 'bidon', koliAdet: 4, koliFiyat: 128000, perakende: 39900 },
    { ad: 'Un', birim: 'kg', koliAdet: 25, koliFiyat: 50000, perakende: 2800 },
    { ad: 'Makarna 500 g', birim: 'paket', koliAdet: 20, koliFiyat: 36000, perakende: 2500 },
    { ad: 'Çay 1 kg', birim: 'paket', koliAdet: 6, koliFiyat: 108000, perakende: 22500 },
    { ad: 'Salça 830 g', birim: 'kavanoz', koliAdet: 12, koliFiyat: 102000, perakende: 11900 },
  ],
  aileler: [{ ad: '1. daire' }, { ad: '2. daire' }, { ad: '3. daire' }, { ad: '4. daire' }, { ad: '5. daire' }, { ad: '6. daire' }],
  siparis: [
    [5, 1, 5, 10, 1, 2],
    [10, 2, 10, 6, 1, 3],
    [3, 1, 0, 8, 2, 1],
    [8, 1, 10, 4, 1, 2],
    [2, 0, 5, 6, 0, 1],
    [6, 2, 5, 10, 1, 2],
  ],
  ortakMasraf: 30000,
  artan: 'dagit',
};

export function yedekAl(v) { return JSON.stringify({ tur: 'ortak-sepet', surum: 1, ...v }, null, 2); }
export function yedekOku(metin) {
  const d = JSON.parse(metin);
  if (d?.tur !== 'ortak-sepet' || !Array.isArray(d.urunler) || !Array.isArray(d.aileler)) throw new Error('Bu dosya bir Ortak Sepet yedeği değil.');
  const tam = (x, a, b, v) => (Number.isInteger(x) && x >= a && x <= b ? x : v);
  const urunler = d.urunler.slice(0, 30).map(u => ({
    ad: String(u?.ad || 'Ürün').slice(0, 40), birim: String(u?.birim || 'adet').slice(0, 12),
    koliAdet: tam(u?.koliAdet, 1, 10000, 1), koliFiyat: tam(u?.koliFiyat, 0, 1e9, 0), perakende: tam(u?.perakende, 0, 1e9, 0),
  }));
  const aileler = d.aileler.slice(0, 200).map(a => ({ ad: String(a?.ad || 'Aile').slice(0, 30) }));
  const siparis = aileler.map((_, i) => urunler.map((_, j) => tam(d.siparis?.[i]?.[j], 0, 10000, 0)));
  return { urunler, aileler, siparis, ortakMasraf: tam(d.ortakMasraf, 0, 1e9, 0), artan: d.artan === 'ortak' ? 'ortak' : 'dagit' };
}
