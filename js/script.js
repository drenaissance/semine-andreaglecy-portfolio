"use strict";
const DATA_URL = "./data/portfolio.json";
const $ = (selector) => document.querySelector(selector);

/* Safe element builder: text goes in through textContent, never innerHTML. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.entries(props).forEach(([key, value]) => {
    if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  });
  node.append(...children);
  return node;
}

/* A link; web links open in a new tab. */
function link(url, text, className = "") {
  const a = el("a", { href: url, text, class: className });
  if (url.startsWith("http")) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}

const list = (items, className) =>
  el("ul", { class: className }, ...items.map((item) => el("li", { text: item })));

/* ---------- Render functions (one per section) ---------- */
const pad = (n) => String(n + 1).padStart(2, "0");
const projectCategories = (project) => project.categories || [project.category].filter(Boolean);

function renderHero(info) {
  document.title = info.siteTitle;
  $("#brand-mark").textContent = info.shortName.split(" ").map((w) => w[0]).join("");
  $("#brand-name").textContent = info.shortName;
  $("#brand-caption").textContent = info.heroCardCaption;
  $("#hero-copy").append(
    el("p", { class: "eyebrow", text: info.tagline }),
    el("h1", { class: "hero-title display", text: `${info.heroHeading.prefix} ` },
      el("span", { class: "hero-title-accent", text: info.heroHeading.highlight })),
    el("p", { class: "hero-intro", text: info.introduction }),
    el("div", { class: "hero-actions" },
      link(info.ctaLink, info.ctaText, "button button-primary"),
      el("span", { class: "hero-note", text: info.heroNote })));

  const notes = info.floatingNotes.map((note, i) =>
    el("div", { class: `floating-note floating-note-${i % 2 ? "bottom" : "top"}` },
      el("span", { text: note.symbol, "aria-hidden": "true" }),
      el("div", {}, el("b", { text: note.title }), el("small", { text: note.description }))));
  $("#hero-art").append(
    el("span", { class: "hero-side-note", text: info.heroSideNote }),
    el("figure", { class: "portrait-card" },
      el("img", { class: "profile-image", src: info.image, alt: info.imageAlt, width: "600", height: "640" }),
      el("figcaption", { class: "portrait-caption" },
        el("div", {}, el("span", { class: "portrait-name", text: info.shortName }), el("small", { text: info.heroCardCaption })))),
    ...notes);
}

function renderRibbon(words) {
  const group = () => el("div", { class: "ribbon-items" },
    ...words.map((word) => el("span", { text: word }, el("i", { text: "✳", "aria-hidden": "true" }))));
  const copy = group(); // duplicate makes the loop seamless
  copy.setAttribute("aria-hidden", "true");
  $("#ribbon").append(el("div", { class: "ribbon-track" }, group(), copy));
}

function renderAbout(info) {
  const formattedText = (text) => text.split(/(\*\*[^*]+\*\*)/g).map((part) =>
    part.startsWith("**") && part.endsWith("**")
      ? el("strong", { text: part.slice(2, -2) })
      : document.createTextNode(part));
  $("#about-copy").append(
    el("div", { class: "about-lead" },
      el("h3", { class: "display" }, el("strong", { text: info.about.headline })),
      el("p", {}, ...formattedText(info.about.introduction))),
    el("div", { class: "about-aiming" },
      el("h3", { class: "display", text: info.about.aimingFor.title }),
      el("p", {}, ...formattedText(info.about.aimingFor.description))));
}

function renderSkills(skills) {
  skills.forEach((group) => $("#skills-list").append(
    el("article", { class: "skill-card" },
      el("h3", { class: "skill-title display", text: group.category }),
      list(group.items, "skill-items"))));
}

function renderProjects(projects, ui) {
  $("#project-list").replaceChildren(...projects.map((p, i) => {
    const tags = list(p.technologies, "project-tags");
    tags.querySelectorAll("li").forEach((li) => li.classList.add("project-tag"));
    return el("article", { class: "project-card" },
      el("img", { class: "project-image", src: p.image, alt: p.imageAlt || p.title, loading: "lazy" }),
      el("div", { class: "project-content" },
        el("div", { class: "project-meta" },
          el("span", { class: "project-number", text: pad(i) }),
          el("span", { class: "project-category", text: projectCategories(p).join(" / ") })),
        el("h3", { class: "project-title display", text: p.title }),
        el("p", { class: "project-description", text: p.description }),
        tags,
        link(p.link, p.linkLabel || ui.projects.defaultLinkLabel, "text-link project-link")));
  }));
  const countTemplate = projects.length === 1 ? ui.projects.countSingular : ui.projects.countPlural;
  $("#count").textContent = countTemplate.replace("{count}", projects.length);
  $("#empty").hidden = projects.length > 0;
}

/* Feature 2: category filter (built from the JSON) plus text search. */
function setupFilters(projects, ui) {
  let selected = ui.projects.allCategoriesLabel;
  const search = $("#search");
  const update = () => {
    const query = search.value.trim().toLowerCase();
    renderProjects(projects.filter((p) =>
      (selected === ui.projects.allCategoriesLabel || projectCategories(p).includes(selected)) &&
      [p.title, p.description, ...p.technologies].join(" ").toLowerCase().includes(query)), ui);
  };
  const categories = [ui.projects.allCategoriesLabel, ...new Set(projects.flatMap(projectCategories))];
  categories.forEach((category) => {
    const button = el("button", { type: "button", class: "filter-button", text: category, "aria-pressed": category === selected });
    button.addEventListener("click", () => {
      selected = category;
      $("#filters").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === button));
      update();
    });
    $("#filters").append(button);
  });
  search.addEventListener("input", update);
  update();
}

