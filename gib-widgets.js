(() => {
  const payload = document.getElementById('gib-page-data');
  if (!payload) return;
  let data;
  try { data = JSON.parse(payload.textContent); } catch { return; }
  const dateParts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const value = key => dateParts.find(part => part.type === key).value;
  const today = `${value('year')}-${value('month')}-${value('day')}`;
  const dateOf = key => new Date(`${key}T12:00:00+03:00`);
  const format = (key, options) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', ...options }).format(dateOf(key));
  let selected = today;
  let year = Number(today.slice(0, 4));
  let month = Number(today.slice(5, 7)) - 1;
  const keyOf = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const eventsFor = key => data.calendar.filter(item => item.date === key);
  const source = document.getElementById('tax-source');
  const eventsList = document.getElementById('tax-events');
  function renderSelected() {
    document.getElementById('tax-selected').textContent = format(selected, { day: 'numeric', month: 'long' }) + (selected >= data.rangeStart && selected <= data.rangeEnd ? ' · ' + eventsFor(selected).length + ' yükümlülük' : ' · GİB’de kontrol edin');
    eventsList.replaceChildren();
    const events = eventsFor(selected);
    if (!events.length) {
      const li = document.createElement('li');
      li.className = 'tax-empty';
      li.textContent = selected >= data.rangeStart && selected <= data.rangeEnd ? 'Bu gün için kaynakta son günü belirtilen kayıt yok.' : 'Bu tarih için resmî GİB takvimini açın.';
      eventsList.append(li);
    } else {
      for (const item of events.slice(0, 2)) {
        const li = document.createElement('li');
        const title = document.createElement('span'); title.textContent = item.title;
        const period = document.createElement('small'); period.textContent = item.period;
        li.append(title, period); eventsList.append(li);
      }
    }
    source.href = `https://gib.gov.tr/vergi-takvimi?selectedDate=${selected}`;
    source.textContent = events.length > 2 ? `GİB’de ${events.length} yükümlülüğü gör ↗` : 'GİB’de günlük takvim ↗';
  }
  function renderCalendar() {
    document.getElementById('tax-month').textContent = format(keyOf(year, month, 1), { month: 'long', year: 'numeric' });
    const grid = document.getElementById('tax-days'); grid.replaceChildren();
    const first = (new Date(year, month, 1).getDay() + 6) % 7;
    for (let i = 0; i < first; i++) { const blank = document.createElement('span'); blank.setAttribute('aria-hidden', 'true'); grid.append(blank); }
    const count = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= count; day++) {
      const key = keyOf(year, month, day), events = eventsFor(key);
      const button = document.createElement('button'); button.type = 'button'; button.textContent = day;
      button.className = 'tax-day' + (events.length ? ' has-deadline' : '') + (key === today ? ' is-today' : '');
      button.setAttribute('aria-pressed', String(key === selected));
      button.setAttribute('aria-label', format(key, { day: 'numeric', month: 'long', year: 'numeric' }) + (events.length ? `, ${events.length} son gün kaydı` : ''));
      if (key === today) button.setAttribute('aria-current', 'date');
      button.addEventListener('click', () => { selected = key; renderCalendar(); renderSelected(); document.querySelector('.tax-day-details').open = true; }); grid.append(button);
    }
  }
  function moveMonth(delta) {
    const next = new Date(year, month + delta, 1); year = next.getFullYear(); month = next.getMonth();
    selected = today.startsWith(keyOf(year, month, 1).slice(0, 7)) ? today : keyOf(year, month, 1);
    renderCalendar(); renderSelected();
  }
  document.getElementById('tax-prev').addEventListener('click', () => moveMonth(-1));
  document.getElementById('tax-next').addEventListener('click', () => moveMonth(1));
  function renderNews(filter) {
    const list = document.getElementById('gib-news-list'); list.replaceChildren();
    const items = data.news.filter(item => filter === 'all' || item.type === 1).slice(0, 3);
    for (const item of items) {
      const url = new URL(item.url); if (url.protocol !== 'https:' || url.hostname !== 'gib.gov.tr') continue;
      const li = document.createElement('li'), a = document.createElement('a'), time = document.createElement('time'), title = document.createElement('strong'), hint = document.createElement('span');
      a.href = url.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      time.dateTime = item.date; time.textContent = format(item.date, { day: 'numeric', month: 'short', year: 'numeric' });
      title.textContent = item.title; hint.textContent = 'GİB’de oku ↗'; a.append(time, title, hint); li.append(a); list.append(li);
    }
    document.querySelectorAll('[data-gib-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.gibFilter === filter)));
  }
  document.querySelectorAll('[data-gib-filter]').forEach(button => button.addEventListener('click', () => renderNews(button.dataset.gibFilter)));
  renderCalendar(); renderSelected(); renderNews('legislation');
})();
