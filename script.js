// Лапки — каталог, избранное и демонстрационная корзина
const cart=[];let activeCategory='all';const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];let toastTimer;
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1700)}
function filterProducts(){const q=($('#search').value||'').trim().toLocaleLowerCase('ru');let count=0;$$('.product').forEach(p=>{const show=(activeCategory==='all'?p.dataset.category!=='food':p.dataset.category===activeCategory)&&(p.dataset.name||'').toLocaleLowerCase('ru').includes(q);p.hidden=!show;if(show)count++});$('#empty').style.display=count?'none':'block'}
$$('.cat').forEach(b=>b.addEventListener('click',()=>{$$('.cat').forEach(x=>x.classList.toggle('active',x===b));activeCategory=b.dataset.filter;filterProducts()}));$('#search').addEventListener('input',filterProducts);
function renderCart(){const count=cart.reduce((s,x)=>s+x.qty,0);$('#cartCount').textContent=count;$('#cartItems').innerHTML=cart.length?cart.map((x,i)=>`<div class="cart-row"><span>${x.name}</span><div class="cart-controls"><button data-action="minus" data-i="${i}">−</button><b>${x.qty}</b><button data-action="plus" data-i="${i}">+</button></div><b>${(x.price*x.qty).toLocaleString('ru-RU')} ₽</b></div>`).join(''):'<p class="cart-empty">Пока здесь пусто — добавьте что-нибудь для любимца 🐾</p>';const total=cart.reduce((s,x)=>s+x.price*x.qty,0);$('#cartTotal').textContent=cart.length?`Итого: ${total.toLocaleString('ru-RU')} ₽`:''}
$$('.add').forEach(b=>b.addEventListener('click',()=>{const x=cart.find(x=>x.name===b.dataset.name);if(x)x.qty++;else cart.push({name:b.dataset.name,price:+b.dataset.price,qty:1});renderCart();toast('Добавлено в корзину 🐾')}));$('#cartItems').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const i=+b.dataset.i;if(b.dataset.action==='plus')cart[i].qty++;else cart[i].qty--;if(cart[i].qty<1)cart.splice(i,1);renderCart()});
$('#cartBtn').addEventListener('click',()=>$('#cartPanel').classList.toggle('open'));$('#closeCart').addEventListener('click',()=>$('#cartPanel').classList.remove('open'));document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#cartPanel').classList.remove('open')});
$$('.product').forEach(card=>{const b=document.createElement('button');b.className='wishlist';b.type='button';b.textContent='♡';b.setAttribute('aria-label','Добавить в избранное');b.addEventListener('click',()=>{const liked=b.classList.toggle('liked');b.textContent=liked?'♥':'♡';b.setAttribute('aria-pressed',String(liked));toast(liked?'Добавлено в избранное ♥':'Убрано из избранного')});card.append(b)});
const targets=$$('.perk,.cat,.product,.banner,.about-visual,.about>div:last-child,.section-head');targets.forEach(x=>x.classList.add('reveal'));if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.12});targets.forEach(x=>io.observe(x))}else targets.forEach(x=>x.classList.add('visible'));
$('.cart-panel .primary').addEventListener('click',()=>{$('#cartPanel').classList.remove('open');document.querySelector('#catalog').scrollIntoView({behavior:'smooth'})});

/* FORZA10 advanced catalogue */
function renderForzaProducts(){
  const data=window.FORZA_PRODUCTS||[];
  const value=id=>document.getElementById(id)?.value||'';
  const q=(document.getElementById('search')?.value||'').trim().toLocaleLowerCase('ru');
  const filters={animal:value('forzaAnimal'),line:value('forzaLine'),kind:value('forzaKind'),age:value('forzaAge'),size:value('forzaSize'),protein:value('forzaProtein'),purpose:value('forzaPurpose')};
  const shown=data.filter(p=>{
    const hay=[p.name,p.animal,p.line,p.kind,p.protein,p.purpose,p.indication,p.age,p.size].join(' ').toLocaleLowerCase('ru');
    return (!q||hay.includes(q))&&(!filters.animal||p.animal===filters.animal)&&(!filters.line||p.line===filters.line)&&(!filters.kind||p.kind===filters.kind)&&(!filters.age||p.age===filters.age)&&(!filters.size||p.size===filters.size)&&(!filters.protein||p.protein===filters.protein)&&(!filters.purpose||p.purpose===filters.purpose||p.indication===filters.purpose);
  });
  document.getElementById('forzaCount').textContent=shown.length+' из '+data.length+' кормов';
  document.getElementById('forzaResults').innerHTML=shown.length?shown.map(p=>`<article class="forza-card"><div class="forza-card-top"><span class="forza-line">${p.line}</span><span class="forza-page">стр. ${p.page}</span></div><h4>${p.name}</h4><div class="forza-tags"><span class="forza-tag">${p.animal}</span><span class="forza-tag">${p.kind}</span><span class="forza-tag">${p.age}</span><span class="forza-tag">${p.protein}</span>${p.kind==='Ветеринарная диета'?'<span class="forza-tag vet">Специализированный рацион</span>':''}</div><p class="forza-desc">${p.indication}</p><div class="forza-card-foot"><span>${p.size}</span><span>Каталог FORZA10 · 2026</span></div></article>`).join(''):'<div class="forza-empty">По выбранным параметрам кормов не найдено. Измените фильтры или сбросьте их.</div>';
}
const forzaPanel=document.getElementById('forzaPanel');
function setFoodMode(){const food=activeCategory==='food';if(forzaPanel)forzaPanel.hidden=!food;document.getElementById('productGrid').hidden=food;document.getElementById('empty').style.display=food?'none':'none';if(food)renderForzaProducts();}
['forzaAnimal','forzaLine','forzaKind','forzaAge','forzaSize','forzaProtein','forzaPurpose'].forEach(id=>document.getElementById(id)?.addEventListener('change',renderForzaProducts));
document.getElementById('forzaReset')?.addEventListener('click',()=>{['forzaAnimal','forzaLine','forzaKind','forzaAge','forzaSize','forzaProtein','forzaPurpose'].forEach(id=>document.getElementById(id).value='');document.getElementById('search').value='';renderForzaProducts();});
const originalFilterProducts=filterProducts;
filterProducts=function(){if(activeCategory==='food'){setFoodMode();return;}setFoodMode();originalFilterProducts();};
setFoodMode();
