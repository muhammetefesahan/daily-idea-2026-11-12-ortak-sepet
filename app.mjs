import { hesapla, tl, kurus, ORNEK, yedekAl, yedekOku } from './core.mjs';

const $ = id => document.getElementById(id);
const ANAHTAR = 'ortak-sepet-v1';
let veri = structuredClone(ORNEK);

function kaydet() { try { localStorage.setItem(ANAHTAR, yedekAl(veri)); } catch { /* özel pencere */ } }
function yukle() { try { const m = localStorage.getItem(ANAHTAR); if (m) veri = yedekOku(m); } catch { /* bozuk */ } }

const kacama = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tlKutu = k => (k / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\./g, '');
const yuzde = x => `%${(x * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`;

// ---------- Ürün tablosu ----------
function urunleriCiz() {
  const tb = $('urunler');
  tb.innerHTML = '';
  veri.urunler.forEach((u, j) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><input maxlength="40" value="${kacama(u.ad)}" aria-label="${j + 1}. ürün adı"></td>
      <td><input maxlength="12" value="${kacama(u.birim)}" aria-label="${j + 1}. ürün birimi"></td>
      <td><input type="number" min="1" step="1" value="${u.koliAdet}" aria-label="${j + 1}. ürün kolide kaç birim"></td>
      <td><input inputmode="decimal" value="${tlKutu(u.koliFiyat)}" aria-label="${j + 1}. ürün koli fiyatı"></td>
      <td><input inputmode="decimal" value="${tlKutu(u.perakende)}" aria-label="${j + 1}. ürün perakende birim fiyatı"></td>
      <td><button class="sil" aria-label="${j + 1}. ürünü sil">×</button></td>`;
    const [ad, birim, koliAdet, koliFiyat, perakende] = tr.querySelectorAll('input');
    ad.oninput = () => { u.ad = ad.value.trim() || 'Ürün'; kaydet(); siparisCiz(); hesap(); };
    birim.oninput = () => { u.birim = birim.value.trim() || 'adet'; kaydet(); hesap(); };
    koliAdet.oninput = () => { const v = Math.round(+koliAdet.value), iyi = v >= 1 && v <= 10000; koliAdet.classList.toggle('hatali', !iyi); if (iyi) { u.koliAdet = v; kaydet(); hesap(); } };
    for (const [el, alan] of [[koliFiyat, 'koliFiyat'], [perakende, 'perakende']]) {
      el.oninput = () => { const k = kurus(el.value); el.classList.toggle('hatali', k === null); if (k !== null) { u[alan] = k; kaydet(); hesap(); } };
    }
    tr.querySelector('.sil').onclick = () => { veri.urunler.splice(j, 1); veri.siparis.forEach(s => s.splice(j, 1)); kaydet(); hepsi(); };
    tb.append(tr);
  });
}
$('urunEkle').onclick = () => {
  if (veri.urunler.length >= 30) return;
  veri.urunler.push({ ad: `Ürün ${veri.urunler.length + 1}`, birim: 'adet', koliAdet: 12, koliFiyat: 12000, perakende: 1200 });
  veri.siparis.forEach(s => s.push(0));
  kaydet(); hepsi();
};

// ---------- Sipariş tablosu ----------
function siparisCiz() {
  const t = $('siparis');
  t.innerHTML = `<thead><tr><th>Aile</th>${veri.urunler.map(u => `<th>${kacama(u.ad)}</th>`).join('')}<th></th></tr></thead><tbody></tbody>`;
  const tb = t.querySelector('tbody');
  veri.aileler.forEach((a, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><input maxlength="30" value="${kacama(a.ad)}" aria-label="${i + 1}. aile adı"></td>`
      + veri.urunler.map((u, j) => `<td><input type="number" min="0" step="1" value="${veri.siparis[i][j] || 0}" data-j="${j}" aria-label="${kacama(a.ad)} ${kacama(u.ad)}"></td>`).join('')
      + `<td><button class="sil" aria-label="${i + 1}. aileyi sil">×</button></td>`;
    const [ad, ...miktarlar] = tr.querySelectorAll('input');
    ad.oninput = () => { a.ad = ad.value.trim() || `Aile ${i + 1}`; kaydet(); hesap(); };
    for (const el of miktarlar) el.oninput = () => {
      const v = Math.round(+el.value), iyi = el.value !== '' && v >= 0 && v <= 10000;
      el.classList.toggle('hatali', !iyi);
      if (iyi) { veri.siparis[i][+el.dataset.j] = v; kaydet(); hesap(); }
    };
    tr.querySelector('.sil').onclick = () => { veri.aileler.splice(i, 1); veri.siparis.splice(i, 1); kaydet(); hepsi(); };
    tb.append(tr);
  });
}
$('aileEkle').onclick = () => {
  if (veri.aileler.length >= 200) return;
  veri.aileler.push({ ad: `${veri.aileler.length + 1}. aile` });
  veri.siparis.push(veri.urunler.map(() => 0));
  kaydet(); siparisCiz(); hesap();
};

