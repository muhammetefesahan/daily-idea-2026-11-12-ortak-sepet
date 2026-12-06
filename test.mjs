import assert from 'node:assert/strict';
import { enBuyukKalan, urunHesabi, hesapla, tl, kurus, ORNEK, yedekAl, yedekOku } from './core.mjs';

let checks = 0;
const ok = fn => { fn(); checks++; };
const topla = a => a.reduce((x, y) => x + y, 0);

// 1. En büyük kalan: toplam her zaman tam tutuyor
ok(() => assert.deepEqual(enBuyukKalan(100, [1, 1, 1]), [34, 33, 33]));
ok(() => assert.deepEqual(enBuyukKalan(10, [3, 0, 7]), [3, 0, 7]));
ok(() => assert.deepEqual(enBuyukKalan(5, [0, 0]), [0, 0]));
ok(() => assert.deepEqual(enBuyukKalan(7, [2, 1]), [5, 2]));       // 4,67 / 2,33 -> 5 / 2
let tohum = 3; const rnd = () => (tohum = (tohum * 48271) % 2147483647) / 2147483647;
let hepTam = true, hepYakin = true;
for (let t = 0; t < 500; t++) {
  const w = Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => Math.floor(rnd() * 50));
  const T = Math.floor(rnd() * 100000);
  const r = enBuyukKalan(T, w), W = topla(w);
  if (W > 0 && topla(r) !== T) hepTam = false;
  if (W > 0 && r.some((x, i) => Math.abs(x - T * w[i] / W) >= 1)) hepYakin = false;   // her pay kendi oranından 1 kuruştan az sapar
}
ok(() => assert.ok(hepTam));
ok(() => assert.ok(hepYakin));

// 2. Bir ürün
const pirinc = { ad: 'Pirinç', koliAdet: 10, koliFiyat: 52000, perakende: 6500 };
const p = urunHesabi(pirinc, [5, 10, 3, 8, 2, 6]);
ok(() => assert.equal(p.T, 34)); ok(() => assert.equal(p.koli, 4)); ok(() => assert.equal(p.fazla, 6));
ok(() => assert.equal(topla(p.alacak), 40));                  // bütün mal dağıtıldı
ok(() => assert.ok(p.alacak.every((x, i) => x >= [5, 10, 3, 8, 2, 6][i])));
ok(() => assert.equal(topla(p.odeme), 208000));               // ödemeler koli maliyetine tam eşit
ok(() => assert.equal(p.birimToptan, 5200));
const ortak = urunHesabi(pirinc, [5, 10, 3, 8, 2, 6], 'ortak');
ok(() => assert.deepEqual(ortak.alacak, [5, 10, 3, 8, 2, 6]));
ok(() => assert.equal(topla(ortak.odeme), 208000));
ok(() => assert.equal(urunHesabi(pirinc, [0, 0]).koli, 0));
ok(() => assert.equal(urunHesabi(pirinc, [10]).fazla, 0));
// Koli dolmayınca toptan pahalıya gelebilir
const un = urunHesabi({ koliAdet: 25, koliFiyat: 50000, perakende: 2800 }, [5, 10, 0, 10, 5, 5]);
ok(() => assert.equal(un.koli, 2));
ok(() => assert.equal(un.pahali, true));                       // 50 kg = 1000 TL; 35 kg perakende = 980 TL
ok(() => assert.equal(urunHesabi({ koliAdet: 25, koliFiyat: 50000, perakende: 2800 }, [25]).pahali, false));

// 3. Bütün alışveriş
const r = hesapla(ORNEK);
ok(() => assert.equal(r.toplamOdeme, topla(r.urunSonuc.map(u => u.maliyet)) + ORNEK.ortakMasraf));   // kuruşu kuruşuna
ok(() => assert.equal(topla(r.aileSonuc.map(a => a.masraf)), ORNEK.ortakMasraf));
ok(() => assert.equal(r.koliToplam, 13));
ok(() => assert.ok(r.aileSonuc.every(a => a.tasarruf > 0)));                // herkes kazançlı
ok(() => assert.ok(r.aileSonuc.every(a => a.perakende >= a.istedigi)));
// Tasarruf oranı ortak modda daha düşük ama yine artı
const o = hesapla({ ...ORNEK, artan: 'ortak' });
ok(() => assert.equal(o.toplamOdeme, r.toplamOdeme));                       // ödenen para aynı
ok(() => assert.ok(o.tasarrufOrani > 0 && o.tasarrufOrani < r.tasarrufOrani));
// Masraf ve alışveriş oranı: çok alışveriş yapan çok masraf öder
const enCok = r.aileSonuc.reduce((a, b) => (b.araToplam > a.araToplam ? b : a));
ok(() => assert.equal(Math.max(...r.aileSonuc.map(a => a.masraf)), enCok.masraf));
// Hiç sipariş yoksa
const bos = hesapla({ ...ORNEK, siparis: ORNEK.aileler.map(() => ORNEK.urunler.map(() => 0)), ortakMasraf: 600 });
ok(() => assert.equal(bos.koliToplam, 0));
ok(() => assert.deepEqual(bos.aileSonuc.map(a => a.masraf), [100, 100, 100, 100, 100, 100]));   // masraf eşit bölünür
// Eksi ve kesirli siparişler temizleniyor
const garip = hesapla({ ...ORNEK, siparis: [[-3, 1.6, 0, 0, 0, 0]], aileler: [{ ad: 'x' }] });
ok(() => assert.equal(garip.urunSonuc[0].T, 0)); ok(() => assert.equal(garip.urunSonuc[1].T, 2));

// 4. Para okuma
ok(() => assert.equal(kurus('149,90'), 14990));
ok(() => assert.equal(kurus('1.250'), 125000));
ok(() => assert.equal(kurus('1.250,50 TL'), 125050));
ok(() => assert.equal(kurus('abc'), null));
ok(() => assert.equal(tl(125050).replace(/ /g, ' '), '1.250,50 TL'));

// 5. Yedek
const y = yedekOku(yedekAl(ORNEK));
ok(() => assert.deepEqual(y, JSON.parse(JSON.stringify(ORNEK))));
ok(() => assert.throws(() => yedekOku('{"tur":"x"}')));
const b = yedekOku(JSON.stringify({ tur: 'ortak-sepet', urunler: [{ ad: 'a', koliAdet: 0, koliFiyat: -5 }], aileler: [{}], siparis: [[3.5]] }));
ok(() => assert.equal(b.urunler[0].koliAdet, 1));
ok(() => assert.equal(b.urunler[0].koliFiyat, 0));
ok(() => assert.equal(b.siparis[0][0], 0));
ok(() => assert.equal(b.aileler[0].ad, 'Aile'));

console.log(`${checks} kontrol geçti.`);

// index.html tek dosya ve kaynaklarla güncel mi (çift tıklayınca çalışsın diye)
{
  const { uret } = await import('./yap.mjs');
  const { readFileSync } = await import('node:fs');
  const h = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  if (h !== await uret()) throw new Error('index.html eski: node yap.mjs çalıştır');
  if (/<script[^>]+src=/.test(h) || /href="style\.css"/.test(h)) throw new Error('index.html ayrı dosya yüklüyor');
  console.log('index.html tek dosya ve güncel.');
}
