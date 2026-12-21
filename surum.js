// Beyanix Giriş ve Beyanix İndir sayfalarını /surum.json dosyasındaki bilgiye göre günceller.
// Dosyada "durum" değeri "yayinda" değilse ya da bir alan eksik/hatalıysa sayfa olduğu gibi kalır.
(() => {
  const SURUM_DOSYASI = '/surum.json';

  const beyanixAlani = u => u.hostname === 'beyanix.com.tr' || u.hostname.endsWith('.beyanix.com.tr');
  // Kurulum dosyası yalnız bu adreslerden indirilebilir. Yeni bir barındırma yeri seçilirse buraya eklenir.
  const indirmeAlani = u => beyanixAlani(u) || (u.hostname === 'github.com' && u.pathname.startsWith('/selcuk645764/'));

  const guvenliAdres = (deger, izinli) => {
    if (typeof deger !== 'string') return null;
    try {
      const u = new URL(deger);
      return u.protocol === 'https:' && !u.username && !u.password && izinli(u) ? u.href : null;
    } catch { return null; }
  };
  const kisaMetin = (deger, enFazla) =>
    typeof deger === 'string' && deger.trim() && deger.length <= enFazla ? deger.trim() : null;
  const alan = ad => document.querySelector(`[data-surum="${ad}"]`);
  const yaz = (ad, metin) => { const el = alan(ad); if (el) el.textContent = metin; };

  const tarihYaz = deger => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deger || '');
    return m ? `${m[3]}.${m[2]}.${m[1]}` : null;
  };
  const boyutYaz = bayt =>
    Number.isFinite(bayt) && bayt > 0 ? `${(bayt / 1048576).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} MB` : null;

  const dugme = (adres, metin, ok) => {
    const a = document.createElement('a');
    a.className = 'button';
    a.href = adres;
    a.append(`${metin} `);
    const s = document.createElement('span');
    s.setAttribute('aria-hidden', 'true');
    s.textContent = ok;
    a.append(s);
    return a;
  };

  const bulutuGoster = bulut => {
    const eski = alan('bulut-dugme');
    if (!eski || !bulut || bulut.durum !== 'yayinda') return;
    const adres = guvenliAdres(bulut.girisAdresi, u => beyanixAlani(u) && u.hostname !== location.hostname);
    if (!adres) return console.warn('surum.json: bulut.girisAdresi geçerli değil; sayfa değiştirilmedi.');
    yaz('bulut-durum', 'Çevrimiçi kullanım açık');
    yaz('bulut-aciklama', 'Beyanix çevrimiçi çalışma alanına güvenli giriş sayfasından ulaşabilirsiniz. Kullanıcı adınız ve parolanız yalnızca giriş sayfasında istenir.');
    const yeni = dugme(adres, 'Beyanix’e giriş yap', '↗');
    yeni.dataset.surum = 'bulut-dugme';
    eski.replaceWith(yeni);
  };

  const masaustunuGoster = m => {
    const rozet = alan('masaustu-rozet');
    if (!rozet || !m || m.durum !== 'yayinda') return;
    const adres = guvenliAdres(m.indirmeAdresi, indirmeAlani);
    const surum = /^\d+\.\d+\.\d+(?:[-.][0-9A-Za-z.]+)?$/.test(m.surum || '') ? m.surum : null;
    const ozet = /^[0-9a-f]{64}$/i.test(m.sha256 || '') ? m.sha256.toLowerCase() : null;
    if (!adres || !surum || !ozet) return console.warn('surum.json: masaüstü bilgileri eksik ya da geçerli değil; sayfa değiştirilmedi.');

    yaz('masaustu-durum', 'Windows sürümü yayında');
    yaz('masaustu-aciklama', 'Kurulum paketini aşağıdaki düğmeyle indirebilirsiniz. İndirdiğiniz dosyanın SHA-256 özetini bu sayfadaki değerle karşılaştırarak doğrulayabilirsiniz.');
    yaz('masaustu-surum', [surum, tarihYaz(m.yayinTarihi), boyutYaz(m.boyutBayt)].filter(Boolean).join(' · '));
    const gereksinim = kisaMetin(m.sistemGereksinimleri, 120);
    if (gereksinim) yaz('masaustu-gereksinim', gereksinim);

    const indir = dugme(adres, 'Beyanix’i indir', '↓');
    indir.style.margin = '18px 0 32px';
    const dosyaAdi = kisaMetin(m.dosyaAdi, 80);
    if (dosyaAdi && /^[\w .-]+$/.test(dosyaAdi)) indir.setAttribute('download', dosyaAdi);
    rozet.replaceWith(indir);

    const bilgi = document.querySelector('.release-info');
    if (!bilgi) return;
    const p = document.createElement('p');
    p.style.fontSize = '12px';
    p.append('SHA-256: ');
    const kod = document.createElement('code');
    kod.textContent = ozet;
    kod.style.wordBreak = 'break-all';
    p.append(kod);
    const notlar = guvenliAdres(m.surumNotlariAdresi, indirmeAlani);
    if (notlar) {
      const a = document.createElement('a');
      a.className = 'text-link';
      a.href = notlar;
      a.textContent = 'Sürüm notları';
      p.append(document.createElement('br'), a);
    }
    bilgi.after(p);
  };

  fetch(SURUM_DOSYASI, { cache: 'no-cache' })
    .then(yanit => (yanit.ok ? yanit.json() : null))
    .then(veri => {
      if (!veri || veri.sema !== 1) return;
      bulutuGoster(veri.bulut);
      masaustunuGoster(veri.masaustu);
    })
    .catch(() => {});
})();
