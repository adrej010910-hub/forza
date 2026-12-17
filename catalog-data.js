/* Каталог зоомагазина «Снежный Барс» — данные каталога и переходов */
(function () {
  "use strict";

  const icons = {
    medicines: '<path d="M9 3h6v5l5 8a4 4 0 0 1-3 6H7a4 4 0 0 1-3-6l5-8V3Z"/><path d="M9 3h6M8 15h8m-4-4v8m-4-4h8"/>',
    daily: '<path d="M6 9h12l-1 13H7L6 9Z"/><path d="M9 9c0-4 2-6 4-6s4 2 4 6"/>',
    monoprotein: '<path d="M12 3c4 4 7 8 7 12a7 7 0 0 1-14 0c0-4 3-8 7-12Z"/><path d="M9 16c1 2 2 3 4 3"/>',
    veterinary: '<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="9"/>',
    treats: '<path d="M8 7a3 3 0 1 0-4 4l12 10a3 3 0 1 0 4-4L8 7Z"/><path d="M16 7a3 3 0 1 1 4 4L8 21a3 3 0 1 1-4-4L16 7Z"/>',
    care: '<path d="M9 3h6v3l2 3v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9l2-3V3Z"/><path d="M9 3h6M7 13h10"/>',
    toys: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.5 5.5l13 13m0-13-13 13"/>',
    walking: '<path d="M5 5c0 11 14 5 14 14 0 3-2 5-5 5"/><path d="M3 3h5v5H3z"/>',
    litter: '<path d="M4 13h16l-2 8H6l-2-8Z"/><path d="M8 9c1-3 3-3 4 0m3-2 1 2"/>',
    scratchers: '<path d="M6 21h12V6H6zM9 6V3h6v3m-6 5h6m-6 4h6"/>',
    bowls: '<path d="M3 12h18l-2 9H5l-2-9Z"/><path d="M7 8c1-3 3-3 4 0m3 0c1-3 3-3 4 0"/>',
    beds: '<rect x="3" y="7" width="18" height="14" rx="4"/><path d="M6 15c3-4 9-4 12 0M7 18h10"/>',
    carriers: '<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V4h8v3M8 11v6m4-6v6m4-6v6"/>',
    clothes: '<path d="m8 4 4 3 4-3 5 4-3 5-3-2v10H9V11l-3 2-3-5 5-4Z"/>',
    other: '<path d="M4 17c3-7 13-7 16 0M6 17v4h12v-4M9 8c-2-3 2-6 4-3m3 3c3-2 6 2 3 4"/>',
  };

  const categories = [
    { id: "medicines", title: "Лекарственные препараты ветеринарного применения", description: "Ветеринарные лекарственные препараты. Для каждой позиции будут указаны цена и условия отпуска: по рецепту или без рецепта.", pets: ["cats", "dogs", "other"], confirmed: true, sub: ["Препараты для кошек", "Препараты для собак", "Препараты для других животных"], keywords: ["лекарства", "ветеринар", "таблетки", "препараты", "здоровье", "блохи", "клещи", "глисты", "паразиты"], productFields: ["Наименование", "Цена", "Отпуск: по рецепту / без рецепта"] },
    { id: "daily", title: "Повседневные корма", description: "Рационы на каждый день. Каталог подготовлен для добавления брендов, линеек, фасовок и цен.", pets: ["cats", "dogs"], confirmed: false, sub: ["Наш Рацион", "Sirius", "Другие бренды"], keywords: ["корм", "сухой", "влажный", "питание", "котята", "щенки"], productFields: ["Бренд", "Линейка", "Фасовка", "Цена"] },
    { id: "monoprotein", title: "Монодиеты", description: "Монобелковые диеты Forza. Перейдите к адаптированной презентации линейки.", pets: ["cats", "dogs"], confirmed: true, sub: ["Forza Monoprotein"], keywords: ["монодиеты", "монобелковые", "forza", "монопротеин"], directHref: "forza-presentation.html#monoprotein", brands: ["Forza"] },
    { id: "dietetic", title: "Диетические (лечебные) корма", description: "Ветеринарные диеты Forza и других брендов. Выбор лечебного рациона согласуйте с ветеринарным врачом.", pets: ["cats", "dogs"], confirmed: true, sub: ["Forza Veterinary Diets", "Другие бренды: Monge, Royal Canin"], keywords: ["диетические", "лечебные", "ветеринарные диеты", "forza", "renal", "urinary", "hepatic"], directHref: "forza-presentation.html#veterinary", brands: ["Forza", "Monge", "Royal Canin"] },
    { id: "treats", title: "Лакомства", description: "Лакомства и поощрения для питомцев.", pets: ["cats", "dogs", "other"], confirmed: false, sub: ["Лакомства для кошек", "Лакомства для собак", "Функциональные лакомства"], keywords: ["лакомство", "вкусняшки", "поощрение", "дрессировка"] },
    { id: "care", title: "Гигиена и уход", description: "Средства для ежедневного ухода за питомцами.", pets: ["cats", "dogs", "other"], confirmed: false, sub: ["Шампуни и косметика", "Уход за ушами и глазами", "Уход за лапами и когтями", "Расчёски и щётки"], keywords: ["гигиена", "шампунь", "уход", "уши", "глаза", "когти", "расческа"] },
    { id: "toys", title: "Игрушки", description: "Игры, активность и досуг.", pets: ["cats", "dogs", "other"], confirmed: false, sub: ["Игрушки для кошек", "Игрушки для собак", "Интерактивные игрушки"], keywords: ["игрушки", "мяч", "дразнилка", "активность", "игра"] },
    { id: "walking", title: "Прогулка", description: "Выберите подраздел, чтобы перейти к его списку товаров.", pets: ["dogs"], confirmed: false, sub: ["Поводки", "Ошейники", "Шлейки"], keywords: ["поводок", "ошейник", "шлейка", "прогулка"], nested: true, productFields: ["Товар", "Размер / длина", "Цена"] },
    { id: "litter", title: "Туалеты и наполнители", description: "Товары для кошачьего туалета.", pets: ["cats"], confirmed: false, sub: ["Лотки", "Комкующиеся наполнители", "Впитывающие наполнители", "Совки и коврики"], keywords: ["туалет", "лоток", "наполнитель", "кошачий"] },
    { id: "scratchers", title: "Когтеточки и комплексы", description: "Места для игр и естественного ухода за когтями.", pets: ["cats"], confirmed: false, sub: ["Когтеточки", "Игровые комплексы", "Домики и полки"], keywords: ["когтеточка", "комплекс", "домик", "когти"] },
    { id: "bowls", title: "Миски", description: "Миски и аксессуары для кормления и питья.", pets: ["cats", "dogs", "other"], confirmed: false, sub: ["Миски", "Поилки", "Фонтанчики", "Автокормушки"], keywords: ["миска", "поилка", "кормление", "фонтан"] },
    { id: "beds", title: "Лежанки и домики", description: "Места для отдыха и сна.", pets: ["cats", "dogs", "other"], confirmed: false, sub: ["Лежанки", "Домики", "Пледы и подстилки"], keywords: ["лежанка", "домик", "сон", "отдых", "плед"] },
    { id: "carriers", title: "Переноски", description: "Для поездок и визитов к ветеринару.", pets: ["cats", "dogs", "other"], confirmed: false, sub: ["Переноски", "Сумки", "Клетки для перевозки"], keywords: ["переноска", "поездка", "сумка", "клетка"] },
    { id: "clothes", title: "Одежда и аксессуары", description: "Дополнительные аксессуары для домашних питомцев.", pets: ["cats", "dogs"], confirmed: false, sub: ["Одежда для собак", "Одежда для кошек", "Защитная одежда"], keywords: ["одежда", "комбинезон", "аксессуары"] },
    { id: "other", title: "Для птиц, грызунов, рыб и рептилий", description: "Товары для птиц, грызунов, аквариумных рыб и рептилий.", pets: ["other"], confirmed: false, sub: ["Для птиц", "Для грызунов", "Для аквариумных рыб", "Для рептилий"], keywords: ["птицы", "грызуны", "рыбы", "рептилии", "хомяк", "попугай"] },
  ];

  window.SNOWBARS = {
    categories, icons,
    pets: { all: "Все питомцы", cats: "Кошки", dogs: "Собаки", other: "Другие питомцы" },
    petLabels: { cats: "Кошка", dogs: "Собака", other: "Другой питомец" },
    goals: { health: "Здоровье", food: "Питание", care: "Гигиена и уход", play: "Игры и досуг", walk: "Прогулка", toilet: "Туалет" },
    ages: { baby: "Котёнок или щенок", adult: "Взрослый", senior: "Пожилой" },
  };
})();
