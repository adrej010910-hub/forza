// Каталог FORZA10 2026. Наименования и страницы перенесены из содержания презентации.
(() => {
  const products = [];
  const add = (line, animal, kind, rows) => rows.forEach(([name, page]) => {
    const n = name.toLocaleLowerCase('ru');
    const age = /puppy|щен/i.test(name) ? 'Щенки' : /adult|взросл/i.test(name) ? 'Взрослые' : 'Не указано';
    let size = 'Не указано';
    if (/mini\/toy|mini\/toy|mini\b|toy\b/i.test(name)) size = 'Мини-породы';
    if (/medium\/maxi/i.test(name)) size = 'Средние и крупные породы';
    else if (/medium/i.test(name)) size = 'Средние породы';
    else if (/maxi/i.test(name)) size = 'Крупные породы';
    else if (/all size|all breed|всех пород/i.test(name)) size = 'Все породы';
    const protein = /анчоус/i.test(n) ? 'Анчоусы' : /оленина/i.test(n) ? 'Оленина' : /конин/i.test(n) ? 'Конина' : /ягнятин/i.test(n) ? 'Ягнятина' : /свинин/i.test(n) ? 'Свинина' : /куриц/i.test(n) ? 'Курица' : /тунец/i.test(n) ? 'Тунец' : /рыб/i.test(n) ? 'Рыба' : 'Не указано';
    let purpose = 'Повседневное питание';
    let indication = 'Полнорационный рацион; конкретное лечебное назначение в названии не указано';
    if (line === 'Mono Diet') {
      purpose = 'Монопротеиновый рацион';
      indication = 'Один основной источник животного белка; каталог описывает линейку как вариант при пищевой чувствительности и для поддерживающего питания';
      if (/sensitive skin/i.test(n)) indication = 'Рацион для собак с чувствительной кожей';
      if (/sensitive digestion/i.test(n)) indication = 'Рацион для собак с чувствительным пищеварением';
      if (/shiny white/i.test(n)) indication = 'Специальный уход Shiny White Care';
      if (/regularity/i.test(n)) indication = 'Поддержка регулярности пищеварения';
      if (/joint care/i.test(n)) indication = 'Поддержка суставов';
    }
    if (line === 'Active Vet Diet') {
      purpose = 'Ветеринарная диета';
      indication = 'Специализированный рацион; назначение уточняйте по карточке и у ветеринарного врача';
      if (/hypoallergenic/i.test(n)) indication = 'Пищевая чувствительность и непереносимость';
      if (/dermo/i.test(n)) indication = 'Поддержка кожи и кожного барьера';
      if (/intestinal colon fase 1/i.test(n)) indication = 'Поддержка кишечника — фаза 1';
      else if (/intestinal colon fase 2/i.test(n)) indication = 'Поддержка кишечника — фаза 2';
      else if (/intestinal|gastroenteric/i.test(n)) indication = 'Пищеварение и усвоение питательных веществ';
      if (/renal/i.test(n)) indication = 'Поддержка функции почек';
      if (/urinary/i.test(n)) indication = 'Поддержка мочевыводящей системы';
      if (/diabetic/i.test(n)) indication = 'Контроль потребления глюкозы при сахарном диабете';
      if (/periaction/i.test(n)) indication = 'Параанальные железы / воспалительные состояния (сверяйте назначение с ветеринаром)';
      if (/condro/i.test(n)) indication = 'Поддержка опорно-двигательного аппарата';
      if (/defense/i.test(n)) indication = 'Поддержка защитных функций организма';
      if (/depura/i.test(n)) indication = 'Поддерживающая диета DEPURA';
      if (/echo/i.test(n)) indication = 'Ветеринарная диета ECHO; конкретное показание уточняйте у ветеринарного врача';
    }
    products.push({id: 'fz-' + page + '-' + products.length, name, animal, line, kind, page, age, size, protein, purpose, indication});
  });
  add('Mono Diet','Собаки','Монопротеиновый рацион',[
    ['MINI ADULT с рыбой',6],['MINI ADULT с олениной и картофелем',7],['MINI ADULT с кониной и картофелем',8],['MINI ADULT с ягнятиной',9],['MINI ADULT со свининой и картофелем',10],['SENSITIVE SKIN MINI ADULT с рыбой и анчоусами',11],['SENSITIVE DIGESTION MINI ADULT с анчоусами',12],['ALL SIZE Puppy с рыбой',13],['MEDIUM ADULT с рыбой',14],['MEDIUM ADULT с олениной с картофелем',15],['MEDIUM ADULT со свининой и картофелем',16],['SENSITIVE SKIN Medium/Maxi Adult с анчоусами',17],['SENSITIVE DIGESTION Medium/Maxi Adult с анчоусами',18],['MEDIUM ADULT с рыбой',19],['MEDIUM ADULT с олениной с картофелем',20],['MEDIUM ADULT с ягнятиной',21],['MAXI ADULT с рыбой',22],['MEDIUM ADULT с кониной и горохом',23],['MEDIUM ADULT со свининой и картофелем',24],['MINI/TOY DIET SPECIAL CARE SHINY WHITE CARE с рыбой и рисом',25],['MINI/TOY REGULARITY CARE с рыбой и рисом',26],['MINI/TOY ADULT JOINT CARE с рыбой',27]
  ]);
  add('Mono Diet','Кошки','Монопротеиновый рацион',[['ADULT CAT с рыбой',29]]);
  add('Active Vet Diet','Собаки','Ветеринарная диета',[
    ['DERMO MINI/TOY с рыбой',31],['INTESTINAL MINI/TOY с рыбой',32],['PERIACTION MINI/TOY с рыбой',33],['INTESTINAL COLON FASE 1 MINI/TOY с рыбой',34],['INTESTINAL COLON FASE 2 MINI/TOY с рыбой',35],['RENAL MINI/TOY с рыбой',36],['URINARY MINI/TOY с рыбой',37],['ECHO MINI/TOY с рыбой',38],['URINARY с рыбой',39],['ULTRA DERMO с рыбой',40],['INTESTINAL COLON FASE 1 с ягнятиной и сорго',41],['DIABETIC с рыбой',42],['GASTROENTERIC с рыбой',43],['DERMO с рыбой',44],['ECHO с рыбой',45],['INTESTINAL с рыбой',46],['RENAL с рыбой',47],['DERMO с рыбой',48],['ULTRA DERMO с рыбой',49],['PERIACTION с рыбой',50],['VET DIET ECHO с рыбой',51],['INTESTINAL с рыбой',52],['INTESTINAL COLON FASE 2 с рыбой',53],['INTESTINAL COLON FASE 1 с ягнятиной и сорго',54],['GASTROENTERIC с рыбой',55],['DIABETIC с рыбой',56],['PUPPY CONDRO с рыбой',57],['CONDRO с рыбой',58],['DEFENSE с рыбой',59],['URINARY с рыбой',60],['DEPURA с рыбой',61]
  ]);
  add('Active Vet Diet','Кошки','Ветеринарная диета',[
    ['HYPOALLERGENIC с рыбой',63],['INTESTINAL с рыбой',64],['INTESTINAL COLON с рыбой',65],['RENAL с рыбой',66],['URINARY с рыбой',67]
  ]);
  add('Maintenance','Собаки','Повседневный корм',[
    ['Puppy MINI с рыбой',69],['MINI Puppy с курицей и картофелем',70],['MINI ADULT с курицей и картофелем',71],['MINI ADULT с рыбой',72],['MINI ADULT с олениной и картофелем',73],['MINI ADULT с ягнятиной',74],['MEDIUM ADULT с рыбой',75],['ALL SIZE ADULT с рыбой и рисом',76],['MEDIUM ADULT с олениной и картофелем',77],['ALL SIZE ADULT со свининой',78],['MAXI ADULT с олениной и картофелем',79],['MEDIUM ADULT с ягнятиной',80],['ALL SIZE ADULT со свининой',81],['MEDIUM/MAXI Puppy с рыбой',82],['ALL SIZE ADULT с рыбой',83],['MAXI с рыбой',84],['ALL SIZE ADULT LIGHT с тунцом и рисом',85],['ALL SIZE ADULT с рыбой и рисом',86],['MEDIUM ADULT с курицей и картофелем',87]
  ]);
  add('Breeders','Собаки','Повседневный корм',[
    ['MINI Puppy с рыбой',89],['MEDIUM/MAXI Puppy с курицей и картофелем',90],['MEDIUM/MAXI Puppy с рыбой',91],['MINI Adult с рыбой',92],['ALL BREED Adult с рыбой и рисом',93],['ALL BREED Adult с ягнятиной',94],['MEDIUM Adult с рыбой',95],['MAXI Adult с рыбой',96],['Adult с олениной и картофелем',97],['MEDIUM Adult с курицей и картофелем',98],['MINI Adult с курицей и картофелем',99],['MAXI Adult SENSITIVE DIGESTION с анчоусами',100],['Adult со свининой',101],['Adult с рыбой',102],['Adult с курицей',103],['ACTIVE PUPPY CONDRO с рыбой',104],['ACTIVE REPRODUCTION MALE с рыбой',105],['ACTIVE REPRODUCTION FEMALE с рыбой',106]
  ]);
  window.FORZA_PRODUCTS = products;
})();