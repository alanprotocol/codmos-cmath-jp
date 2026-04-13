/* =========================================================
   CODMOS CMATH — Japanese Landing · script.js
   ========================================================= */

/* ---------- Starfield (gentle drift + twinkle) ---------- */
(function starfield() {
  const canvas = document.getElementById("starfield");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let w = 0;
  let h = 0;
  let stars = [];

  function size() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function init() {
    const count = Math.min(200, Math.floor((w * h) / 8500));
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4 + 0.2,
        baseAlpha: Math.random() * 0.7 + 0.25,
        vx: (Math.random() - 0.5) * 0.06,
        vy: (Math.random() - 0.5) * 0.06,
        tw: Math.random() * 0.025 + 0.004,
        phase: Math.random() * Math.PI * 2,
        hue: Math.random() > 0.85 ? 200 : 220, // slight blue variation
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.x += s.vx;
      s.y += s.vy;
      s.phase += s.tw;
      if (s.x < -5) s.x = w + 5;
      if (s.x > w + 5) s.x = -5;
      if (s.y < -5) s.y = h + 5;
      if (s.y > h + 5) s.y = -5;

      const alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(s.phase));

      // subtle halo on larger stars
      if (s.r > 1.1) {
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
        grad.addColorStop(0, `rgba(180, 210, 255, ${alpha * 0.35})`);
        grad.addColorStop(1, "rgba(180, 210, 255, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 232, 255, ${alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  size();
  init();
  draw();

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      size();
      init();
    }, 150);
  });
})();

/* ---------- Nav scroll state ---------- */
(function navScroll() {
  const nav = document.getElementById("nav");
  if (!nav) return;
  const onScroll = () => {
    if (window.scrollY > 20) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();

/* ---------- Reveal on scroll ---------- */
(function reveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -80px 0px" }
  );

  els.forEach((el) => {
    // stagger within same parent group
    const parent = el.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter((c) =>
        c.classList.contains("reveal")
      );
      const index = siblings.indexOf(el);
      if (index >= 0) {
        el.style.transitionDelay = `${Math.min(index, 5) * 90}ms`;
      }
    }
    io.observe(el);
  });
})();

/* ---------- Count up ---------- */
(function countUp() {
  const nums = document.querySelectorAll(".stat__num");
  if (!nums.length) return;

  const format = (n) => n.toLocaleString("ja-JP");

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseInt(el.dataset.count, 10) || 0;
        const suffix = el.dataset.suffix || "";
        const duration = 2200;
        const start = performance.now();

        function tick(now) {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 4);
          const val = Math.floor(target * eased);
          el.textContent = format(val) + suffix;
          if (t < 1) requestAnimationFrame(tick);
          else el.textContent = format(target) + suffix;
        }
        requestAnimationFrame(tick);
        io.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  nums.forEach((n) => io.observe(n));
})();

/* ---------- Device slider (Interactive Math Games) ---------- */
(function deviceSlider() {
  const image = document.getElementById("deviceImage");
  const dotsWrap = document.getElementById("deviceDots");
  const titleEl = document.getElementById("deviceCaptionTitle");
  if (!image || !dotsWrap) return;

  // The source image is a 2x2 grid of 4 game screens.
  // We pan through each quadrant using background-position.
  const scenes = [
    { pos: "0% 0%", title: "The Addition Riddle" },
    { pos: "100% 0%", title: "Correct! — Instant Feedback" },
    { pos: "0% 100%", title: "Story-driven Puzzles" },
    { pos: "100% 100%", title: "Number Path Challenge" },
  ];

  scenes.forEach((_, i) => {
    const dot = document.createElement("div");
    dot.className = "device__dot" + (i === 0 ? " active" : "");
    dotsWrap.appendChild(dot);
  });

  const dotEls = dotsWrap.querySelectorAll(".device__dot");
  let idx = 0;
  image.style.backgroundPosition = scenes[0].pos;
  if (titleEl) titleEl.textContent = scenes[0].title;

  setInterval(() => {
    dotEls[idx].classList.remove("active");
    idx = (idx + 1) % scenes.length;
    dotEls[idx].classList.add("active");
    image.style.backgroundPosition = scenes[idx].pos;

    if (titleEl) {
      titleEl.classList.add("is-fading");
      setTimeout(() => {
        titleEl.textContent = scenes[idx].title;
        titleEl.classList.remove("is-fading");
      }, 400);
    }
  }, 3400);
})();

/* ---------- Smooth nav scroll offset fix ---------- */
(function smoothNav() {
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 20;
      window.scrollTo({ top: y, behavior: "smooth" });
    });
  });
})();
