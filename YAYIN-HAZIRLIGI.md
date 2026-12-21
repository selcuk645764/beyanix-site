# Yayın hazırlığı: bulut girişi, masaüstü indirme ve yasal sayfalar

Bu dal (`hazirlik/surum-ve-yasal`) canlı siteyi değiştirmez. Site yalnızca `main` dalından yayımlanır.
Dal `main` ile birleştirilse bile `surum.json` doldurulana kadar sayfalar bugünkü "hazırlanıyor" görünümünde kalır.

## Bu dalda ne var

| Dosya | Ne işe yarar |
| --- | --- |
| `surum.json` | Bulut giriş adresi ile masaüstü sürüm bilgilerinin tek kaynağı. Şu an boş ("hazirlaniyor"). |
| `surum.js` | `surum.json` dosyasını okur; bilgiler tam ve geçerliyse `giris.html` ve `indir.html` sayfalarını günceller. |
| `giris.html`, `indir.html` | Yalnız `surum.js` çağrısı ve `data-surum` işaretleri eklendi. Görünen metin değişmedi. |
| `yasal/*.html` | Dört yasal sayfanın iskeleti (başlıklar hazır, metin yok). Arama motorlarına kapalı, hiçbir yerden bağlantı verilmedi. |

## surum.json alanları

```json
{
  "sema": 1,
  "bulut": {
    "durum": "yayinda",
    "girisAdresi": "https://app.beyanix.com.tr/giris"
  },
  "masaustu": {
    "durum": "yayinda",
    "surum": "1.0.0",
    "yayinTarihi": "2027-03-01",
    "indirmeAdresi": "https://indir.beyanix.com.tr/Beyanix-Kurulum-1.0.0.exe",
    "dosyaAdi": "Beyanix-Kurulum-1.0.0.exe",
    "boyutBayt": 88080384,
    "sha256": "<64 karakterlik özet>",
    "sistemGereksinimleri": "Windows 10/11 (64 bit)",
    "surumNotlariAdresi": null
  }
}
```

Yukarıdaki değerler örnektir; gerçek adresler ve sürüm bilgisi uygulama tarafında belirlenecek.

Kurallar (`surum.js` bunları denetler; biri sağlanmazsa sayfa değişmez):

- `durum`: `"hazirlaniyor"` ya da `"yayinda"`. Bulut ve masaüstü birbirinden bağımsız açılabilir.
- `girisAdresi`: `https://` ile başlamalı ve `beyanix.com.tr` alt alan adında olmalı (örn. `app.beyanix.com.tr`).
- `indirmeAdresi`: `https://` ile başlamalı; `beyanix.com.tr` alt alan adında ya da `github.com/selcuk645764/...` altında olmalı. Başka bir barındırma yeri seçilirse `surum.js` içindeki `indirmeAlani` listesine eklenir.
- `surum`: `1.0.0` biçiminde. `sha256`: 64 karakterlik onaltılık özet. İkisi de zorunlu.
- `yayinTarihi` (`YYYY-AA-GG`), `boyutBayt`, `dosyaAdi`, `sistemGereksinimleri`, `surumNotlariAdresi` isteğe bağlı.
- Kurulum dosyası site deposuna konmaz (GitHub dosya başına 100 MB sınırı).

## Yayına alma adımları

Bulut girişi açılırken:
1. Alt alan adı (örn. `app.beyanix.com.tr`) DNS'te tanımlanmış ve uygulama o adreste çalışıyor olmalı.
2. `surum.json` içinde `bulut.durum` = `"yayinda"`, `bulut.girisAdresi` = giriş adresi.
3. `giris.html` içindeki sabit metin de güncellenmeli (JavaScript kapalı tarayıcılar ve arama motorları sabit metni görür).

Masaüstü sürümü yayımlanırken:
1. Kurulum dosyası imzalanmış ve indirme adresine yüklenmiş olmalı.
2. `surum.json` içinde `masaustu` alanları doldurulur.
3. `indir.html` içindeki sabit metin ve sayfa açıklaması (`meta description`) güncellenmeli.

Yasal sayfalar yayımlanırken:
1. Metinler hukuk danışmanı tarafından yazılıp onaylanır; sayfalarda `[YAZILACAK]` kalmamalı.
2. Hero'daki "Bu sayfa taslaktır" cümlesi ve "Taslak — yayımlanmadı" etiketi kaldırılır.
3. `<meta name="robots" content="noindex,nofollow">` satırı kaldırılır.
4. Tüm sayfaların alt bilgisine (footer) bağlantılar eklenir, `sitemap.xml` güncellenir.

## Hukuk danışmanı için not

- Site yazı tiplerini Google Fonts'tan yüklüyor (`style.css` içinde `fonts.googleapis.com`). Ziyaretçinin tarayıcısı bu sırada Google sunucularına bağlanır. Gizlilik ve çerez metinlerinde bunun nasıl ele alınacağına danışman karar vermeli; istenirse yazı tipleri siteye taşınıp bu bağlantı kaldırılabilir.
- Site şu an çerez kullanmıyor ve form/mesaj toplamıyor. Bulut uygulaması açıldığında oturum çerezleri gündeme gelecek.
- Bulut sunucusunun Türkiye'de (Turkcell ya da Türk Telekom) barındırılması planlanıyor.

## Uygulama geliştirme tarafına not

Web sitesi (beyanix.com.tr) uygulamaya yalnızca bağlantı verir. Her masaüstü sürümünde şu bilgiler üretilmeli ve bu depodaki `surum.json` dosyasına aktarılmalı: sürüm numarası, yayın tarihi, indirme adresi, dosya adı, boyut (bayt), SHA-256 özeti, sistem gereksinimleri. Site dosyalarını uygulama tarafı doğrudan değiştirmemeli; günlük bakım görevi `main` dalına düzenli gönderim yapıyor.
