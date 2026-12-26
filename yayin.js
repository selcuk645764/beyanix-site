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
    if (!alanGecerli) return;
    // Giriş kapalıyken ekranlar görünür ama hiçbir yere gidilmez ve bilgi gönderilmez.
    const form = bolum.querySelector('#giris-form'), kutu = form.querySelector('input'), hata = form.querySelector('.entry-error');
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
      if (!bulutAcik) { hata.textContent = 'Giriş henüz açılmadı.'; return; }
      try { localStorage.setItem(ANAHTAR, kod); } catch { /* saklama kapalı olabilir */ }
      location.assign('https://' + kod + '.' + bulut.alan + '/');
    });
    form.hidden = false;
    if (bulutAcik) bolum.querySelector('[data-kapali]').hidden = true;

    const kodForm = bolum.querySelector('#kod-form'), unuttum = form.querySelector('#kod-unuttum');
    const eposta = kodForm.querySelector('input'), epostaHata = kodForm.querySelector('.entry-error'), sonuc = kodForm.querySelector('[data-kod-sonuc]'), dugme = kodForm.querySelector('[type=submit]');
    const adres = durum?.uyelik?.adres;
    const adresGecerli = /^https:\/\/([a-z0-9-]+\.)?beyanix\.com\.tr(\/[a-z0-9/-]*)?$/.test(adres);
    unuttum.parentElement.hidden = bulutAcik && !adresGecerli;
    unuttum.addEventListener('click', () => { form.hidden = true; kodForm.hidden = false; kodForm.querySelector('h2').focus(); });
    kodForm.querySelector('#kod-geri').addEventListener('click', () => { kodForm.hidden = true; form.hidden = false; kutu.focus(); });
    eposta.addEventListener('input', () => { epostaHata.textContent = ''; sonuc.textContent = ''; eposta.removeAttribute('aria-invalid'); });
    kodForm.addEventListener('submit', async olay => {
      olay.preventDefault();
      sonuc.textContent = '';
      const deger = eposta.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(deger)) {
        epostaHata.textContent = deger ? 'E-posta adresi geçerli değil.' : 'E-posta adresinizi yazın.';
        eposta.setAttribute('aria-invalid', 'true');
        eposta.focus();
        return;
      }
      epostaHata.textContent = '';
      if (!bulutAcik) { epostaHata.textContent = 'Giriş henüz açılmadı, e-posta gönderilmedi.'; return; }
      dugme.disabled = true;
      try {
        const yanit = await fetch(adres.replace(/\/$/, '') + '/kod-hatirlat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ eposta: deger }), credentials: 'omit', referrerPolicy: 'origin' });
        if (!yanit.ok) throw new Error(yanit.status);
        // Adresin kayıtlı olup olmadığı söylenmez.
        sonuc.textContent = 'Bu adresle açılmış bir hesap varsa abone kodunuzu gönderdik. Birkaç dakika içinde gelmezse istenmeyen posta klasörüne bakın.';
      } catch { epostaHata.textContent = 'Gönderilemedi. Bağlantınızı kontrol edip yeniden deneyin.'; }
      finally { dugme.disabled = false; }
    });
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
