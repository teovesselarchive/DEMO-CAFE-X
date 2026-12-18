// Offline visual prototype. The theme will use Shopify customer login and SparkLayer.
const draftQty = new Map();
function wireBuyer(root) {
  const view = root.querySelector('[data-buyer]');
  if (!view || view.dataset.wired) return;
  view.dataset.wired = 'true';
  const $ = key => view.querySelector('[data-buyer-' + key + ']');
  const heading = view.querySelector('h2');
  const lines = [...view.querySelectorAll('[data-wholesale-sku]')];
  const money = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'});
  const price = cents => money.format(cents / 100);
  const count = input => Math.min(999, Math.max(0, Math.floor(Number(input.value) || 0)));
  const draftKey='cafex.demo.draft.v1';
  function restore(){
    try {
      const data=JSON.parse(sessionStorage.getItem(draftKey)||'null');
      if(!data || !['login','order','review'].includes(data.stage))return;
      lines.forEach(row=>{
        const qty=data.items[row.dataset.wholesaleSku];
        row.querySelector('input').value=String(Number.isInteger(qty)&&qty>0&&qty<=999?qty:0);
      });
      stage(data.stage);
    } catch {} // Retain the in-page demo if browser storage is off.
  }
  function refresh() {
    let total = 0, units = 0;
    const reviewing = view.dataset.stage === 'review';
    lines.forEach(row => {
      const quantity = count(row.querySelector('input'));
      draftQty.set(row.dataset.wholesaleSku,quantity);
      const tier = row.dataset.breakAt && quantity >= Number(row.dataset.breakAt);
      const unit = Number(tier ? row.dataset.breakPrice : row.dataset.unit);
      row.querySelector('[data-buyer-rate]').textContent = price(unit);
      row.querySelector('[data-buyer-amount]').textContent = quantity ? price(quantity * unit) : '—';
      row.querySelector('[data-adjust="-1"]').disabled = !quantity;
      row.querySelector('[data-adjust="1"]').disabled = quantity === 999;
      const display = row.querySelector('[data-buyer-quantity]');
      display.textContent = '× ' + quantity;
      display.hidden = !reviewing;
      row.querySelector('.cx-buyer-control').hidden = reviewing;
      row.hidden = reviewing && !quantity;
      units += quantity;
      total += quantity * unit;
    });
    try {
      sessionStorage.setItem(draftKey,JSON.stringify({stage:view.dataset.stage,items:Object.fromEntries(draftQty)}));
    } catch {}
    $('units').textContent = units + (units === 1 ? ' item' : ' items');
    $('total').textContent = price(total);
    $('clear').disabled = $('review').disabled = !units;
  }
  function stage(next) {
    const login = next === 'login', review = next === 'review';
    view.dataset.stage = next;
    $('entry').hidden = !login;
    $('order').hidden = $('exit').hidden = login;
    $('edit').hidden = !review;
    $('review').hidden = $('clear').hidden = review;
    heading.textContent = {login:'Wholesale login',order:'Quick order',review:'Order draft'}[next];
    refresh();
    if(view.closest('dialog').open)heading.focus({preventScroll:true});
    view.closest('dialog').scrollTop=0;
  }
  function clear() {
    lines.forEach(row => { row.querySelector('input').value = '0'; });
    refresh();
  }
  lines.forEach(row => {
    const input = row.querySelector('input');
    input.value = String(draftQty.get(row.dataset.wholesaleSku)||0);
    input.addEventListener('input', () => {
      if (input.value !== '') input.value = String(count(input));
      refresh();
    });
    input.addEventListener('blur', () => { input.value = String(count(input)); refresh(); });
    input.addEventListener('focus', () => input.select());
    row.querySelectorAll('[data-adjust]').forEach(button => {
      button.addEventListener('click', () => {
        input.value = String(count(input) + Number(button.dataset.adjust));
        refresh();
        if (button.disabled) input.focus({preventScroll:true});
      });
    });
  });
  if ([...draftQty.values()].some(Boolean)) $('enter').firstChild.textContent='Resume draft ';
  $('enter').addEventListener('click', () => stage('order'));
  $('exit').addEventListener('click', () => { clear(); $('enter').firstChild.textContent='Preview sign-in '; stage('login'); });
  $('clear').addEventListener('click', () => { clear(); lines[0].querySelector('input').focus(); });
  $('review').addEventListener('click', () => stage('review'));
  $('edit').addEventListener('click', () => stage('order'));
  restore();
  window.addEventListener('pageshow',event=>{if(event.persisted)restore()});
}
