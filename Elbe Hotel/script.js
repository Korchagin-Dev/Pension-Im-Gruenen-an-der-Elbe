/* ============================================================
   Pension Im Grünen an der Elbe – Script
   Navigation, Scroll-Reveal, Header-State
   ============================================================ */

(function () {
  "use strict";

  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-nav");

  /* ---------- Mobile Navigation ---------- */
  const setMenuOpen = function (open) {
    const isOpen = typeof open === "boolean" ? open : !header.classList.contains("is-menu-open");
    header.classList.toggle("is-menu-open", isOpen);
    document.body.classList.toggle("no-scroll", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? t("menu_close") : t("menu_open"));
  };

  navToggle.addEventListener("click", function () {
    setMenuOpen();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenuOpen(false);
  });

  nav.addEventListener("click", function (e) {
    const link = e.target.closest("a");
    if (link) setMenuOpen(false);
  });

  const desktopQuery = window.matchMedia("(min-width: 900px)");
  desktopQuery.addEventListener("change", function () {
    if (desktopQuery.matches) setMenuOpen(false);
  });

  /* ---------- Header State on Scroll ---------- */
  const onScroll = function () {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Scroll Reveal ---------- */
  const revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Hero Slideshow ---------- */
  const slides = Array.prototype.slice.call(document.querySelectorAll(".hero__slide"));
  let slideIndex = 0;
  let slideTimer = null;

  const setSlide = function (index) {
    slides.forEach(function (slide, i) {
      slide.classList.toggle("is-active", i === index);
    });
    slideIndex = index;
  };

  const nextSlide = function () {
    setSlide((slideIndex + 1) % slides.length);
  };

  const startSlideshow = function () {
    if (slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clearInterval(slideTimer);
    slideTimer = setInterval(nextSlide, 6000);
  };

  if (slides.length > 1) {
    setSlide(0);
    startSlideshow();
    const hero = document.querySelector(".hero");
    if (hero) {
      hero.addEventListener("mouseenter", function () { clearInterval(slideTimer); });
      hero.addEventListener("mouseleave", startSlideshow);
    }
  }

  /* ---------- Modal: Zimmer-Foto ---------- */
  const modal = document.getElementById("room-modal");
  const modalImg = document.getElementById("room-modal-img");
  const modalTitle = document.getElementById("room-modal-title");
  const modalClose = document.getElementById("room-modal-close");
  const modalThumbs = document.getElementById("room-modal-thumbs");
  let lastFocused = null;
  let modalPhotos = [];
  let modalIndex = 0;

  const renderModalGallery = function () {
    if (!modalThumbs) return;
    modalThumbs.innerHTML = "";
    modalPhotos.forEach(function (photo, i) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "modal__thumb" + (i === modalIndex ? " is-active" : "");
      btn.setAttribute("aria-label", tf("photo_n", { n: i + 1, total: modalPhotos.length }));
      const img = document.createElement("img");
      img.src = photo;
      img.alt = "";
      btn.appendChild(img);
      btn.addEventListener("click", function () {
        modalIndex = i;
        modalImg.src = photo;
        modalImg.alt = modalTitle.textContent + " – " + t("modal_alt_suffix");
        renderModalGallery();
      });
      modalThumbs.appendChild(btn);
    });
  };

  const openModal = function (card) {
    if (!modal || !card) return;
    document.querySelectorAll(".card.is-open").forEach(function (c) { c.classList.remove("is-open"); });
    card.classList.add("is-open");
    const photos = card.dataset.photos
      ? JSON.parse(card.dataset.photos)
      : [card.dataset.photo].filter(Boolean);
    modalPhotos = photos && photos.length ? photos : [card.dataset.photo].filter(Boolean);
    if (!modalPhotos.length) return;
    modalIndex = 0;
    modalImg.src = modalPhotos[0];
    modalImg.alt = card.dataset.title + " – " + t("modal_alt_suffix");
    modalTitle.textContent = card.dataset.title;
    renderModalGallery();
    modal.hidden = false;
    document.body.classList.add("no-scroll");
    lastFocused = document.activeElement;
    if (modalClose) modalClose.focus();
  };

  const closeModal = function () {
    if (!modal) return;
    modal.hidden = true;
    document.querySelectorAll(".card.is-open").forEach(function (c) { c.classList.remove("is-open"); });
    modalImg.src = "";
    modalImg.alt = "";
    modalTitle.textContent = "";
    document.body.classList.remove("no-scroll");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  };

  document.querySelectorAll(".card").forEach(function (card) {
    card.addEventListener("click", function (e) {
      if (e.target.closest("a, button, ul, svg")) return;
      openModal(card);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  const modalBackdrop = document.querySelector("[data-modal-close]");
  if (modalBackdrop) modalBackdrop.addEventListener("click", closeModal);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (modal && !modal.hidden) closeModal();
    }
  });

  /* ---------- i18n ---------- */
  let currentLang = "de";

  const i18n = {
    de: {
      page_title: "Pension „Im Grünen an der Elbe“ – Erholung an der Elbe | Urlaub direkt am Wasser",
      meta_description: "Pension Im Grünen an der Elbe: Ruhige, individuell ausgestattete Zimmer am Elbufer. Frühstück inklusive, Natur pur, Erholung pur. Entdecken Sie Urlaub direkt an der Elbe – Zimmer & Preise.",
      og_title: "Pension „Im Grünen an der Elbe“ – Erholung an der Elbe",
      og_locale: "de_DE",
      skip: "Zum Inhalt springen",
      nav_label: "Hauptnavigation",
      footer_nav_label: "Footer-Navigation",
      legal_nav_label: "Rechtliches",
      menu_open: "Menü öffnen",
      menu_close: "Menü schließen",
      nav_start: "Start",
      nav_ueber: "Über uns",
      nav_zimmer: "Zimmer",
      nav_preise: "Preise",
      nav_lage: "Lage & Kontakt",
      nav_cta: "Zimmer anfragen",
      hero_eyebrow: "Pension an der Elbe",
      hero_h1: "Erholung an der Elbe.",
      hero_lead: "Individuell ausgestattete Zimmer direkt am Wasser – mit Ruhe, Natur und der Elbe direkt vor der Tür. Der Urlaub, der zum Abschalten wird.",
      hero_cta_primary: "Zimmer entdecken",
      hero_cta_secondary: "Preise ansehen",
      hero_meta: "Pillnitzer Landstraße 174, 01326 Dresden",
      hero_alt_1: "Pension Im Grünen an der Elbe – Natur an der Elbe",
      hero_alt_2: "Pension Im Grünen an der Elbe – ruhige Wasserfront an der Elbe",
      hero_alt_3: "Pension Im Grünen an der Elbe – Wohnbereich",
      hero_alt_4: "Pension Im Grünen an der Elbe – Terrasse am Elbstrand",
      about_eyebrow: "Über uns",
      about_h2: "Ein ruhiger Fleck am Elbufer.",
      about_p1: "Wir sind die Pension Im Grünen an der Elbe – ein kleines Haus am Wasser, in dem es eigentlich nur um eines geht: um wohlverdientes Ausruhen.",
      about_p2: "Wenige Zimmer, persönliche Betreuung und die unmittelbare Nähe zur Elbe. Schön, dass es nichts zu tun muss – und das ist gewollt.",
      values_title: "Das ist unser Versprechen",
      values_li1: "<strong>Wenige Zimmer, viel Liebe:</strong> Kein Hotelflug, sondern ein persönlicher Urlaub.",
      values_li2: "<strong>Direkt am Wasser:</strong> Elbblick und frische Luft inklusive.",
      values_li3: "<strong>Ehrlich &amp; unkompliziert:</strong> Wir sagen, was wir haben – und was nicht.",
      zimmer_eyebrow: "Zimmer & Ausstattung",
      zimmer_h2: "Wohnen, das an Komfort gewinnt.",
      zimmer_lead: "Unsere Zimmer verbinden familiären Komfort mit Elbtraum. Du/WC, Sat-TV, Minibar und WLAN – dazu Frühstück, Handtücher und Bettwäsche.",
      equip_label: "Ausstattung",
      z_card_doppel: "Gemütlicher Doppelzimmer",
      z_doppel_text: "Zwei Betten, eigene Du/WC, Sat-TV, Minibar und WLAN. Frühstück inklusive – und mit Elbblick ab 66&nbsp;€.",
      z_card_einzel: "Komfortables Einzelzimmer",
      z_einzel_text: "Du/WC, Sat-TV, Minibar, WLAN und Frühstück inklusive. Perfekt für Alleinreisende oder Ruhesuchende.",
      z_card_fewo: "Ferienwohnung",
      z_fewo_text: "45&nbsp;m² Wohnfläche plus 15&nbsp;m² Balkon über dem Wasser. Ideal für längere Aufenthalte; bei weniger als 7 Nächten 30&nbsp;€ Endreinigung. Haustiere 3&nbsp;€/Nacht.",
      tag_breakfast: "Frühstück inklusive",
      tag_bath: "Du/WC",
      tag_wifi: "WLAN",
      tag_balcony: "Balkon",
      tag_parking: "Inkl. Parkplatz",
      preise_eyebrow: "Preise",
      preise_h2: "Wo Komfort auf die Elbe trifft.",
      preise_lead: "Die Preise pro Zimmer und Nacht inklusive Frühstück, Handtücher, Bettwäsche und MwSt. Die Beherbergungssteuer (6 %) kommt zusätzlich hinzu.",
      price_caption: "Übersicht der Preise",
      th_item: "Leistung",
      th_no_view: "Ohne Elbblick",
      th_view: "Mit Elbblick",
      row_single: "Einzelzimmer",
      row_double: "Doppelzimmer",
      row_double7: "Doppelzimmer <small>(ab 7 Nächten)</small>",
      row_apt: "Ferienwohnung",
      row_extra: "Aufbettung",
      price_from: "ab",
      row_pets: "Haustiere <small>(pro Nacht)</small>",
      lage_eyebrow: "Anfahrt & Kontakt",
      lage_h2: "Am Wasser, zu Fuß vom Elbufer.",
      lage_lead: "Direkt an der Elbe gelegen – mit dem Gefühl, der Stadt zu entfliehen, obwohl man ganz nah dran ist.",
      call_btn: "Schnell anrufen",
      email_btn: "E-Mail schreiben",
      map_title: "Karte: Pension Im Grünen an der Elbe, Pillnitzer Landstraße 174, 01326 Dresden",
      legal_impressum: "Impressum",
      legal_datenschutz: "Datenschutz",
      legal_tmg: "Angaben gemäß § 5 TMG",
      legal_privacy: "Informationen zur Verarbeitung personenbezogener Daten gemäß der DSGVO. Auf dieser Website werden grundsätzlich keine personenbezogenen Daten dauerhaft gespeichert.",
      legal_date: "Stand: Dezember 2026",
      footer_tagline: "Ein ruhiger Ort am Wasser – für Urlaub, Natur und Erholung in Sachsen.",
      footer_discover: "Entdecken",
      footer_contact: "Kontakt",
      footer_rights: "Pension Im Grünen an der Elbe",
      modal_close: "Foto schließen",
      modal_alt_suffix: "Foto der Unterkunft",
      photo_n: "Foto {n} von {total}"
    },
    en: {
      page_title: "Pension „Im Grünen an der Elbe“ – Rest on the Elbe | A holiday by the water",
      meta_description: "Pension Im Grünen an der Elbe: quiet, individually furnished rooms on the Elbe. Breakfast included, nature all around. Discover a holiday right on the river — rooms and rates.",
      og_title: "Pension „Im Grünen an der Elbe“ – Rest on the Elbe",
      og_locale: "en_GB",
      skip: "Skip to content",
      nav_label: "Main navigation",
      footer_nav_label: "Footer navigation",
      legal_nav_label: "Legal",
      menu_open: "Open menu",
      menu_close: "Close menu",
      nav_start: "Home",
      nav_ueber: "About",
      nav_zimmer: "Rooms",
      nav_preise: "Rates",
      nav_lage: "Location & contact",
      nav_cta: "Enquire about a room",
      hero_eyebrow: "A guesthouse on the Elbe",
      hero_h1: "Rest on the Elbe.",
      hero_lead: "Individually furnished rooms right on the water — with quiet, nature, and the Elbe at your door. A holiday made for switching off.",
      hero_cta_primary: "Explore the rooms",
      hero_cta_secondary: "See the rates",
      hero_meta: "Pillnitzer Landstraße 174, 01326 Dresden",
      hero_alt_1: "Pension Im Grünen an der Elbe – nature on the Elbe",
      hero_alt_2: "Pension Im Grünen an der Elbe – a quiet stretch of the river",
      hero_alt_3: "Pension Im Grünen an der Elbe – living area",
      hero_alt_4: "Pension Im Grünen an der Elbe – terrace by the Elbe",
      about_eyebrow: "About us",
      about_h2: "A quiet spot on the Elbe.",
      about_p1: "We are Pension Im Grünen an der Elbe — a small house by the water, built around one thing: well-earned rest.",
      about_p2: "Few rooms, personal care, and the Elbe right beside you. There is nothing you have to do — and that is the point.",
      values_title: "This is our promise",
      values_li1: "<strong>Few rooms, real care:</strong> Not a hotel rush, but a personal stay.",
      values_li2: "<strong>Right on the water:</strong> A view of the Elbe and fresh air included.",
      values_li3: "<strong>Honest and straightforward:</strong> We tell you what we have — and what we don’t.",
      zimmer_eyebrow: "Rooms & amenities",
      zimmer_h2: "Comfort that feels like home.",
      zimmer_lead: "Our rooms combine family comfort with a view of the Elbe. Shower and WC, satellite TV, minibar and Wi-Fi — plus breakfast, towels and bed linen.",
      equip_label: "Amenities",
      z_card_doppel: "Cosy double room",
      z_doppel_text: "Two beds, private shower and WC, satellite TV, minibar and Wi-Fi. Breakfast included — with a river view from €66.",
      z_card_einzel: "Comfortable single room",
      z_einzel_text: "Shower and WC, satellite TV, minibar, Wi-Fi and breakfast included. Ideal for solo travellers or anyone looking for quiet.",
      z_card_fewo: "Holiday apartment",
      z_fewo_text: "45&nbsp;m² of living space plus a 15&nbsp;m² balcony over the water. Ideal for longer stays; stays under 7 nights include a €30 final clean. Pets €3 per night.",
      tag_breakfast: "Breakfast included",
      tag_bath: "Shower/WC",
      tag_wifi: "Wi-Fi",
      tag_balcony: "Balcony",
      tag_parking: "Parking included",
      preise_eyebrow: "Rates",
      preise_h2: "Where comfort meets the Elbe.",
      preise_lead: "Rates are per room and night, including breakfast, towels, bed linen and VAT. The local visitor tax (6%) is added on top.",
      price_caption: "Rate overview",
      th_item: "Room",
      th_no_view: "Without river view",
      th_view: "With river view",
      row_single: "Single room",
      row_double: "Double room",
      row_double7: "Double room <small>(from 7 nights)</small>",
      row_apt: "Holiday apartment",
      row_extra: "Extra bed",
      price_from: "from",
      row_pets: "Pets <small>(per night)</small>",
      lage_eyebrow: "Getting here & contact",
      lage_h2: "By the water, a short walk from the bank.",
      lage_lead: "Right on the Elbe — with the feeling of leaving the city behind, even though it is close by.",
      call_btn: "Call now",
      email_btn: "Send an email",
      map_title: "Map: Pension Im Grünen an der Elbe, Pillnitzer Landstraße 174, 01326 Dresden",
      legal_impressum: "Imprint",
      legal_datenschutz: "Privacy",
      legal_tmg: "Information according to § 5 TMG",
      legal_privacy: "Information on the processing of personal data under the GDPR. This website does not permanently store personal data.",
      legal_date: "Updated: December 2026",
      footer_tagline: "A quiet place by the water — for holidays, nature and rest in Saxony.",
      footer_discover: "Discover",
      footer_contact: "Contact",
      footer_rights: "Pension Im Grünen an der Elbe",
      modal_close: "Close photo",
      modal_alt_suffix: "photo of the room",
      photo_n: "Photo {n} of {total}"
    },
    ru: {
      page_title: "Pension „Im Grünen an der Elbe“ – Отдых на Эльбе",
      meta_description: "Pension Im Grünen an der Elbe: тихие номера с индивидуальной обстановкой на берегу Эльбы. Завтрак включён, вокруг природа. Отдых прямо у воды — номера и цены.",
      og_title: "Pension „Im Grünen an der Elbe“ – Отдых на Эльбе",
      og_locale: "ru_RU",
      skip: "Перейти к содержанию",
      nav_label: "Основная навигация",
      footer_nav_label: "Навигация в подвале",
      legal_nav_label: "Правовая информация",
      menu_open: "Открыть меню",
      menu_close: "Закрыть меню",
      nav_start: "Главная",
      nav_ueber: "О нас",
      nav_zimmer: "Номера",
      nav_preise: "Цены",
      nav_lage: "Как добраться",
      nav_cta: "Запросить номер",
      hero_eyebrow: "Пансион на Эльбе",
      hero_h1: "Отдых на Эльбе.",
      hero_lead: "Номера с индивидуальной обстановкой прямо у воды — тишина, природа и Эльба у порога. Отпуск, в котором можно выдохнуть.",
      hero_cta_primary: "Смотреть номера",
      hero_cta_secondary: "Смотреть цены",
      hero_meta: "Pillnitzer Landstraße 174, 01326 Dresden",
      hero_alt_1: "Pension Im Grünen an der Elbe – природа на Эльбе",
      hero_alt_2: "Pension Im Grünen an der Elbe – тихий берег Эльбы",
      hero_alt_3: "Pension Im Grünen an der Elbe – жилая зона",
      hero_alt_4: "Pension Im Grünen an der Elbe – терраса у Эльбы",
      about_eyebrow: "О нас",
      about_h2: "Тихий уголок на берегу Эльбы.",
      about_p1: "Мы — Pension Im Grünen an der Elbe: небольшой дом у воды, где всё сводится к одному — заслуженному отдыху.",
      about_p2: "Немного номеров, личное внимание и Эльба совсем рядом. Здесь ничего не нужно успевать — и так задумано.",
      values_title: "Наше обещание",
      values_li1: "<strong>Мало номеров, много заботы:</strong> не гостиничная суета, а личный отпуск.",
      values_li2: "<strong>Прямо у воды:</strong> вид на Эльбу и свежий воздух включены.",
      values_li3: "<strong>Честно и просто:</strong> мы говорим, что у нас есть — и чего нет.",
      zimmer_eyebrow: "Номера и удобства",
      zimmer_h2: "Жильё, в котором уют на первом месте.",
      zimmer_lead: "В номерах домашний комфорт и вид на Эльбу. Душ и туалет, спутниковое ТВ, мини-бар и Wi‑Fi — плюс завтрак, полотенца и постельное бельё.",
      equip_label: "Удобства",
      z_card_doppel: "Уютный двухместный номер",
      z_doppel_text: "Две кровати, свой душ и туалет, спутниковое ТВ, мини-бар и Wi‑Fi. Завтрак включён — с видом на Эльбу от 66&nbsp;€.",
      z_card_einzel: "Комфортный одноместный номер",
      z_einzel_text: "Душ и туалет, спутниковое ТВ, мини-бар, Wi‑Fi и завтрак включены. Для тех, кто путешествует один или ищет тишину.",
      z_card_fewo: "Апартаменты",
      z_fewo_text: "45&nbsp;м² жилой площади и балкон 15&nbsp;м² над водой. Удобно для долгого проживания; при сроке меньше 7 ночей — финальная уборка 30&nbsp;€. Животные — 3&nbsp;€ за ночь.",
      tag_breakfast: "Завтрак включён",
      tag_bath: "Душ/туалет",
      tag_wifi: "Wi‑Fi",
      tag_balcony: "Балкон",
      tag_parking: "Парковка включена",
      preise_eyebrow: "Цены",
      preise_h2: "Где комфорт встречается с Эльбой.",
      preise_lead: "Цены за номер и ночь, включая завтрак, полотенца, постельное бельё и НДС. Туристический сбор (6 %) оплачивается дополнительно.",
      price_caption: "Обзор цен",
      th_item: "Размещение",
      th_no_view: "Без вида на Эльбу",
      th_view: "С видом на Эльбу",
      row_single: "Одноместный номер",
      row_double: "Двухместный номер",
      row_double7: "Двухместный номер <small>(от 7 ночей)</small>",
      row_apt: "Апартаменты",
      row_extra: "Дополнительное место",
      price_from: "от",
      row_pets: "Животные <small>(за ночь)</small>",
      lage_eyebrow: "Как добраться и контакт",
      lage_h2: "У воды, в нескольких шагах от берега.",
      lage_lead: "Прямо на Эльбе — с ощущением, что город остался позади, хотя он совсем близко.",
      call_btn: "Позвонить",
      email_btn: "Написать письмо",
      map_title: "Карта: Pension Im Grünen an der Elbe, Pillnitzer Landstraße 174, 01326 Dresden",
      legal_impressum: "Выходные данные",
      legal_datenschutz: "Конфиденциальность",
      legal_tmg: "Сведения согласно § 5 TMG",
      legal_privacy: "Информация об обработке персональных данных согласно GDPR. На этом сайте персональные данные, как правило, постоянно не хранятся.",
      legal_date: "Актуально: декабрь 2026",
      footer_tagline: "Тихое место у воды — для отпуска, природы и отдыха в Саксонии.",
      footer_discover: "Разделы",
      footer_contact: "Контакт",
      footer_rights: "Pension Im Grünen an der Elbe",
      modal_close: "Закрыть фото",
      modal_alt_suffix: "фото номера",
      photo_n: "Фото {n} из {total}"
    },
    zh: {
      page_title: "Pension „Im Grünen an der Elbe“ – 易北河畔的休息",
      meta_description: "Pension Im Grünen an der Elbe：易北河畔安静、独立布置的客房。含早餐，四周是自然。就在水边度假——客房与价格。",
      og_title: "Pension „Im Grünen an der Elbe“ – 易北河畔的休息",
      og_locale: "zh_CN",
      skip: "跳到正文",
      nav_label: "主导航",
      footer_nav_label: "页脚导航",
      legal_nav_label: "法律信息",
      menu_open: "打开菜单",
      menu_close: "关闭菜单",
      nav_start: "首页",
      nav_ueber: "关于我们",
      nav_zimmer: "客房",
      nav_preise: "价格",
      nav_lage: "位置与联系",
      nav_cta: "咨询客房",
      hero_eyebrow: "易北河畔的旅馆",
      hero_h1: "在易北河畔休息。",
      hero_lead: "临水而居的独立客房——安静、自然，易北河就在门外。这是一次可以真正放松的假期。",
      hero_cta_primary: "查看客房",
      hero_cta_secondary: "查看价格",
      hero_meta: "Pillnitzer Landstraße 174, 01326 Dresden",
      hero_alt_1: "Pension Im Grünen an der Elbe – 易北河畔的自然",
      hero_alt_2: "Pension Im Grünen an der Elbe – 安静的河岸",
      hero_alt_3: "Pension Im Grünen an der Elbe – 起居空间",
      hero_alt_4: "Pension Im Grünen an der Elbe – 易北河畔的露台",
      about_eyebrow: "关于我们",
      about_h2: "易北河畔的一处安静所在。",
      about_p1: "我们是 Pension Im Grünen an der Elbe——一栋临水的小房子，只为一件事：好好休息。",
      about_p2: "客房不多，照料周到，易北河近在咫尺。这里不必忙着做什么——这正是我们想要的。",
      values_title: "我们的承诺",
      values_li1: "<strong>客房少，心意多：</strong>不是匆忙的酒店，而是亲自照料的假期。",
      values_li2: "<strong>就在水边：</strong>易北河景与新鲜空气都包含在内。",
      values_li3: "<strong>坦诚、简单：</strong>我们会告诉您有什么，也告诉您没有什么。",
      zimmer_eyebrow: "客房与设施",
      zimmer_h2: "住得舒适，才算回家。",
      zimmer_lead: "客房把家的舒适和易北河的景色放在一起。淋浴与卫生间、卫星电视、迷你吧和无线网络，另含早餐、毛巾和床品。",
      equip_label: "设施",
      z_card_doppel: "舒适双人房",
      z_doppel_text: "两张床、独立淋浴与卫生间、卫星电视、迷你吧和无线网络。含早餐；带河景从 66&nbsp;欧元起。",
      z_card_einzel: "舒适单人房",
      z_einzel_text: "淋浴与卫生间、卫星电视、迷你吧、无线网络，含早餐。适合独自出行或想安静住下的客人。",
      z_card_fewo: "度假公寓",
      z_fewo_text: "居住面积 45&nbsp;平方米，另有 15&nbsp;平方米的阳台临水。适合较长住宿；不足 7 晚加收 30&nbsp;欧元退房清洁费。宠物每晚 3&nbsp;欧元。",
      tag_breakfast: "含早餐",
      tag_bath: "淋浴/卫生间",
      tag_wifi: "无线网络",
      tag_balcony: "阳台",
      tag_parking: "含停车位",
      preise_eyebrow: "价格",
      preise_h2: "舒适与易北河相遇的地方。",
      preise_lead: "价格按客房和每晚计算，含早餐、毛巾、床品和增值税。住宿税（6%）另行收取。",
      price_caption: "价格一览",
      th_item: "房型",
      th_no_view: "无河景",
      th_view: "有河景",
      row_single: "单人房",
      row_double: "双人房",
      row_double7: "双人房 <small>（7 晚起）</small>",
      row_apt: "度假公寓",
      row_extra: "加床",
      price_from: "从",
      row_pets: "宠物 <small>（每晚）</small>",
      lage_eyebrow: "交通与联系",
      lage_h2: "临水而居，步行即到河岸。",
      lage_lead: "就在易北河边——仿佛已经离开城市，其实城市近在身旁。",
      call_btn: "立即致电",
      email_btn: "发送邮件",
      map_title: "地图：Pension Im Grünen an der Elbe，Pillnitzer Landstraße 174，01326 Dresden",
      legal_impressum: "法律声明",
      legal_datenschutz: "隐私",
      legal_tmg: "依据《德国电信媒体法》第 5 条的信息",
      legal_privacy: "根据《通用数据保护条例》说明个人数据处理情况。本网站原则上不长期保存个人数据。",
      legal_date: "更新日期：2026 年 12 月",
      footer_tagline: "水边的安静之处——在萨克森度过假期、亲近自然、好好休息。",
      footer_discover: "浏览",
      footer_contact: "联系",
      footer_rights: "Pension Im Grünen an der Elbe",
      modal_close: "关闭照片",
      modal_alt_suffix: "客房照片",
      photo_n: "照片 {n} / {total}"
    }
  };

  function t(key) {
    const dict = i18n[currentLang] || i18n.de;
    return dict[key] || "";
  }

  function tf(key, vars) {
    return t(key).replace(/\{(\w+)\}/g, function (_, name) {
      return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : "";
    });
  }

  const applyI18n = function (lang) {
    const dict = i18n[lang] || i18n.de;
    currentLang = i18n[lang] ? lang : "de";
    document.documentElement.lang = currentLang;
    document.title = dict.page_title || document.title;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      const value = dict[key];
      if (typeof value === "string") el.innerHTML = value;
    });

    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      const value = dict[el.getAttribute("data-i18n-alt")];
      if (typeof value === "string") el.setAttribute("alt", value);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      const value = dict[el.getAttribute("data-i18n-aria")];
      if (typeof value === "string") el.setAttribute("aria-label", value);
    });

    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      const value = dict[el.getAttribute("data-i18n-title")];
      if (typeof value === "string") el.setAttribute("title", value);
    });

    document.querySelectorAll(".card").forEach(function (card) {
      const titleEl = card.querySelector(".card__title");
      if (titleEl) card.dataset.title = titleEl.textContent;
    });

    if (modal && !modal.hidden && modalTitle.textContent) {
      const openCard = document.querySelector(".card.is-open");
      if (openCard) {
        modalTitle.textContent = openCard.dataset.title;
        modalImg.alt = openCard.dataset.title + " – " + t("modal_alt_suffix");
      }
      renderModalGallery();
    }

    const menuOpen = header.classList.contains("is-menu-open");
    navToggle.setAttribute("aria-label", menuOpen ? t("menu_close") : t("menu_open"));

    const desc = document.querySelector('meta[name="description"]');
    if (desc && dict.meta_description) desc.setAttribute("content", dict.meta_description);
    const og = document.querySelector('meta[property="og:title"]');
    if (og && dict.og_title) og.setAttribute("content", dict.og_title);
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale && dict.og_locale) ogLocale.setAttribute("content", dict.og_locale);

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      const active = btn.getAttribute("data-lang") === currentLang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  };

  const langButtons = Array.prototype.slice.call(document.querySelectorAll(".lang-btn"));
  langButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const lang = btn.getAttribute("data-lang");
      if (!i18n[lang]) return;
      applyI18n(lang);
      try { window.localStorage.setItem("site-lang", lang); } catch (e) {}
    });
  });

  let startLang = "de";
  try {
    const savedLang = window.localStorage.getItem("site-lang");
    if (savedLang && i18n[savedLang]) startLang = savedLang;
  } catch (e) {}
  applyI18n(startLang);

  /* ---------- Footer Year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
