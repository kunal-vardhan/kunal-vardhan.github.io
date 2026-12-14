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
      $(".lumos-trigger span").textContent = on ? "Nox" : "Lumos";
      $(".lumos-message").textContent = on
        ? "Those rewatches paid off."
        : "A little light?";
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
    ".chart img,.portrait .punct,.network",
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

// Keep every original description in the document. Add selection controls only
// after the interactive illustration can be built.
(() => {
  const all = (selector, el = document) => Array.from(el.querySelectorAll(selector));
  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const art = (name, cls = "glass-art") => {
    const img = make("img", cls);
    img.alt = "";
    img.loading = "lazy";
    img.width = img.height = 240;
    img.src = "/studio/" + name + ".webp";
    return img;
  };
  const root = document.documentElement;
  const calm = () => root.classList.contains("calm");
  const key = (cls, title) => {
    const b = make("button", cls, title);
    b.type = "button";
    return b;
  };
  function select(buttons, callback, start = 0) {
    function choose(i) {
      buttons.forEach((b, n) => b.setAttribute("aria-pressed", n === i));
      callback(i);
    }
    buttons.forEach((b,i) => {
      b.onclick = () => choose(i);
      b.onkeydown = e => {
        if (!["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(e.key)) return;
        e.preventDefault();
        const n = (i + (/Left|Up/.test(e.key) ? -1 : 1) + buttons.length) % buttons.length;
        buttons[n].focus({preventScroll:true});
        choose(n);
      };
    });
    choose(start);
  }
  // A different focal object and question for each planning input.
  const map = document.querySelector(".strategy-map");
  if (map) {
    const scenes = ["stack","amp","audit","column","links","results"];
    const prompts = [
      "What can a buyer do with this product that they can’t do with their current setup?",
      "Who’s using the software, and who has to approve the spend?",
      "Do buyers want a definition, a fix or a side-by-side comparison?",
      "Can an existing guide answer the question with a better example?",
      "What do prospects keep asking on demos that the website still doesn’t explain?",
      "Which deal or product launch would this page help with?"
    ];
    const stage = make("div","input-stage"), disc = make("div","input-disc");
    stage.setAttribute("role","group");
    stage.setAttribute("aria-label","Select a planning input");
    const nodes = all(".strategy-node",map);
    const buttons = nodes.map((node,i) => {
      const button = key("input-key k"+i, node.querySelector("strong").textContent);
      node.append(make("p","decision-question",prompts[i]));
      node.id = "input-"+i;
      button.setAttribute("aria-controls",node.id);
      return button;
    });
    const focus = make("div","input-model");
    stage.append(disc, focus, ...buttons);
    map.prepend(stage);
    map.classList.add("interactive");
    map.lastElementChild.setAttribute("aria-live","polite");
    select(buttons, i => {
      nodes.forEach((node,k) => node.hidden = k!==i);
      focus.replaceChildren(art(scenes[i]));
      disc.style.setProperty("--spin", i*60+"deg");
    });
  }

  // The bands are linked to example deliverables. Their accessible names
  // include the same wording that appears in the static diagram.
  const funnel = document.querySelector(".funnel");
  if (funnel) {
    const examples = [
      "Guide · What is API management?",
      "Comparison · DigitalAPI vs. MuleSoft",
      "Cost page · What will implementation cost?",
      "Troubleshooting · Fix an API rate limit error"
    ];
    const readout = make("p","diagram-example");
    readout.setAttribute("aria-live","polite");
    const buttons = Array.from(funnel.children, el => {
      const [label, description] = el.textContent.split(" · ");
      const b = key("band");
      b.append(make("b","",label),make("span","",description));
      return b;
    });
    funnel.replaceChildren(...buttons);
    funnel.after(readout);
    select(buttons,i => readout.textContent=examples[i]);
  }
  // Position the buttons and their connectors in the same coordinate space.
  for (const cluster of all(".cluster,.cluster-map")) {
    const detailed = cluster.matches(".cluster-map");
    const prompts = detailed ? [
      "The pillar introduces API management and gives readers a route into each question.",
      "A pricing page helps a buyer estimate what the shortlist will cost.",
      "A comparison narrows the list of tools against the team’s requirements.",
      "A troubleshooting page takes a developer from an error to a fix.",
      "An implementation guide explains the work involved in switching.",
      "An architecture guide shows where a marketplace fits in the API stack."
    ] : [
      "A guide to API management links out to the buyer’s next question.",
      "Start with a definition and show how an API gateway works.",
      "Show where an API gateway fits in a healthcare platform.",
      "Explain what to do when a request hits a rate limit.",
      "Compare the two platforms the team has shortlisted.",
      "Give buyers an implementation checklist before they book a demo."
    ];
    const points = [[50,50],[50,10],[82,35],[77,83],[23,83],[18,35]];
    const paper = make("p","diagram-example");
    paper.setAttribute("aria-live","polite");
    const buttons = Array.from(cluster.children,(el,i) => {
      const b = key("topic-key");
      b.innerHTML=el.innerHTML;
      b.style.left=points[i][0]+"%";
      b.style.top=points[i][1]+"%";
      return b;
    });
    const ns="http://www.w3.org/2000/svg";
    const diagram=document.createElementNS(ns,"svg");
    diagram.setAttribute("viewBox","0 0 100 100");
    diagram.setAttribute("preserveAspectRatio","none");
    diagram.setAttribute("aria-hidden","true");
    const paths=points.slice(1).map(([x,y]) => {
      const line = document.createElementNS(ns,"path");
      line.setAttribute("d","M50 50 L"+x+" "+y);
      diagram.append(line);
      return line;
    });
    cluster.replaceChildren(diagram,...buttons);
    cluster.classList.add("linked");
    cluster.after(paper);
    select(buttons, i => {
      paths.forEach((p,k) => p.classList.toggle("carrying", !i || i===k+1));
      paper.textContent=prompts[i];
    });
  }
  // Service plates stay in a fixed column. Only their glass parts move.
  function install(group, selector, images, slot) {
    for (const parent of all(group)) all(selector,parent).forEach((item,i) => {
      const img=art(images[i%images.length]);
      (slot ? item.querySelector(slot) : item)?.prepend(img);
    });
  }
  install(".service-path",":scope > li",["column","strategy","audit","links"],".journey-number");
  install(".journey",":scope > li",["audit","links","stack","results"],".journey-number");
  install(".roadmap",":scope > article",["stack","links","column","results"]);
  install(".process-widget",".process-output",["audit","stack","column","results"]);
  install(".case-hub-list",".case-hub-card",["links","column","results","stack"],".case-thumb");
  install(".saas-grid",".saas-card",["audit","strategy","links","column","results","stack"]);
  const board=document.querySelector(".lumos-board");
  if (board) {
    const stars=make("div","sky");
    stars.setAttribute("aria-hidden","true");
    for (let i=0;i<54;i++) {
      const s=make("i","");
      s.style.left=((i*79.3)%100)+"%";
      s.style.top=((i*i*4.7+14)%100)+"%";
      s.style.animationDelay=-(i%13)*.42+"s";
      stars.append(s);
    }
    board.prepend(stars);
  }

  // Perspective is local to each scene. Only visible surfaces respond to
  // scroll and pointer input. All reading and click targets stay in flow.
  const scenes = all(".service-path li,.journey li,.input-stage,.cluster,.cluster-map,.funnel,.roadmap article,.case-hub-card,.case-flow-step,.journey-lane,.lumos-fact,.feud,.process-output,.case-page-metrics > div,.feedback-stage,.review-card,.selected-sample,.visual-work-card,.saas-card,.proof-gallery figure,.evidence-frame,.case-meta,.calendar-grid-wrap,.service-index a,.fact-row");
  const visible = new Set();
  let tick = 0, targetX = 0, targetY = 0, x = 0, y = 0;
  function schedule() {
    if (!tick && visible.size && !calm()) tick=requestAnimationFrame(paint);
  }
  function paint() {
    tick=0;
    if(calm()) return;
    x+=(targetX-x)*.11;
    y+=(targetY-y)*.11;
    const height=innerHeight;
    const batch=Array.from(visible, el => {
      const r=el.getBoundingClientRect();
      const t=Math.max(-1,Math.min(1, (r.y+r.height/2-height*.5)/height*1.55));
      return [el,t];
    });
    for(const [el,t] of batch) {
      el.style.setProperty("--turn", (x*7+t*12).toFixed(2)+"deg");
      el.style.setProperty("--tip", (y*-6-t*9).toFixed(2)+"deg");
      el.style.setProperty("--drift", (t*26+x*6).toFixed(2)+"px");
      el.style.setProperty("--shine", (50+x*40-t*25).toFixed(1)+"%");
      el.style.setProperty("--rise", (Math.max(0,t-.28)*24).toFixed(2)+"px");
      el.style.setProperty("--slope",(Math.max(0,t-.28)*13).toFixed(2)+"deg");
    }
    if(Math.abs(x-targetX)+Math.abs(y-targetY)>.003) schedule();
  }
  const observer=new IntersectionObserver(entries => {
    for(const {target,isIntersecting} of entries) {
      if(isIntersecting) {
        visible.add(target);
        target.classList.add("entered");
      } else visible.delete(target);
    }
    schedule();
  },{rootMargin:"40px"});
  scenes.forEach(el => {el.classList.add("relief");observer.observe(el);});
  addEventListener("pointermove", e => {
    if (e.pointerType!=="mouse" || calm()) return;
    targetX=e.clientX/innerWidth*2-1;
    targetY=e.clientY/innerHeight*2-1;
    schedule();
  },{passive:true});
  addEventListener("scroll",schedule,{passive:true});
  addEventListener("resize",schedule);
  addEventListener("studio-motion",schedule);
})();
