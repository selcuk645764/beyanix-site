// Giriş ve indirme sayfalarının açılışı yayin-durumu.json dosyasından yönetilir.
// Dosya okunamazsa ya da bilgi eksikse sayfa "hazırlanıyor" hâlinde kalır.
(async () => {
  const bolum = document.querySelector('[data-yayin]');
  if (!bolum) return;
  let durum;
  try {
    const yanit = await fetch('/yayin-durumu.json', { cache: 'no-cache' });
    if (!yanit.ok) return;
    durum = await yanit.json();
  } catch { return; }
  const bulut = durum?.bulut ?? {}, masaustu = durum?.masaustu ?? {};
  const alanGecerli = typeof bulut.alan === 'string' && /^([a-z0-9-]+\.)+[a-z]{2,}$/.test(bulut.alan);
  const bulutAcik = bulut.acik === true && alanGecerli;
  const goster = secici => {
    bolum.querySelectorAll('[data-kapali]').forEach(oge => { oge.hidden = true; });
    bolum.querySelector(secici).hidden = false;
  };

  if (bolum.dataset.yayin === 'giris') {
    if (!bulutAcik) return;
    const form = bolum.querySelector('form'), kutu = form.querySelector('input'), hata = form.querySelector('.entry-error');
    const ANAHTAR = 'beyanix-abone-kodu';
    // Programdaki abone_ac.py ile aynı kural; ayrılmış adlar çalışma alanı olamaz.
    const AYRILMIS = new Set(['www', 'giris', 'app', 'api', 'mail', 'smtp', 'admin', 'yonetim', 'destek', 'panel', 'cdn', 'static', 'test']);
    const kodAl = metin => {
      let kod = metin.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/?#].*$/, '');
      if (kod.endsWith('.' + bulut.alan)) kod = kod.slice(0, -bulut.alan.length - 1);
      return /^[a-z][a-z0-9-]{2,29}$/.test(kod) && !kod.endsWith('-') && !kod.includes('--') && !AYRILMIS.has(kod) ? kod : null;
    };
    form.querySelector('[data-alan]').textContent = '.' + bulut.alan;
    try { kutu.value = localStorage.getItem(ANAHTAR) ?? ''; } catch { /* saklama kapalı olabilir */ }
    kutu.addEventListener('input', () => { hata.textContent = ''; kutu.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', olay => {
      olay.preventDefault();
      const kod = kodAl(kutu.value);
      if (!kod) {
        hata.textContent = kutu.value.trim() ? 'Bu kod geçerli değil. Kod 3-30 karakterdir; Türkçe harf ve boşluk içermez.' : 'Abone kodunuzu yazın.';
        kutu.setAttribute('aria-invalid', 'true');
        kutu.focus();
        return;
      }
      try { localStorage.setItem(ANAHTAR, kod); } catch { /* saklama kapalı olabilir */ }
      location.assign('https://' + kod + '.' + bulut.alan + '/');
    });
    goster('form');
    return;
  }

  if (masaustu.acik !== true) return;
  if (!masaustu.dosya) {
    if (bulutAcik) goster('[data-acik=programdan]');
    return;
  }
  const alanlar = ['surum', 'tarih', 'boyut', 'gereksinim', 'sha256'];
  const tamam = /^https:\/\//.test(masaustu.dosya) && /^[0-9a-f]{64}$/.test(masaustu.sha256) && alanlar.every(ad => typeof masaustu[ad] === 'string' && masaustu[ad]);
  if (!tamam) return;
  alanlar.forEach(ad => { bolum.querySelector('[data-bilgi=' + ad + ']').textContent = masaustu[ad]; });
  bolum.querySelector('[data-indir]').href = masaustu.dosya;
  goster('[data-acik=dosya]');
})();
