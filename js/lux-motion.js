/* InkRave Labs — luxury motion layer (homepage enhancements only) */
(function () {
  "use strict";

  if (!document.body.classList.contains("page-home")) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(pointer: coarse)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Nav compact on scroll ---------- */
  const nav = $("#nav");
  function syncNavScroll() {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 36);
  }
  window.addEventListener("scroll", syncNavScroll, { passive: true });
  syncNavScroll();

  if (reduce) {
    $$(".lux-reveal").forEach((el) => el.classList.add("is-in"));
    return;
  }

  /* ---------- Floating spark accents (keep existing SVG layer) ---------- */
  (function sparkles() {
    const host = $(".hero-sparkles");
    if (!host) return;

    const spots = [
      { x: "8%", y: "18%", s: 9, d: 6.5, a: 0.32, dx: 5, dy: -12 },
      { x: "18%", y: "32%", s: 7, d: 8.2, a: 0.26, dx: -7, dy: -8 },
      { x: "6%", y: "48%", s: 11, d: 7.4, a: 0.38, dx: 8, dy: -14 },
      { x: "22%", y: "58%", s: 6, d: 9.1, a: 0.22, dx: -4, dy: -10 },
      { x: "12%", y: "72%", s: 8, d: 7.8, a: 0.3, dx: 6, dy: -9 },
      { x: "28%", y: "24%", s: 5, d: 10.2, a: 0.2, dx: -5, dy: -7 },
      { x: "4%", y: "64%", s: 7, d: 8.6, a: 0.28, dx: 4, dy: -11 },
    ];

    const mobile = window.innerWidth <= 960;
    const list = mobile ? spots.slice(0, 4) : spots;

    list.forEach((p, i) => {
      const el = document.createElement("span");
      el.className = "lux-spark";
      el.setAttribute("aria-hidden", "true");
      el.style.left = p.x;
      el.style.top = p.y;
      el.style.width = `${p.s}px`;
      el.style.height = `${p.s}px`;
      el.style.setProperty("--lux-dur", `${p.d}s`);
      el.style.setProperty("--lux-delay", `${i * 0.35}s`);
      el.style.setProperty("--lux-a", String(p.a));
      el.style.setProperty("--lux-dx", `${mobile ? p.dx * 0.5 : p.dx}px`);
      el.style.setProperty("--lux-dy", `${mobile ? p.dy * 0.55 : p.dy}px`);
      host.appendChild(el);
    });
  })();

  /* ---------- Subtle hero parallax (desktop only) ---------- */
  (function parallax() {
    if (touch || window.innerWidth <= 960) return;
    const hero = $(".hero--home");
    const visual = $("#heroVisual");
    if (!hero || !visual) return;

    let mx = 0;
    let my = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    let active = false;

    function tick() {
      cx += (mx - cx) * 0.08;
      cy += (my - cy) * 0.08;
      const x = cx * 6;
      const y = cy * 4;
      visual.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const frame = visual.querySelector(".hero-frame");
      if (frame) {
        frame.style.transform = `translate3d(${x * 0.35}px, ${y * 0.45}px, 0)`;
      }
      if (Math.abs(mx - cx) > 0.001 || Math.abs(my - cy) > 0.001) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
        active = false;
      }
    }

    function kick() {
      if (!active) {
        active = true;
        raf = requestAnimationFrame(tick);
      }
    }

    hero.addEventListener(
      "pointermove",
      (e) => {
        const r = hero.getBoundingClientRect();
        mx = (e.clientX - r.left) / r.width - 0.5;
        my = (e.clientY - r.top) / r.height - 0.5;
        kick();
      },
      { passive: true }
    );

    hero.addEventListener(
      "pointerleave",
      () => {
        mx = 0;
        my = 0;
        kick();
      },
      { passive: true }
    );
  })();

  /* ---------- Mark reveal targets ---------- */
  (function markReveals() {
    const pairs = [
      [".footer-brand", "lux-reveal lux-d1"],
      [".footer-cols > *", "lux-reveal"],
      [".footer-bottom", "lux-reveal lux-d2"],
    ];

    pairs.forEach(([sel, cls]) => {
      $$(sel).forEach((el, i) => {
        if (el.classList.contains("lux-reveal")) return;
        el.classList.add(...cls.split(/\s+/));
        if (sel.includes("footer-cols")) {
          el.classList.add(`lux-d${(i % 4) + 1}`);
        }
      });
    });
  })();

  /* ---------- IntersectionObserver reveals ---------- */
  (function reveals() {
    const nodes = $$(".lux-reveal");
    if (!nodes.length) return;

    if (!("IntersectionObserver" in window)) {
      nodes.forEach((el) => el.classList.add("is-in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    nodes.forEach((el) => io.observe(el));
  })();
})();
