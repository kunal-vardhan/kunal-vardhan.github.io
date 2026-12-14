(() => {
  const root = document.documentElement,
    $ = (s, p = document) => p.querySelector(s),
    all = (s, p = document) => [...p.querySelectorAll(s)];
  const motion = $("#motion"),
    mq = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = mq.matches,
    frame;
  try {
    paused ||= sessionStorage.kvPause === "true";
  } catch {}
  function mode(on) {
    paused = on;
    root.classList.toggle("calm", on);
    motion.title = on ? "Resume motion" : "Pause motion";
    motion.setAttribute("aria-label", motion.title);
    motion.setAttribute("aria-pressed", on);
    dispatchEvent(new Event("studio-motion"));
    animate();
  }
  motion.onclick = () => {
    mode(!paused);
    try {
      sessionStorage.kvPause = String(paused);
    } catch {}
  };
  mq.addEventListener("change", (e) => mode(e.matches));
  const menu = $("#menu"),
    nav = $("#site-nav");
  function open(on) {
    nav.classList.toggle("open", on);
    menu.setAttribute("aria-expanded", on);
  }
  menu.onclick = () => open(!nav.classList.contains("open"));
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) open(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      open(false);
      menu.focus();
    }
  });
  for (const b of all("[data-show]"))
    b.onclick = () => document.getElementById(b.dataset.show)?.showModal();
  for (const d of all("dialog")) {
    d.onclick = (e) => {
      const r = d.getBoundingClientRect();
      if (
        e.target === d &&
        (e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom)
      )
        d.close();
    };
  }
  function tabs(group, panel) {
    const el = $(group);
    if (!el) return;
    el.hidden = false;
    const items = all("button", el),
      cards = all(panel);
    el.role = "tablist";
    const select = (i) =>
      items.forEach((b, k) => {
        b.setAttribute("aria-selected", i === k);
        b.tabIndex = i === k ? 0 : -1;
        cards[k].hidden = i !== k;
      });
    items.forEach((b, k) => {
      b.role = "tab";
      b.id ||= cards[k].id + "-tab";
      b.setAttribute("aria-controls", cards[k].id);
      cards[k].role = "tabpanel";
      cards[k].setAttribute("aria-labelledby", b.id);
      b.onclick = () => select(k);
      b.onkeydown = (e) => {
        if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
          let i =
            (k + items.length + (e.key === "ArrowLeft" ? -1 : 1)) %
            items.length;
          select(i);
          items[i].focus();
        }
      };
    });
    select(0);
  }
  tabs(".process-tabs", ".process-step");
  tabs(".feedback-options", ".feedback-panel");
  all(".filterable-work").forEach((group) => {
    const buttons = all(".work-filter", group);
    buttons.forEach((b) => {
      b.setAttribute("aria-pressed", b.classList.contains("is-active"));
      b.onclick = () => {
        buttons.forEach((c) => {
          c.classList.toggle("is-active", c === b);
          c.setAttribute("aria-pressed", c === b);
        });
        all(".visual-work-card", group).forEach(
          (card) =>
            (card.hidden =
              b.dataset.filter !== "all" &&
              card.dataset.category !== b.dataset.filter),
        );
      };
    });
  });
  const lumos = $(".lumos-board");
  if (lumos) {
    lumos.onpointermove = (e) => {
      if (paused) return;
      const r = lumos.getBoundingClientRect();
      lumos.style.setProperty("--x", e.clientX - r.x + "px");
      lumos.style.setProperty("--y", e.clientY - r.y + "px");
    };
    $(".lumos-trigger").onclick = (e) => {
      let on = lumos.classList.toggle("lit");
      e.currentTarget.setAttribute("aria-pressed", on);
      e.currentTarget.textContent = on ? "Nox" : "Lumos?";
      $(".lumos-message").textContent = on
        ? "Lumos!"
        : "Move the light around. Or try a spell.";
    };
  }
  if (location.search.includes("hero=off")) $(".opening .object")?.remove();
  let tx = 0,
    ty = 0,
    x = 0,
    y = 0;
  const sculptures = all(".object").map((el) => ({
    el,
    parts: all(".sculpt,.amp,.hash,.orbit,.orb", el),
  }));
  for (const { el } of sculptures)
    el.style.setProperty("--surface", "url(" + $(".master", el).src + ")");
  const views = all(
    ".chart img,.portrait .punct,.network,.case-thumb,.feedback-stage,.service-path li,.journey li,.strategy-node,.selected-sample",
  );
  const links = all(".case-aside a");
  function animate() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function update() {
    frame = 0;
    root.classList.toggle("scrolled", scrollY > 10);
    x += (tx - x) * 0.093;
    y += (ty - y) * 0.093;
    for (const { el, parts } of sculptures) {
      let r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const t = Math.max(
        -1,
        Math.min(1, (innerHeight * 0.5 - r.top - r.height * 0.5) / innerHeight),
      );
      parts.forEach((el, i) => {
        const z =
          [0, 2, -1.8, -0.8, 2.6, -2.1][i] * (innerWidth < 741 ? 0.35 : 1);
        el.style.transform = paused
          ? ""
          : i === 3
            ? "rotate(" + (-29 + 5 * x + t * 17) + "deg)"
            : "translate3d(" +
              (x * (z * 13 + 6) + t * 25 * z) +
              "px," +
              (y * (z * 9 + 4) - z * t * 57) +
              "px,0) rotateX(" +
              (-y * 6 + t * 19) +
              "deg) rotateY(" +
              (x * 9 - t * 21) +
              "deg) rotateZ(" +
              -t * 9 +
              "deg) scale(" +
              (1 + t * 0.12) +
              ")";
      });
    }
    views.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const n = Math.max(
        -1,
        Math.min(1, (innerHeight * 0.5 - r.top - r.height * 0.5) / innerHeight),
      );
      const big = el.matches(".chart img,.portrait .punct,.network");
      el.style.transform = paused
        ? ""
        : "perspective(1150px) rotateY(" +
          (big ? x * 8 + n * 26 : 0) +
          "deg) rotateX(" +
          (big ? y * 7 - n * 18 : Math.min(0, n + 0.17) * -14) +
          "deg) translateZ(" +
          (big ? n * 87 : Math.min(0, n + 0.17) * 110) +
          "px)";
    });
    let active = links
      .filter(
        (a) => $(a.hash)?.getBoundingClientRect().top < innerHeight * 0.38,
      )
      .pop();
    links.forEach((a) => a.classList.toggle("active", active === a));
    if (
      !paused &&
      sculptures.length &&
      Math.abs(x - tx) + Math.abs(y - ty) > 0.001
    )
      animate();
  }
  addEventListener(
    "pointermove",
    (e) => {
      if (paused || e.pointerType !== "mouse") return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
      animate();
    },
    { passive: true },
  );
  addEventListener("scroll", animate, { passive: true });
  addEventListener("resize", animate);
  mode(paused);
})();
(() => {
  const choices = [...document.querySelectorAll(".keywords button")];
  if (!choices.length) return;
  const samples = [
    [
      "An API overview and a rate-limit error guide belong together. But they answer different questions, so each gets its own page.",
      "See the API content map",
      "/case-studies/api-organic-growth.html#planning",
    ],
    [
      "A buyer researching a platform needs more than a definition. I map the questions about cost, integration and alternatives that come next.",
      "Explore the enterprise software project",
      "/case-studies/enterprise-software-content.html",
    ],
    [
      "When buyers ask how two tools differ, I link the introductory guide to a comparison. They can go straight to the trade-offs.",
      "See the comparison page",
      "/work.html#featured-2",
    ],
    [
      "For generative search, I’d make each claim easy to check. If a page compares two products, I’d name the feature, the limits and the source.",
      "See how I research a page",
      "/case-studies/api-organic-growth.html#execution",
    ],
    [
      "For answer engines, I’d start with the question. If an API request fails, explain what the error means before walking through the fix.",
      "Read the troubleshooting sample",
      "/work.html#featured-1",
    ],
    [
      "Someone searching for “API rate limit exceeded” needs a fix. Someone comparing DigitalAPI and MuleSoft needs to choose a platform.",
      "See both writing samples",
      "/work.html#selected-work-title",
    ],
  ];
  function show(i) {
    const [copy, label, href] = samples[i];
    const p = document.createElement("p"),
      a = document.createElement("a");
    p.textContent = copy;
    a.href = href;
    a.textContent = label;
    a.className = "text-link";
    document.querySelector(".answer").replaceChildren(p, a);
    choices.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  }
  choices.forEach((b, i) => {
    b.onclick = () => show(i);
  });
  show(5);
})();
