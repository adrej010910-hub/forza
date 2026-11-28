(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const data = window.FORZA_PRODUCTS || [];
  const cart = new Map();
  let activeCategory = 'all';
  let quickProduct = null;
  let toastTimer;
  const ids = ['forzaAnimal','forzaLine','forzaKind','forzaAge','forzaSize','forzaProtein','forzaPurpose'];
  const labels = {forzaAnimal:'Животное',forzaLine:'Линейка',forzaKind:'Тип',forzaAge:'Возраст',forzaSize:'Размер',forzaProtein:'Белок',forzaPurpose:'Назначение'};
  const val = id => $('#'+id)?.value || '';
  const norm = s => String(s || '').toLocaleLowerCase('ru').trim();
  function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2100)}
  function matchesFilters(p, ignore=''){
    const q=norm($('#search').value);
    const hay=[p.name,p.animal,p.line,p.kind,p.protein,p.purpose,p.indication,p.age,p.size].join(' ');
    if(q && !norm(hay).includes(q)) return false;
    return ids.every(id=>id===ignore || !val(id) || ({
      forzaAnimal:p.animal,forzaLine:p.line,forzaKind:p.kind,forzaAge:p.age,forzaSize:p.size,forzaProtein:p.protein,forzaPurpose:p.purpose===val(id)||p.indication===val(id)?val(id):''
    })[id]===val(id));
  }
  function updateFilterCounts(){
    ids.forEach(id=>{
      const select=$('#'+id); if(!select)return;
      [...select.options].forEach((opt,i)=>{
        if(i===0)return;
        const count=data.filter(p=>{
          if(!matchesFilters(p,id))return false;
          if(id==='forzaAnimal')return p.animal===opt.value;
          if(id==='forzaLine')return p.line===opt.value;
          if(id==='forzaKind')return p.kind===opt.value;
          if(id==='forzaAge')return p.age===opt.value;
          if(id==='forzaSize')return p.size===opt.value;
          if(id==='forzaProtein')return p.protein===opt.value;
          return p.purpose===opt.value||p.indication===opt.value;
        }).length;
        opt.textContent=opt.value+' ('+count+')';
      });
    });
  }
  function filtered(){
    let result=data.filter(p=>matchesFilters(p));
    const sort=$('#sort').value;
    if(sort==='az')result.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
    if(sort==='za')result.sort((a,b)=>b.name.localeCompare(a.name,'ru'));
    if(sort==='line')result.sort((a,b)=>a.line.localeCompare(b.line,'ru')||a.name.localeCompare(b.name,'ru'));
    return result;
  }
  function render(){
    const result=filtered();
    $('#forzaCount').textContent=result.length+' из '+data.length+' позиций';
    updateFilterCounts();
    const active=ids.filter(id=>val(id)).map(id=>'<button type="button" data-clear="'+id+'">'+labels[id]+': '+val(id)+' ×</button>').join('');
    $('#activeFilters').innerHTML=active;
    $('#forzaResults').innerHTML=result.length?result.map(p=>`<article class="forza-card">
      <div class="forza-card-top"><span class="forza-line">${p.line}</span><span class="forza-page">стр. ${p.page}</span></div>
      <div class="forza-product-art" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M15 19h34l-3 37H18l-3-37Z" fill="#e8efdf" stroke="#607c55" stroke-width="2"/><path d="M13 19h38v9H13z" fill="#78956c"/><path d="M23 13h18v6H23z" fill="#d3dfc5"/><path d="M25 38q7-11 14 0-7 10-14 0Z" fill="none" stroke="#607c55" stroke-width="2"/><circle cx="32" cy="38" r="2" fill="#607c55"/></svg></div>
      <h4>${p.name}</h4><div class="forza-tags"><span class="forza-tag">${p.animal}</span><span class="forza-tag">${p.kind}</span><span class="forza-tag">${p.age==='Не указано'?'Возраст не указан':p.age}</span><span class="forza-tag">${p.protein}</span>${p.kind==='Ветеринарная диета'?'<span class="forza-tag vet">Ветеринарная диета</span>':''}</div>
      <p class="forza-desc">${p.indication}</p><div class="forza-card-foot"><span>${p.size}</span><span>FORZA10 · стр. ${p.page}</span></div>
      <div class="forza-actions"><button type="button" class="quick-btn" data-quick="${p.id}">Подробнее</button><button type="button" class="add-btn" data-add="${p.id}">В список <span>＋</span></button></div>
    </article>`).join(''):'<div class="forza-empty">По выбранным параметрам ничего не найдено. Измените запрос или сбросьте фильтры.</div>';
    $('#empty').hidden=result.length>0;
    $('#breadcrumbs').innerHTML='<span>Главная</span><i>/</i><span>Каталог</span><i>/</i><b>'+(activeCategory==='food'?'Корма FORZA10':'Все товары')+'</b>';
  }
  function renderCart(){
    const items=[...cart.values()];
    $('#cartCount').textContent=items.reduce((sum,p)=>sum+p.qty,0);
    $('#cartItems').innerHTML=items.length?items.map(p=>`<div class="cart-row"><div><b>${p.name}</b><small>${p.line} · ${p.animal}</small></div><div class="cart-controls"><button type="button" data-minus="${p.id}" aria-label="Убрать одну позицию">−</button><b>${p.qty}</b><button type="button" data-plus="${p.id}" aria-label="Добавить ещё одну позицию">＋</button><button type="button" data-remove="${p.id}" aria-label="Удалить из списка">×</button></div></div>`).join(''):'<p class="cart-empty">Список пока пуст — добавьте интересующие корма.</p>';
  }
  function addToCart(id){const p=data.find(x=>x.id===id);if(!p)return;const old=cart.get(id);cart.set(id,{...p,qty:(old?.qty||0)+1});renderCart();toast('Добавлено в список товаров');}
  function openCart(){ $('#cartPanel').classList.add('open');$('#cartBackdrop').classList.add('show');$('#cartPanel').setAttribute('aria-hidden','false');}
  function closeCart(){ $('#cartPanel').classList.remove('open');$('#cartBackdrop').classList.remove('show');$('#cartPanel').setAttribute('aria-hidden','true');}
  function openQuick(p){quickProduct=p;$('#quickLine').textContent=p.line+' · '+p.animal;$('#quickTitle').textContent=p.name;$('#quickTags').innerHTML=[p.kind,p.age,p.size,p.protein].map(x=>'<span class="forza-tag">'+x+'</span>').join('');$('#quickDescription').textContent=p.indication;$('#quickBackdrop').classList.add('show');}
  function closeQuick(){$('#quickBackdrop').classList.remove('show');quickProduct=null;}
  $('#search').addEventListener('input',()=>{renderSuggestions();render();});
  function renderSuggestions(){
    const q=norm($('#search').value),box=$('#suggestions');
    if(q.length<2){box.hidden=true;return;}
    const found=data.filter(p=>norm([p.name,p.protein,p.indication,p.line].join(' ')).includes(q)).slice(0,6);
    box.innerHTML=found.length?found.map(p=>'<button type="button" data-suggest="'+p.id+'"><b>'+p.name+'</b><small>'+p.line+' · '+p.animal+'</small></button>').join(''):'<div class="suggest-empty">Совпадений не найдено</div>';
    box.hidden=false;
  }
  $('#suggestions').addEventListener('click',e=>{const b=e.target.closest('[data-suggest]');if(!b)return;const p=data.find(x=>x.id===b.dataset.suggest);$('#search').value=p.name;$('#suggestions').hidden=true;render();openQuick(p);});
  document.addEventListener('click',e=>{if(!e.target.closest('.search-wrap'))$('#suggestions').hidden=true;});
  $$('.cat').forEach(b=>b.addEventListener('click',()=>{$$('.cat').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',String(x===b));});activeCategory=b.dataset.filter;$('#forzaPanel').hidden=activeCategory!=='food';$('#search').value='';render();}));
  ids.forEach(id=>$('#'+id).addEventListener('change',render));
  $('#sort').addEventListener('change',render);
  $('#forzaReset').addEventListener('click',()=>{ids.forEach(id=>$('#'+id).value='');$('#search').value='';$('#sort').value='default';render();});
  $('#clearSearch').addEventListener('click',()=>{$('#search').value='';render();});
  $('#activeFilters').addEventListener('click',e=>{const b=e.target.closest('[data-clear]');if(!b)return;$('#'+b.dataset.clear).value='';render();});
  $('#forzaResults').addEventListener('click',e=>{
    const add=e.target.closest('[data-add]');if(add){addToCart(add.dataset.add);return;}
    const quick=e.target.closest('[data-quick]');if(quick){const p=data.find(x=>x.id===quick.dataset.quick);if(p)openQuick(p);}
  });
  $('#cartBtn').addEventListener('click',openCart);$('#closeCart').addEventListener('click',closeCart);$('#cartBackdrop').addEventListener('click',closeCart);
  $('#cartItems').addEventListener('click',e=>{
    const plus=e.target.closest('[data-plus]'),minus=e.target.closest('[data-minus]'),remove=e.target.closest('[data-remove]');
    const id=(plus||minus||remove)?.dataset.plus||(plus||minus||remove)?.dataset.minus||(plus||minus||remove)?.dataset.remove;
    if(!id)return;const p=cart.get(id);if(!p)return;
    if(plus)p.qty++;if(minus)p.qty--;if(remove||p.qty<=0)cart.delete(id);renderCart();
  });
  $('#quickClose').addEventListener('click',closeQuick);$('#quickBackdrop').addEventListener('click',e=>{if(e.target===$('#quickBackdrop'))closeQuick();});
  $('#quickAdd').addEventListener('click',()=>{if(quickProduct)addToCart(quickProduct.id);closeQuick();});
  $('#filterToggle').addEventListener('click',()=>{const panel=$('#filterPanel'),open=panel.classList.toggle('filters-open');$('#filterToggle').setAttribute('aria-expanded',String(open));$('#filterToggle span').textContent=open?'−':'＋';});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeCart();closeQuick();$('#suggestions').hidden=true;}});
  if(activeCategory==='all')$('#forzaPanel').hidden=false;
  render();renderCart();
})();