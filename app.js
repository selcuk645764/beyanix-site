const examples = {
  collection: {title:'Müşteriden 10.000 TL tahsilat',debit:'102 Bankalar',credit:'120 Alıcılar',description:'Banka hesabı artar, müşterinin borcu azalır.'},
  payment: {title:'Satıcıya 10.000 TL banka ödemesi',debit:'320 Satıcılar',credit:'102 Bankalar',description:'Satıcıya olan borç ve banka hesabındaki tutar azalır.'},
  transfer: {title:'Kasadan bankaya 10.000 TL aktarım',debit:'102 Bankalar',credit:'100 Kasa',description:'Banka hesabı artarken kasadaki tutar azalır.'}
};
document.querySelectorAll('[data-demo]').forEach(button => button.addEventListener('click', () => {
  const example=examples[button.dataset.demo];
  document.getElementById('demo-title').textContent=example.title;
  document.getElementById('debit-account').textContent=example.debit;
  document.getElementById('credit-account').textContent=example.credit;
  document.getElementById('demo-description').textContent=example.description;
  document.querySelectorAll('[data-demo]').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});
}));
document.getElementById('year').textContent=new Date().getFullYear();

// Native details keep navigation available without JavaScript.
document.documentElement.classList.add('js-ready');
const siteNav = document.querySelector('.site-nav');
const mobileToggle = document.querySelector('.mobile-toggle');
const navGroups = [...document.querySelectorAll('.nav-group')];
mobileToggle?.addEventListener('click', () => {
  const open = mobileToggle.getAttribute('aria-expanded') !== 'true';
  mobileToggle.setAttribute('aria-expanded', String(open));
  siteNav.classList.toggle('is-open', open);
  if (!open) navGroups.forEach(group => group.open = false);
});
navGroups.forEach(group => {
  group.addEventListener('toggle', () => {
    if (group.open) navGroups.forEach(other => { if (other !== group) other.open = false; });
  });
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) navGroups.forEach(group => group.open = false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const openGroup = navGroups.find(group => group.open);
  if (openGroup) { openGroup.open = false; openGroup.querySelector('summary').focus(); }
  else if (siteNav?.classList.contains('is-open')) {
    siteNav.classList.remove('is-open');
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileToggle.focus();
  }
});
