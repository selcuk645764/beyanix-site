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
