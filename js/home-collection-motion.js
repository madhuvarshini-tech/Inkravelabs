/* Categories motion — force-apply product-style animations */
(function () {
  "use strict";

  if (!document.body.classList.contains("page-home")) return;

  const section = document.getElementById("collection");
  if (!section || !section.classList.contains("home-collection")) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function indexCards() {
    const sets = section.querySelectorAll(".home-cats");
    const master = sets[0];
    if (!master) return;
    const n = master.querySelectorAll(".home-cat").length || 1;
    section.querySelectorAll(".home-cat").forEach((card, i) => {
      card.style.setProperty("--cat-i", String(i % n));
    });
  }

  function addDust() {
    if (reduce || section.querySelector(".home-collection-dust")) return;
    const layer = document.createElement("div");
    layer.className = "home-collection-dust";
    layer.setAttribute("aria-hidden", "true");
    const spots = [
      ["8%", "18%", "10s", "0s", "5px", "-10px"],
      ["22%", "28%", "12s", "1.2s", "-4px", "-7px"],
      ["78%", "22%", "9.5s", "0.6s", "6px", "-9px"],
      ["88%", "40%", "11s", "2s", "-5px", "-8px"],
      ["12%", "72%", "13s", "0.4s", "4px", "-6px"],
      ["70%", "78%", "10.5s", "1.6s", "-3px", "-11px"],
    ];
    spots.forEach((p, i) => {
      if (window.innerWidth <= 960 && i > 3) return;
      const el = document.createElement("span");
      el.style.left = p[0];
      el.style.top = p[1];
      el.style.setProperty("--d", p[2]);
      el.style.setProperty("--delay", p[3]);
      el.style.setProperty("--dx", p[4]);
      el.style.setProperty("--dy", p[5]);
      layer.appendChild(el);
    });
    section.insertBefore(layer, section.firstChild);
  }

  function reveal() {
    if (section.classList.contains("cats-inview")) return;
    indexCards();
    section.classList.add("cats-inview");
    const n = section.querySelectorAll(".home-cats:first-child .home-cat").length || 6;
    window.setTimeout(() => {
      section.classList.add("cats-ready");
      indexCards();
    }, reduce ? 0 : 200 + n * 80 + 850);
  }

  addDust();
  indexCards();

  if (reduce) {
    section.classList.add("cats-inview", "cats-ready");
    return;
  }

  /* Reveal as soon as section is near/in view — fallback timer too */
  let done = false;
  function tryReveal() {
    if (done) return;
    const r = section.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.top < vh * 0.92 && r.bottom > 40) {
      done = true;
      reveal();
    }
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          done = true;
          reveal();
          io.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "80px 0px" }
    );
    io.observe(section);
  }

  tryReveal();
  window.addEventListener("scroll", tryReveal, { passive: true });
  window.addEventListener("load", tryReveal);
  /* Hard fallback so cards never stay faded forever */
  window.setTimeout(() => {
    done = true;
    reveal();
  }, 2500);

  const track = section.querySelector(".home-cats-track");
  if (track && "MutationObserver" in window) {
    let t = 0;
    new MutationObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(indexCards, 50);
    }).observe(track, { childList: true, subtree: true });
  }
})();
