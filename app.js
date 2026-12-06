/* Снежный Барс — каталог, список покупок и подбор */

(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const KEYS = {
    favorites: "forza:favorites",
    list: "forza:list",
  };

  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));

  const plural = (n, forms) => {
    const abs = Math.abs(n) % 100;
    const tail = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (tail > 1 && tail < 5) return forms[1];
    if (tail === 1) return forms[0];
    return forms[2];
  };

  const readJSON = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  };

  const writeJSON = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* приватный режим — просто не сохраняем */
    }
  };

  const svg = (paths) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

  const ICONS = {
    parasites: '<path d="M12 3c4 4 7 8 7 12a7 7 0 0 1-14 0c0-4 3-8 7-12Z"/><path d="M9 16c1 2 2 3 4 3"/>',
    "vet-medicine": '<path d="M9 3h6v5l5 8a4 4 0 0 1-3 6H7a4 4 0 0 1-3-6l5-8V3Z"/><path d="M9 3h6M8 15h8m-4-4v8m-4-4h8"/>',
    "special-food": '<path d="M7 10h10l-1 12H8L7 10Z"/><path d="M9 10c0-4 2-7 5-7s5 3 5 7m-9 5h5m-5 3h5"/>',
    food: '<path d="M6 9h12l-1 13H7L6 9Z"/><path d="M9 9c0-4 2-6 4-6s4 2 4 6"/>',
    treats: '<path d="M8 7a3 3 0 1 0-4 4l12 10a3 3 0 1 0 4-4L8 7Z"/><path d="M16 7a3 3 0 1 1 4 4L8 21a3 3 0 1 1-4-4L16 7Z"/>',
    "parasite-care": '<path d="M9 3h6v3l2 3v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9l2-3V3Z"/><path d="M9 3h6M7 13h10"/>',
    toys: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.5 5.5l13 13m0-13-13 13"/>',
    walking: '<path d="M5 5c0 11 14 5 14 14 0 3-2 5-5 5"/><path d="M3 3h5v5H3z"/>',
    litter: '<path d="M4 13h16l-2 8H6l-2-8Z"/><path d="M8 9c1-3 3-3 4 0m3-2 1 2"/>',
    scratchers: '<path d="M6 21h12V6H6zM9 6V3h6v3m-6 5h6m-6 4h6"/><path d="M18 10h3v11h-3"/>',
    bowls: '<path d="M3 12h18l-2 9H5l-2-9Z"/><path d="M7 8c1-3 3-3 4 0m3 0c1-3 3-3 4 0"/>',
    beds: '<rect x="3" y="7" width="18" height="14" rx="4"/><path d="M6 15c3-4 9-4 12 0M7 18h10"/>',
    carriers: '<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V4h8v3M8 11v6m4-6v6m4-6v6"/>',
    clothes: '<path d="m8 4 4 3 4-3 5 4-3 5-3-2v10H9V11l-3 2-3-5 5-4Z"/>',
    "other-pets": '<path d="M4 17c3-7 13-7 16 0M6 17v4h12v-4M9 8c-2-3 2-6 4-3m3 3c3-2 6 2 3 4"/>',
  };

  /* ---------------- Каталог ---------------- */

  const categories = [
    {
      id: "parasites",
      title: "Средства от паразитов",
      description: "Средства против внешних и внутренних паразитов для кошек и собак.",
      pets: ["cats", "dogs"],
      confirmed: true,
      sub: ["Средства от эктопаразитов", "Средства от эндопаразитов", "Капли и ошейники", "Обработка по весу"],
      keywords: ["блохи", "клещи", "глисты", "паразиты", "обработка", "капли", "ошейник"],
    },
    {
      id: "vet-medicine",
      title: "Лекарственные препараты",
      description: "Ветеринарные препараты для домашних животных.",
      pets: ["cats", "dogs", "other"],
      confirmed: true,
      sub: ["Ветеринарные препараты", "Витамины и добавки", "Средства для лечения"],
      keywords: ["лекарства", "ветеринар", "таблетки", "препараты", "здоровье", "витамины"],
    },
    {
      id: "special-food",
      title: "Специализированные корма",
      description: "Специализированное питание для домашних животных.",
      pets: ["cats", "dogs", "other"],
      confirmed: true,
      sub: ["Лечебные рационы", "Специализированные рационы", "Питание при особенностях"],
      keywords: ["корм", "диета", "лечебный", "питание", "рацион"],
    },
    {
      id: "food",
      title: "Повседневные корма",
      description: "Сухие и влажные рационы на каждый день.",
      pets: ["cats", "dogs", "other"],
      confirmed: false,
      sub: ["Сухие корма", "Влажные корма", "Корма для котят и щенков", "Корма для взрослых животных"],
      keywords: ["корм", "сухой", "влажный", "питание", "котята", "щенки"],
    },
    {
      id: "treats",
      title: "Лакомства",
      description: "Поощрения и дополнительные лакомства.",
      pets: ["cats", "dogs", "other"],
      confirmed: false,
      sub: ["Лакомства для кошек", "Лакомства для собак", "Функциональные лакомства"],
      keywords: ["лакомство", "вкусняшки", "поощрение", "дрессировка"],
    },
    {
      id: "parasite-care",
      title: "Гигиена и уход",
      description: "Средства для ежедневного ухода за питомцами.",
      pets: ["cats", "dogs", "other"],
      confirmed: false,
      sub: ["Шампуни и косметика", "Уход за ушами и глазами", "Уход за лапами и когтями", "Расчёски и щётки"],
      keywords: ["гигиена", "шампунь", "уход", "уши", "глаза", "когти", "расческа"],
    },
    {
      id: "toys",
      title: "Игрушки",
      description: "Игры, активность и досуг.",
      pets: ["cats", "dogs", "other"],
      confirmed: false,
      sub: ["Игрушки для кошек", "Игрушки для собак", "Интерактивные игрушки"],
      keywords: ["игрушки", "мяч", "дразнилка", "активность", "игра"],
    },
    {
      id: "walking",
      title: "Прогулка",
      description: "Аксессуары для прогулок с питомцем.",
      pets: ["dogs"],
      confirmed: false,
      sub: ["Поводки", "Ошейники", "Шлейки", "Адресники"],
      keywords: ["поводок", "ошейник", "шлейка", "прогулка", "адресник"],
    },
    {
      id: "litter",
      title: "Туалеты и наполнители",
      description: "Товары для кошачьего туалета.",
      pets: ["cats"],
      confirmed: false,
      sub: ["Лотки", "Комкующиеся наполнители", "Впитывающие наполнители", "Совки и коврики"],
      keywords: ["туалет", "лоток", "наполнитель", "кошачий"],
    },
    {
      id: "scratchers",
      title: "Когтеточки и комплексы",
      description: "Места для игр и естественного ухода за когтями.",
      pets: ["cats"],
      confirmed: false,
      sub: ["Когтеточки", "Игровые комплексы", "Домики и полки"],
      keywords: ["когтеточка", "комплекс", "домик", "когти"],
    },
    {
      id: "bowls",
      title: "Миски и поилки",
      description: "Аксессуары для кормления и питья.",
      pets: ["cats", "dogs", "other"],
      confirmed: false,
      sub: ["Миски", "Поилки", "Фонтанчики", "Автокормушки"],
      keywords: ["миска", "поилка", "кормление", "фонтан"],
    },
    {
      id: "beds",
      title: "Лежанки и домики",
      description: "Места для отдыха и сна.",
      pets: ["cats", "dogs", "other"],
      confirmed: false,
      sub: ["Лежанки", "Домики", "Пледы и подстилки"],
      keywords: ["лежанка", "домик", "сон", "отдых", "плед"],
    },
    {
      id: "carriers",
      title: "Переноски",
      description: "Для поездок и визитов к ветеринару.",
      pets: ["cats", "dogs", "other"],
      confirmed: false,
      sub: ["Переноски", "Сумки", "Клетки для перевозки"],
      keywords: ["переноска", "поездка", "сумка", "клетка"],
    },
    {
      id: "clothes",
      title: "Одежда и аксессуары",
      description: "Дополнительные аксессуары для домашних питомцев.",
      pets: ["cats", "dogs"],
      confirmed: false,
      sub: ["Одежда для собак", "Одежда для кошек", "Защитная одежда"],
      keywords: ["одежда", "комбинезон", "аксессуары"],
    },
    {
      id: "other-pets",
      title: "Для птиц, грызунов и рыб",
      description: "Планируемый раздел для других домашних питомцев.",
      pets: ["other"],
      confirmed: false,
      sub: ["Для птиц", "Для грызунов", "Для аквариумных рыб", "Для рептилий"],
      keywords: ["птицы", "грызуны", "рыбы", "рептилии", "хомяк", "попугай"],
    },
  ];

  const PET_NAMES = { all: "Все питомцы", cats: "Кошки", dogs: "Собаки", other: "Другие питомцы" };
  const PET_LABELS = { cats: "Кошка", dogs: "Собака", other: "Другой питомец" };
  const GOAL_LABELS = {
    parasites: "Защита от паразитов",
    health: "Лекарства и здоровье",
    food: "Питание",
    care: "Гигиена и уход",
    play: "Игры и досуг",
    walk: "Прогулка",
    toilet: "Туалет",
  };
  const AGE_LABELS = { baby: "Котёнок или щенок", adult: "Взрослый", senior: "Пожилой" };

  const byId = new Map(categories.map((category) => [category.id, category]));
  const order = new Map(categories.map((category, index) => [category.id, index]));

  const state = {
    pet: "all",
    query: "",
    sort: "popular",
    favoritesOnly: false,
    only: null,
    favorites: new Set(readJSON(KEYS.favorites, [])),
    list: readJSON(KEYS.list, []),
  };

  const RECOMMEND = {
    cats: {
      parasites: ["parasites", "vet-medicine"],
      health: ["vet-medicine", "special-food"],
      food: ["special-food", "food"],
      care: ["parasite-care", "scratchers"],
      play: ["toys", "scratchers"],
      walk: ["carriers", "beds"],
      toilet: ["litter", "parasite-care"],
    },
    dogs: {
      parasites: ["parasites", "vet-medicine"],
      health: ["vet-medicine", "special-food"],
      food: ["special-food", "food"],
      care: ["parasite-care", "walking"],
      play: ["toys", "walking"],
      walk: ["walking", "clothes", "carriers"],
      toilet: ["parasite-care", "litter"],
    },
    other: {
      parasites: ["vet-medicine", "parasite-care"],
      health: ["vet-medicine"],
      food: ["special-food", "food"],
      care: ["parasite-care", "bowls"],
      play: ["toys", "other-pets"],
      walk: ["carriers", "beds"],
      toilet: ["litter", "other-pets"],
    },
  };

  const AGE_NOTES = {
    baby: "Для котят и щенков выбирайте средства с пометкой о возрасте и весе.",
    adult: "Проверьте вес питомца — дозировка и размер часто зависят от него.",
    senior: "Пожилым питомцам препараты лучше подбирать вместе с ветеринаром.",
  };

  /* ---------------- DOM ---------------- */

  const grid = $("#catalogGrid");
  const search = $("#catalogSearch");
  const searchClear = $("#searchClear");
  const countEl = $("#catalogCount");
  const countLabel = $("#catalogCountLabel");
  const favFilter = $("#favFilter");
  const sortSelect = $("#catalogSort");
  const activeFilter = $("#activeFilter");
  const activeFilterText = $("#activeFilterText");
  const categoryDialog = $("#categoryDialog");
  const listDialog = $("#listDialog");
  const listBody = $("#listBody");
  const listBadge = $("#listBadge");
  const copyListBtn = $("#copyList");
  const clearListBtn = $("#clearList");
  const toastEl = $("#toast");
  const burger = $("#burger");
  const mobileNav = $("#mobileNav");
  const pickerForm = $("#pickerForm");
  const pickerResult = $("#pickerResult");

  /* ---------------- Уведомления и буфер обмена ---------------- */

  let toastTimer = 0;
  const toast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-show"), 2600);
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      /* fallback ниже */
    }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch (error) {
      return false;
    }
  };

  /* ---------------- Статус магазина ---------------- */

  const updateStatus = () => {
    let minutes = 0;
    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Moscow",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(new Date());
      const hours = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
      const mins = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
      minutes = hours * 60 + mins;
    } catch (error) {
      const now = new Date();
      minutes = now.getHours() * 60 + now.getMinutes();
    }
    const isOpen = minutes >= 9 * 60 && minutes < 19 * 60;
    const text = isOpen ? "Открыто до 19:00" : "Закрыто · откроемся в 09:00";
    $$("[data-status-text]").forEach((node) => {
      node.textContent = text;
      const pill = node.closest("[data-open-status]");
      if (pill) pill.classList.toggle("is-closed", !isOpen);
    });
  };

  /* ---------------- Избранное и список ---------------- */

  const isFav = (id) => state.favorites.has(id);
  const isInList = (catId, sub) => state.list.some((item) => item.cat === catId && item.sub === sub);

  const saveFavorites = () => writeJSON(KEYS.favorites, Array.from(state.favorites));

  const saveList = () => {
    writeJSON(KEYS.list, state.list);
    updateBadge();
    renderListBody();
  };

  const updateBadge = () => {
    if (!listBadge) return;
    const count = state.list.length;
    listBadge.hidden = count === 0;
    listBadge.textContent = count > 99 ? "99+" : String(count);
  };

  const toggleFavorite = (id) => {
    const category = byId.get(id);
    if (!category) return;
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      toast("Убрали из избранного");
    } else {
      state.favorites.add(id);
      toast("Добавили в избранное");
    }
    saveFavorites();
    renderCatalog();
    if (categoryDialog.open && categoryDialog.dataset.cat === id) fillCategoryDialog(category);
  };

  const addToList = (catId, sub) => {
    if (isInList(catId, sub)) {
      state.list = state.list.filter((item) => !(item.cat === catId && item.sub === sub));
      saveList();
      toast("Убрали из списка");
      return false;
    }
    state.list.push({ cat: catId, sub });
    saveList();
    toast("Добавили в список покупок");
    return true;
  };

  /* ---------------- Фильтры ---------------- */

  const normalize = (value) => String(value).toLocaleLowerCase("ru").replace(/ё/g, "е");

  const matchesQuery = (category, query) => {
    if (!query) return true;
    const haystack = normalize(
      [category.title, category.description, ...category.sub, ...(category.keywords || [])].join(" ")
    );
    return query.split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
  };

  const getFiltered = () => {
    let items = categories.slice();

    if (state.only && state.only.length) items = items.filter((category) => state.only.includes(category.id));
    if (state.pet !== "all") items = items.filter((category) => category.pets.includes(state.pet));
    if (state.favoritesOnly) items = items.filter((category) => state.favorites.has(category.id));

    const query = normalize(state.query.trim());
    if (query) items = items.filter((category) => matchesQuery(category, query));

    items.sort((a, b) => {
      if (state.sort === "alpha") return a.title.localeCompare(b.title, "ru");
      if (state.sort === "subs") return b.sub.length - a.sub.length || order.get(a.id) - order.get(b.id);
      return order.get(a.id) - order.get(b.id);
    });

    return items;
  };

  const highlight = (text) => {
    const safe = esc(text);
    const query = state.query.trim();
    if (!query) return safe;
    try {
      const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      return safe.replace(pattern, (match) => `<mark>${match}</mark>`);
    } catch (error) {
      return safe;
    }
  };

  const cardHTML = (category) => {
    const favorite = isFav(category.id);
    const shown = category.sub.slice(0, 3);
    return `<article class="category-card">
      <button class="card-overlay" type="button" data-open="${category.id}" aria-label="Открыть раздел «${esc(category.title)}»"></button>
      <div class="card-head">
        <span class="card-icon" aria-hidden="true">${svg(ICONS[category.id] || ICONS.food)}</span>
        <button class="fav-btn${favorite ? " is-on" : ""}" type="button" data-fav="${category.id}" aria-pressed="${favorite}" aria-label="${favorite ? "Убрать из избранного" : "Добавить в избранное"}: ${esc(category.title)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.7C19 15.6 12 20 12 20Z"/></svg>
        </button>
      </div>
      <h3>${highlight(category.title)}</h3>
      <p class="card-desc">${highlight(category.description)}</p>
      <ul class="card-subs">
        ${shown.map((sub) => `<li>${esc(sub)}</li>`).join("")}
      </ul>
      <div class="card-foot">
        <span>${category.sub.length} ${plural(category.sub.length, ["подраздел", "подраздела", "подразделов"])}</span>
        <span class="card-action">Подробнее</span>
      </div>
    </article>`;
  };

  const renderCatalog = () => {
    const items = getFiltered();
    if (!grid) return;

    if (items.length) {
      grid.innerHTML = items.map(cardHTML).join("");
    } else {
      grid.innerHTML = `<div class="catalog-empty">
        <b>Ничего не нашлось</b>
        <p>Попробуйте изменить запрос, выбрать другого питомца или сбросить фильтры.</p>
        <button class="button button-outline" type="button" data-reset-all>Сбросить фильтры</button>
      </div>`;
    }

    const filtered =
      state.favoritesOnly || state.pet !== "all" || state.query.trim() !== "" || Boolean(state.only && state.only.length);
    if (countEl) countEl.textContent = String(items.length);
    if (countLabel) {
      countLabel.textContent = filtered
        ? `из ${categories.length}`
        : plural(categories.length, ["раздел", "раздела", "разделов"]);
    }

    syncFilters();
  };

  const syncFilters = () => {
    $$('input[name="pet"]').forEach((input) => {
      input.checked = input.value === state.pet;
    });

    if (favFilter) favFilter.checked = state.favoritesOnly;

    if (activeFilter) {
      if (state.only && state.only.length) {
        activeFilter.hidden = false;
        if (activeFilterText) {
          activeFilterText.textContent =
            "Подборка: " +
            state.only
              .map((id) => byId.get(id)?.title)
              .filter(Boolean)
              .join(" · ");
        }
      } else {
        activeFilter.hidden = true;
      }
    }
  };

  const initCounts = () => {
    $$("[data-pet-count]").forEach((node) => {
      const pet = node.dataset.petCount;
      node.textContent = String(
        pet === "all" ? categories.length : categories.filter((category) => category.pets.includes(pet)).length
      );
    });
  };

  /* ---------------- Диалог раздела ---------------- */

  const subButtonHTML = (category, sub) => {
    const added = isInList(category.id, sub);
    return `<button class="sub-btn${added ? " is-added" : ""}" type="button" data-sub="${esc(sub)}" aria-pressed="${added}">
      <span>${esc(sub)}</span>
      <span class="sub-mark" aria-hidden="true">${added ? "✓" : "+"}</span>
    </button>`;
  };

  const fillCategoryDialog = (category) => {
    const favorite = isFav(category.id);
    const pets = category.pets.map((pet) => PET_NAMES[pet]).join(" · ");
    categoryDialog.dataset.cat = category.id;
    categoryDialog.innerHTML = `<div class="modal-body">
      <div class="modal-head">
        <span class="modal-icon" aria-hidden="true">${svg(ICONS[category.id] || ICONS.food)}</span>
        <div>
          <span class="modal-kicker">${esc(pets)}</span>
          <h2 id="categoryDialogTitle">${esc(category.title)}</h2>
        </div>
        <button class="icon-btn modal-close" type="button" data-close aria-label="Закрыть">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <p class="modal-desc">${esc(category.description)}</p>
      <span class="modal-badge ${category.confirmed ? "" : "soon"}">${category.confirmed ? "Направление из описания магазина" : "Раздел пополняется"}</span>
      <h3 class="modal-subtitle">Что входит в раздел</h3>
      <div class="sub-list">${category.sub.map((sub) => subButtonHTML(category, sub)).join("")}</div>
      <div class="modal-note">${category.confirmed
        ? "Категория отражает направление ассортимента. Конкретные наименования, цены и наличие уточняйте у продавца."
        : "Здесь появятся товары, когда ассортимент будет подтверждён. Пока уточните наличие в магазине."}</div>
      <div class="modal-actions">
        <button class="button button-primary" type="button" data-add-all="${category.id}">Добавить всё в список</button>
        <button class="button button-outline" type="button" data-fav-modal="${category.id}">
          ${favorite ? "Убрать из избранного" : "Добавить в избранное"}
        </button>
      </div>
    </div>`;
  };

  const openCategory = (id) => {
    const category = byId.get(id);
    if (!category) return;
    fillCategoryDialog(category);
    if (typeof categoryDialog.showModal === "function") categoryDialog.showModal();
    else categoryDialog.setAttribute("open", "");
    lockScroll();
  };

  const closeCategory = () => {
    if (categoryDialog.open) categoryDialog.close();
  };

  /* ---------------- Список покупок ---------------- */

  const renderListBody = () => {
    if (!listBody) return;
    updateBadge();
    if (copyListBtn) copyListBtn.disabled = state.list.length === 0;
    if (clearListBtn) clearListBtn.disabled = state.list.length === 0;

    if (!state.list.length) {
      listBody.innerHTML = `<div class="list-empty">
        ${svg('<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>')}
        <b>Список пока пуст</b>
        <p>Открывайте разделы каталога и добавляйте нужное — список сохранится в браузере.</p>
      </div>`;
      return;
    }

    const groups = new Map();
    state.list.forEach((item) => {
      if (!byId.has(item.cat)) return;
      if (!groups.has(item.cat)) groups.set(item.cat, []);
      groups.get(item.cat).push(item.sub);
    });

    listBody.innerHTML = Array.from(groups.entries()).map(([catId, subs]) => {
      const category = byId.get(catId);
      return `<div class="list-group">
        <h3>${esc(category.title)}</h3>
        ${subs.map((sub) => `<div class="list-item">
          <span>${esc(sub)}</span>
          <button class="list-remove" type="button" data-remove="${encodeURIComponent(catId + "|" + sub)}" aria-label="Убрать: ${esc(sub)}">×</button>
        </div>`).join("")}
      </div>`;
    }).join("");
  };

  const openList = () => {
    renderListBody();
    if (typeof listDialog.showModal === "function") listDialog.showModal();
    else listDialog.setAttribute("open", "");
    lockScroll();
  };

  const listToText = () => {
    const lines = ["Список покупок — «Снежный Барс»", "Феодосия, ул. Чкалова, 115", ""];
    const groups = new Map();
    state.list.forEach((item) => {
      if (!byId.has(item.cat)) return;
      if (!groups.has(item.cat)) groups.set(item.cat, []);
      groups.get(item.cat).push(item.sub);
    });
    groups.forEach((subs, catId) => {
      lines.push(byId.get(catId).title + ":");
      subs.forEach((sub) => lines.push("• " + sub));
      lines.push("");
    });
    lines.push("Наличие и цены уточняйте в магазине.");
    return lines.join("\n");
  };

  /* ---------------- Блокировка прокрутки ---------------- */

  let scrollLocks = 0;
  const lockScroll = () => {
    scrollLocks += 1;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  };
  const unlockScroll = () => {
    scrollLocks = Math.max(0, scrollLocks - 1);
    if (scrollLocks === 0) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
  };

  /* ---------------- Меню ---------------- */

  const closeMenu = () => {
    if (!mobileNav || !burger) return;
    mobileNav.hidden = true;
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  };

  const initMenu = () => {
    if (!burger || !mobileNav) return;
    burger.addEventListener("click", () => {
      const isOpen = burger.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        closeMenu();
      } else {
        mobileNav.hidden = false;
        burger.setAttribute("aria-expanded", "true");
        burger.setAttribute("aria-label", "Закрыть меню");
      }
    });
    $$("a", mobileNav).forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    const wide = window.matchMedia("(min-width: 901px)");
    const onChange = (event) => {
      if (event.matches) closeMenu();
    };
    if (typeof wide.addEventListener === "function") wide.addEventListener("change", onChange);
  };

  /* ---------------- Сброс фильтров ---------------- */

  const resetAllFilters = (rerender = true) => {
    state.pet = "all";
    state.query = "";
    state.favoritesOnly = false;
    state.only = null;
    if (search) search.value = "";
    if (searchClear) searchClear.hidden = true;
    if (rerender) {
      renderCatalog();
      toast("Фильтры сброшены");
    }
  };

  /* ---------------- Подбор ---------------- */

  const renderPickerResult = () => {
    if (!pickerForm || !pickerResult) return;
    const pet = $("#pickPet").value;
    const goal = $("#pickGoal").value;
    const age = $("#pickAge").value;
    const ids = RECOMMEND[pet]?.[goal] || [];
    const recommended = ids.map((id) => byId.get(id)).filter(Boolean);

    if (!recommended.length) {
      pickerResult.hidden = false;
      pickerResult.innerHTML = `<p class="result-note">Для такого сочетания пока нет разделов. Загляните в каталог или уточните в магазине.</p>`;
      return;
    }

    pickerResult.hidden = false;
    pickerResult.innerHTML = `<div class="result-head">
        <h3>Подходящие разделы</h3>
        <span>${esc(PET_LABELS[pet])} · ${esc(GOAL_LABELS[goal])} · ${esc(AGE_LABELS[age])}</span>
      </div>
      <ul class="result-list">
        ${recommended.map((category) => `<li>
          <button class="result-item" type="button" data-pick-open="${category.id}">
            <span>
              <b>${esc(category.title)}</b>
              <small>${esc(category.sub.slice(0, 2).join(" · "))}</small>
            </span>
            <span aria-hidden="true">→</span>
          </button>
        </li>`).join("")}
      </ul>
      <p class="result-note">${esc(AGE_NOTES[age] || "")} Это не медицинская рекомендация: при симптомах обратитесь к ветеринару.</p>
      <div class="result-actions">
        <button class="button button-outline" type="button" data-pick-show="${ids.join(",")}">Показать в каталоге</button>
      </div>`;
  };

  const showPickerInCatalog = (ids) => {
    if (!ids.length) return;
    state.only = ids.slice();
    state.pet = "all";
    state.query = "";
    state.favoritesOnly = false;
    if (search) search.value = "";
    if (searchClear) searchClear.hidden = true;
    renderCatalog();
    $("#catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
    toast("Показали подходящие разделы в каталоге");
  };

  /* ---------------- События ---------------- */

  const initEvents = () => {
    if (grid) {
      grid.addEventListener("click", (event) => {
        const fav = event.target.closest("[data-fav]");
        if (fav) {
          toggleFavorite(fav.dataset.fav);
          return;
        }
        const open = event.target.closest("[data-open]");
        if (open) {
          openCategory(open.dataset.open);
          return;
        }
        if (event.target.closest("[data-reset-all]")) resetAllFilters();
      });
    }

    $$('input[name="pet"]').forEach((input) => {
      input.addEventListener("change", () => {
        if (!input.checked) return;
        state.pet = input.value;
        renderCatalog();
      });
    });

    if (search) {
      let timer = 0;
      search.addEventListener("input", () => {
        if (searchClear) searchClear.hidden = search.value.length === 0;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          state.query = search.value;
          renderCatalog();
        }, 120);
      });
    }

    if (searchClear) {
      searchClear.addEventListener("click", () => {
        if (search) {
          search.value = "";
          search.focus();
        }
        searchClear.hidden = true;
        state.query = "";
        renderCatalog();
      });
    }

    if (favFilter) {
      favFilter.addEventListener("change", () => {
        state.favoritesOnly = favFilter.checked;
        renderCatalog();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        state.sort = sortSelect.value;
        renderCatalog();
      });
    }

    const resetBtn = $("#resetFilters");
    if (resetBtn) resetBtn.addEventListener("click", () => resetAllFilters());

    if (activeFilter) {
      activeFilter.addEventListener("click", (event) => {
        if (event.target.closest("[data-reset-filter]")) resetAllFilters();
      });
    }

    if (categoryDialog) {
      categoryDialog.addEventListener("click", (event) => {
        if (event.target === categoryDialog || event.target.closest("[data-close]")) {
          closeCategory();
          return;
        }

        const sub = event.target.closest("[data-sub]");
        if (sub) {
          const catId = categoryDialog.dataset.cat;
          const category = byId.get(catId);
          if (!category) return;
          const added = addToList(catId, sub.dataset.sub);
          sub.classList.toggle("is-added", added);
          sub.setAttribute("aria-pressed", String(added));
          const mark = sub.querySelector(".sub-mark");
          if (mark) mark.textContent = added ? "✓" : "+";
          return;
        }

        const addAll = event.target.closest("[data-add-all]");
        if (addAll) {
          const category = byId.get(addAll.dataset.addAll);
          if (!category) return;
          let changed = false;
          category.sub.forEach((sub) => {
            if (!isInList(category.id, sub)) {
              state.list.push({ cat: category.id, sub });
              changed = true;
            }
          });
          if (changed) {
            saveList();
            fillCategoryDialog(category);
            toast("Добавили раздел в список покупок");
          } else {
            toast("Все пункты уже в списке");
          }
          return;
        }

        const favModal = event.target.closest("[data-fav-modal]");
        if (favModal) toggleFavorite(favModal.dataset.favModal);
      });

      categoryDialog.addEventListener("close", unlockScroll);
    }

    if (listBody) {
      listBody.addEventListener("click", (event) => {
        const remove = event.target.closest("[data-remove]");
        if (!remove) return;
        const [catId, ...rest] = decodeURIComponent(remove.dataset.remove).split("|");
        const sub = rest.join("|");
        state.list = state.list.filter((item) => !(item.cat === catId && item.sub === sub));
        saveList();
      });
    }

    const openListBtn = $("#openList");
    if (openListBtn) openListBtn.addEventListener("click", openList);

    if (listDialog) {
      listDialog.addEventListener("click", (event) => {
        if (event.target === listDialog || event.target.closest("[data-close-list]")) {
          listDialog.close();
        }
      });
      listDialog.addEventListener("close", unlockScroll);
    }

    if (copyListBtn) {
      copyListBtn.addEventListener("click", async () => {
        if (!state.list.length) return;
        const ok = await copyText(listToText());
        toast(ok ? "Список скопирован" : "Не удалось скопировать");
      });
    }

    if (clearListBtn) {
      clearListBtn.addEventListener("click", () => {
        if (!state.list.length) return;
        state.list = [];
        saveList();
        toast("Список очищен");
      });
    }

    if (pickerForm) {
      pickerForm.addEventListener("submit", (event) => {
        event.preventDefault();
        renderPickerResult();
      });
    }

    if (pickerResult) {
      pickerResult.addEventListener("click", (event) => {
        const open = event.target.closest("[data-pick-open]");
        if (open) {
          openCategory(open.dataset.pickOpen);
          return;
        }
        const show = event.target.closest("[data-pick-show]");
        if (show) {
          showPickerInCatalog(show.dataset.pickShow.split(",").filter(Boolean));
        }
      });
    }

    const copyAddressBtn = $("#copyAddress");
    if (copyAddressBtn) {
      copyAddressBtn.addEventListener("click", async () => {
        const ok = await copyText("Республика Крым, Феодосия, ул. Чкалова, 115");
        toast(ok ? "Адрес скопирован" : "Не удалось скопировать адрес");
      });
    }

    $$("[data-jump-cat]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        const id = link.dataset.jumpCat;
        if (!byId.has(id)) return;
        resetAllFilters(false);
        state.only = [id];
        renderCatalog();
        closeMenu();
        $("#catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  };

  /* ---------------- Запуск ---------------- */

  const init = () => {
    initCounts();
    renderCatalog();
    renderListBody();
    updateStatus();
    window.setInterval(updateStatus, 60000);
    initMenu();
    initEvents();
    updateBadge();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
