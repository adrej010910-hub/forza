(() => {
  "use strict";
  const categories = [
    ["vet-medicine","Лекарственные препараты ветеринарного применения"],
    ["food","Повседневные корма"],
    ["mono-diets","Монодиеты"],
    ["therapeutic-diets","Диетические (лечебные) корма"],
    ["treats","Лакомства"],
    ["parasite-care","Гигиена и уход"],
    ["toys","Игрушки"],
    ["walking","Прогулка"],
    ["litter","Туалеты и наполнители"],
    ["scratchers","Когтеточки и комплексы"],
    ["bowls","Миски"],
    ["beds","Лежанки и домики"],
    ["carriers","Переноски"],
    ["clothes","Одежда и аксессуары"],
    ["other-pets","Для птиц, грызунов, рыб и рептилий"]
  ];
  const content = {
    "vet-medicine":[["Лекарственные препараты",["Для кошек","Для собак","Для других животных"]],["Отпуск препаратов",["По рецепту","Без рецепта","Наличие и цены уточняйте в магазине"]]],
    food:[["Повседневные корма",["Наш Рацион","Sirius","Сухие корма","Влажные корма"]],["Для кого",["Для кошек","Для собак","Для котят и щенков","Для взрослых питомцев"]],["Популярные направления",["Полнорационные корма","Влажные рационы","Ежедневное питание"]]],
    "mono-diets":[["Монобелковые диеты",["Линейка MonoDiet","Монобелковые рационы FORZA10"]],["Особенности",["Один источник животного белка","Подбор рациона по составу"]]],
    "therapeutic-diets":[["Ветеринарные диеты",["Renal","Urinary","Hepatic","Другие диеты FORZA10"]],["Бренды",["FORZA10","Monge","Royal Canin"]]],
    treats:[["Лакомства",["Для кошек","Для собак","Функциональные лакомства"]]],
    "parasite-care":[["Гигиена и уход",["Шампуни и косметика","Уход за ушами и глазами","Уход за лапами и когтями","Расчёски и щётки"]]],
    toys:[["Игрушки",["Для кошек","Для собак","Интерактивные игрушки","Развивающие игрушки"]]],
    walking:[["Прогулка",["Поводки","Ошейники","Шлейки"]]],
    litter:[["Туалеты и наполнители",["Лотки","Комкующиеся наполнители","Впитывающие наполнители","Совки и коврики"]]],
    scratchers:[["Когтеточки и комплексы",["Когтеточки","Игровые комплексы","Домики и полки"]]],
    bowls:[["Миски",["Для корма","Для воды","Автопоилки","Фонтанчики"]]],
    beds:[["Лежанки и домики",["Лежанки","Домики","Пледы и подстилки"]]],
    carriers:[["Переноски",["Пластиковые переноски","Сумки-переноски","Клетки для перевозки"]]],
    clothes:[["Одежда и аксессуары",["Одежда для собак","Одежда для кошек","Защитная одежда","Адресники"]]],
    "other-pets":[["Для птиц",["Корма","Клетки и аксессуары"]],["Для грызунов",["Корма","Наполнители","Домики и колёса"]],["Для рыб и рептилий",["Корма для рыб","Аквариумы","Террариумы"]]]
  };
  const href = (id) => id==="mono-diets" ? "forza.html#mono" : id==="therapeutic-diets" ? "forza.html#therapeutic" : "category.html?cat="+encodeURIComponent(id);
  const esc = (s) => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function init(){
    const menu=document.getElementById("megaCategoryList"), panel=document.getElementById("megaPanel");
    if(!menu||!panel)return;
    let active="food";
    const render=()=>{
      menu.innerHTML=categories.map(([id,name])=>'<button type="button" class="mega-category '+(id===active?'is-active':'')+'" data-mega-category="'+id+'" aria-pressed="'+(id===active)+'"><span>'+esc(name)+'</span><b>›</b></button>').join("");
      const groups=content[active]||[];
      const isForza=active==="mono-diets"||active==="therapeutic-diets";
      const brandLinks=[["FORZA10","forza.html"],["Наш Рацион",href("food")],["Sirius",href("food")],["Monge","forza.html#therapeutic"],["Royal Canin","forza.html#therapeutic"]];
      panel.innerHTML='<div class="mega-panel-heading"><div><p class="eyebrow">Каталог магазина</p><h3>'+esc(categories.find(x=>x[0]===active)[1])+'</h3><p>Выберите интересующий подраздел, чтобы перейти к ассортименту.</p></div><a class="mega-all-link" href="'+href(active)+'">Открыть раздел →</a></div>'+
      '<div class="mega-columns">'+groups.map(g=>'<div class="mega-group"><h4>'+esc(g[0])+'</h4><ul>'+g[1].map(item=>'<li><a href="'+(isForza?'forza.html'+(active==="mono-diets"?'#mono':'#therapeutic'):href(active))+'">'+esc(item)+'</a></li>').join("")+'</ul></div>').join("")+
      '<div class="mega-brands"><h4>Популярные бренды</h4>'+brandLinks.map((b,i)=>'<a class="mega-brand mega-brand-'+i+'" href="'+b[1]+'">'+esc(b[0])+'</a>').join("")+'</div></div>';
    };
    menu.addEventListener("click",e=>{const btn=e.target.closest("[data-mega-category]");if(btn){active=btn.dataset.megaCategory;render();}});
    render();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();