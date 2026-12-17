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

  const categoryUrl = (id) => { const category = categories.find((item) => item.id === id); return category?.directHref || `category.html?cat=${encodeURIComponent(id)}`; };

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
      health: ["medicines", "dietetic"], food: ["daily", "monoprotein"],
      care: ["care", "scratchers"], play: ["toys", "scratchers"],
      walk: ["carriers", "beds"], toilet: ["litter", "care"],
    },
    dogs: {
      health: ["medicines", "dietetic"], food: ["daily", "monoprotein"],
      care: ["care", "walking"], play: ["toys", "walking"],
      walk: ["walking", "clothes", "carriers"], toilet: ["care", "litter"],
    },
    other: {
      health: ["medicines"], food: ["daily"], care: ["care", "bowls"],
      play: ["toys", "other"], walk: ["carriers", "beds"], toilet: ["litter", "other"],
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

    const cardHTML = (category, index) => {
      const href = category.directHref || categoryUrl(category.id);
      const nested = category.nested
        ? `<ul class="category-sublist">${category.sub.map((sub) => `<li><a href="category.html?cat=${encodeURIComponent(category.id)}&sub=${encodeURIComponent(sub)}">${esc(sub)}</a></li>`).join("")}</ul>`
        : "";
      return `<li class="category-list-item">
        <span class="category-list-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
        <div class="category-list-copy">
          <a class="category-list-link" href="${href}">${esc(category.title)}<span aria-hidden="true">↗</span></a>
          ${category.id === "medicines" ? `<p class="category-list-note">Будущий список: наименование, цена и отпуск по рецепту / без рецепта</p>` : ""}
          ${nested}
        </div>
      </li>`;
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

    const renderCatalog = () => {
      const items = getFiltered();
      if (!grid) return;

      if (items.length) {
        grid.innerHTML = items.map(cardHTML).join("");
      } else {
        grid.innerHTML = `<div class="catalog-empty">
          <b>Разделы каталога временно не найдены</b>
          <p>Вернитесь к каталогу или уточните ассортимент в магазине.</p>
        </div>`;
      }

      const filtered =
        state.favoritesOnly ||
        state.pet !== "all" ||
        state.query.trim() !== "" ||
        Boolean(state.only && state.only.length);
      if (countEl) countEl.textContent = String(items.length);
      if (countLabel) {
        countLabel.textContent = filtered
          ? `из ${categories.length}`
          : plural(categories.length, ["раздел", "раздела", "разделов"]);
      }

      syncFilters();
    };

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

    $$('[data-pet-filter]').forEach((button) => {
      button.addEventListener("click", () => {
        state.pet = button.dataset.petFilter;
        state.only = null;
        state.favoritesOnly = false;
        renderCatalog();
        $$("[data-pet-filter]").forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        $("#catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    $("[data-pet-reset]")?.addEventListener("click", () => {
      state.pet = "all";
      state.only = null;
      state.favoritesOnly = false;
      renderCatalog();
      $$("[data-pet-filter]").forEach((item) => {
        item.classList.remove("is-active");
        item.setAttribute("aria-pressed", "false");
      });
    });

    if (grid) {
      grid.addEventListener("click", (event) => {
        const opener = event.target.closest("[data-open]");
        if (opener) {
          window.location.href = categoryUrl(opener.dataset.open);
          return;
        }
        const fav = event.target.closest("[data-fav]");
        if (fav) {
          event.preventDefault();
          toggleFavorite(fav.dataset.fav);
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
    "Препараты для кошек": "Для каждой позиции будут указаны цена и условия отпуска: по рецепту или без рецепта.",
    "Препараты для собак": "Для каждой позиции будут указаны цена и условия отпуска: по рецепту или без рецепта.",
    "Препараты для других животных": "Для каждой позиции будут указаны цена и условия отпуска: по рецепту или без рецепта.",
    "Наш Рацион": "Бренд повседневного питания. Цены и наличие уточняйте в магазине.",
    "Sirius": "Бренд повседневного питания. Цены и наличие уточняйте в магазине.",
    "Другие бренды": "Раздел можно пополнять новыми брендами и линейками.",
    "Forza Monoprotein": "Монобелковая линейка Forza — подробности в презентации.",
    "Forza Veterinary Diets": "Ветеринарные диеты Forza — подробности в презентации.",
    "Другие бренды: Monge, Royal Canin": "Структура раздела предусматривает добавление других брендов.",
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
    const requestedSub = new URLSearchParams(window.location.search).get("sub");
    const selectedSub = category.nested && requestedSub && category.sub.includes(requestedSub) ? requestedSub : "";
    document.title = `${selectedSub ? `${selectedSub} — ` : ""}${category.title} — Снежный Барс`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", `${selectedSub || category.title}: ${category.description} Зоомагазин «Снежный Барс», Феодосия.`);

    $("#breadcrumbCurrent").textContent = selectedSub ? `${category.title} / ${selectedSub}` : category.title;
    $("#categoryTitle").textContent = selectedSub || category.title;
    $("#categoryDescription").textContent = selectedSub ? `Список товаров подраздела «${selectedSub}». Актуальные позиции и цены уточняйте в магазине.` : category.description;
    const presentationLink = $("#categoryPresentation");
    if (presentationLink && category.directHref) { presentationLink.href = category.directHref; presentationLink.hidden = false; }
    $("#categoryIcon").innerHTML = svg(ICONS[category.id] || ICONS.food);
    $("#categoryPets").textContent = category.pets.map((pet) => PET_NAMES[pet]).join(" · ");
    const visibleSubs = selectedSub ? [selectedSub] : category.sub;
    $("#productCount").textContent = `${visibleSubs.length} ${plural(visibleSubs.length, ["подраздел", "подраздела", "подразделов"])}`;
    $("#sidePets").textContent = category.pets.map((pet) => PET_NAMES[pet]).join(", ");
    $("#sideCount").textContent = String(visibleSubs.length);
    $("#sideStatus").textContent = category.confirmed ? "Уточните наличие в магазине" : "Раздел пополняется";

    const renderCategoryButtons = () => {
      const favBtn = $("#categoryFav");
      if (!favBtn) return;
      favBtn.textContent = isFav(category.id) ? "Убрать из избранного" : "Добавить в избранное";
    };

    const renderProducts = () => {
      if (!gridEl) return;
      gridEl.innerHTML = visibleSubs.map((sub, index) => {
        const added = isInList(category.id, sub);
        return `<article class="product-card">
          <div class="product-top">
            <span class="product-icon" aria-hidden="true">${svg(ICONS[category.id] || ICONS.food)}</span>
            <span class="product-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
          </div>
          <h3>${esc(sub)}</h3>
          <p>${esc(SUB_NOTES[sub] || "Наименования, актуальные цены и наличие уточняйте в магазине.")}</p>
          ${category.productFields ? `<p class="product-meta"><b>Поля списка:</b> ${category.productFields.map(esc).join(" · ")}</p>` : ""}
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
      const extra = categories.filter((item) => item.id !== category.id && !related.includes(item));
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
        visibleSubs.forEach((sub) => {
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
