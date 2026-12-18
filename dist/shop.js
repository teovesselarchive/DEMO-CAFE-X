'use strict';
(() => {
  const find = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const retail = new Map();
  const selection = find('#selection');
  const samples = find('[data-samples]');
  let activeProduct;
  let opener;
  let switching = false;
  wireBuyer(document);
  function show(id, trigger) {
    const current = find('dialog[open]');
    if (current) {
      switching = true;
      current.close();
      switching = false;
    } else {
      opener = trigger || document.activeElement;
    }
    const target = find('#'+id);
    target.showModal();
    target.scrollTop = 0;
  }
  all('dialog').forEach(dialog => {
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!switching && !find('dialog[open]') && opener?.isConnected) opener.focus({preventScroll:true});
    });
  });
  all('[data-close]').forEach(el=>el.addEventListener('click',()=>el.closest('dialog').close()));
  all('[data-show]').forEach(tab=>tab.addEventListener('click',()=>{
    all('[data-show]').forEach(btn=>{
      const active = btn === tab;
      btn.setAttribute('aria-pressed',String(active));
      find('#'+btn.dataset.show).hidden = !active;
    });
  }));
  find('[data-shop-coffee]').addEventListener('click',()=>find('[data-show="coffee"]').click());
  function sampleFields() {
    const on = samples.checked;
    const box = find('[data-shipping]');
    box.hidden = !on;
    const address = find('textarea',box);
    address.disabled = !on;
    address.required = on;
    find('#apply-head').textContent = on ? 'Coffee samples' : 'Wholesale';
    find('#apply [type="submit"]').firstChild.textContent = on ? 'Preview request ' : 'Preview application ';
  }
  samples.addEventListener('change',sampleFields);
  all('[data-open]').forEach(btn=>btn.addEventListener('click',()=>{
    let id = btn.dataset.open;
    if(id === 'apply' || id === 'samples' || id === 'event') {
      const dialog = find(id==='event'?'#event':'#apply');
      const form = find('form',dialog);
      form.reset();
      form.hidden = false;
      find('[data-form-status]',dialog).hidden = true;
      if(id!=='event'){
        samples.checked = id === 'samples';
        sampleFields();
      }
      id = dialog.id;
    }
    if(id==='contact'){
      const contact=find('#contact form');
      contact.reset();
      contact.hidden=false;
      find('#contact [data-form-status]').hidden=true;
    }
    if (id==='bag') renderBag();
    show(id,btn);
  }));
  all('form[data-local]').forEach(form=>form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    const status=find('[data-form-status]',form.parentNode);
    const action=form.closest('#contact')?'Contact message':form.closest('#event')?'Event inquiry':samples.checked?'Sample request':'Wholesale application';
    const done=make('button','Done','pill');
    done.type='button';
    done.addEventListener('click',()=>form.closest('dialog').close());
    status.replaceChildren(make('p',action+' preview complete. No information was sent.'),done);
    form.hidden=true;
    form.reset();
    status.hidden=false;
    done.focus();
  }));
  function productImage(img) {
    const copy=img.cloneNode();
    copy.removeAttribute('id');
    copy.loading='eager';
    copy.alt='';
    return copy;
  }
  all('[data-product]').forEach(btn=>btn.addEventListener('click',()=>{
    selection.reset();
    activeProduct=btn;
    find('#product-head').textContent=btn.dataset.product;
    find('#product [data-description]').textContent=btn.dataset.detail;
    const art=find('.item-art');
    art.replaceChildren(productImage(find('img',btn)));
    const options=find('[data-options]',selection);
    options.replaceChildren();
    for(const [name,values] of Object.entries(JSON.parse(btn.dataset.options))){
      const label=make('label',name);
      const select=make('select');
      select.name=name;
      values.forEach(value=>select.add(new Option(value,value)));
      if(name==='Coffee' && btn.dataset.product==='Ground coffee')select.selectedIndex=1;
      label.append(select);
      options.append(label);
      if(name==='Coffee')select.addEventListener('change',()=>{
        art.replaceChildren(productImage(find('#roast-'+(select.selectedIndex+1))));
      });
    }
    options.hidden=!options.childElementCount;
    show('product',btn);
  }));
  selection.addEventListener('submit',e=>{
    e.preventDefault();
    const input=selection.elements.quantity;
    if(!selection.reportValidity())return;
    const count=Number(input.value);
    const desc=all('select',selection).map(s=>s.value).join(' · ');
    const title=activeProduct.dataset.product;
    const key=title+' '+desc;
    const qty=count+(retail.get(key)?.qty||0);
    if(qty>99){input.setCustomValidity('You can add up to 99 of this item in total.');input.reportValidity();return;}
    retail.set(key,{title,desc,qty,img:find('.item-art img')});
    renderBag();
    show('bag');
  });
  selection.elements.quantity.addEventListener('input',e=>e.target.setCustomValidity(''));
  find('#product').addEventListener('close',()=>selection.elements.quantity.setCustomValidity(''));
  function renderBag(focusKey,action) {
    const list=find('.bag-list');
    list.replaceChildren();
    let count=0, focusTarget;
    retail.forEach((item,key)=>{
      count+=item.qty;
      const line=make('div',null,'bag-row');
      const details=make('div');
      const controls=make('div',null,'qty');
      const change=(name,label,delta)=>{
        const btn=make('button',label);
        btn.dataset[name]='';
        btn.setAttribute('aria-label',({plus:'Increase',less:'Decrease',remove:'Remove'})[name]+' '+key);
        btn.disabled=name==='plus'&&item.qty===99;
        btn.addEventListener('click',()=>{
          if(!delta||item.qty+delta<=0) retail.delete(key);
          else item.qty+=delta;
          renderBag(key,name);
        });
        if(key===focusKey&&action===name)focusTarget=btn;
        return btn;
      };
      controls.append(change('less','−',-1),make('span',String(item.qty)),change('plus','+',1));
      details.append(make('strong',item.title),make('p',item.desc,'fine'),controls);
      line.append(productImage(item.img),details,change('remove','Remove',0));
      list.append(line);
    });
    find('[data-count]').textContent=String(count);
    find('[data-bag-status]').textContent=count ? count+(count===1?' item':' items')+' · Preview only. Checkout is unavailable.' : 'Your bag is empty.';
    if(focusKey)(focusTarget&&!focusTarget.disabled?focusTarget:find('#bag .pill')).focus({preventScroll:true});
  }
  // Keep the two customer paths distinct, even when changing collections.
  find('[data-merch-jump]').addEventListener('click',()=>find('[data-show="merch"]').click());
  all('[data-buy-drip]').forEach(button=>button.addEventListener('click',()=>{
    if(find('[data-buyer]').dataset.stage!=='login'){show('buyer',button);return;}
    const previous=find('dialog[open]')?opener:button;
    find('[data-product="Drip bags"]').click();
    opener=previous;
  }));
  const topics={
    events:['Cafetón dates','Hear about the next coffee party, pop-up or After Dark gathering.'],
    subscriptions:['Coffee subscriptions','Join the waitlist for the first CAFÉX coffee deliveries.'],
    rewards:['CAFÉX Rewards','Get a heads-up when the rewards program opens.']
  };
  all('[data-list]').forEach(button=>button.addEventListener('click',()=>{
    const modal=find('#list');
    const [title,intro]=topics[button.dataset.list];
    find('h2',modal).textContent=title;
    find('[data-topic-desc]',modal).textContent=intro;
    const form=find('form',modal);
    form.reset();
    form.hidden=false;
    form.nextElementSibling.textContent='Demo only. No email will be sent.';
    show('list',button);
  }));
  all('form[data-subscribe]').forEach(form=>form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    form.reset();
    form.nextElementSibling.textContent='¡Gracias! Signup preview complete. No email was saved or sent.';
    if(form.closest('dialog')){
      form.hidden=true;
      find('#list [data-close]').focus();
    }
  }));
  const shots=all('[data-shot]'),viewer=find('#viewer');
  let position=0,startX=null;
  function drawPhoto(index){
    position=(index+shots.length)%shots.length;
    const img=find('img',shots[position]).cloneNode();
    img.loading='eager';
    find('#frame').replaceChildren(img);
    find('#album-caption').textContent=shots[position].dataset.caption||img.alt;
    find('[data-sequence]').textContent=(position+1)+' / '+shots.length;
  }
  shots.forEach((shot,index)=>shot.addEventListener('click',()=>{
    drawPhoto(index);show('viewer',shot);
  }));
  all('[data-move]',viewer).forEach(el=>el.addEventListener('click',()=>drawPhoto(position+Number(el.dataset.move))));
  viewer.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      drawPhoto(position+(e.key==='ArrowRight'?1:-1));
    }
  });
  const frame=find('#frame');
  frame.addEventListener('touchstart',e=>{startX=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
  frame.addEventListener('touchend',e=>{
    if(startX===null)return;
    const dx=e.changedTouches[0].clientX-startX;
    if(Math.abs(dx)>48)drawPhoto(position+(dx<0?1:-1));
    startX=null;
  },{passive:true});
  frame.addEventListener('touchcancel',()=>{startX=null});
  // Only expose reviews once real, approved quotes have been added.
  find('#reviews').hidden=!find('[data-review-list] blockquote');
  const buyer=find('[data-buyer]');
  let paused=false;
  const dripLabels=all('[data-buy-drip]').map(b=>b.innerHTML);
  const syncAccount=()=>{
    const active=buyer.dataset.stage!=='login'&&!paused;
    find('#retail-switch').hidden=!active;
    find('.login').firstChild.textContent=active?'Quick order ':paused?'Resume order ':'Wholesale login ';
    find('.bag-link').hidden=active;
    find('#account-note').hidden=!active;
    all('[data-product]').forEach(button=>button.disabled=active);
    find('#selection').hidden=active;
    all('[data-buy-drip]').forEach((b,i)=>b.innerHTML=active?'Open quick order':dripLabels[i]);
    find('#regulars').hidden=active;
  };
  find('[data-retail]').addEventListener('click',()=>{
    paused=true;
    syncAccount();
    find('[data-show][aria-pressed="true"]').focus({preventScroll:true});
  });
  all('[data-open="buyer"]').forEach(button=>button.addEventListener('click',()=>{
    if(paused){paused=false;syncAccount();}
  }));
  new MutationObserver(syncAccount).observe(buyer,{attributes:true,attributeFilter:['data-stage']});

})();
