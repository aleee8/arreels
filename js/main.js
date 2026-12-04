/* ARreels portfolio: loads content/*.json (edited online in Pages CMS) and renders the page in English or Arabic.
   You shouldn't need to edit this file. */
(() => {
  const FILES = ["contact", "hero", "reels", "services", "clients", "process", "reviews", "about", "wording"];

  Promise.all(FILES.map((f) =>
    fetch(`content/${f}.json`, { cache: "no-cache" }).then((r) => {
      if (!r.ok) throw new Error(`content/${f}.json → HTTP ${r.status}`);
      return r.json();
    })
  ))
    .then(([contact, hero, reels, services, clients, process, reviews, about, wording]) =>
      start({ ...contact, ...hero, reels, services, clients, process, reviews, about, wording }))
    .catch((err) => {
      console.error("Couldn't load the website content.", err,
        "\nIf you opened index.html straight from your computer, browsers block this. Preview it through a local server or the live site.");
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
    });

  function start(S) {
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
    const esc = (v = "") => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const pad = (n) => String(n).padStart(2, "0");
    const list = (v) => (Array.isArray(v) ? v : []);
    // media paths from the CMS look like "/assets/videos/x.mp4"; make them relative so the site works in any folder
    const asset = (p) => (!p ? "" : /^(https?:)?\/\//.test(p) ? p : String(p).replace(/^\/+/, ""));
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canHover = matchMedia("(hover: hover)").matches;

    const reels = list(S.reels), services = list(S.services), clients = list(S.clients);
    const process = list(S.process), reviews = list(S.reviews), stats = list(S.stats);
    const about = S.about || {}, bts = list(about.bts), W = S.wording || {};

    const ICON = {
      play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
      wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8.5c0 3.6 2.9 6.5 6.5 6.5l.8-1.6-1.9-.9-.8.8a4.6 4.6 0 0 1-2.4-2.4l.8-.8-.9-1.9z" fill="currentColor"/></svg>',
      ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor"/></svg>',
      mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
      pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    };
    const PALETTES = [
      ["#ff3b30", "#4a0d1f"], ["#ffb547", "#6b240c"], ["#5b8cff", "#121838"], ["#2fd3a0", "#0b3530"],
      ["#c86bff", "#250d40"], ["#ff6fa8", "#3d0f28"], ["#ffd84d", "#4a3208"], ["#4fd1ff", "#0b2a3d"],
    ];

    // Instagram: accepts "ar.reels1", "@ar.reels1" or a full profile link
    const igFrom = (v) => {
      const user = String(v || "").trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@+/, "").replace(/[/?#].*$/, "");
      return user ? { handle: "@" + user, url: `https://www.instagram.com/${user}/` } : null;
    };
    const IG = igFrom(S.instagram), IG2 = igFrom(S.instagramPersonal);
    const waNumber = String(S.whatsappNumber || "").replace(/\D/g, "");

    /* ---------- language ---------- */
    const LANGS = ["en", "ar"];
    const STORE_KEY = "arreels-lang";
    let lang = new URLSearchParams(location.search).get("lang");
    if (!LANGS.includes(lang)) { try { lang = localStorage.getItem(STORE_KEY); } catch (e) { /* private mode */ } }
    if (!LANGS.includes(lang)) {
      lang = LANGS.includes(S.defaultLanguage) ? S.defaultLanguage
        : (navigator.language || "").toLowerCase().startsWith("ar") ? "ar" : "en";
    }

    // t(): pick the current language from { en, ar }; plain values pass through
    const t = (v) => (v != null && typeof v === "object" && !Array.isArray(v) ? (v[lang] || v.en || "") : (v ?? ""));
    const ui = (key) => t(W[key]);
    const catKey = (r) => String((r.category && (r.category.en || r.category.ar)) || r.category || "").trim();
    const waLink = () => waNumber
      ? `https://wa.me/${waNumber}?text=${encodeURIComponent(t(S.whatsappMessage))}`
      : (IG ? IG.url : "#contact");
    const showSection = (sel, on) => { const el = $(sel); if (el) el.hidden = !on; };

    /* ---------- reveal on scroll ---------- */
    const io = !reduceMotion && "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" })
      : null;
    const watchReveals = () => $$(".reveal:not(.in)").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

    /* ---------- render everything that depends on language ---------- */
    const grid = $("#reelGrid");
    const filters = $("#filters");

    function render() {
      const html = document.documentElement;
      html.lang = lang;
      html.dir = lang === "ar" ? "rtl" : "ltr";
      if (ui("pageTitle")) document.title = ui("pageTitle");
      if (ui("metaDescription")) $('meta[name="description"]').setAttribute("content", ui("metaDescription"));

      $$("[data-i18n]").forEach((el) => { const v = ui(el.dataset.i18n); if (v) el.textContent = v; });
      $$("[data-i18n-html]").forEach((el) => { const v = ui(el.dataset.i18nHtml); if (v) el.innerHTML = v; });
      $$("[data-text]").forEach((el) => { el.textContent = t(S[el.dataset.text]); });

      const links = { whatsapp: waLink(), instagram: IG ? IG.url : "#contact", email: S.email ? `mailto:${S.email}` : "#contact" };
      $$("[data-href]").forEach((a) => {
        a.href = links[a.dataset.href] || "#";
        if (/^https?:/.test(a.href)) { a.target = "_blank"; a.rel = "noopener"; } else { a.removeAttribute("target"); }
      });

      const toggle = $("#langToggle");
      const other = lang === "ar" ? "en" : "ar";
      toggle.textContent = other === "ar" ? "عربي" : "EN";
      toggle.lang = other;
      toggle.setAttribute("aria-label", ui("switchTo") || (other === "ar" ? "Switch to Arabic" : "Switch to English"));

      // hero badge
      const badge = $("#heroBadge");
      const hasBadge = !!(S.heroBadge && S.heroBadge.value);
      badge.classList.toggle("hide", !hasBadge);
      if (hasBadge) {
        badge.querySelector("strong").textContent = S.heroBadge.value;
        badge.querySelector("span").textContent = t(S.heroBadge.label);
      }

      // stats
      showSection(".stats", stats.length > 0);
      $(".stats-grid").style.setProperty("--cols", Math.min(Math.max(stats.length, 1), 4));
      $("#stats").innerHTML = stats
        .map((s, i) => `<div class="stat reveal" style="--d:${i * 0.08}s"><strong dir="ltr">${esc(s.value)}</strong><span>${esc(t(s.label))}</span></div>`)
        .join("");

      // reels
      showSection("#work", reels.length > 0);
      grid.innerHTML = reels.map((r, i) => {
        const [a, b] = PALETTES[i % PALETTES.length];
        const video = asset(r.video), cover = asset(r.cover);
        const media = video
          ? `<video muted loop playsinline preload="metadata"${cover ? ` poster="${esc(cover)}"` : ""} src="${esc(video)}${cover ? "" : "#t=0.1"}"></video>`
          : cover
            ? `<img src="${esc(cover)}" alt="" loading="lazy">`
            : `<span class="reel-ph" style="--a:${a};--b:${b}"><span class="reel-ph-word">${esc(t(r.category).split(" ")[0])}</span></span>`;
        return `<button class="reel-card reveal" style="--d:${(i % 4) * 0.07}s" data-i="${i}" data-cat="${esc(catKey(r))}" aria-label="${esc(t(r.title))}">
          ${media}
          <span class="reel-play">${ICON.play}</span>
          <span class="reel-meta">
            <span class="reel-cat">${esc(t(r.category))}</span>
            <span class="reel-title">${esc(t(r.title))}</span>
            <span class="reel-client">${esc(t(r.client))}</span>
          </span>
        </button>`;
      }).join("");

      if (canHover) {
        $$(".reel-card", grid).forEach((card) => {
          const v = $("video", card);
          if (!v) return;
          card.addEventListener("mouseenter", () => v.play().catch(() => {}));
          card.addEventListener("mouseleave", () => v.pause());
        });
      }

      // filters: one button per category used by the reels (reset to "All")
      const cats = [];
      reels.forEach((r) => { const k = catKey(r); if (k && !cats.some((c) => c.key === k)) cats.push({ key: k, label: t(r.category) }); });
      filters.hidden = cats.length < 2;
      filters.innerHTML = [{ key: "All", label: ui("filterAll") || "All" }, ...cats]
        .map((c, i) => `<button class="chip" aria-pressed="${i === 0}" data-cat="${esc(c.key)}">${esc(c.label)}</button>`)
        .join("");

      // clients marquee
      showSection(".clients", clients.length > 0);
      const clientHTML = clients
        .map((c) => `<span class="client">${c.logo ? `<img src="${esc(asset(c.logo))}" alt="${esc(t(c.name))}">` : esc(t(c.name))}</span>`)
        .join("");
      $("#marquee").innerHTML = `<div style="display:flex">${clientHTML}</div><div style="display:flex" aria-hidden="true">${clientHTML}</div>`;

      // services
      showSection("#services", services.length > 0);
      $("#services-grid").innerHTML = services.map((s, i) => `
        <article class="service reveal${s.featured ? " featured" : ""}" style="--d:${i * 0.08}s">
          ${s.featured ? `<span class="badge">${esc(ui("mostPopular"))}</span>` : ""}
          <h3>${esc(t(s.name))}</h3>
          <p class="price">${esc(t(s.price))}</p>
          <p>${esc(t(s.desc))}</p>
          <ul>${list(t(s.features)).filter(Boolean).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
          <a class="btn ${s.featured ? "btn-accent" : "btn-ghost"}" href="${esc(waLink())}"${/^https?:/.test(waLink()) ? ' target="_blank" rel="noopener"' : ""}>${esc(ui("askAbout"))}</a>
        </article>`).join("");

      // process
      showSection('[aria-labelledby="process-title"]', process.length > 0);
      $("#process").innerHTML = process.map((p, i) => `
        <div class="step reveal" style="--d:${i * 0.08}s">
          <span class="step-num">${pad(i + 1)}</span>
          <h3>${esc(t(p.title))}</h3>
          <p>${esc(t(p.text))}</p>
        </div>`).join("");

      // reviews
      const initials = (name) => name.replace(/[[\]]/g, "").split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
      showSection('[aria-labelledby="quotes-title"]', reviews.length > 0);
      $("#quotes").innerHTML = reviews.map((q, i) => `
        <figure class="quote reveal" style="--d:${i * 0.08}s">
          <blockquote>${esc(t(q.quote))}</blockquote>
          <figcaption>
            <span class="avatar">${esc(initials(t(q.name)))}</span>
            <span><strong>${esc(t(q.name))}</strong><span>${esc(t(q.business))}</span></span>
          </figcaption>
        </figure>`).join("");

      // about (blank line = new paragraph)
      $("#aboutBody").innerHTML = String(t(about.text)).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
        .map((p) => `<p>${esc(p)}</p>`).join("");
      if (about.photo) $("#aboutPhoto").innerHTML = `<img src="${esc(asset(about.photo))}" alt="${esc(t(S.ownerName))}" loading="lazy">`;
      $(".bts-label").hidden = $("#bts").hidden = bts.length === 0;
      $("#bts").innerHTML = bts
        .map((b) => `<div class="bts-item">${b.photo ? `<img src="${esc(asset(b.photo))}" alt="" loading="lazy">` : "BTS"}</div>`)
        .join("");

      // contact list
      const contact = [
        waNumber && { href: waLink(), icon: ICON.wa, label: "+" + waNumber, ltr: true },
        IG && { href: IG.url, icon: ICON.ig, label: IG.handle, ltr: true },
        IG2 && { href: IG2.url, icon: ICON.ig, label: IG2.handle, ltr: true },
        S.email && { href: `mailto:${S.email}`, icon: ICON.mail, label: S.email, ltr: true },
        t(S.location) && { icon: ICON.pin, label: t(S.location) },
      ].filter(Boolean);
      $("#contactList").innerHTML = contact.map((c) => {
        const label = `<span${c.ltr ? ' dir="ltr"' : ""}>${esc(c.label)}</span>`;
        return c.href
          ? `<li><a href="${esc(c.href)}"${c.href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${c.icon}${label}</a></li>`
          : `<li><span class="contact-item">${c.icon}${label}</span></li>`;
      }).join("");

      watchReveals();
    }

    render();
    $("#year").textContent = new Date().getFullYear();

    /* ---------- language toggle ---------- */
    $("#langToggle").addEventListener("click", () => {
      lang = lang === "ar" ? "en" : "ar";
      try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* ignore */ }
      const url = new URL(location.href);
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url);
      render();
    });

    /* ---------- filters ---------- */
    filters.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      $$(".chip", filters).forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      const cat = chip.dataset.cat;
      $$(".reel-card", grid).forEach((card) => card.classList.toggle("is-hidden", cat !== "All" && card.dataset.cat !== cat));
    });

    /* ---------- hero showreel + timecode ---------- */
    const heroVideo = $("#heroVideo") || document.createElement("video");
    if (S.showreel && heroVideo.isConnected) {
      heroVideo.addEventListener("loadeddata", () => { heroVideo.classList.add("ready"); heroVideo.play().catch(() => {}); });
      heroVideo.addEventListener("error", () => heroVideo.remove());
      heroVideo.src = asset(S.showreel);
    } else heroVideo.remove();

    const tc = $("#timecode");
    const t0 = performance.now();
    const tick = (now) => {
      const s = heroVideo.isConnected && heroVideo.classList.contains("ready") ? heroVideo.currentTime : (now - t0) / 1000;
      tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(Math.floor(s) % 60)}:${pad(Math.floor((s % 1) * 30))}`;
      requestAnimationFrame(tick);
    };
    if (!reduceMotion) requestAnimationFrame(tick);

    /* ---------- lightbox ---------- */
    const lb = $("#lightbox"), stage = $("#lbStage"), caption = $("#lbCaption");
    grid.addEventListener("click", (e) => {
      const card = e.target.closest(".reel-card");
      if (!card) return;
      const i = +card.dataset.i, r = reels[i];
      const [a, b] = PALETTES[i % PALETTES.length];
      const video = asset(r.video), cover = asset(r.cover);
      $$("video", grid).forEach((v) => v.pause());
      stage.innerHTML = video
        ? `<video controls autoplay playsinline${cover ? ` poster="${esc(cover)}"` : ""} src="${esc(video)}"></video>`
        : `<div class="lb-ph" style="--a:${a};--b:${b}"><strong>${esc(t(r.title))}</strong><span>${esc(ui("videoSoon"))}</span></div>`;
      caption.innerHTML = `<strong>${esc(t(r.title))}</strong> · ${esc(t(r.client))}`;
      lb.showModal();
    });
    $("#lbClose").addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener("close", () => { stage.innerHTML = ""; });

    /* ---------- nav ---------- */
    const nav = $("#nav"), navToggle = $("#navToggle"), navLinks = $("#navLinks");
    const waFloat = $(".wa-float");
    const onScroll = () => {
      nav.classList.toggle("scrolled", scrollY > 20);
      waFloat.classList.toggle("show", scrollY > innerHeight * 0.6);
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const setMenu = (open) => { navLinks.classList.toggle("open", open); navToggle.setAttribute("aria-expanded", String(open)); };
    navToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
    $$("a", navLinks).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  }
})();