// ---------- Ayarlar ----------
$('masraf').oninput = () => { const v = $('masraf').value.trim(), k = v ? kurus(v) : 0; $('masraf').classList.toggle('hatali', k === null); if (k !== null) { veri.ortakMasraf = k; kaydet(); hesap(); } };
document.querySelectorAll('input[name=artan]').forEach(r => r.onchange = () => { veri.artan = r.value; kaydet(); hesap(); });
function ayarDoldur() {
  $('masraf').value = veri.ortakMasraf ? tlKutu(veri.ortakMasraf) : '';
  document.querySelectorAll('input[name=artan]').forEach(r => { r.checked = r.value === veri.artan; });
}

// ---------- Sonuçlar ----------
function hesap() {
  const r = hesapla(veri);
  $('ozet').innerHTML = `<h2>Ortak sepet</h2>
    <div class="dev">${tl(r.tasarruf)} <small>tasarruf (${yuzde(r.tasarrufOrani)})</small></div>
    <div class="kutular">
      <div><b>${tl(r.toplamOdeme)}</b><span>toplam ödenecek</span></div>
      <div><b>${tl(r.toplamPerakende)}</b><span>aynı mal markette</span></div>
      <div><b>${r.koliToplam} koli</b><span>${veri.aileler.length} aile, ${veri.urunler.length} ürün</span></div>
    </div>
    <p class="not">${veri.artan === 'dagit' ? 'Koli dolmayınca artan mal isteyenlere istedikleri oranda bölüşülüyor; herkes eline geçen malın parasını ödüyor.' : 'Koli dolmayınca artan mal ortakta kalıyor; parası isteyenlere istedikleri oranda bölünüyor.'}</p>`;

  $('hesap').innerHTML = `<thead><tr><th>Aile</th><th>Mal</th><th>Masraf payı</th><th>Ödeyecek</th><th>Markette</th><th>Tasarruf</th></tr></thead><tbody>`
    + r.aileSonuc.map(a => `<tr><td>${kacama(a.ad)}</td><td>${tl(a.araToplam)}</td><td>${tl(a.masraf)}</td><td><b>${tl(a.odeyecek)}</b></td><td>${tl(a.perakende)}</td><td class="${a.tasarruf >= 0 ? 'yesil' : 'kirmizi'}">${tl(a.tasarruf)}</td></tr>`).join('')
    + `</tbody><tfoot><tr><td>Toplam</td><td></td><td>${tl(veri.ortakMasraf)}</td><td>${tl(r.toplamOdeme)}</td><td>${tl(r.toplamPerakende)}</td><td class="yesil">${tl(r.tasarruf)}</td></tr></tfoot>`;

  $('koliler').innerHTML = veri.urunler.map((u, j) => {
    const s = r.urunSonuc[j];
    if (!s.T) return `<li><div class="ust"><span>${kacama(u.ad)}</span><span>—</span></div><div class="alt">Kimse istemedi.</div></li>`;
    const dagilim = veri.aileler.map((a, i) => s.alacak[i] ? `${kacama(a.ad)}: ${s.alacak[i]}` : '').filter(Boolean).join(' · ');
    return `<li class="${s.pahali ? 'pahali' : ''}"><div class="ust"><span>${kacama(u.ad)}</span><span>${s.koli} koli · ${tl(s.maliyet)}</span></div>
      <div class="alt">İstenen ${s.T} ${kacama(u.birim)}, alınan ${s.alinan}. ${dagilim}</div>
      ${s.pahali ? `<div class="uyari">⚠️ Koli dolmadığı için bu ürün toptan ${tl(s.maliyet)}, markette ${tl(s.perakendeToplam)}. Toptan almak pahalıya geliyor.</div>` : ''}
      ${s.fazla ? `<div class="ipucu">💡 ${s.fazla} ${kacama(u.birim)} daha isteyen olursa koli tam dolar, artan kalmaz.</div>` : ''}</li>`;
  }).join('');

  $('metin').value = ozetMetni(r);
}

