// Üyelik sayfası. Açılış yayin-durumu.json dosyasındaki "uyelik" bölümünden yönetilir. Kayıtlar kapalıyken ekranlar
// görünür ama hiçbir bilgi gönderilmez (sergi). Sunucu sözleşmesi README'dedir.
(async () => {
  const kok = document.querySelector('[data-uyelik]');
  if (!kok) return;
  const adres = new URLSearchParams(location.search);
  const URUN = { SIRKET: { ad: 'Beyanix Şirket', sure: '1 aylık' }, MALI_MUSAVIR: { ad: 'Beyanix Mali Müşavir', sure: '2 aylık' } };
  const dolu = metin => typeof metin === 'string' && metin.trim() !== '';
  let ayar = {}, alan = '';
  try {
    const yanit = await fetch('/yayin-durumu.json', { cache: 'no-cache' });
    if (yanit.ok) {
      const durum = await yanit.json();
      ayar = durum?.uyelik ?? {};
      alan = durum?.bulut?.alan ?? '';
    }
  } catch { /* kapalı kalır */ }
  const fiyatTamam = Number.isInteger(ayar.kdv) && Number.isInteger(ayar.indirim) && ayar.indirim >= 0 && ayar.indirim < 100 && Object.keys(URUN).every(kod => ayar.paketler?.[kod]?.length > 0
    && ayar.paketler[kod].every(p => dolu(p.kod) && dolu(p.ad) && dolu(p.kapsam) && Number.isInteger(p.ucret) && p.ucret > 0)
    && ayar.paketler[kod].some(p => p.kod === ayar.denemePaketi?.[kod]));
  const acik = ayar.acik === true && /^https:\/\/([a-z0-9-]+\.)?beyanix\.com\.tr(\/[a-z0-9/-]*)?$/.test(ayar.adres)
    && /^([a-z0-9-]+\.)+[a-z]{2,}$/.test(alan) && [ayar.sozlesme, ayar.aydinlatma].every(yol => /^\/[a-z0-9]/.test(yol ?? '')) && fiyatTamam;
  if (!fiyatTamam) return;
  const sergi = !acik;

  const bul = secici => kok.querySelector(secici);
  const form = bul('#uye-bilgi'), secim = bul('#uye-secim'), sonuc = bul('#uye-sonuc');
  document.querySelector('[data-kapali]').hidden = true;
  kok.hidden = false;
  bul('[data-sergi]').hidden = !sergi;
  if (sergi) {
    bul('[data-devam]').textContent = 'Devam et';
    kok.querySelectorAll('[data-yasal]').forEach(oge => { oge.hidden = true; });   // metinler kayıtlarla birlikte yayımlanır
  }
  kok.querySelectorAll('[data-metin]').forEach(bag => { if (dolu(ayar[bag.dataset.metin])) bag.href = ayar[bag.dataset.metin]; });

  // Programdaki kimlik_no.py ile aynı denetim
  const tckn = no => {
    if (!/^[1-9]\d{10}$/.test(no)) return false;
    const h = [...no].map(Number), topla = d => d.reduce((a, b) => a + b, 0);
    const tek = topla(h.filter((_, i) => i < 9 && i % 2 === 0)), cift = topla(h.filter((_, i) => i < 8 && i % 2 === 1));
    return (tek * 7 - cift + 100) % 10 === h[9] && topla(h.slice(0, 10)) % 10 === h[10];
  };
  const vkn = no => {
    if (!/^\d{10}$/.test(no)) return false;
    let toplam = 0;
    for (let i = 0; i < 9; i++) {
      const ara = (Number(no[i]) + 9 - i) % 10, x = (ara * 2 ** (9 - i)) % 9;
      toplam += ara && !x ? 9 : x;
    }
    return (10 - toplam % 10) % 10 === Number(no[9]);
  };
  const gsmAl = metin => metin.replace(/[\s()-]/g, '').replace(/^(\+?90|0)(?=5)/, '');
  const DENETIM = {
    ad: d => d.length >= 3 || 'Adınızı ya da unvanınızı yazın.',
    vergi_no: d => vkn(d) || tckn(d) || (d ? 'Bu numara geçerli değil. Haneleri kontrol edin.' : 'Vergi kimlik numaranızı yazın.'),
    adres: d => d.length >= 10 || 'Adresinizi il ve ilçesiyle yazın.',
    eposta: d => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(d) || (d ? 'E-posta adresi geçerli değil.' : 'E-posta adresinizi yazın.'),
    gsm: d => /^5\d{9}$/.test(d) || 'GSM numaranızı 05xx xxx xx xx biçiminde yazın.',
  };
  const oku = ad => {
    const deger = form.elements[ad].value.trim();
    return ad === 'gsm' ? gsmAl(deger) : ad === 'vergi_no' ? deger.replace(/\s/g, '') : deger;
  };
  const hataYaz = (ad, metin) => {
    bul('#' + ad + '-hata').textContent = metin;
    if (metin) form.elements[ad].setAttribute('aria-invalid', 'true'); else form.elements[ad].removeAttribute('aria-invalid');
  };
  const denetle = ad => {
    const r = ad === 'kosul' ? form.elements.kosul.checked || 'Devam etmek için kullanım koşullarını kabul edin.' : DENETIM[ad](oku(ad));
    hataYaz(ad, r === true ? '' : r);
    return r === true;
  };
  const ALANLAR = [...Object.keys(DENETIM), ...(sergi ? [] : ['kosul'])];
  ALANLAR.forEach(ad => form.elements[ad].addEventListener('input', () => { if (form.elements[ad].hasAttribute('aria-invalid')) denetle(ad); }));

  const gonder = async (yol, veri) => {
    const yanit = await fetch(ayar.adres.replace(/\/$/, '') + yol, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(veri), credentials: 'omit', referrerPolicy: 'origin' });
    if (yanit.status === 409) return yanit.json();
    if (!yanit.ok) throw new Error(yanit.status);
    return yanit.json();
  };
  const mesgul = async (dugme, hata, is) => {
    hata.textContent = '';
    dugme.disabled = true;
    try { await is(); } catch { hata.textContent = 'İşlem tamamlanamadı. Bağlantınızı kontrol edip yeniden deneyin.'; } finally { dugme.disabled = false; }
  };
  const gec = bolum => {
    [form, secim, sonuc].forEach(b => { b.hidden = b !== bolum; });
    bolum.scrollIntoView({ block: 'start' });
    (bolum === form ? form.elements.ad : bolum.querySelector('h2')).focus({ preventScroll: true });
  };
  const bitir = (baslik, metin, kod = '') => {
    bul('[data-hesap]').hidden = !kod;
    bul('[data-kod]').textContent = kod;
    bul('[data-ornek]').hidden = !sergi;
    if (kod && !sergi) bul('[data-gir]').href = 'https://' + kod + '.' + alan + '/';
    bul('[data-sonuc-baslik]').textContent = baslik;
    bul('[data-sonuc-metin]').textContent = metin;
    gec(sonuc);
  };

  const tl = tutar => tutar.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' TL';
  let paket = null, indirim = ayar.indirim;
  const indirimli = p => p.ucret * (100 - indirim) / 100;
  const paketSec = p => {
    paket = p;
    bul('[data-tutar]').textContent = tl(indirimli(p) * (100 + ayar.kdv) / 100) + (indirim ? ' (ilk yıl, KDV dahil)' : ' (yıllık, KDV dahil)');
  };
  const paketleriYaz = urun => {
    bul('[data-paketler]').replaceChildren(...ayar.paketler[urun].map((p, i) => {
      const etiket = document.createElement('label'), kutu = document.createElement('input'), metin = document.createElement('span'), ad = document.createElement('strong'), fiyat = document.createElement('b');
      Object.assign(kutu, { type: 'radio', name: 'paket', value: p.kod, checked: i === 0 });
      kutu.addEventListener('change', () => paketSec(p));
      ad.textContent = p.ad;
      metin.append(ad, p.kapsam);
      if (indirim) {
        const liste = document.createElement('s');
        liste.textContent = tl(p.ucret);
        fiyat.append(liste, ' ');
      }
      fiyat.append(tl(indirimli(p)) + ' + KDV');
      etiket.append(kutu, metin, fiyat);
      return etiket;
    }));
    bul('[data-indirim-notu]').textContent = indirim ? 'Kurucu üye indirimi: ilk yıl %' + indirim + ', ikinci yıl %15, sonra en çok %10.' : '';
    paketSec(ayar.paketler[urun][0]);
  };

  let basvuru = null;
  form.addEventListener('submit', olay => {
    olay.preventDefault();
    const hatali = ALANLAR.filter(ad => !denetle(ad));
    if (hatali.length) { form.elements[hatali[0]].focus(); return; }
    const urun = form.elements.urun.value;
    mesgul(form.querySelector('[type=submit]'), bul('#genel-hata'), async () => {
      if (sergi) basvuru = 'sergi';
      else {
        const veri = { urun };
        Object.keys(DENETIM).forEach(ad => { veri[ad] = oku(ad); });
        const yanit = await gonder('/basvuru', veri);
        basvuru = yanit.no;
        indirim = Number.isInteger(yanit.indirim) ? yanit.indirim : ayar.indirim;
        if (!basvuru) throw new Error('no');
      }
      bul('[data-ozet]').textContent = oku('ad') + ', ' + URUN[urun].ad;
      bul('[data-sure]').textContent = URUN[urun].sure;
      paketleriYaz(urun);
      const deneme = ayar.paketler[urun].find(p => p.kod === ayar.denemePaketi[urun]);
      bul('[data-deneme-paketi]').textContent = deneme.ad;
      bul('[data-deneme-kapsam]').textContent = deneme.kapsam;
      gec(secim);
    });
  });
  bul('#duzelt').addEventListener('click', () => gec(form));

  const sekmeler = [...kok.querySelectorAll('[role=tab]')];
  const sec = sekme => {
    sekmeler.forEach(s => {
      const secili = s === sekme;
      s.setAttribute('aria-selected', String(secili));
      s.tabIndex = secili ? 0 : -1;
      bul('#' + s.getAttribute('aria-controls')).hidden = !secili;
    });
    bul('#secim-hata').textContent = '';
  };
  sekmeler.forEach((sekme, i) => {
    sekme.addEventListener('click', () => sec(sekme));
    sekme.addEventListener('keydown', olay => {
      if (olay.key !== 'ArrowLeft' && olay.key !== 'ArrowRight') return;
      const oteki = sekmeler[(i + 1) % sekmeler.length];
      sec(oteki);
      oteki.focus();
    });
  });
  // Afişten gelen bağlantı: ?uyelik=deneme&urun=sirket ya da mali-musavir
  if (adres.get('uyelik') === 'deneme') sec(sekmeler[1]);
  const istenen = { sirket: 'SIRKET', 'mali-musavir': 'MALI_MUSAVIR' }[adres.get('urun')];
  if (istenen) form.elements.urun.value = istenen;

  kok.querySelectorAll('[data-tur]').forEach(dugme => dugme.addEventListener('click', () => mesgul(dugme, bul('#secim-hata'), async () => {
    const tam = dugme.dataset.tur === 'TAM';
    if (sergi) {
      bitir(tam ? 'Ödeme henüz açılmadı' : 'Deneme kayıtları henüz açılmadı',
        'Bilgileriniz kaydedilmedi' + (tam ? ' ve ödeme alınmadı' : '') + '. Kayıtlar açıldığında, e-postanızı doğruladıktan sonra aşağıdaki ekranı göreceksiniz.', 'ornek-ticaret');
      return;
    }
    const yanit = await gonder('/baslat', tam ? { no: basvuru, tur: 'TAM', paket: paket.kod } : { no: basvuru, tur: 'DENEME' });
    if (!tam && yanit.neden === 'DENEME_KULLANILDI') {
      bul('#secim-hata').textContent = 'Bu vergi kimlik numarasıyla daha önce deneme üyeliği açılmış. Tam üyelikle devam edebilirsiniz.';
      return;
    }
    if (tam) {
      if (!/^https:\/\//.test(yanit.odeme)) throw new Error('odeme');
      location.assign(yanit.odeme);
    } else if (yanit.tamam === true) bitir('E-postanızı doğrulayın', oku('eposta') + ' adresine bir bağlantı gönderdik. Tıkladığınızda deneme üyeliğiniz başlar ve abone kodunuz görünür. E-posta gelmediyse istenmeyen posta klasörüne bakın.');
    else throw new Error('deneme');
  })));

  // E-postadaki doğrulama bağlantısı ve ödeme sonrası dönüş: /uye-ol.html#hesap=ANAHTAR
  const anahtar = /^#hesap=([A-Za-z0-9_-]{20,200})$/.exec(location.hash)?.[1];
  if (!anahtar || sergi) return;
  history.replaceState(null, '', location.pathname);   // anahtar adres çubuğunda ve geçmişte kalmasın
  bitir('Hesabınız açılıyor', 'Birkaç saniye sürebilir.');
  try {
    const { kod } = await gonder('/hesap', { anahtar });
    if (!kod) bitir('Hesabınız hazırlanıyor', 'Hazır olunca abone kodunuzu e-postanıza göndereceğiz. Bu sayfayı kapatabilirsiniz.');
    else if (/^[a-z][a-z0-9-]{2,29}$/.test(kod)) {
      try { localStorage.setItem('beyanix-abone-kodu', kod); } catch { /* saklama kapalı olabilir */ }
      bitir('Hesabınız açıldı', 'Beyanix’e bu kodla girersiniz.', kod);
    } else throw new Error('kod');
  } catch {
    bitir('Bağlantı açılamadı', 'Bağlantının süresi dolmuş ya da internetiniz kesilmiş olabilir. E-postadaki bağlantıya yeniden tıklayın. Hesabınız açıldıysa giriş sayfasındaki “Kodumu unuttum” ile kodunuzu isteyebilirsiniz.');
  }
})();
