/* =========================================================
   On The Run: scroll effects & interactions (no libraries)
   ========================================================= */

/* ---------------------------------------------------------
   CHRISTMAS PHOTOS: add files to assets/img/christmas/
   and list them here. The placeholder hides automatically.
   e.g. { src: "assets/img/christmas/house-1.jpg", alt: "Roofline lights" }
   --------------------------------------------------------- */
const XMAS_PHOTOS = [
  { src: "assets/img/christmas/christmas-01.jpg", alt: "Home lit up for Christmas with white roofline lights, green window arches and red bushes" },
];

(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $("[data-year]").textContent = new Date().getFullYear();

  /* ---------- Nav: solid on scroll + mobile menu ---------- */
  const nav = $(".nav");
  const toggle = $(".nav__toggle");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
  });
  $$(".nav__links a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", false);
  }));

  /* ---------- Reveal on scroll (with sibling stagger) ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      revealIO.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });

  $$(".reveal").forEach(el => {
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
    const i = siblings.indexOf(el);
    if (siblings.length > 2) el.style.setProperty("--delay", `${(i % 4) * 0.08}s`);
    revealIO.observe(el);
  });

  /* ---------- Gallery ---------- */
  const gallery = $("[data-gallery]");
  const photos = window.GALLERY_PHOTOS || [];
  const tileIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      tileIO.unobserve(e.target);
    });
  }, { threshold: 0.1 });

  photos.forEach((p, i) => {
    const btn = document.createElement("button");
    btn.className = "tile";
    btn.dataset.cat = p.cat;
    btn.dataset.index = i;
    btn.setAttribute("aria-label", `Open photo: ${p.alt}`);
    btn.innerHTML = `<img src="${p.thumb}" alt="${p.alt}" width="${p.w}" height="${p.h}" loading="lazy">`;
    gallery.appendChild(btn);
    tileIO.observe(btn);
  });

  // Show photos a page at a time so the gallery doesn't swallow the page
  const PAGE = 12;
  let currentCat = "all", shown = PAGE;
  const moreBtn = $("[data-more]");
  const applyFilter = (animate = true) => {
    let n = 0;
    $$(".tile", gallery).forEach(t => {
      const match = currentCat === "all" || t.dataset.cat === currentCat;
      const show = match && n < shown;
      if (match) n++;
      const wasHidden = t.classList.contains("is-hidden");
      t.classList.toggle("is-hidden", !show);
      if (show && (wasHidden || animate)) { t.classList.remove("is-in"); requestAnimationFrame(() => tileIO.observe(t)); }
    });
    moreBtn.hidden = n <= shown;
  };
  applyFilter();

  $$(".filter").forEach(f => f.addEventListener("click", () => {
    $$(".filter").forEach(b => { b.classList.toggle("is-active", b === f); b.setAttribute("aria-selected", b === f); });
    currentCat = f.dataset.filter;
    shown = PAGE;
    applyFilter();
  }));
  moreBtn.addEventListener("click", () => { shown += PAGE; applyFilter(false); });

  /* ---------- Lightbox ---------- */
  const lb = $("[data-lightbox]");
  const lbImg = $("img", lb);
  let lbList = [], lbIdx = 0;
  const showLb = () => { const p = lbList[lbIdx]; lbImg.src = p.full; lbImg.alt = p.alt; };
  const openLb = (list, idx) => {
    lbList = list; lbIdx = idx; showLb();
    lb.hidden = false; document.body.style.overflow = "hidden";
    $(".lightbox__close", lb).focus();
  };
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ""; };
  const step = d => { lbIdx = (lbIdx + d + lbList.length) % lbList.length; showLb(); };

  gallery.addEventListener("click", e => {
    const t = e.target.closest(".tile");
    if (!t) return;
    const visible = $$(".tile:not(.is-hidden)", gallery);
    openLb(visible.map(v => photos[v.dataset.index]), visible.indexOf(t));
  });
  $(".lightbox__close", lb).addEventListener("click", closeLb);
  $(".lightbox__prev", lb).addEventListener("click", () => step(-1));
  $(".lightbox__next", lb).addEventListener("click", () => step(1));
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
  let touchX = null;
  lb.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    touchX = null;
  });

  /* ---------- Christmas: bulbs + optional photos ---------- */
  const xmas = $(".xmas");
  const bulbs = $("[data-bulbs]");
  const colors = ["#ff4d4d", "#ffd166", "#4ade80", "#60a5fa", "#f472b6", "#fb923c"];
  const BULBS = 22;
  const wire = $(".xmas__string path");
  const wireLen = wire.getTotalLength();
  for (let i = 0; i < BULBS; i++) {
    // sit each bulb exactly on the wire (viewBox is 1200 x 120)
    const pt = wire.getPointAtLength(((i + 0.5) / BULBS) * wireLen);
    const b = document.createElement("span");
    b.className = "bulb";
    b.style.left = `${(pt.x / 1200) * 100}%`;
    b.style.top = `${(pt.y / 120) * 100}%`;
    b.style.rotate = `${(Math.random() - 0.5) * 30}deg`;
    b.style.setProperty("--c", colors[i % colors.length]);
    b.style.setProperty("--t", `${1.2 + Math.random() * 1.8}s`);
    b.style.setProperty("--d", `${Math.random() * 2}s`);
    b.style.transitionDelay = `${i * 60}ms`;
    bulbs.appendChild(b);
  }
  new IntersectionObserver(([e]) => {
    xmas.classList.toggle("is-lit", e.isIntersecting);
  }, { threshold: 0.3 }).observe(xmas);

  if (XMAS_PHOTOS.length) {
    const xg = $("[data-xmas-gallery]");
    xg.innerHTML = "";
    const list = XMAS_PHOTOS.map(p => ({ full: p.src, alt: p.alt }));
    XMAS_PHOTOS.forEach((p, i) => {
      const img = document.createElement("img");
      img.src = p.src; img.alt = p.alt; img.loading = "lazy";
      img.setAttribute("role", "button"); img.tabIndex = 0;
      img.addEventListener("keydown", e => { if (e.key === "Enter") openLb(list, i); });
      img.addEventListener("click", () => openLb(list, i));
      xg.appendChild(img);
    });
  }

  /* ---------- Before / After ---------- */
  $$("[data-ba]").forEach(ba => {
    const range = $(".ba__range", ba);
    const set = v => ba.style.setProperty("--pos", `${v}%`);
    range.addEventListener("input", () => set(range.value));
    // gentle intro sweep when it scrolls into view
    if (!reduceMotion) {
      new IntersectionObserver(([e], obs) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        const start = performance.now();
        const anim = t => {
          const k = Math.min((t - start) / 1600, 1);
          const v = 50 + Math.sin(k * Math.PI * 2) * 30 * (1 - k);
          set(v); range.value = v;
          if (k < 1) requestAnimationFrame(anim);
        };
        requestAnimationFrame(anim);
      }, { threshold: 0.6 }).observe(ba);
    }
  });

  /* ---------- Sticky story: swap images per step ---------- */
  const steps = $$(".story__step");
  const stepImgs = $$("[data-step-img]");
  const stepCount = $("[data-step-count]");
  const storyIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const n = e.target.dataset.step;
      steps.forEach(s => s.classList.toggle("is-active", s === e.target));
      stepImgs.forEach(img => img.classList.toggle("is-active", img.dataset.stepImg === n));
      stepCount.textContent = String(+n + 1).padStart(2, "0");
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  steps.forEach(s => storyIO.observe(s));

  /* ---------- Smooth (eased) scrolling for mouse wheels & trackpads ----------
     Touch devices keep native scrolling, which is already smooth. */
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    const root = document.documentElement;
    root.style.scrollBehavior = "auto"; // CSS smooth-scroll would fight the per-frame scrollTo
    let target = window.scrollY, current = target, running = false, last = 0;
    const clamp = v => Math.max(0, Math.min(v, root.scrollHeight - window.innerHeight));

    const glide = now => {
      const dt = Math.min(now - last, 50); last = now;
      const k = 1 - Math.pow(1 - 0.12, dt / 16.67);     // same feel at 60Hz and 120Hz
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.5) { current = target; running = false; }
      window.scrollTo(0, current);
      if (running) requestAnimationFrame(glide);
    };
    const scrollToY = y => {
      if (!running) { current = window.scrollY; target = current; }
      target = clamp(y);
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(glide); }
    };

    window.addEventListener("wheel", e => {
      if (e.ctrlKey || !lb.hidden || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // pinch-zoom, lightbox, sideways swipes
      e.preventDefault();
      const d = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      scrollToY((running ? target : window.scrollY) + d);
    }, { passive: false });

    // keyboard / scrollbar scrolling: stay in sync
    window.addEventListener("scroll", () => { if (!running) target = current = window.scrollY; }, { passive: true });

    // in-page links glide with the same easing
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      const el = id === "#top" ? document.body : document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      scrollToY(el.getBoundingClientRect().top + window.scrollY - (id === "#top" ? 0 : 80));
      history.replaceState(null, "", id);
    });
  }

  /* ---------- Scroll-driven effects (one rAF loop) ---------- */
  const progress = $(".progress span");
  const heroMedia = $(".hero .hero__media");
  const heroContent = $(".hero__content");
  const marquee = $("[data-marquee]");
  const fab = $(".fab");
  const hsec = $("[data-hscroll]");
  const htrack = $(".hscroll__track");
  const parallaxImgs = $$("[data-parallax-img] img");
  const contactBg = $(".contact__bg");
  const isDesktopH = () => window.matchMedia("(min-width: 761px)").matches;

  let marqueeX = 0, lastY = window.scrollY, velocity = 0;

  // size the horizontal-scroll section so vertical scroll distance == track overflow
  const sizeH = () => {
    if (!isDesktopH() || reduceMotion) { hsec.style.height = ""; return; }
    const overflow = htrack.scrollWidth - window.innerWidth;
    hsec.style.height = `${window.innerHeight + Math.max(0, overflow)}px`;
  };
  sizeH();
  window.addEventListener("resize", sizeH);
  window.addEventListener("load", sizeH);

  const tick = () => {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const docH = document.documentElement.scrollHeight - vh;

    progress.style.transform = `scaleX(${docH > 0 ? y / docH : 0})`;
    nav.classList.toggle("is-scrolled", y > 40);
    fab.classList.toggle("is-visible", y > vh * 0.8);

    if (!reduceMotion) {
      // Hero parallax + fade
      if (y < vh * 1.2) {
        heroMedia.style.transform = `translate3d(0, ${y * 0.35}px, 0)`;
        const k = Math.min(y / (vh * 0.7), 1);
        heroContent.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
        heroContent.style.opacity = 1 - k;
      }

      // Marquee: constant drift + boost from scroll velocity
      velocity += ((y - lastY) - velocity) * 0.15;
      marqueeX -= 0.6 + Math.abs(velocity) * 0.25;
      const half = marquee.scrollWidth / 2;
      if (-marqueeX >= half) marqueeX += half;
      marquee.style.transform = `translate3d(${marqueeX}px, 0, 0)`;

      // Horizontal scroll section
      if (isDesktopH()) {
        const r = hsec.getBoundingClientRect();
        const total = hsec.offsetHeight - vh;
        const p = Math.min(Math.max(-r.top / total, 0), 1);
        const overflow = htrack.scrollWidth - window.innerWidth;
        htrack.style.transform = `translate3d(${-p * overflow}px, 0, 0)`;
      }

      // Image parallax inside frames
      parallaxImgs.forEach(img => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1
        img.style.transform = `translate3d(0, ${p * -60 - 20}px, 0)`;
      });

      // Contact background parallax
      const cr = contactBg.parentElement.getBoundingClientRect();
      if (cr.bottom > 0 && cr.top < vh) {
        contactBg.style.transform = `translate3d(0, ${(cr.top - vh / 2) * -0.15}px, 0)`;
      }
    }

    lastY = y;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