function ozetMetni(r) {
  const satir = ['🧺 Ortak alışveriş özeti', ''];
  veri.urunler.forEach((u, j) => { const s = r.urunSonuc[j]; if (s.koli) satir.push(`• ${u.ad}: ${s.koli} koli (${s.alinan} ${u.birim})`); });
  satir.push('', 'Kim ne ödeyecek:');
  r.aileSonuc.forEach(a => satir.push(`• ${a.ad}: ${tl(a.odeyecek)}`));
  satir.push('', `Toplam: ${tl(r.toplamOdeme)} · Markete göre tasarruf: ${tl(r.tasarruf)} (${yuzde(r.tasarrufOrani)})`);
  if (veri.ortakMasraf) satir.push(`Ortak masraf ${tl(veri.ortakMasraf)}, alışveriş tutarına göre bölündü.`);
  return satir.join('\n');
}
$('kopyala').onclick = async () => {
  try { await navigator.clipboard.writeText($('metin').value); $('kopyala').textContent = '✓ Kopyalandı'; }
  catch { $('metin').select(); $('kopyala').textContent = 'Seçildi, kopyalayabilirim'; }
  setTimeout(() => { $('kopyala').textContent = '📋 Kopyala'; }, 1800);
};

// ---------- Örnek, yedek, sıfırla ----------
function hepsi() { urunleriCiz(); siparisCiz(); ayarDoldur(); hesap(); }
$('ornek').onclick = () => { veri = structuredClone(ORNEK); kaydet(); hepsi(); $('islemYazi').textContent = 'Örnek yüklendi. Ürünler, fiyatlar ve siparişler uydurma.'; };
$('yedekAl').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([yedekAl(veri)], { type: 'application/json' }));
  a.download = 'ortak-sepet-yedek.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('yedekYukle').onchange = async ev => {
  const f = ev.target.files[0];
  if (!f) return;
  try { veri = yedekOku(await f.text()); kaydet(); hepsi(); $('islemYazi').textContent = `Yedek yüklendi: ${veri.urunler.length} ürün, ${veri.aileler.length} aile.`; }
  catch (err) { $('islemYazi').textContent = err instanceof SyntaxError ? 'Bu dosyayı okuyamadım.' : err.message; }
  ev.target.value = '';
};
$('sifirla').onclick = () => {
  if (!confirm('Bütün siparişler sıfırlansın mı? Ürünler ve aileler kalır.')) return;
  veri.siparis = veri.aileler.map(() => veri.urunler.map(() => 0)); kaydet(); hepsi();
  $('islemYazi').textContent = 'Siparişler sıfırlandı.';
};

if (!new URLSearchParams(location.search).has('ornek')) yukle();
hepsi();