function renderEducation(records) {
  records.forEach((r) => $("#education-list").append(
    el("article", { class: "education-item" },
      el("div", { class: "education-detail" },
        el("h3", { class: "education-institution display", text: r.institution }),
        el("p", { class: "education-program", text: r.program }),
        el("p", { class: "education-description", text: r.description })),
      el("span", { class: "education-dates", text: r.dates || "" }))));
}

function renderContact(contact, socials, ui) {
  const status = el("p", { class: "copy-status", role: "status" });
  const copy = el("button", { type: "button", class: "button button-secondary", text: ui.copyEmail.buttonLabel });
  // Feature 5b: copy the email, with feedback that screen readers announce.
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      status.textContent = ui.copyEmail.successMessage;
    } catch {
      status.textContent = ui.copyEmail.failureMessage;
    }
  });
  $("#contact-copy").textContent = contact.message;
  $("#contact-actions").append(
    link(`mailto:${contact.email}`, contact.email, "button button-primary"),
    copy, status,
    el("ul", { class: "social-links" },
      ...socials.map((s) => el("li", {}, link(s.url, `${s.name}: ${s.username}`, "text-link")))));
}

function renderInterface(ui) {
  const nav = $("#nav");
  nav.setAttribute("aria-label", ui.navigationLabel);
  nav.replaceChildren(...ui.navigation.map((item) => link(item.href, item.label, "nav-link")));
  $("#menu-btn").append(document.createTextNode(` ${ui.menuLabel}`));

  Object.entries(ui.sectionTitles).forEach(([section, title]) => {
    $(`#${section}-title`).textContent = title;
  });

  $("#loading").textContent = ui.loadingMessage;
  $("#filters").setAttribute("aria-label", ui.projects.filterLabel);
  $("#search-label").textContent = ui.projects.searchLabel;
  $("#search").placeholder = ui.projects.searchPlaceholder;
  $("#empty").textContent = ui.projects.emptyMessage;
  $("#to-top").setAttribute("aria-label", ui.backToTopLabel);
  $("#to-top").textContent = ui.backToTopIcon;
}

function renderFooter(footer) {
  $("#footer").append(el("p", { text: footer.statement }), el("p", { text: footer.copyright }));
}

/* ---------- Interactive features ---------- */
/* Feature 1: mobile menu */
function setupMenu() {
  const button = $("#menu-btn");
  const nav = $("#nav");
  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", open);
  };
  button.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); button.focus(); }
  });
}

/* Feature 3: scroll-spy. The observer watches a thin band near mid-screen. */
function setupScrollSpy() {
  const links = [...document.querySelectorAll("#nav a")];
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
      links.forEach((a) => {
        const active = a.hash === `#${entry.target.id}`;
        if (active) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("main section").forEach((s) => observer.observe(s));
}

/* Feature 4: theme switcher, remembered in localStorage */
function setupTheme(themeUi) {
  const button = $("#theme-btn");
  const apply = (theme) => {
    document.documentElement.dataset.theme = theme;
    button.textContent = theme === "dark" ? themeUi.darkIcon : themeUi.lightIcon;
    button.setAttribute("aria-label", theme === "dark" ? themeUi.switchToLightLabel : themeUi.switchToDarkLabel);
  };
  let saved = "dark";
  try { saved = localStorage.getItem("theme") || "dark"; } catch { /* storage blocked */ }
  apply(saved);
  button.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem("theme", next); } catch { /* storage blocked */ }
  });
}

/* Feature 5a: back to top, plus the scroll progress bar */
function setupBackToTop() {
  const button = $("#to-top");
  window.addEventListener("scroll", () => {
    const visible = window.scrollY > 500;
    button.classList.toggle("is-visible", visible);
    button.tabIndex = visible ? 0 : -1;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    document.documentElement.style.setProperty("--scroll-progress", `${max > 0 ? (window.scrollY / max) * 100 : 0}%`);
  }, { passive: true });
  button.addEventListener("click", () => window.scrollTo({ top: 0 }));
}

/* ---------- Load the data ---------- */
async function loadPortfolio() {
  const loading = $("#loading");
  let ui;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    ui = data.ui;

    renderInterface(ui);
    setupTheme(ui.theme);
    setupMenu();
    setupBackToTop();
    renderHero(data.personalInfo);
    renderRibbon(data.personalInfo.ribbonWords);
    renderAbout(data.personalInfo);
    renderSkills(data.skills);
    setupFilters(data.projects, ui);
    renderEducation(data.education);
    renderContact(data.contact, data.socialLinks, ui);
    renderFooter(data.footer);

    $("#main").hidden = false;
    setupScrollSpy();
    // Content did not exist at page load, so jump to any #section now.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch (error) {
    const box = $("#error");
    console.error("Portfolio failed to load:", error);
    box.textContent = ui ? `${ui.loadErrorPrefix} ${error.message}` : error.message;
    box.hidden = false;
  } finally {
    loading.hidden = true;
  }
}

loadPortfolio();
