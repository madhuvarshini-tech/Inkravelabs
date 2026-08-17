/* InkRave Labs — Experience layer */

(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const touch = matchMedia("(pointer: coarse)").matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  $("#year") && ($("#year").textContent = String(new Date().getFullYear()));
  if (window.lucide) lucide.createIcons();

  /* Loader */
  const hideLoader = () => $("#loader")?.classList.add("hide");
  window.addEventListener("load", () => setTimeout(hideLoader, 450));
  setTimeout(hideLoader, 2600);

  /* Nav */
  const nav = $("#nav");
  const menu = $("#menu");
  const burger = $("#burger");

  function syncNav() {
    nav?.classList.add("solid");
  }

  function setMenuOpen(open) {
    if (!menu || !burger) return;
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-menu-open", open);
    syncNav();
  }

  burger?.setAttribute("aria-expanded", "false");
  if (menu && !menu.id) menu.id = "menu";
  burger?.setAttribute("aria-controls", menu?.id || "menu");

  burger?.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenuOpen(!menu?.classList.contains("open"));
  });

  $$("#menu a").forEach((a) =>
    a.addEventListener("click", () => {
      setMenuOpen(false);
    })
  );

  document.addEventListener("click", (e) => {
    if (!menu?.classList.contains("open")) return;
    if (menu.contains(e.target) || burger?.contains(e.target)) return;
    setMenuOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenuOpen(false);
  });

  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth > 960) setMenuOpen(false);
    },
    { passive: true }
  );

  /* Scroll UI */
  const progress = $("#progress");
  const topBtn = $("#topBtn");

  function onScroll() {
    syncNav();
    const d = document.documentElement;
    const max = d.scrollHeight - d.clientHeight;
    if (progress) progress.style.width = `${max ? (d.scrollTop / max) * 100 : 0}%`;
    topBtn?.classList.toggle("show", window.scrollY > 700);

    let id = "";
    $$("main section[id]").forEach((s) => {
      if (window.scrollY >= s.offsetTop - 160) id = s.id;
    });
    $$("#menu a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${id}`));
  }

  topBtn?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Page Transition — premium gold-line overlay for every internal nav click */
  (function () {
    const overlay = $("#pageTransition");
    if (!overlay) return;

    let transitioning = false;

    function isInternalPageLink(link) {
      if (!link) return false;
      const href = link.getAttribute("href");
      if (!href || href.trim() === "") return false;
      if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) return false;
      if (link.target === "_blank" || link.hasAttribute("download")) return false;
      try {
        const url = new URL(href, window.location.href);
        return url.origin === window.location.origin && !url.pathname.endsWith(".pdf") && !url.pathname.includes("#");
      } catch (error) {
        return false;
      }
    }

    function resolveTarget(hash) {
      if (!hash || hash === "#" || hash === "#top") return $("#top") || document.body;
      return $(hash);
    }

    function runHashTransition(hash, pushToHistory) {
      if (transitioning) return;
      const target = resolveTarget(hash);
      if (!target) return;

      transitioning = true;
      overlay.classList.add("active");
      overlay.setAttribute("aria-hidden", "false");

      const revealDelay = reduce ? 40 : 420;
      const settleDelay = reduce ? 16 : 160;

      setTimeout(() => {
        const html = document.documentElement;
        const prevBehavior = html.style.scrollBehavior;
        html.style.scrollBehavior = "auto";
        target.scrollIntoView({ block: "start" });
        html.style.scrollBehavior = prevBehavior;

        if (pushToHistory) {
          const url = hash && hash !== "#" ? hash : "#top";
          history.pushState(null, "", url);
        }

        onScroll();

        setTimeout(() => {
          overlay.classList.remove("active");
          overlay.setAttribute("aria-hidden", "true");
          setTimeout(() => {
            transitioning = false;
          }, reduce ? 50 : 500);
        }, settleDelay);
      }, revealDelay);
    }

    function runPageTransition(url) {
      if (transitioning) return;
      transitioning = true;
      overlay.classList.add("active");
      overlay.setAttribute("aria-hidden", "false");

      const duration = reduce ? 180 : 900;
      setTimeout(() => {
        window.location.href = url;
      }, duration);
    }

    const navSelectors = ['.logo[href$=".html"]', '#menu a[href$=".html"]', '.footer-cols a[href$=".html"]', 'a[href$=".html"]'];
    $$(navSelectors.join(", ")).forEach((a) => {
      a.addEventListener("click", (e) => {
        const href = a.getAttribute("href");
        if (!href) return;

        if (href.startsWith("#") && href.length > 1) {
          e.preventDefault();
          runHashTransition(href, true);
          return;
        }

        if (isInternalPageLink(a)) {
          e.preventDefault();
          runPageTransition(href);
        }
      });
    });

    window.addEventListener("popstate", () => {
      if (location.hash) {
        runHashTransition(location.hash, false);
      }
    });
  })();

  /* Swiper (optional legacy) */
  if (typeof Swiper !== "undefined" && $(".voice-swiper")) {
    new Swiper(".voice-swiper", {
      loop: true,
      slidesPerView: 1,
      spaceBetween: 20,
      autoplay: { delay: 4200, disableOnInteraction: false },
      pagination: { el: ".voice-swiper .swiper-pagination", clickable: true },
      breakpoints: { 768: { slidesPerView: 2 }, 1100: { slidesPerView: 3 } },
    });
  }

  /* Gift Atelier builder */
  const atelierState = {
    product: "Pen Stand",
    img: "images/pen-stand-1.jpg",
    message: "",
    style: "Classic Warm",
    photoName: "",
  };

  function syncAtelierOrder() {
    const link = $("#atelierOrder");
    if (!link) return;
    const lines = [
      "Hi InkRave Labs, I want to place an order:",
      `Product: ${atelierState.product}`,
      `Engraving style: ${atelierState.style}`,
      `Message: ${atelierState.message || "(none yet)"}`,
      atelierState.photoName ? `Photo: ${atelierState.photoName} (I'll send it next)` : "Photo: I'll upload on WhatsApp",
    ];
    link.href = `https://wa.me/919353051017?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  $$("#atelierProducts .ap").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("#atelierProducts .ap").forEach((b) => {
        b.classList.remove("on");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("on");
      btn.setAttribute("aria-selected", "true");
      atelierState.product = btn.dataset.product || "Custom Piece";
      atelierState.img = btn.dataset.img || atelierState.img;
      const base = $("#atelierBase");
      if (base) base.src = atelierState.img;
      syncAtelierOrder();
    });
  });

  $$("#atelierStyles .as").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("#atelierStyles .as").forEach((b) => b.classList.remove("on"));
      btn.classList.add("on");
      atelierState.style = btn.dataset.style || "Classic Warm";
      const label = $("#atelierStyleLabel");
      if (label) label.textContent = atelierState.style;
      syncAtelierOrder();
    });
  });

  $("#atelierMessage")?.addEventListener("input", (e) => {
    atelierState.message = String(e.target.value || "").trim();
    const preview = $("#atelierMsgPreview");
    if (preview) preview.textContent = atelierState.message || "Your message appears here";
    syncAtelierOrder();
  });

  $("#atelierPhoto")?.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    const wrap = $("#atelierPhotoWrap");
    const img = $("#atelierPhotoPrev");
    if (!file || !wrap || !img) return;
    atelierState.photoName = file.name;
    const url = URL.createObjectURL(file);
    img.src = url;
    wrap.hidden = false;
    syncAtelierOrder();
  });

  syncAtelierOrder();

  /* Categories */
  $$(".cat").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".cat").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const id = btn.dataset.cat;
      $$(".cat-panel").forEach((p) => p.classList.toggle("active", p.dataset.cat === id));
      if (typeof gsap !== "undefined") {
        gsap.fromTo(
          `.cat-panel.active .shot`,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, stagger: 0.05, duration: 0.4, ease: "power3.out" }
        );
      }
    });
  });

  /* BUY NOW on Products carousels + View All category pages (not main Gallery filters) */
  function addBuyNowToCard(card) {
    if (!card || card.querySelector(".buy-now")) return;
    if (card.classList.contains("g-quote") || card.classList.contains("g-review")) return;
    if (!card.dataset.src) return;
    const inner = card.querySelector(".g-card-inner");
    const media = card.querySelector(".g-media");
    const overlay = card.querySelector(".g-overlay");
    if (!inner) return;

    if (media && overlay && overlay.parentElement !== media) {
      media.appendChild(overlay);
    }

    const title = (card.dataset.title || card.querySelector("h3")?.textContent || "this piece").trim();
    const btn = document.createElement("a");
    btn.className = "buy-now";
    btn.href = `https://wa.me/919353051017?text=${encodeURIComponent(`Hi InkRave Labs, I want to buy: ${title}`)}`;
    btn.target = "_blank";
    btn.rel = "noopener noreferrer";
    btn.setAttribute("aria-label", `Buy ${title} on WhatsApp`);
    btn.textContent = "BUY NOW";
    btn.addEventListener("click", (e) => e.stopPropagation());
    card.classList.add("has-buy-now");
    inner.appendChild(btn);
  }

  const isMainGallery = !!$("#galleryFilters");
  if (!isMainGallery) {
    $$("#galleryMasonry .g-card[data-src]").forEach(addBuyNowToCard);
  }

  /* BUY NOW click — tiny gold bubble burst (button stays navy) */
  function burstBuyNowBubbles(clientX, clientY) {
    const layer = document.createElement("div");
    layer.className = "buy-now-burst";
    layer.style.left = `${clientX}px`;
    layer.style.top = `${clientY}px`;
    document.body.appendChild(layer);

    const count = 10;
    for (let i = 0; i < count; i++) {
      const bubble = document.createElement("span");
      bubble.className = "buy-now-bubble";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 18 + Math.random() * 28;
      const size = 3.5 + Math.random() * 4.5;
      bubble.style.width = `${size}px`;
      bubble.style.height = `${size}px`;
      bubble.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      bubble.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      bubble.style.animationDelay = `${Math.random() * 0.06}s`;
      layer.appendChild(bubble);
    }

    setTimeout(() => layer.remove(), 1000);
  }

  document.addEventListener(
    "click",
    (e) => {
      const btn = e.target.closest?.(".buy-now");
      if (!btn) return;
      btn.classList.add("is-bursting");
      burstBuyNowBubbles(e.clientX, e.clientY);
      setTimeout(() => btn.classList.remove("is-bursting"), 1000);
    },
    true
  );

  /* Gallery filter + floating interactions */
  const gallerySection = $("#gallery");
  const galleryCards = () => $$("#galleryMasonry .g-card");

  function visibleGalleryCards() {
    return galleryCards().filter((el) => !el.classList.contains("hide") && el.dataset.src);
  }

  $$(".gallery-filters .filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".gallery-filters .filter").forEach((b) => b.classList.remove("on"));
      btn.classList.add("on");
      const f = btn.dataset.filter;
      galleryCards().forEach((item) => {
        const show = f === "all" || item.dataset.cat === f;
        item.classList.toggle("hide", !show);
      });
      if (typeof gsap !== "undefined") {
        gsap.fromTo(
          "#galleryMasonry .g-card:not(.hide)",
          { opacity: 0, y: 28, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, stagger: 0.045, duration: 0.5, ease: "power3.out", clearProps: "all" }
        );
      }
    });
  });

  /* Pause float when off-screen */
  if ("IntersectionObserver" in window) {
    const floatIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-inview", entry.isIntersecting);
        });
      },
      { rootMargin: "10% 0px", threshold: 0.08 }
    );
    galleryCards().forEach((card) => floatIO.observe(card));
  } else {
    galleryCards().forEach((card) => card.classList.add("is-inview"));
  }

  /* Soft cursor spotlight (keeps default cursor) */
  const gallerySpot = $("#gallerySpot");
  if (gallerySection && gallerySpot && !reduce) {
    gallerySection.addEventListener(
      "pointermove",
      (e) => {
        const rect = gallerySection.getBoundingClientRect();
        gallerySpot.style.left = `${e.clientX - rect.left}px`;
        gallerySpot.style.top = `${e.clientY - rect.top}px`;
      },
      { passive: true }
    );
  }

  /* Card tilt micro-interaction */
  if (!reduce) {
    galleryCards().forEach((card) => {
      const inner = card.querySelector(".g-card-inner");
      if (!inner) return;
      card.addEventListener("pointermove", (e) => {
        if (window.matchMedia("(hover: none)").matches) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.classList.add("is-tilt");
        inner.style.transform = `translateY(-10px) scale(1.03) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
      });
      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-tilt");
        inner.style.transform = "";
      });
    });
  }

  /* Gallery dust particles */
  dust($("#galleryDust"), 28, 0.35);

  /* Lightbox */
  const lb = $("#lightbox");
  const lbImg = $("#lbImg");
  const lbTitle = $("#lbTitle");
  const lbDesc = $("#lbDesc");
  const lbStory = $("#lbStory");
  const lbCat = $("#lbCat");
  const lbOrder = $("#lbOrder");
  let lbIndex = 0;

  function fillLightbox(card) {
    if (!card || !lbImg) return;
    lbImg.src = card.dataset.src || "";
    lbImg.alt = card.dataset.title || "";
    if (lbTitle) lbTitle.textContent = card.dataset.title || "";
    if (lbDesc) lbDesc.textContent = card.dataset.desc || "";
    if (lbStory) lbStory.textContent = card.dataset.story || "";
    if (lbCat) lbCat.textContent = card.dataset.category || "";
    if (lbOrder) {
      const label = encodeURIComponent(card.dataset.title || "a custom piece");
      lbOrder.href = `https://wa.me/919353051017?text=Hi%2C%20I%20want%20to%20order%20${label}`;
    }
  }

  function openLb(card) {
    if (!lb || !card?.dataset.src) return;
    const list = visibleGalleryCards();
    const idx = list.indexOf(card);
    lbIndex = idx >= 0 ? idx : 0;
    fillLightbox(card);
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add("open"));
    document.body.style.overflow = "hidden";
  }

  function closeLb() {
    lb?.classList.remove("open");
    setTimeout(() => {
      if (lb) lb.hidden = true;
      if (lbImg) lbImg.src = "";
    }, 320);
    document.body.style.overflow = "";
  }

  function stepLb(dir) {
    const list = visibleGalleryCards();
    if (!list.length) return;
    lbIndex = (lbIndex + dir + list.length) % list.length;
    fillLightbox(list[lbIndex]);
  }

  /* Product image click → open that card's product details lightbox */
  function bindProductImageDetails() {
    $$("#galleryMasonry .g-card[data-src]").forEach((card) => {
      const media = card.querySelector(".g-media");
      if (!media || media.dataset.detailsBound === "1") return;
      media.dataset.detailsBound = "1";
      media.style.cursor = "pointer";
      media.addEventListener("click", (e) => {
        if (e.target.closest(".buy-now")) return;
        e.preventDefault();
        e.stopPropagation();
        openLb(card);
      });
    });
  }

  bindProductImageDetails();

  document.addEventListener("click", (e) => {
    if (e.target.closest(".buy-now")) return;

    const orderBtn = e.target.closest(".shot-cta");
    if (orderBtn) {
      e.preventDefault();
      e.stopPropagation();
      const shot = orderBtn.closest(".shot");
      const url = shot?.dataset.order;
      if (url) window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    const shot = e.target.closest(".shot");
    if (shot?.dataset.src) {
      openLbSimple(shot.dataset.src, shot.dataset.alt || "");
      return;
    }
    const card = e.target.closest(".g-card[data-src]");
    if (!card) return;
    /* On Products carousels, only the image opens details (BUY NOW stays separate) */
    if (card.closest(".category-track") && !e.target.closest(".g-media")) return;
    openLb(card);
  });

  function openLbSimple(src, alt) {
    if (!lb || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = alt;
    if (lbTitle) lbTitle.textContent = alt || "Preview";
    if (lbDesc) lbDesc.textContent = "Tap Order to customize this piece on WhatsApp.";
    if (lbStory) lbStory.textContent = "";
    if (lbCat) lbCat.textContent = "Categories";
    if (lbOrder) lbOrder.href = "https://wa.me/919353051017?text=Hi%2C%20I%20want%20to%20order%20a%20custom%20piece";
    lbIndex = 0;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add("open"));
    document.body.style.overflow = "hidden";
  }

  $("#lbClose")?.addEventListener("click", closeLb);
  $("#lbPrev")?.addEventListener("click", (e) => {
    e.stopPropagation();
    stepLb(-1);
  });
  $("#lbNext")?.addEventListener("click", (e) => {
    e.stopPropagation();
    stepLb(1);
  });
  lb?.addEventListener("click", (e) => {
    if (e.target === lb) closeLb();
  });
  document.addEventListener("keydown", (e) => {
    if (!lb || lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") stepLb(-1);
    if (e.key === "ArrowRight") stepLb(1);
  });

  /* Form */
  $("#form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = String(fd.get("name") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const message = String(fd.get("message") || "").trim();
    const note = $("#note");
    if (!name || !phone || !message) {
      if (note) note.textContent = "Please complete all fields.";
      return;
    }
    const text = encodeURIComponent(`Hi InkRave Labs,\n\nName: ${name}\nPhone: ${phone}\n\n${message}`);
    if (note) note.textContent = "Opening WhatsApp…";
    window.open(`https://wa.me/919353051017?text=${text}`, "_blank", "noopener,noreferrer");
    e.target.reset();
    setTimeout(() => {
      if (note) note.textContent = "Thanks — continue on WhatsApp.";
    }, 400);
  });

  /* Particles helper */
  function dust(canvas, count, alpha) {
    if (!canvas || reduce) return;
    const ctx = canvas.getContext("2d");
    let w = 0,
      h = 0,
      parts = [],
      raf = 0;

    function resize() {
      const p = canvas.parentElement;
      w = canvas.width = p.clientWidth;
      h = canvas.height = p.clientHeight;
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.3,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -Math.random() * 0.32 - 0.05,
        a: Math.random() * alpha + 0.08,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      parts.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -8) {
          p.y = h + 8;
          p.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,162,74,${p.a})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener("resize", resize, { passive: true });
  }

  dust($("#heroDust"), 42, 0.4);
  dust($("#vizDust"), 26, 0.3);

  /* Counters */
  function animateCounts(root) {
    if (!root) return;
    const io = new IntersectionObserver(
      (entries, obs) => {
        if (!entries[0].isIntersecting) return;
        $$(".count", root).forEach((el) => {
          const target = +el.dataset.target;
          if (!target) return;
          const start = performance.now();
          const tick = (now) => {
            const t = Math.min(1, (now - start) / 1600);
            el.textContent = String(Math.floor(target * (1 - Math.pow(1 - t, 3))));
            if (t < 1) requestAnimationFrame(tick);
            else el.textContent = String(target);
          };
          requestAnimationFrame(tick);
        });
        obs.disconnect();
      },
      { threshold: 0.35 }
    );
    io.observe(root);
  }
  animateCounts($(".story-stats"));
  animateCounts($(".trust-grid"));

  /* Ripple + magnetic */
  $$(".ripple").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const s = document.createElement("span");
      s.className = "ripple-ink";
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      s.style.width = s.style.height = `${size}px`;
      s.style.left = `${e.clientX - r.left - size / 2}px`;
      s.style.top = `${e.clientY - r.top - size / 2}px`;
      btn.appendChild(s);
      setTimeout(() => s.remove(), 600);
    });
  });

  if (!touch && !reduce) {
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.15}px,${(e.clientY - r.top - r.height / 2) * 0.2}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });

    $$("[data-tilt]").forEach((card) => {
      const glow = card.querySelector(".viz-glow");
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        card.style.transform = `perspective(900px) rotateX(${((y / r.height) - 0.5) * -9}deg) rotateY(${((x / r.width) - 0.5) * 9}deg) translateY(-10px)`;
        if (glow) {
          glow.style.left = `${x}px`;
          glow.style.top = `${y}px`;
        }
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* GSAP */
  const isHome = document.body.classList.contains("page-home");
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined" && !reduce) {
    gsap.registerPlugin(ScrollTrigger);

    if (isHome) {
      /* Homepage — cinematic staggered hero entrance */
      const ease = "power3.out";
      gsap.set([".hero--home .kicker", ".hero--home h1 > .line", ".hero--home h1 > .line-wrap", ".hero--home .lede", ".hero--home .hero-actions", ".hero--home .hero-frame"], {
        opacity: 0,
      });
      gsap.set([".hero--home .kicker", ".hero--home h1 > .line", ".hero--home h1 > .line-wrap", ".hero--home .lede", ".hero--home .hero-actions"], {
        y: 22,
      });
      gsap.set(".hero--home .hero-frame", { y: 18, scale: 1.03 });

      const heroTl = gsap.timeline({ defaults: { ease } });
      heroTl
        .to(".hero--home .kicker", { opacity: 1, y: 0, duration: 0.7 }, 0.12)
        .to(".hero--home h1 > .line", { opacity: 1, y: 0, duration: 0.9 }, 0.32)
        .to(".hero--home h1 > .line-wrap", { opacity: 1, y: 0, duration: 0.9 }, 0.44)
        .to(".hero--home .lede", { opacity: 1, y: 0, duration: 0.8 }, 0.58)
        .to(".hero--home .hero-actions", { opacity: 1, y: 0, duration: 0.75 }, 0.72)
        .to(".hero--home .hero-frame", { opacity: 1, y: 0, scale: 1, duration: 1.15 }, 0.4);
    } else {
      gsap.fromTo(
        ".hero h1",
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay: 0.5 }
      );
      gsap.fromTo(
        ".hero .kicker, .lede, .hero-actions, .hero-trust",
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", delay: 0.7 }
      );
      gsap.fromTo(
        ".hero-frame",
        { opacity: 0, y: 36, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 1.15, ease: "power3.out", delay: 0.55 }
      );
      gsap.fromTo(
        ".float-card",
        { opacity: 0, y: 24, scale: 0.92 },
        { opacity: 1, y: 0, scale: 1, duration: 0.95, stagger: 0.12, ease: "power3.out", delay: 0.95 }
      );
    }

    /* Scrub parallax kept off on Design 1 home (static masked hero image) */
    if (!isHome) {
      gsap.to(".hero-photo", {
        yPercent: 8,
        scale: 1.08,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      });
    }

    gsap.utils.toArray(".story-block, .bento, .section-head, .viz-card, .voice, .contact-card, .form").forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 36,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    });

    gsap.from(".order-step", {
      opacity: 0,
      y: 28,
      stagger: 0.08,
      duration: 0.55,
      ease: "power3.out",
      clearProps: "opacity,transform",
      scrollTrigger: { trigger: ".order-layout", start: "top 78%" },
    });

    gsap.from(".order-hero-card", {
      opacity: 0,
      x: -30,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: ".order-layout", start: "top 80%" },
    });

    gsap.from(".trust-card", {
      opacity: 0,
      y: 24,
      stagger: 0.08,
      duration: 0.55,
      clearProps: "opacity,transform",
      scrollTrigger: { trigger: ".trust-grid", start: "top 85%" },
    });

    if (document.querySelector(".home-feature")) {
      gsap.from(".home-feature", {
        opacity: 0,
        y: 24,
        stagger: 0.08,
        duration: 0.55,
        clearProps: "opacity,transform",
        scrollTrigger: { trigger: ".home-features", start: "top 85%" },
      });
    }

    gsap.from(".story-card", {
      opacity: 0,
      y: 36,
      stagger: 0.12,
      duration: 0.7,
      clearProps: "opacity,transform",
      scrollTrigger: { trigger: ".story-cards", start: "top 85%" },
    });

    gsap.from(".atelier-block, .atelier-preview", {
      opacity: 0,
      y: 30,
      stagger: 0.08,
      duration: 0.65,
      clearProps: "opacity,transform",
      scrollTrigger: { trigger: "#atelier", start: "top 80%" },
    });

    gsap.utils.toArray("#galleryMasonry .g-card").forEach((card, i) => {
      const depth = Number.parseFloat(card.dataset.depth || "0.18");
      gsap.from(card, {
        opacity: 0,
        y: 56,
        scale: 0.94,
        duration: 0.8,
        ease: "power3.out",
        delay: (i % 5) * 0.05,
        clearProps: "opacity,scale",
        scrollTrigger: { trigger: card, start: "top 92%" },
      });
      gsap.to(card, {
        y: depth > 0.2 ? -36 : depth > 0.14 ? -22 : -12,
        ease: "none",
        scrollTrigger: {
          trigger: card,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    });
  } else {
    $$(".hero h1, .hero .kicker, .lede, .hero-actions, .hero-trust, .hero-frame, .float-card").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }

  /* Hero mouse parallax — disabled on homepage Design 1 hero */
  const heroVisual = $("#heroVisual");
  if (heroVisual && !touch && !reduce && !document.body.classList.contains("page-home")) {
    const frame = heroVisual.querySelector(".hero-frame");
    const cards = $$(".float-card", heroVisual);
    heroVisual.addEventListener("mousemove", (e) => {
      const r = heroVisual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      if (frame) {
        frame.style.transform = `perspective(1100px) rotateY(${x * 7}deg) rotateX(${-y * 5}deg)`;
      }
      cards.forEach((card, i) => {
        const depth = (i + 1) * 6;
        card.style.setProperty("--px", `${x * depth}px`);
        card.style.setProperty("--py", `${y * depth}px`);
      });
    });
    heroVisual.addEventListener("mouseleave", () => {
      if (frame) frame.style.transform = "";
      cards.forEach((card) => {
        card.style.setProperty("--px", "0px");
        card.style.setProperty("--py", "0px");
      });
    });
  }

  setTimeout(() => {
    if (window.lucide) lucide.createIcons();
  }, 120);

  /* ================================================
     Luxury ambient particles (decorative only)
     New addition — self-contained, does not alter
     any existing section, canvas, or behavior.
     ================================================ */
  (function luxParticles() {
    const canvas = $("#luxParticles");
    if (!canvas || reduce) return;

    const ctx = canvas.getContext("2d");
    const isMobile = window.innerWidth <= 768;
    const COUNT = isMobile ? 16 : 34;
    const BAND = 0.17; // top/bottom of the viewport

    let w = 0,
      h = 0,
      parts = [],
      raf = 0,
      t = 0;

    function makeParticle() {
      const inTop = Math.random() < 0.5;
      const bandH = h * BAND;
      return {
        x: Math.random() * w,
        y: inTop ? Math.random() * bandH : h - Math.random() * bandH,
        r: Math.random() * (isMobile ? 1.6 : 2.2) + 0.9,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.16,
        wob: Math.random() * Math.PI * 2,
        wobSpeed: Math.random() * 0.012 + 0.006,
        baseA: Math.random() * (isMobile ? 0.32 : 0.42) + 0.28,
        pulseSpeed: Math.random() * 0.008 + 0.003,
        glow: Math.random() < (isMobile ? 0.3 : 0.5),
        sparkle: !isMobile && Math.random() < 0.22,
        deep: Math.random() < 0.4, // richer gold-d tone for depth variety
        band: inTop ? "top" : "bottom",
        bandH,
      };
    }

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      parts = Array.from({ length: COUNT }, makeParticle);
    }

    function drawFlare(x, y, len, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "rgba(168,132,46,1)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(x - len, y);
      ctx.lineTo(x + len, y);
      ctx.moveTo(x, y - len);
      ctx.lineTo(x, y + len);
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      t++;
      ctx.clearRect(0, 0, w, h);

      parts.forEach((p) => {
        // gentle drift
        p.x += p.vx;
        p.y += p.vy;
        p.wob += p.wobSpeed;
        const driftX = Math.sin(p.wob) * 1.6;

        // keep within its band, wrapping softly at horizontal edges
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        const bandH = h * BAND;
        if (p.band === "top") {
          if (p.y < -10) p.y = bandH;
          if (p.y > bandH + 10) p.y = -10;
        } else {
          if (p.y > h + 10) p.y = h - bandH;
          if (p.y < h - bandH - 10) p.y = h + 10;
        }

        // slow fade in/out pulse
        const phase = Math.sin(t * p.pulseSpeed + p.wob);
        const a = p.baseA * (0.6 + 0.4 * phase);
        const drawX = p.x + driftX;
        const core = p.deep ? "168,132,46" : "200,162,74";

        if (p.glow) {
          const glowR = p.r * 6;
          const grad = ctx.createRadialGradient(drawX, p.y, 0, drawX, p.y, glowR);
          grad.addColorStop(0, `rgba(${core},${a * 0.9})`);
          grad.addColorStop(0.35, `rgba(${core},${a * 0.35})`);
          grad.addColorStop(1, `rgba(${core},0)`);
          ctx.beginPath();
          ctx.fillStyle = grad;
          ctx.arc(drawX, p.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        // solid bright core so the particle always reads clearly
        ctx.beginPath();
        ctx.arc(drawX, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${core},${Math.min(a * 1.3, 0.85)})`;
        ctx.fill();

        // occasional twinkling star-flare at peak brightness
        if (p.sparkle && phase > 0.78) {
          const flareA = (phase - 0.78) / 0.22;
          drawFlare(drawX, p.y, p.r * 3.6, flareA * 0.75);
        }
      });

      raf = requestAnimationFrame(draw);
    }

    resize();
    draw();

    let resizeTimer;
    window.addEventListener(
      "resize",
      () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 200);
      },
      { passive: true }
    );
  })();

  /* Homepage collection — CSS linear infinite marquee (no pause / no blank gap) */
  (function homeCatsMarquee() {
    if (!document.body.classList.contains("page-home")) return;
    if (reduce) return;

    const viewport = document.querySelector(".home-cats-viewport");
    const track = document.querySelector(".home-cats-track");
    if (!viewport || !track) return;

    const master = track.querySelector(".home-cats");
    if (!master) return;

    let focusEl = null;
    let focusRaf = 0;
    const SPEED = 38; // px / sec — constant linear speed

    function visibleCount() {
      const w = window.innerWidth;
      if (w <= 640) return 2;
      if (w <= 960) return 4;
      return 6;
    }

    function gapPx() {
      const raw = getComputedStyle(viewport).getPropertyValue("--home-cat-gap").trim() || "0.85rem";
      if (raw.endsWith("rem")) return parseFloat(raw) * 16;
      if (raw.endsWith("px")) return parseFloat(raw);
      const n = parseFloat(raw);
      return Number.isFinite(n) ? n : 13.6;
    }

    function prepClone(node) {
      const clone = node.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.querySelectorAll(".home-cat").forEach((card) => {
        card.classList.remove("is-focus");
        card.setAttribute("tabindex", "-1");
      });
      clone.querySelectorAll("img").forEach((img) => {
        img.alt = "";
        img.loading = "lazy";
        img.removeAttribute("fetchpriority");
      });
      return clone;
    }

    function sizeCards() {
      const gap = Math.round(gapPx());
      const n = visibleCount();
      const vw = viewport.clientWidth || window.innerWidth;
      // Integer widths avoid subpixel seam jumps at the loop boundary
      const cardW = Math.max(100, Math.floor((vw - gap * (n - 1)) / n));

      viewport.style.setProperty("--home-cat-gap", `${gap}px`);
      $$(".home-cat", track).forEach((card) => {
        card.style.width = `${cardW}px`;
        card.style.flex = `0 0 ${cardW}px`;
        card.style.maxWidth = `${cardW}px`;
      });
      $$(".home-cats", track).forEach((set) => {
        set.style.gap = `${gap}px`;
        set.style.paddingRight = `${gap}px`;
        set.style.boxSizing = "content-box";
      });

      return { gap, cardW, n, vw };
    }

    function measureLoop() {
      // Prefer offsetWidth (layout integer) for a stable seamless boundary
      return master.offsetWidth || Math.round(master.getBoundingClientRect().width);
    }

    function rebuild() {
      // Stop CSS animation while we rebuild so there is no mid-frame glitch
      track.classList.remove("is-marquee");
      track.style.animation = "none";
      track.style.transform = "translate3d(0, 0, 0)";

      $$(".home-cats", track).forEach((set, i) => {
        if (i > 0) set.remove();
      });

      const { vw } = sizeCards();
      void master.offsetWidth;
      let loopWidth = measureLoop();
      if (loopWidth < 1) return;

      // Always keep enough duplicated sets so the viewport never empties
      // Need: track >= 2 * loopWidth AND track >= viewport + loopWidth
      let guard = 0;
      while (
        ($$(".home-cats", track).length < 2 ||
          track.scrollWidth < Math.max(loopWidth * 2, vw + loopWidth + 4)) &&
        guard < 20
      ) {
        track.appendChild(prepClone(master));
        sizeCards();
        loopWidth = measureLoop();
        guard += 1;
      }

      // One extra set beyond the minimum — bulletproof on wide screens
      if ($$(".home-cats", track).length < 3) {
        track.appendChild(prepClone(master));
        sizeCards();
        loopWidth = measureLoop();
      }

      const duration = Math.max(12, loopWidth / SPEED);
      track.style.setProperty("--home-cats-loop", `${loopWidth}px`);
      track.style.setProperty("--home-cats-duration", `${duration}s`);

      // Force reflow, then start seamless linear CSS loop (never stops)
      void track.offsetWidth;
      track.style.animation = "";
      track.classList.add("is-marquee");

      focusEl = null;
      updateFocus();
    }

    function updateFocus() {
      const vRect = viewport.getBoundingClientRect();
      const centerX = vRect.left + vRect.width / 2;
      let best = null;
      let bestDist = Infinity;

      $$(".home-cat", track).forEach((card) => {
        const r = card.getBoundingClientRect();
        if (r.right < vRect.left - 24 || r.left > vRect.right + 24) return;
        const cx = r.left + r.width / 2;
        const d = Math.abs(cx - centerX);
        if (d < bestDist) {
          bestDist = d;
          best = card;
        }
      });

      if (best === focusEl) return;
      if (focusEl) focusEl.classList.remove("is-focus");
      focusEl = best;
      if (focusEl) focusEl.classList.add("is-focus");
    }

    function focusTick() {
      updateFocus();
      focusRaf = requestAnimationFrame(focusTick);
    }

    function start() {
      rebuild();
      cancelAnimationFrame(focusRaf);
      focusRaf = requestAnimationFrame(focusTick);
    }

    // Start immediately — do not wait for every image (avoids delayed / blank start)
    start();

    // Re-measure once images settle so loop width stays exact
    const imgs = $$("img", master);
    let pending = imgs.filter((img) => !img.complete).length;
    if (pending) {
      const refresh = () => {
        pending -= 1;
        if (pending <= 0) rebuild();
      };
      imgs.forEach((img) => {
        if (img.complete) return;
        img.addEventListener("load", refresh, { once: true });
        img.addEventListener("error", refresh, { once: true });
      });
    }

    let resizeTimer;
    window.addEventListener(
      "resize",
      () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(rebuild, 120);
      },
      { passive: true }
    );
  })();
})();
