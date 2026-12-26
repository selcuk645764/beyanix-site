# beyanix.com.tr

beyanix.com.tr web sitesinin kaynağı. Site GitHub Pages ile yayınlanır (`main` dalı, kök klasör).

- 5 Aralık 2026: OpenAI Sites "sürüm 27" canlı hâli birebir aktarıldı. Taban: `D:\BEYANIX\outputs\beyanix-logo-turkuaz-20261112.tar`; 29 Kasım 2026 e-Dönüşüm rehberi güncellemeleri canlı siteden eklendi. 25 dosyanın SHA-256 değerleri canlı siteyle eşleşti (`SHA256SUMS-sürüm27.txt`).
- Bakım kaydı: `BAKIM-KAYDI.md`.

## Program yayına açılırken

Giriş ve indirme sayfaları `yayin-durumu.json` dosyasına bakar. Dosya bozuksa ya da bilgi eksikse sayfalar "hazırlanıyor" hâlinde kalır.

- **Bulut girişi:** Sunucu ve alan adı kayıtları çalıştıktan sonra `bulut.acik` değerini `true` yapın. `giris.html` abone kodunu sorar ve kullanıcıyı `https://<kod>.beyanix.com.tr` adresine götürür. Kod kuralı programdaki `abone_ac.py` ile aynıdır; orada değişirse `yayin.js` de değişmelidir.
- **Masaüstü, programın içinden kurulum:** `bulut.acik` ve `masaustu.acik` değerlerini `true` yapın, `dosya` alanını boş bırakın.
- **Masaüstü, indirilebilir dosya:** `masaustu.acik` değerini `true` yapın ve bütün alanları doldurun. `dosya` https adresi, `sha256` dosyanın 64 haneli özetidir. Kurulum dosyasını depoya koymayın, GitHub Releases kullanın.

Açılışta ayrıca `index.html`, `giris.html`, `indir.html`, `iletisim.html` ve ürün sayfalarındaki "hazırlanıyor" ve "geliştirme aşamasındadır" metinlerini güncelleyin. `style.css` ya da `yayin.js` değişirse sayfalardaki `?v=` damgasını da yenileyin (dosyanın SHA-256 özetinin ilk 12 hanesi).

## Üyelik

`uye-ol.html` ekranları herkese görünür, ama kayıtlar kapalıdır: form hiçbir bilgi göndermez ve bunu sayfanın başında ve sonunda yazar.

Açmak için `uyelik` bölümünün tamamı dolmalı: `adres` (ör. `https://api.beyanix.com.tr/uyelik`), `sozlesme` ve `aydinlatma` (sitedeki metinlerin yolu), `paketler`, `denemePaketi`, `kdv`, `indirim` ve `acik: true`. GitHub Pages kuralları kart bilgisi gibi hassas işlemleri ve satış sitesini uygun görmediğinden bu sayfa açılışta kendi sunucumuza taşınmalıdır.

Sunucunun sağlayacağı istekler (JSON, POST):

| Yol | Gönderilen | Yanıt |
|---|---|---|
| `/basvuru` | `urun` (`SIRKET` ya da `MALI_MUSAVIR`), `ad`, `vergi_no`, `adres`, `eposta`, `gsm` (`5xxxxxxxxx`) | `{"no": "..."}`; tahmin edilemeyen başvuru numarası. Numaranın indirimi farklıysa `indirim` de döner (ör. denemesi bitmişse 0) |
| `/baslat` | `no`, `tur` (`TAM` ya da `DENEME`), TAM için `paket` | TAM: `{"odeme": "https://..."}` · DENEME: `{"tamam": true}` ve doğrulama e-postası; numara daha önce deneme açtıysa 409 ve `{"neden": "DENEME_KULLANILDI"}` |
| `/hesap` | `anahtar` | Hesap açıldıysa `{"kod": "ornek-ticaret"}`, hazırlanıyorsa `{}`. Aynı anahtar yeniden gelirse aynı yanıt döner |
| `/kod-hatirlat` | `eposta` | Adres kayıtlı olsa da olmasa da aynı yanıt; kod yalnız e-postayla gider |

Kurallar (26.12.2026 kararları): deneme Şirket için 1 ay ve Profesyonel paketle, Mali Müşavir için 2 ay ve Büro paketiyle açılır. Deneme açmadan doğrudan ya da deneme bitmeden satın alana kurucu üye indirimi: ilk yıl %30, ikinci yıl %15, sonra en çok %10. Kartla ödeyen tam üye olur. Deneme sonunda ödeyen üyeliğini sürdürür; ödemeyenin sekmeleri kapanır, verisini deneme bitiminden sonra 6 yıl indirebilir. Aynı vergi kimlik numarası ikinci kez deneme açamaz. Tutarı sunucu kendi fiyat listesinden hesaplar, tarayıcıdan gelen tutara güvenmez. Kart bilgisi yalnız ödeme kuruluşunun sayfasında girilir. Sunucu bütün alanları yeniden denetler ve e-postayı doğrular; tam üyeliği tarayıcıdan dönen adresle değil, ödeme kuruluşunun sunucudan sunucuya onayıyla başlatır.

Abone kodu: e-postadaki doğrulama bağlantısı ve ödeme sonrası dönüş `/uye-ol.html#hesap=ANAHTAR` adresine gelir (20-200 karakter: harf, rakam, `-`, `_`; tek hesaba bağlı ve süreli). Sayfa anahtarı adres çubuğundan siler, `/hesap` isteğiyle kodu alır ve "Beyanix’e gir" düğmesiyle gösterir. Sunucu kodu unvandan üretir, `abone_ac.py` kuralına uydurur ve e-postayla da gönderir. `/basvuru` ve `/kod-hatirlat` istek sıklığıyla sınırlanır.

Fiyatlar iki yerde durur ve birlikte değiştirilir: `yayin-durumu.json` (üyelik formu) ve `urunler/fiyatlar.html`. Başlangıç fiyatları `index.html` ve `urunler/karsilastirma.html` içinde de geçer. İndirimli tutarlar ana sayfadaki deneme afişinde, fiyat sayfasında ve iki ürün sayfasındadır (`urunler/beyanix-sirket.html`, `urunler/beyanix-mali-musavir.html`).

Ürün sayfalarında üstte üç kutu durur: Üye Ol, Beyanix İndir ve o ürünün deneme afişi. Programın ayrıntılı sekme listesi siteye yazılmaz (26.12.2026 kararı).

Deneme afişi (`index.html` ve iki ürün sayfası, `.trial-poster`) `/uye-ol.html?uyelik=deneme` adresine gider; ürün yarıları `&urun=sirket` ya da `&urun=mali-musavir` ekler. Üyelik açılınca afişlerdeki "Deneme kayıtları henüz açılmadı" yazısı kayıt tarihleriyle değiştirilir, ürün sayfalarındaki "Kayıtlar henüz açılmadı" ve "Masaüstü uygulaması hazırlanıyor" yazıları kaldırılır.
