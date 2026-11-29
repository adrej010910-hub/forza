(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const data = window.FORZA_PRODUCTS || [];
  const cart = new Map();
  let activeCategory = 'all';
  let quickProduct = null;
  let showAllProducts = false;
  const productPhotos = {'Mono Diet':'https://crm.keturkojis.lt/v1api/uploads/products/photos/origin/4843.jpg','Active Vet Diet':'https://egress.storeden.net/gallery/664db677be7ea0929c3e6e07','Maintenance':'https://farmae.eu/media/catalog/product/8/0/8020245713581.jpg?canvas=700%3A700&fit=bounds&height=700&optimize=medium&width=700','Breeders':'https://farmae.eu/media/catalog/product/8/0/8020245713581.jpg?canvas=700%3A700&fit=bounds&height=700&optimize=medium&width=700'};
  let toastTimer;
  const ids = ['forzaAnimal','forzaLine','forzaKind','forzaAge','forzaSize','forzaProtein','forzaPurpose'];
  const labels = {forzaAnimal:'Животное',forzaLine:'Линейка',forzaKind:'Тип',forzaAge:'Возраст',forzaSize:'Размер',forzaProtein:'Белок',forzaPurpose:'Назначение'};
  const val = id => $('#'+id)?.value || '';
  const norm = s => String(s || '').toLocaleLowerCase('ru').trim();
  function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2100)}

  function setupCustomFilters(){
    ids.forEach(id=>{
      const select=$('#'+id), label=select.closest('label');
      if(!select || !label || label.querySelector('.filter-select')) return;
      const wrap=document.createElement('div'); wrap.className='filter-select';
      const trigger=document.createElement('button'); trigger.type='button'; trigger.className='filter-select-trigger';
      trigger.setAttribute('aria-haspopup','listbox'); trigger.setAttribute('aria-expanded','false');
      const value=document.createElement('span'); value.className='filter-select-value';
      const chevron=document.createElement('span'); chevron.className='filter-chevron'; chevron.setAttribute('aria-hidden','true'); chevron.textContent='⌄';
      trigger.append(value,chevron);
      const menu=document.createElement('div'); menu.className='filter-select-menu'; menu.hidden=true;
      const search=document.createElement('input'); search.type='search'; search.className='filter-option-search'; search.placeholder='Найти вариант…'; search.setAttribute('aria-label','Поиск вариантов');
      const list=document.createElement('div'); list.className='filter-option-list'; list.setAttribute('role','listbox');
      [...select.options].forEach((opt,index)=>{
        const item=document.createElement('button'); item.type='button'; item.className='filter-option'; item.dataset.value=opt.value;
        item.textContent=opt.textContent.trim(); item.setAttribute('role','option');
        item.addEventListener('click',()=>{
          select.value=opt.value;
          select.dispatchEvent(new Event('change',{bubbles:true}));
          closeAll();
        });
        list.append(item);
      });
      search.addEventListener('input',()=>{
        const query=norm(search.value);
        [...list.children].forEach(item=>{item.hidden=!norm(item.textContent).includes(query);});
      });
      menu.append(search,list); wrap.append(trigger,menu);
      select.classList.add('filter-native-hidden');
      select.insertAdjacentElement('afterend',wrap);
      function sync(){
        const current=select.options[select.selectedIndex];
        value.textContent=current?current.textContent.trim():'Выберите вариант';
        [...list.children].forEach(item=>{
          const active=item.dataset.value===select.value;
          item.classList.toggle('selected',active);
          item.setAttribute('aria-selected',String(active));
        });
      }
      trigger.addEventListener('click',()=>{
        const opening=menu.hidden;
        closeAll();
        if(opening){menu.hidden=false;trigger.setAttribute('aria-expanded','true');wrap.classList.add('open');search.value='';[...list.children].forEach(item=>item.hidden=false);search.focus();}
      });
      select.addEventListener('change',sync);
      wrap._close=()=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false');wrap.classList.remove('open');};
      sync();
    });
    function closeAll(){document.querySelectorAll('.filter-select').forEach(w=>w._close?.());}
    document.addEventListener('click',e=>{if(!e.target.closest('.filter-select'))closeAll();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll();});
  }
  function matchesFilters(p, ignore=''){
    const q=norm($('#search').value);
    const hay=[p.name,p.animal,p.line,p.kind,p.protein,p.purpose,p.indication,p.age,p.size].join(' ');
    if(q && !norm(hay).includes(q)) return false;
    return ids.every(id=>id===ignore || !val(id) || ({
      forzaAnimal:p.animal,forzaLine:p.line,forzaKind:p.kind,forzaAge:p.age,forzaSize:p.size,forzaProtein:p.protein,forzaPurpose:p.purpose===val(id)||p.indication===val(id)?val(id):''
    })[id]===val(id));
  }
  function filtered(){
    let result=data.filter(p=>matchesFilters(p));
    const sort=$('#sort').value;
    if(sort==='az')result.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
    if(sort==='za')result.sort((a,b)=>b.name.localeCompare(a.name,'ru'));
    if(sort==='line')result.sort((a,b)=>a.line.localeCompare(b.line,'ru')||a.name.localeCompare(b.name,'ru'));
    return result;
  }
  const FORZA_PRODUCT_PAGES = {
    "Mono Diet": {
      "Собаки": {
        "MINI ADULT с рыбой": "monodiet-mini-adult-s-ryboy",
        "MINI ADULT с олениной и картофелем": "monodiet-mini-adult-s-oleninoy-i-kartofelem",
        "MINI ADULT с кониной и картофелем": "monodiet-mini-adult-s-koninoy-i-kartofelem",
        "MINI ADULT с ягнятиной": "monodiet-mini-adult-s-yagnyatinoy-i-risom",
        "MINI ADULT со свининой и картофелем": "monodiet-mini-adult-so-svininoy-i-kartofelem",
        "SENSITIVE SKIN MINI ADULT с рыбой и анчоусами": "monodiet-sensitive-skin-mini-adult-s-ryboy-i-anchousami",
        "SENSITIVE DIGESTION MINI ADULT с анчоусами": "monodiet-sensitive-digestion-mini-adult-s-anchousami",
        "ALL SIZE Puppy с рыбой": "monodiet-all-size-puppy-s-ryboy",
        "MEDIUM ADULT с рыбой": "monodiet-medium-adult-s-ryboy",
        "MEDIUM ADULT с олениной с картофелем": "monodiet-medium-adult-s-oleninoy-s-kartofelem",
        "MEDIUM ADULT со свининой и картофелем": "monodiet-medium-adult-so-svininoy-i-kartofelem",
        "SENSITIVE SKIN Medium/Maxi Adult с анчоусами": "monodiet-sensitive-skin-medium-maxi-adult-s-anchousami",
        "SENSITIVE DIGESTION Medium/Maxi Adult с анчоусами": "monodiet-sensitive-digestion-medium-maxi-adult-s-anchousami",
        "MEDIUM ADULT с ягнятиной": "monodiet-medium-adult-s-yagnyatinoy",
        "MAXI ADULT с рыбой": "monodiet-maxi-adult-s-ryboy",
        "MEDIUM ADULT с кониной и горохом": "monodiet-medium-adult-s-koninoy-i-gorokhom",
        "MINI/TOY DIET SPECIAL CARE SHINY WHITE CARE с рыбой и рисом": "monodiet-mini-toy-diet-special-care-shiny-white-care",
        "MINI/TOY REGULARITY CARE с рыбой и рисом": "monodiet-mini-toy-regularity-care",
        "MINI/TOY ADULT JOINT CARE с рыбой": "monodiet-mini-toy-adult-joint-care"
      },
      "Кошки": {
        "ADULT CAT с рыбой": "monodiet-adult-cat-s-ryboy"
      }
    },
    "Active Vet Diet": {
      "Собаки": {
        "DERMO MINI/TOY с рыбой": "active-vet-diet-dermo-mini-toy",
        "INTESTINAL MINI/TOY с рыбой": "active-vet-diet-intestinal-mini-toy",
        "PERIACTION MINI/TOY с рыбой": "active-vet-diet-periaction-mini-toy",
        "INTESTINAL COLON FASE 1 MINI/TOY с рыбой": "active-vet-diet-intestinal-colon-fase-1-mini-toy",
        "INTESTINAL COLON FASE 2 MINI/TOY с рыбой": "active-vet-diet-intestinal-colon-fase-2-mini-toy",
        "RENAL MINI/TOY с рыбой": "active-vet-diet-renal-mini-toy",
        "URINARY MINI/TOY с рыбой": "active-vet-diet-urinary-mini-toy",
        "ECHO MINI/TOY с рыбой": "active-vet-diet-echo-mini-toy",
        "URINARY с рыбой": "active-vet-diet-urinary",
        "ULTRA DERMO с рыбой": "active-vet-diet-ultra-dermo",
        "INTESTINAL COLON FASE 1 с ягнятиной и сорго": "active-vet-diet-intestinal-colon-fase-1-s-yagnyenkom-i-belym-sorgo",
        "DIABETIC с рыбой": "active-vet-diet-diabetic",
        "GASTROENTERIC с рыбой": "active-vet-diet-gastroenteric",
        "DERMO с рыбой": "active-vet-diet-dermo",
        "ECHO с рыбой": "active-vet-diet-echo",
        "INTESTINAL с рыбой": "active-vet-diet-intestinal",
        "RENAL с рыбой": "active-vet-diet-renal",
        "PERIACTION с рыбой": "active-vet-diet-periaction",
        "VET DIET ECHO с рыбой": "active-vet-diet-echo",
        "INTESTINAL COLON FASE 2 с рыбой": "active-vet-diet-intestinal-colon-fase-2",
        "PUPPY CONDRO с рыбой": "active-vet-diet-puppy-condro",
        "CONDRO с рыбой": "active-vet-diet-adult-condro",
        "DEFENSE с рыбой": "active-vet-diet-defense",
        "DEPURA с рыбой": "active-vet-diet-depura"
      },
      "Кошки": {
        "HYPOALLERGENIC с рыбой": "active-vet-diet-hypoallergenic",
        "INTESTINAL с рыбой": "active-vet-diet-intestinal-cat",
        "INTESTINAL COLON с рыбой": "active-vet-diet-intestinal-colon",
        "RENAL с рыбой": "active-vet-diet-renal-cat",
        "URINARY с рыбой": "active-vet-diet-urinary-cat"
      }
    },
    "Maintenance": {
      "Собаки": {
        "Puppy MINI с рыбой": "maintenance-puppy-mini-s-ryboy",
        "MINI Puppy с курицей и картофелем": "maintenance-mini-puppy-s-kuritsey-i-kartofelem",
        "MINI ADULT с курицей и картофелем": "maintenance-mini-adult-s-kuritsey-i-kartofelem",
        "MINI ADULT с рыбой": "maintenance-mini-adult-s-ryboy",
        "MINI ADULT с олениной и картофелем": "maintenance-mini-adult-s-oleninoy-i-kartofelem",
        "MINI ADULT с ягнятиной": "maintenance-mini-adult-s-yagnyatinoy",
        "MEDIUM ADULT с рыбой": "maintenance-medium-adult-s-ryboy",
        "ALL SIZE ADULT с рыбой и рисом": "maintenance-all-size-adult-s-ryboy-i-risom",
        "MEDIUM ADULT с олениной и картофелем": "maintenance-medium-adult-s-oleninoy-i-kartofelem",
        "ALL SIZE ADULT со свининой": "maintenance-all-size-adult-so-svininoy",
        "MAXI ADULT с олениной и картофелем": "maintenance-maxi-adult-s-oleninoy-i-kartofelem",
        "MEDIUM ADULT с ягнятиной": "maintenance-medium-adult-s-yagnyatinoy",
        "MEDIUM/MAXI Puppy с рыбой": "maintenance-medium-maxi-puppy-s-ryboy",
        "ALL SIZE ADULT с рыбой": "maintenance-all-size-adult-s-ryboy",
        "MAXI с рыбой": "maintenance-maxi-s-ryboy",
        "ALL SIZE ADULT LIGHT с тунцом и рисом": "maintenance-all-size-adult-light-s-tuntsom-i-risom",
        "MEDIUM ADULT с курицей и картофелем": "maintenance-medium-adult-s-kuritsey-i-kartofelem"
      }
    },
    "Breeders": {
      "Собаки": {
        "MINI Puppy с рыбой": "best-breeders-mini-puppy-s-ryboy",
        "MEDIUM/MAXI Puppy с курицей и картофелем": "best-breeders-medium-maxi-puppy-s-kuritsey-i-kartofelem",
        "MEDIUM/MAXI Puppy с рыбой": "best-breeders-medium-maxi-puppy-s-ryboy",
        "MINI Adult с рыбой": "best-breeders-mini-adult-s-ryboy",
        "ALL BREED Adult с рыбой и рисом": "best-breeders-all-breed-adult-s-ryboy-i-risom",
        "ALL BREED Adult с ягнятиной": "best-breeders-all-breed-adult-s-yagnyatinoy",
        "MEDIUM Adult с рыбой": "best-breeders-medium-adult-s-ryboy",
        "MAXI Adult с рыбой": "best-breeders-maxi-adult-s-ryboy",
        "Adult с олениной и картофелем": "best-breeders-all-breed-adult-s-oleninoy-i-kartofelem",
        "MEDIUM Adult с курицей и картофелем": "best-breeders-medium-adult-s-kuritsey-i-kartofelem",
        "MINI Adult с курицей и картофелем": "best-breeders-mini-adult-s-kuritsey-i-kartofelem",
        "MAXI Adult SENSITIVE DIGESTION с анчоусами": "best-breeders-medium-maxi-adult-sensitive-digestion-s-anchousami",
        "Adult со свининой": "best-breeders-all-breed-adult-so-svininoy",
        "Adult с рыбой": "all-breed-adult-s-ryboy",
        "Adult с курицей": "all-breed-adult-s-kuritsey",
        "ACTIVE PUPPY CONDRO с рыбой": "breed-active-puppy-condro",
        "ACTIVE REPRODUCTION MALE с рыбой": "breed-active-reproduction-male",
        "ACTIVE REPRODUCTION FEMALE с рыбой": "breed-active-reproduction-female"
      }
    }
  };

  function forzaProductUrl(p){
    // В официальном каталоге есть две почти одинаково названные карточки ALL SIZE ADULT с рыбой и рисом.
    // Разводим их по номеру страницы исходного каталога, чтобы вести на соответствующую карточку.
    if(p.line === "Maintenance" && p.name === "ALL SIZE ADULT с рыбой и рисом" && p.page === 76){
      return "https://xn--10-6kc1a8am0a.xn--p1ai/product/maintenance-all-size-adult-s-ryboy-c-risom/";
    }
    const slug = FORZA_PRODUCT_PAGES[p.line]?.[p.animal]?.[p.name];
    if(!slug){
      console.warn('Не найдена прямая карточка FORZA10 для товара:', p.line, p.animal, p.name);
      return 'https://xn--10-6kc1a8am0a.xn--p1ai/';
    }
    return 'https://xn--10-6kc1a8am0a.xn--p1ai/product/' + slug + '/';
  }
  function productPhoto(p){
    if(p.animal==='Кошки'){
      if(p.line==='Mono Diet')return 'https://egress.storeden.net/gallery/659eb6775fb8e0f9cf342cbd';
      if(p.line==='Active Vet Diet')return 'https://item-shopping.c.yimg.jp/i/n/onlineshop_f10cactv-int1500g';
      return 'https://cdn.kotmatros.ru/wa-data/public/shop/products/73/33/93373/images/180492/180492.750x0.jpg';
    }
    return productPhotos[p.line];
  }
  function visibleLimit(){return window.matchMedia('(max-width: 620px)').matches?3:window.matchMedia('(max-width: 900px)').matches?6:9;}
  function render(){
    const result=filtered();
    const limit=visibleLimit();
    const shown=showAllProducts?result:result.slice(0,limit);
    $('#forzaCount').textContent=result.length+' из '+data.length+' позиций';
    const active=ids.filter(id=>val(id)).map(id=>'<button type="button" data-clear="'+id+'">'+labels[id]+': '+val(id)+' ×</button>').join('');
    $('#activeFilters').innerHTML=active;
    $('#forzaResults').innerHTML=result.length?shown.map((p,index)=>`<article class="forza-card" style="--card-index:${index}">
      <div class="forza-card-top"><span class="forza-line">${p.line}</span></div>
      <div class="forza-product-art"><img src="${productPhoto(p)}" alt="Пример упаковки FORZA10, линейка ${p.line}; вариант товара может отличаться" loading="lazy" decoding="async"></div>
      <h4>${p.name}</h4><div class="forza-tags"><span class="forza-tag">${p.animal}</span><span class="forza-tag">${p.kind}</span><span class="forza-tag">${p.age==='Не указано'?'Возраст не указан':p.age}</span><span class="forza-tag">${p.protein}</span>${p.kind==='Ветеринарная диета'?'<span class="forza-tag vet">Ветеринарная диета</span>':''}</div>
      <p class="forza-desc">${p.indication}</p><div class="forza-card-foot"><span>${p.size}</span><span>FORZA10</span></div>
      <div class="forza-actions"><a class="quick-btn" href="${forzaProductUrl(p)}" target="_blank" rel="noopener noreferrer">Подробнее <span aria-hidden="true">↗</span></a><button type="button" class="add-btn" data-add="${p.id}">В список <span>＋</span></button></div>
    </article>`).join(''):'<div class="forza-empty">По выбранным параметрам ничего не найдено. Измените запрос или сбросьте фильтры.</div>';
    $('#showMoreWrap')?.remove();
    if(result.length>limit){const wrap=document.createElement('div');wrap.id='showMoreWrap';wrap.className='show-more-wrap';wrap.innerHTML=showAllProducts?'<button type="button" id="showMoreBtn" class="show-more-btn">Свернуть каталог <span>↑</span></button>':'<button type="button" id="showMoreBtn" class="show-more-btn">Показать ещё <span>＋</span><small>Ещё '+(result.length-limit)+' товаров</small></button>';$('#forzaResults').after(wrap);$('#showMoreBtn').addEventListener('click',()=>{showAllProducts=!showAllProducts;render();if(!showAllProducts)$('#forzaResults').scrollIntoView({behavior:'smooth',block:'start'});});}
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
  $('#search').addEventListener('input',()=>{showAllProducts=false;renderSuggestions();render();});
  function renderSuggestions(){
    const q=norm($('#search').value),box=$('#suggestions');
    if(q.length<2){box.hidden=true;return;}
    const found=data.filter(p=>norm([p.name,p.protein,p.indication,p.line].join(' ')).includes(q)).slice(0,6);
    box.innerHTML=found.length?found.map(p=>'<button type="button" data-suggest="'+p.id+'"><b>'+p.name+'</b><small>'+p.line+' · '+p.animal+'</small></button>').join(''):'<div class="suggest-empty">Совпадений не найдено</div>';
    box.hidden=false;
  }
  $('#suggestions').addEventListener('click',e=>{const b=e.target.closest('[data-suggest]');if(!b)return;const p=data.find(x=>x.id===b.dataset.suggest);$('#search').value=p.name;$('#suggestions').hidden=true;render();openQuick(p);});
  document.addEventListener('click',e=>{if(!e.target.closest('.search-wrap'))$('#suggestions').hidden=true;});
  $$('.cat').forEach(b=>b.addEventListener('click',()=>{$$('.cat').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',String(x===b));});activeCategory=b.dataset.filter;$('#forzaPanel').hidden=false;$('#search').value='';render();}));
  ids.forEach(id=>$('#'+id).addEventListener('change',()=>{showAllProducts=false;render();}));
  $('#sort').addEventListener('change',()=>{showAllProducts=false;render();});
  $('#forzaReset').addEventListener('click',()=>{ids.forEach(id=>$('#'+id).value='');$('#search').value='';$('#sort').value='default';showAllProducts=false;render();});
  $('#clearSearch').addEventListener('click',()=>{$('#search').value='';showAllProducts=false;render();});
  $('#activeFilters').addEventListener('click',e=>{const b=e.target.closest('[data-clear]');if(!b)return;$('#'+b.dataset.clear).value='';showAllProducts=false;render();});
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
  window.addEventListener('resize',()=>{if(!showAllProducts)render();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeCart();closeQuick();$('#suggestions').hidden=true;}});
  if(activeCategory==='all')$('#forzaPanel').hidden=false;
  setupCustomFilters();
  render();renderCart();
})();