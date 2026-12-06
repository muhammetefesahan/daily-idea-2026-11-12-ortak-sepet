# 🧺 Ortak Sepet

![Ortak Sepet bilgisayarda](ekran.png)

![Ortak Sepet telefonda](ekran-telefon.png)

Aklıma bu geldi: birkaç aile parayı birleştirip toptancıdan koli koli alışveriş yapınca iş hesapta karışıyor. Pirinç 10 kiloluk koliyle satılıyor ama herkes toplam 34 kilo istiyor. Kaç koli alınacak? Artan 6 kilo kime gidecek? Nakliye parasını kim ne kadar ödeyecek? Herkes markete göre gerçekten kâr ediyor mu? Ben bunları kuruşu kuruşuna hesaplayan küçük bir sayfa yaptım.

## Ben nasıl kullanıyorum?

1. `index.html` dosyasına çift tıklıyorum; sayfa tarayıcıda açılıyor, sunucu gerekmiyor. (Adres çubuğundaki adresin sonuna `?ornek` eklersem uydurma örnek açılıyor.)
2. **Ürünler** tablosuna ürünü, kolide kaç birim olduğunu, koli fiyatını ve marketteki tane fiyatını yazıyorum.
3. **Kim ne istiyor?** tablosuna her ailenin kaç birim istediğini yazıyorum.
4. **Ayarlar** kısmında ortak masrafı (nakliye vb.) ve koli dolmayınca artan malın ne olacağını seçiyorum:
   - **İsteyenlere bölüşülsün:** artan mal isteyenlere istedikleri oranda dağılır, herkes eline geçen malın parasını öder.
   - **Ortakta kalsın:** kimse fazladan mal almaz, artanın parası isteyenlere bölünür.
5. Sağda toplam tasarrufu, kimin ne ödeyeceğini, kolileri ve gruba gönderilecek hazır özeti görüyorum. **📋 Kopyala** ile özeti mesaj grubuna yapıştırıyorum.

Her şey sadece kendi tarayıcımda duruyor. İstersem **Yedek al** ile JSON dosyası olarak saklayıp sonra geri yüklüyorum.

## Ben içeride ne yaptım?

- **Tek dosya:** `index.html` her şeyin içine gömülü olduğu tek bir dosya, çift tıklayınca açılsın diye (tarayıcılar dosyadan açılan sayfada ayrı JavaScript modül dosyasını yüklemiyor). Sayfanın iskeleti `sayfa.html`'de, stiller `style.css`'te, kod `core.mjs` ve `app.mjs`'te; `node yap.mjs` bunları birleştirip `index.html`'i üretiyor. Kaynaklardan birini değiştirirsem `node yap.mjs`'i yeniden çalıştırıyorum.
- `core.mjs` bütün hesabı yapıyor, `app.mjs` sadece ekranı çiziyor.
- Para her yerde **kuruş** olarak tam sayı tutuluyor. Ondalık hatası olmasın diye.
- Bir tutarı paylara bölerken **en büyük kalan yöntemini** kullandım. Herkesin payı önce aşağı yuvarlanıyor, eksik kalan kuruşlar en büyük küsurat kimdeyse ona veriliyor. Böylece paylar toplamı her zaman tam olarak koli fiyatına eşit çıkıyor. Bir kuruş bile kaybolmuyor ya da fazladan çıkmıyor.
- Artan birimleri dağıtırken de aynı yöntemi kullandım: 6 kilo artan pirinç, istenen miktarlara göre bölünüyor.
- Ortak masraf, herkesin alışveriş tutarına göre bölünüyor. Kimse bir şey istemediyse eşit bölünüyor.
- Bir ürünün kolisi dolmayınca toptan almak marketten pahalıya gelebiliyor. Ben bunu yakalayıp kırmızı uyarı gösteriyorum. Kaç birim daha istenirse kolinin tam dolacağını da yazıyorum.

## Ben neyi sınadım?

Ben `node test.mjs` komutunu çalıştırdım. **43 kontrol** geçti.

