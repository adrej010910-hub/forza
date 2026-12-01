(() => {
  const categories = [
    {id:"parasites",title:"Средства от паразитов",description:"Средства против внешних и внутренних паразитов.",pets:["cats","dogs"],confirmed:true,sub:["Средства от эктопаразитов","Средства от эндопаразитов"]},
    {id:"vet-medicine",title:"Лекарственные препараты",description:"Лекарственные препараты для домашних животных.",pets:["cats","dogs","other"],confirmed:true,sub:["Ветеринарные препараты для питомцев"]},
    {id:"special-food",title:"Специализированные корма",description:"Специализированное питание для домашних животных.",pets:["cats","dogs","other"],confirmed:true,sub:["Специализированные рационы"]},
    {id:"food",title:"Повседневные корма",description:"Раздел для сухих и влажных рационов.",pets:["cats","dogs","other"],confirmed:false,sub:["Сухие корма","Влажные корма","Корма для котят и щенков","Корма для взрослых животных"]},
    {id:"treats",title:"Лакомства",description:"Поощрения и дополнительные лакомства.",pets:["cats","dogs","other"],confirmed:false,sub:["Лакомства для кошек","Лакомства для собак","Функциональные лакомства"]},
    {id:"parasite-care",title:"Гигиена и уход",description:"Средства для ежедневного ухода за питомцами.",pets:["cats","dogs","other"],confirmed:false,sub:["Шампуни и косметика","Уход за ушами и глазами","Уход за лапами и когтями","Расчёски и щётки"]},
    {id:"toys",title:"Игрушки",description:"Игры, активность и досуг.",pets:["cats","dogs","other"],confirmed:false,sub:["Игрушки для кошек","Игрушки для собак","Интерактивные игрушки"]},
    {id:"walking",title:"Прогулка",description:"Аксессуары для прогулок с питомцем.",pets:["dogs"],confirmed:false,sub:["Поводки","Ошейники","Шлейки","Адресники"]},
    {id:"litter",title:"Туалеты и наполнители",description:"Товары для кошачьего туалета.",pets:["cats"],confirmed:false,sub:["Лотки","Комкующиеся наполнители","Впитывающие наполнители","Совки и коврики"]},
    {id:"scratchers",title:"Когтеточки и комплексы",description:"Места для игр и естественного ухода за когтями.",pets:["cats"],confirmed:false,sub:["Когтеточки","Игровые комплексы","Домики и полки"]},
    {id:"bowls",title:"Миски и поилки",description:"Аксессуары для кормления и питья.",pets:["cats","dogs","other"],confirmed:false,sub:["Миски","Поилки","Фонтанчики","Автокормушки"]},
    {id:"beds",title:"Лежанки и домики",description:"Места для отдыха и сна.",pets:["cats","dogs","other"],confirmed:false,sub:["Лежанки","Домики","Пледы и подстилки"]},
    {id:"carriers",title:"Переноски",description:"Для поездок и визитов к ветеринару.",pets:["cats","dogs","other"],confirmed:false,sub:["Переноски","Сумки","Клетки для перевозки"]},
    {id:"clothes",title:"Одежда и аксессуары",description:"Дополнительные аксессуары для домашних питомцев.",pets:["cats","dogs"],confirmed:false,sub:["Одежда для собак","Одежда для кошек","Защитная одежда"]},
    {id:"other-pets",title:"Для птиц, грызунов и рыб",description:"Будущий раздел для других домашних питомцев.",pets:["other"],confirmed:false,sub:["Для птиц","Для грызунов","Для аквариумных рыб","Для рептилий"]}
  ];

  const icons = {
    parasites:'<path d="M12 3c4 4 7 8 7 12a7 7 0 0 1-14 0c0-4 3-8 7-12Z"/><path d="M9 16c1 2 2 3 4 3"/>',
    "vet-medicine":'<path d="M9 3h6v5l5 8a4 4 0 0 1-3 6H7a4 4 0 0 1-3-6l5-8V3Z"/><path d="M9 3h6M8 15h8m-4-4v8m-4-4h8"/>',
    "special-food":'<path d="M7 10h10l-1 12H8L7 10Z"/><path d="M9 10c0-4 2-7 5-7s5 3 5 7m-9 5h5m-5 3h5"/>',
    food:'<path d="M6 9h12l-1 13H7L6 9Z"/><path d="M9 9c0-4 2-6 4-6s4 2 4 6"/>',
    treats:'<path d="M8 7a3 3 0 1 0-4 4l12 10a3 3 0 1 0 4-4L8 7Z"/><path d="M16 7a3 3 0 1 1 4 4L8 21a3 3 0 1 1-4-4L16 7Z"/>',
    "parasite-care":'<path d="M12 3c4 5 7 8 7 12a7 7 0 0 1-14 0c0-4 3-7 7-12Z"/><path d="M9 16c1 2 2 3 4 3"/>',
    toys:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.5 5.5l13 13m0-13-13 13"/>',
    walking:'<path d="M5 5c0 11 14 5 14 14 0 3-2 5-5 5"/><path d="M3 3h5v5H3z"/>',
    litter:'<path d="M4 13h16l-2 8H6l-2-8Z"/><path d="M8 9c1-3 3-3 4 0m3-2 1 2"/>',
    scratchers:'<path d="M6 21h12V6H6zM9 6V3h6v3m-6 5h6m-6 4h6"/><path d="M18 10h3v11h-3"/>',
    bowls:'<path d="M3 12h18l-2 9H5l-2-9Z"/><path d="M7 8c1-3 3-3 4 0m3 0c1-3 3-3 4 0"/>',
    beds:'<rect x="3" y="7" width="18" height="14" rx="4"/><path d="M6 15c3-4 9-4 12 0M7 18h10"/>',
    carriers:'<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V4h8v3M8 11v6m4-6v6m4-6v6"/>',
    clothes:'<path d="m8 4 4 3 4-3 5 4-3 5-3-2v10H9V11l-3 2-3-5 5-4Z"/>',
    "other-pets":'<path d="M4 17c3-7 13-7 16 0M6 17v4h12v-4M9 8c-2-3 2-6 4-3m3 3c3-2 6 2 3 4"/>'
  };
  const names={cats:"Кошки",dogs:"Собаки",other:"Другие питомцы",all:"Все питомцы"};
  const grid=document.getElementById("catalogGrid");
  const detail=document.getElementById("catalogDetail");
  const search=document.getElementById("catalogSearch");
  let activePet="all";
  let activeCategory=null;

  function escapeHtml(value){
    return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  }
  function matches(category){
    const petMatch=activePet==="all"||category.pets.includes(activePet);
    const query=(search.value||"").trim().toLocaleLowerCase("ru");
    const text=[category.title,category.description,...category.sub].join(" ").toLocaleLowerCase("ru");
    return petMatch&&(!query||text.includes(query));
  }
  function render(){
    const visible=categories.filter(matches);
    grid.innerHTML=visible.map(category=>'<button type="button" class="catalog-card '+(activeCategory===category.id?'selected':'')+'" data-category="'+category.id+'">'+
      '<span class="catalog-card-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+(icons[category.id]||icons.food)+'</svg></span>'+
      '<span class="catalog-card-title">'+escapeHtml(category.title)+'</span>'+
      '<span class="catalog-card-description">'+escapeHtml(category.description)+'</span>'+
      '<span class="catalog-card-status '+(category.confirmed?'confirmed':'planned')+'">'+(category.confirmed?'Направление указано':'Раздел для пополнения')+'</span>'+
      '<span class="catalog-card-arrow" aria-hidden="true">→</span></button>').join('');
    if(!visible.length) grid.innerHTML='<div class="catalog-no-results">Ничего не найдено. Попробуйте изменить запрос или фильтр.</div>';
    if(activeCategory&&!visible.some(category=>category.id===activeCategory)){activeCategory=null;detail.hidden=true;}
  }
  function openCategory(id){
    const category=categories.find(item=>item.id===id);
    if(!category)return;
    activeCategory=id;render();
    const status=category.confirmed
      ? '<span class="catalog-detail-badge confirmed">Направление указано в описании магазина</span>'
      : '<span class="catalog-detail-badge planned">Раздел можно наполнить позже</span>';
    detail.innerHTML='<div class="catalog-detail-top"><div><span class="section-kicker">'+escapeHtml(names[activePet])+'</span><h3>'+escapeHtml(category.title)+'</h3><p>'+escapeHtml(category.description)+'</p></div><button type="button" class="catalog-close" aria-label="Закрыть раздел">×</button></div>'+
      status+
      '<div class="catalog-subcategories">'+category.sub.map(item=>'<span>'+escapeHtml(item)+'</span>').join('')+'</div>'+
      '<div class="catalog-empty"><b>'+(category.confirmed?'Товарные карточки можно добавить в этот раздел':'Этот раздел готов к наполнению')+'</b><p>'+(category.confirmed?'Категория отражает направление ассортимента магазина. Конкретные наименования, цены и наличие пока не опубликованы.':'Здесь можно будет разместить фотографии, описания и актуальные цены, когда ассортимент будет подтверждён.')+'</p></div>';
    detail.hidden=false;
    detail.querySelector(".catalog-close").addEventListener("click",()=>{detail.hidden=true;activeCategory=null;render();});
    detail.scrollIntoView({behavior:"smooth",block:"nearest"});
  }
  grid.addEventListener("click",event=>{
    const button=event.target.closest("[data-category]");
    if(button)openCategory(button.dataset.category);
  });
  document.querySelectorAll(".catalog-pet").forEach(button=>button.addEventListener("click",()=>{
    activePet=button.dataset.pet;activeCategory=null;detail.hidden=true;
    document.querySelectorAll(".catalog-pet").forEach(item=>{
      const active=item===button;item.classList.toggle("active",active);item.setAttribute("aria-pressed",String(active));
    });
    render();
  }));
  search.addEventListener("input",()=>{activeCategory=null;detail.hidden=true;render();});
  render();
})();