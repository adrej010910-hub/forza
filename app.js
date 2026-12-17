/* Снежный Барс — каталог, страницы разделов, список покупок и подбор */

(() => {
  "use strict";

  const data = window.SNOWBARS;
  if (!data) return;

  const categories = data.categories;
  const ICONS = data.icons;
  const PET_NAMES = data.pets;
  const PET_LABELS = data.petLabels;
  const GOAL_LABELS = data.goals;
  const AGE_LABELS = data.ages;

  const page = document.body.dataset.page || "home";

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

  const categoryUrl = (id) => categories.find((item) => item.id === id)?.href || `category.html?cat=${encodeURIComponent(id)}`;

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

  /* ---------------- Общие элементы ---------------- */

  const listDialog = $("#listDialog");
  const listBody = $("#listBody");
  const listBadge = $("#listBadge");
  const copyListBtn = $("#copyList");
  const clearListBtn = $("#clearList");
  const toastEl = $("#toast");
  const burger = $("#burger");
  const mobileNav = $("#mobileNav");

  let afterFavoritesChange = () => {};
  let afterListChange = () => {};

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

  /* ---------------- Избранное ---------------- */

  const isFav = (id) => state.favorites.has(id);

  const saveFavorites = () => writeJSON(KEYS.favorites, Array.from(state.favorites));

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
    afterFavoritesChange();
  };

  /* ---------------- Список покупок ---------------- */

  const isInList = (catId, sub) => state.list.some((item) => item.cat === catId && item.sub === sub);

  const updateBadge = () => {
    if (!listBadge) return;
    const count = state.list.length;
    listBadge.hidden = count === 0;
    listBadge.textContent = count > 99 ? "99+" : String(count);
  };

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
        <h3><a href="${categoryUrl(catId)}">${esc(category.title)}</a></h3>
        ${subs.map((sub) => `<div class="list-item">
          <span>${esc(sub)}</span>
          <button class="list-remove" type="button" data-remove="${encodeURIComponent(catId + "|" + sub)}" aria-label="Убрать: ${esc(sub)}">×</button>
        </div>`).join("")}
      </div>`;
    }).join("");
  };

  const saveList = () => {
    writeJSON(KEYS.list, state.list);
    renderListBody();
    afterListChange();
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

  const openList = () => {
    renderListBody();
    if (!listDialog) return;
    if (typeof listDialog.showModal === "function") listDialog.showModal();
    else listDialog.setAttribute("open", "");
    lockScroll();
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

  /* ---------------- Мягкое появление блоков ---------------- */

  const initReveal = () => {
    const elements = $$("[data-reveal]");
    if (!elements.length || !("IntersectionObserver" in window)) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    document.documentElement.classList.add("js-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );

    elements.forEach((element) => {
      const rect = element.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        element.classList.add("is-revealed");
        return;
      }
      observer.observe(element);
    });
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

  /* ---------------- Общие события ---------------- */

  const initCommon = () => {
    updateStatus();
    window.setInterval(updateStatus, 60000);
    initMenu();
    initReveal();
    updateBadge();

    const openListBtn = $("#openList");
    if (openListBtn) openListBtn.addEventListener("click", openList);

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

    const copyAddressBtn = $("#copyAddress");
    if (copyAddressBtn) {
      copyAddressBtn.addEventListener("click", async () => {
        const ok = await copyText("Республика Крым, Феодосия, ул. Чкалова, 115");
        toast(ok ? "Адрес скопирован" : "Не удалось скопировать адрес");
      });
    }
  };

  /* ================= ГЛАВНАЯ ================= */

  const RECOMMEND = {
    cats: {
      parasites: ["vet-medicine"], health: ["vet-medicine", "therapeutic-diets"],
      food: ["food", "mono-diets"], care: ["parasite-care", "scratchers"],
      play: ["toys", "scratchers"], walk: ["walking", "carriers"], toilet: ["litter", "parasite-care"],
    },
    dogs: {
      parasites: ["vet-medicine"], health: ["vet-medicine", "therapeutic-diets"],
      food: ["food", "mono-diets"], care: ["parasite-care", "walking"],
      play: ["toys", "walking"], walk: ["walking", "clothes", "carriers"], toilet: ["parasite-care", "litter"],
    },
    other: {
      parasites: ["vet-medicine"], health: ["vet-medicine"], food: ["food"],
      care: ["parasite-care", "bowls"], play: ["toys", "other-pets"],
      walk: ["carriers", "beds"], toilet: ["litter", "other-pets"],
    },
  };

  const AGE_NOTES = {
    baby: "Для котят и щенков выбирайте средства с пометкой о возрасте и весе.",
    adult: "Проверьте вес питомца — дозировка и размер часто зависят от него.",
    senior: "Пожилым питомцам особенно важны комфорт и бережные нагрузки, а лекарства лучше выбирать вместе с ветеринаром.",
  };

  const normalize = (value) => String(value).toLocaleLowerCase("ru").replace(/ё/g, "е");

  const matchesQuery = (category, query) => {
    if (!query) return true;
    const haystack = normalize(
      [category.title, category.description, ...category.sub, ...(category.keywords || [])].join(" ")
    );
    return query.split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
  };

  const getFiltered = () => {
    let items = categories.filter((category) => category.visible !== false);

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

  const initHome = () => {
    const grid = $("#catalogGrid");
    const search = $("#catalogSearch");
    const searchClear = $("#searchClear");
    const countEl = $("#catalogCount");
    const countLabel = $("#catalogCountLabel");
    const favFilter = $("#favFilter");
    const sortSelect = $("#catalogSort");
    const activeFilter = $("#activeFilter");
    const activeFilterText = $("#activeFilterText");
    const pickerForm = $("#pickerForm");
    const pickerResult = $("#pickerResult");

    let activeMegaCategory = "food";
    const megaGroups = {
      "vet-medicine":[{title:"Лекарственные препараты",items:["Препараты для кошек","Препараты для собак","Препараты для других животных"]},{title:"Отпуск препаратов",items:["По рецепту","Без рецепта","Цена и наличие уточняются"]}],
      food:[{title:"Повседневные корма",items:["Наш Рацион","Sirius","Сухие корма","Влажные корма"]},{title:"Питание",items:["Для кошек","Для собак","Для разных возрастов"]}],
      "mono-diets":[{title:"Монобелковые диеты",items:["Линейка MonoDiet","Рационы FORZA10"]}],
      "therapeutic-diets":[{title:"Ветеринарные диеты",items:["Renal","Urinary","Hepatic","Другие диеты"]}],
      treats:[{title:"Лакомства",items:["Для кошек","Для собак","Функциональные лакомства"]}],
      "parasite-care":[{title:"Гигиена и уход",items:["Шампуни и косметика","Уход за ушами и глазами","Уход за лапами и когтями","Расчёски и щётки"]}],
      toys:[{title:"Игрушки",items:["Для кошек","Для собак","Интерактивные игрушки"]}],
      walking:[{title:"Прогулка",items:["Поводки","Ошейники","Шлейки"]}],
      litter:[{title:"Туалеты и наполнители",items:["Лотки","Комкующиеся наполнители","Впитывающие наполнители","Совки и коврики"]}],
      scratchers:[{title:"Когтеточки и комплексы",items:["Когтеточки","Игровые комплексы","Домики и полки"]}],
      bowls:[{title:"Миски",items:["Для корма","Для воды","Поилки и фонтанчики"]}],
      beds:[{title:"Лежанки и домики",items:["Лежанки","Домики","Пледы и подстилки"]}],
      carriers:[{title:"Переноски",items:["Переноски","Сумки","Клетки для перевозки"]}],
      clothes:[{title:"Одежда и аксессуары",items:["Одежда для собак","Одежда для кошек","Защитная одежда"]}],
      "other-pets":[{title:"Другие питомцы",items:["Для птиц","Для грызунов","Для рыб","Для рептилий"]}]
    };
    const brandNames=["FORZA10","Наш Рацион","Sirius","Monge","Royal Canin"];
    const renderMega=()=>{
      const menu=$("#megaCategoryList"),panel=$("#megaPanel"); if(!menu||!panel)return;
      const visible=categories.filter(x=>x.visible!==false);
      menu.innerHTML=visible.map(x=>`<button type="button" class="mega-category ${x.id===activeMegaCategory?"is-active":""}" data-mega-category="${esc(x.id)}" aria-pressed="${x.id===activeMegaCategory}"><span>${esc(x.title)}</span><b>›</b></button>`).join("");
      const active=byId.get(activeMegaCategory)||visible[0],groups=megaGroups[active.id]||[{title:active.title,items:active.sub||[]}],target=active.href||categoryUrl(active.id);
      panel.innerHTML=`<div class="mega-panel-heading"><div><p class="eyebrow">Раздел каталога</p><h3>${esc(active.title)}</h3><p>${esc(active.description)}</p></div><a class="mega-all-link" href="${esc(target)}">Открыть раздел →</a></div>
      <div class="mega-columns">${groups.map(g=>`<div class="mega-group"><h4>${esc(g.title)}</h4><ul>${g.items.map(v=>`<li><a href="${esc(target)}">${esc(v)}</a></li>`).join("")}</ul></div>`).join("")}
      <div class="mega-brands"><h4>Популярные бренды</h4>${brandNames.map((v,n)=>`<a class="mega-brand mega-brand-${n}" href="${v==="FORZA10"?"forza.html":esc(target)}">${esc(v)}</a>`).join("")}</div></div>`;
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

    const renderCatalog = () => { renderMega(); syncFilters(); };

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

    const initCounts = () => {
      $$("[data-pet-count]").forEach((node) => {
        const pet = node.dataset.petCount;
        node.textContent = String(
          pet === "all" ? categories.length : categories.filter((category) => category.pets.includes(pet)).length
        );
      });
    };

    const renderPickerResult = () => {
      if (!pickerForm || !pickerResult) return;
      const pet = pickerForm.querySelector('input[name="pickPet"]:checked')?.value || "cats";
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
            <a class="result-item" href="${categoryUrl(category.id)}">
              <span>
                <b>${esc(category.title)}</b>
                <small>${esc(category.sub.slice(0, 2).join(" · "))}</small>
              </span>
              <span aria-hidden="true">→</span>
            </a>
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

    afterFavoritesChange = renderCatalog;

    const megaRoot=$(".mega-catalog");
    if(megaRoot)megaRoot.addEventListener("click",(event)=>{
      const item=event.target.closest("[data-mega-category]");
      if(item){activeMegaCategory=item.dataset.megaCategory;renderMega();}
    });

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

    if (pickerForm) {
      pickerForm.addEventListener("submit", (event) => {
        event.preventDefault();
        renderPickerResult();
      });
    }

    if (pickerResult) {
      pickerResult.addEventListener("click", (event) => {
        const show = event.target.closest("[data-pick-show]");
        if (show) showPickerInCatalog(show.dataset.pickShow.split(",").filter(Boolean));
      });
    }

    initCounts();
    renderCatalog();
  };

  /* ================= СТРАНИЦА РАЗДЕЛА ================= */

  const SUB_NOTES = {
    
    
    
    
    "Препараты для кошек": "Ветеринарные лекарственные препараты для кошек.",\n    "Препараты для собак": "Ветеринарные лекарственные препараты для собак.",\n    "Препараты для других животных": "Ветеринарные лекарственные препараты для других животных.",
    "Витамины и добавки": "Поддержка питания и восстановления питомца.",
    "Средства для лечения": "Препараты для курса лечения по назначению.",
    "Renal": "Ветеринарная диета Forza.",\n    "Urinary": "Ветеринарная диета Forza.",\n    "Hepatic": "Ветеринарная диета Forza.",\n    "Монобелковые рационы Forza": "Монобелковые диеты Forza.",
    
    
    "Сухие корма": "Основной рацион на каждый день.",
    "Влажные корма": "Порционные корма и паштеты.",
    "Корма для котят и щенков": "Рационы для растущих питомцев.",
    "Корма для взрослых животных": "Повседневное питание взрослых кошек и собак.",
    "Лакомства для кошек": "Поощрение и дополнение к рациону.",
    "Лакомства для собак": "Для дрессировки и в качестве поощрения.",
    "Функциональные лакомства": "Лакомства с дополнительной пользой.",
    "Шампуни и косметика": "Средства для шерсти и кожи.",
    "Уход за ушами и глазами": "Гигиена ушей и глаз питомца.",
    "Уход за лапами и когтями": "Защита и уход за лапами.",
    "Расчёски и щётки": "Инструменты для ухода за шерстью.",
    "Игрушки для кошек": "Мячики, дразнилки и мышки.",
    "Игрушки для собак": "Игры для дома и прогулок.",
    "Интерактивные игрушки": "Занятия для активных питомцев.",
    Поводки: "Поводки разной длины для прогулок.",
    Ошейники: "Ошейники для ежедневного ношения.",
    Шлейки: "Мягкие шлейки для комфортной прогулки.",
    Адресники: "Адресники с контактами владельца.",
    Лотки: "Открытые и закрытые лотки.",
    "Комкующиеся наполнители": "Наполнители, которые удобно убирать.",
    "Впитывающие наполнители": "Впитывающие наполнители для лотка.",
    "Совки и коврики": "Аксессуары для уборки и чистоты.",
    Когтеточки: "Помогают сохранить мебель и когти в порядке.",
    "Игровые комплексы": "Места для игр и отдыха кошки.",
    "Домики и полки": "Уютные места на разной высоте.",
    Миски: "Миски для воды и корма.",
    Поилки: "Поилки для постоянного доступа к воде.",
    Фонтанчики: "Поилки с циркуляцией воды.",
    Автокормушки: "Кормление по расписанию.",
    Лежанки: "Мягкие места для сна и отдыха.",
    Домики: "Закрытые места, где питомцу спокойно.",
    "Пледы и подстилки": "Тёплые подстилки для сна.",
    Переноски: "Для поездок и визитов к ветеринару.",
    Сумки: "Сумки-переноски для небольших питомцев.",
    "Клетки для перевозки": "Клетки для транспортировки.",
    "Одежда для собак": "Комбинезоны и попоны по размеру.",
    "Одежда для кошек": "Одежда для короткошёрстных питомцев.",
    "Защитная одежда": "Защита после обработок и процедур.",
    "Для птиц": "Корма, клетки и аксессуары.",
    "Для грызунов": "Товары для хомяков, кроликов и морских свинок.",
    "Для аквариумных рыб": "Корма и оборудование для аквариума.",
    "Для рептилий": "Товары для террариумов.",
  };

  const initCategory = () => {
    const categoryPage = $("#categoryPage");
    const notFound = $("#categoryNotFound");
    const gridEl = $("#productGrid");
    const params = new URLSearchParams(window.location.search);
    const category = byId.get(params.get("cat") || "");

    if (!category || !categoryPage) {
      if (categoryPage) categoryPage.hidden = true;
      if (notFound) notFound.hidden = false;
      document.title = "Раздел не найден — Снежный Барс";
      const crumb = $("#breadcrumbCurrent");
      if (crumb) crumb.textContent = "Раздел не найден";
      return;
    }

    document.body.dataset.category = category.id;
    document.title = `${category.title} — Снежный Барс`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", `${category.title}: ${category.description} Зоомагазин «Снежный Барс», Феодосия, ул. Чкалова, 115.`);

    $("#breadcrumbCurrent").textContent = category.title;
    $("#categoryTitle").textContent = category.title;
    $("#categoryDescription").textContent = category.description;
    $("#categoryIcon").innerHTML = svg(ICONS[category.id] || ICONS.food);
    $("#categoryPets").textContent = category.pets.map((pet) => PET_NAMES[pet]).join(" · ");
    $("#productCount").textContent = `${category.sub.length} ${plural(category.sub.length, ["позиция", "позиции", "позиций"])}`;
    $("#sidePets").textContent = category.pets.map((pet) => PET_NAMES[pet]).join(", ");
    $("#sideCount").textContent = String(category.sub.length);
    $("#sideStatus").textContent = category.confirmed ? "Уточните наличие в магазине" : "Раздел пополняется";

    const renderCategoryButtons = () => {
      const favBtn = $("#categoryFav");
      if (!favBtn) return;
      favBtn.textContent = isFav(category.id) ? "Убрать из избранного" : "Добавить в избранное";
    };

    const renderProducts = () => {
      if (!gridEl) return;
      gridEl.innerHTML = category.sub.map((sub, index) => {
        const added = isInList(category.id, sub);
        return `<article class="product-card">
          <div class="product-top">
            <span class="product-icon" aria-hidden="true">${svg(ICONS[category.id] || ICONS.food)}</span>
            <span class="product-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
          </div>
          <h3>${esc(sub)}</h3>
          <p>${esc(SUB_NOTES[sub] || "Наличие и цену уточняйте в магазине.")}</p>
          ${category.id === "vet-medicine" ? '<div class="product-meta"><span>Цена: уточняется</span><span>Отпуск: по рецепту / без рецепта — указывается для каждой позиции</span></div>' : ""}
          ${category.id === "food" ? '<div class="product-meta"><span>Бренд: уточняется</span><span>Цена: уточняется</span></div>' : ""}
          <button class="product-add${added ? " is-added" : ""}" type="button" data-add-sub="${esc(sub)}" aria-pressed="${added}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="${added ? "m5 12 5 5L19 7" : "M12 5v14M5 12h14"}"/></svg>
            <span>${added ? "В списке" : "Добавить в список"}</span>
          </button>
        </article>`;
      }).join("");
    };

    const renderRelated = () => {
      const list = $("#relatedList");
      if (!list) return;
      const related = categories
        .filter((item) => item.id !== category.id && item.pets.some((pet) => category.pets.includes(pet)))
        .slice(0, 4);
      const extra = categories.filter((item) => item.visible !== false && item.id !== category.id && !related.includes(item));
      related.push(...extra.slice(0, 4 - related.length));
      list.innerHTML = related.map((item) => `<li>
        <a href="${categoryUrl(item.id)}">
          <span>${esc(item.title)}</span>
          <span class="related-count">${item.sub.length}</span>
        </a>
      </li>`).join("");
    };

    const renderCategory = () => {
      renderProducts();
      renderCategoryButtons();
    };

    afterFavoritesChange = renderCategory;
    afterListChange = renderProducts;

    if (gridEl) {
      gridEl.addEventListener("click", (event) => {
        const button = event.target.closest("[data-add-sub]");
        if (!button) return;
        addToList(category.id, button.dataset.addSub);
        renderProducts();
      });
    }

    const favBtn = $("#categoryFav");
    if (favBtn) favBtn.addEventListener("click", () => toggleFavorite(category.id));

    const addAllBtn = $("#addAllCategory");
    if (addAllBtn) {
      addAllBtn.addEventListener("click", () => {
        let changed = false;
        category.sub.forEach((sub) => {
          if (!isInList(category.id, sub)) {
            state.list.push({ cat: category.id, sub });
            changed = true;
          }
        });
        if (!changed) {
          toast("Все позиции уже в списке");
          return;
        }
        saveList();
        toast("Добавили весь раздел в список");
      });
    }

    renderCategory();
    renderRelated();
  };

  /* ---------------- Запуск ---------------- */

  const init = () => {
    initCommon();
    if (page === "category") initCategory();
    else initHome();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