- En büyük kalan yöntemini 500 rastgele durumla denedim. Paylar toplamı her seferinde tam tuttu ve hiçbir pay kendi oranından 1 kuruş ya da daha fazla sapmadı.
- Örnekte 6 daire 6 ürün alıyor. **13 koli** çıkıyor. Toplam ödenen **9.120,00 TL** (300 TL nakliye dahil). Aynı mal markette **11.470,00 TL**. Yani **2.350,00 TL tasarruf (%20,5)**. Her daire kârda.
- Ödenen paraların toplamı koli fiyatları artı masrafla kuruşu kuruşuna aynı çıktı.
- Örnekte un 25 kiloluk çuvalla satılıyor ve toplam 35 kilo isteniyor. 2 çuval (50 kg) **1.000 TL** tutuyor, istenen 35 kilo markette **980 TL**. Sayfa burada uyarı veriyor. 3. daire 15 kilo un isteyince çuvallar tam doluyor ve uyarı kayboluyor.
- "Ortakta kalsın" seçilince ödenen para aynı kalıyor ama eldeki mal azaldığı için tasarruf **622 TL'ye (%6,4)** düşüyor. Yani koli dolmayınca artan malı paylaşmak çok daha kârlı.
- Eksi ve kesirli sipariş, bozuk yedek dosyası ve yanlış fiyat yazılınca da sayfa bozulmuyor.

Denerken bir hata buldum. İlk sürümde tasarrufu ailenin **istediği** malın market fiyatıyla karşılaştırıyordum. Artan mal dağıtılınca 2. daire istediğinden 838 TL'lik fazla mal alıyordu ama tasarrufu sadece istediğine göre hesaplanınca **174 TL zararda** görünüyordu. Aslında eline daha çok mal geçiyordu. Ben tasarrufu **eline geçen** malın market fiyatına göre hesaplayınca 2. daire 663 TL kârda çıktı.

Ben uygulamayı tarayıcıda da açtım. Ürün ve aile ekleyip sildim, yanlış fiyatın kırmızı olmasını, ürün silinince sütununun da gitmesini ve isimlerdeki özel karakterlerin güvenle gösterilmesini denedim. Telefon boyutunda (375 piksel) sayfa yana taşmadı. Telefonda özet en üstte çıkıyor, geniş tablolar kendi içinde kayıyor.

Benim sınırlarım var. Örnekteki fiyatlar uydurma. Gerçek toptancılar miktar indirimi, KDV farkı ya da en az sipariş şartı koyabilir. Bu araç bunları bilmez. Ürünlerin bozulması, saklama yeri ve dağıtım emeği de hesapta yok.

## Ben bunları nereden öğrendim?

- En büyük kalan yöntemi: seçimlerde sandalye dağıtmak için kullanılan Hamilton yöntemi. Ben bunu daha önce [Sandalye Hesabı](https://github.com/muhammetefesahan/daily-idea-2026-11-04-sandalye-hesabi) projemde de kullanmıştım.
- Tüketici ve gıda kooperatiflerinin toplu alım yapıp birim maliyeti düşürmesi fikri.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 12 Kasım 2026 saat 09.55 Türkiye vaktinde [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 10 repo arasında ilk sırada [meta/astryx](https://github.com/meta/astryx) vardı ve "bugün 2.776 yıldız" yazıyordu. Bu, bütün GitHub'ın kesin birincisi olduğu anlamına gelmez. Ben onların kodunu kopyalamadım.

Ben aynı anda [Trends24 dünya listesinde](https://trends24.in/) `ちいかわクリニック` başlığını ilk sırada gördüm. Projeme zorla eklemedim. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben [Reddit r/popular Top/Today listesinde](https://www.reddit.com/r/popular/top/?t=day) ilk sırada r/meirl'deki ["meirl"](https://www.reddit.com/r/meirl/comments/1xtivet/meirl/) gönderisini gördüm. Aynı listede r/interestingasfuck'ta ["160 families pool their money to buy groceries at cheap wholesale price"](https://www.reddit.com/r/interestingasfuck/comments/1xtgu8o/160_families_pool_their_money_to_buy_groceries_at/) gönderisi vardı. Başlığı görünce aklıma bu proje geldi. O ailelerin gerçek sayılarını bilmiyorum; örnekteki ürünleri ve fiyatları ben uydurdum. Bu tek görünüm, bütün Reddit'in en çok konuşulan konusunu kanıtlamaz.

Ben bu projeyi MIT lisansı ile paylaşıyorum.
