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
              (b.dataset.filter === "saas" ? ["consumer","local"].includes(card.dataset.category) : card.dataset.category !== b.dataset.filter)),
        );
      };
    });
    buttons.find(b => b.dataset.filter === "saas")?.click();
    const revealTarget = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target?.hidden && group.contains(target)) {
        buttons.find(b => b.dataset.filter === "all")?.click();
        target.scrollIntoView({ block: "start" });
      }
    };
    revealTarget();
    addEventListener("hashchange", revealTarget);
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
      "Can a check catch the wrong price even when the endpoint returns 200?",
      "Who gets paged when checkout breaks, and who signs off on a new tool?",
      "Do results compare response checks or just list software?",
      "Which guide already ranks for this question?",
      "What was the last checkout failure that uptime checks missed?",
      "How will sales decide which demo requests are a fit?"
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
      "Guide · Why checkout can fail when the API returns 200",
      "Comparison · Uptime checks vs response validation",
      "Cost example · Monitor checkout every minute across three regions",
      "Tutorial · Reduce duplicate alerts during a checkout incident"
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
      "The API monitoring guide connects basic uptime checks to response validation.",
      "Link from the uptime guide to the comparison where an HTTP status stops telling the full story.",
      "Link a checkout tutorial to a worked example of a price mismatch.",
      "Send a reader debugging bad data to the response validation tutorial.",
      "Let comparison readers estimate the cost of repeated checks.",
      "Offer a demo with a sample checkout flow after the cost breakdown."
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
  const scenes = all(".scope-cards article,.service-path li,.journey li,.input-stage,.cluster,.cluster-map,.funnel,.roadmap article,.case-hub-card,.case-flow-step,.journey-lane,.lumos-fact,.feud,.process-output,.case-page-metrics > div,.feedback-stage,.review-card,.selected-sample,.visual-work-card,.saas-card,.proof-gallery figure,.evidence-frame,.case-meta,.calendar-grid-wrap,.service-index a,.fact-row");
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

// No enquiry details enter the aggregate activity counters.
(() => {
  const {emit,endpoint,live} = window.portfolioActivity || {emit:()=>{},live:false};
  if (location.pathname.match(/^\/case-studies\/(?!index).+\.html$/)) emit('case_study_view','article');
  for (const a of document.querySelectorAll('.visual-work-head a,.selected-sample a,.case-reading a,.sample')) {
    a.addEventListener('click', () => emit('sample_open', a.closest('.visual-work-card')?.id || a.pathname+a.hash));
  }
  for (const card of document.querySelectorAll('.visual-work-card,.sample')) {
    let timer;
    card.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') timer = setTimeout(() => emit('sample_preview',card.id || card.pathname),1200);
    });
    card.addEventListener('pointerleave',()=>clearTimeout(timer));
  }
  const email = 'kunalwritescopy@gmail.com';
  const direct = document.querySelector('.email,.contact-actions a[href^="mailto:"]');
  direct?.addEventListener('click',()=>emit('email_open','direct'));
  if (!window.HTMLDialogElement?.prototype.showModal) return;
  const dialog = document.createElement('dialog');
  dialog.id='project';
  dialog.setAttribute('aria-labelledby','project-title');
  dialog.setAttribute('data-lenis-prevent','');
  dialog.innerHTML = '<button type="button" class="dismiss" aria-label="Close project enquiry">×</button>'+
    '<p class="eyebrow">Project enquiry</p><h2 id="project-title">Tell me where you’re stuck</h2>'+
    (live ? '<p>I’ll use these details to reply to your enquiry.</p>' : '<p>You can copy your message or send it using your email app.</p>')+
    '<form id="project-form">'+
    (live ? '<label>Reply email<input type="email" name="reply" autocomplete="email" required maxlength="180" placeholder="you@company.com"></label><div hidden><label>Leave blank<input name="extra" type="text" tabindex="-1" autocomplete="off"></label></div>' : '')+
    '<label>What do you need?<select><option>Help deciding where to start</option><option>SaaS writing</option><option>SEO content strategy</option><option>A content audit</option><option>Technical SEO</option></select></label>'+
    '<label>Website <span>(optional)</span><input type="text" name="site" inputmode="url" autocomplete="url" maxlength="180" placeholder="yourcompany.com"></label>'+
    '<label>What would you like to improve?<textarea rows="3" required maxlength="600" placeholder="We get traffic to our guides, but very few demo requests."></textarea></label>'+
    '<p role="status" aria-live="polite" tabindex="-1"></p>'+
    '<div class="draft-actions">'+
      (live ? '<button type="submit" class="btn btn-primary">Send enquiry</button>' : '')+
      '<a class="btn '+(live?'btn-secondary':'btn-primary')+'" id="compose">Open email draft</a></div></form>'+
    '<div class="draft-actions"><button type="button" class="text-link" id="copy-draft">Copy message</button><button type="button" class="text-link" id="copy-email">Copy email address</button><a class="text-link" href="https://www.linkedin.com/in/kunal-vardhan">LinkedIn</a></div>'+
    '<p class="draft-address">'+email+'</p>';
  document.body.append(dialog);
  const find = s => dialog.querySelector(s);
  const service = find('select'), website = find('[name=site]'), note = find('textarea'), status = find('[role=status]');
  const kind = location.pathname.split('/')[2];
  service.selectedIndex = ['','content-marketing','content-strategy','content-audit','technical-seo'].indexOf(kind);
  if(service.selectedIndex < 0) service.selectedIndex=0;
  const form = find('form'), submit = find('[type=submit]');
  let requestId, sending=false, sent=false;
  function draft() {
    return ['Hi Kunal,','I’d like to discuss '+service.value.toLowerCase().replace('saas','SaaS').replace('seo','SEO')+'.',
      website.value.trim() && 'Our website is '+website.value.trim(), note.value.trim()].filter(Boolean).join('\n\n');
  }
  function update() {
    find('#compose').href='mailto:'+email+'?subject='+encodeURIComponent('Project enquiry · '+service.value)+'&body='+encodeURIComponent(draft());
    status.textContent='';
    find('.manual-copy')?.remove();
  }
  dialog.addEventListener('input', () => {
    update();
    requestId = undefined;
    if(sent){
      sent=false;
      submit.disabled=false;
      submit.textContent='Send enquiry';
    }
  });
  dialog.addEventListener('change', update);
  find('.dismiss').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)) dialog.close();
  };
  let prepared=false;
  dialog.addEventListener('input',()=>{
    if (!prepared) emit('inquiry_started','draft');
    prepared=true;
  });
  form.onsubmit=async e=>{
    e.preventDefault();
    if (!live || sending || sent) return;
    if (!note.value.trim()) {
      status.textContent='Please add a short message.';
      note.focus();
      return;
    }
    sending=true;
    submit.disabled=true;
    submit.textContent='Sending…';
    status.textContent='';
    const fields=[...form.querySelectorAll('input, select, textarea')];
    fields.forEach(el=>el.disabled=true);
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),12000);
    try {
      requestId ||= crypto.randomUUID();
      const response=await fetch(endpoint,{
        method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
        signal:controller.signal,
        body:JSON.stringify({action:'send',id:requestId,page:location.pathname.replace(/\/index\.html$/, '/'),
          topic:service.value,website:website.value.trim(),email:find('[name=reply]').value.trim(),
          message:note.value.trim(),extra:find('[name=extra]').value})
      });
      if (response.status!==204) throw new Error('Unconfirmed');
      sent=true;
      prepared=false;
      form.reset();
      submit.textContent='Received';
      update();
      status.textContent='Thanks. Your message is in my inbox. I’ll reply by email.';
    } catch {
      status.textContent='I couldn’t confirm delivery. Retry or use the email draft below. Your message is still here.';
      submit.disabled=false;
      submit.textContent='Retry';
    } finally {
      sending=false;
      clearTimeout(timeout);
      fields.forEach(el=>el.disabled=false);
      if(dialog.open) status.focus();
    }
  };
  find('#compose').onclick=()=>emit('email_open','draft');
  const copy=async (value,what)=>{
    find('.manual-copy')?.remove();
    try {
      await navigator.clipboard.writeText(value);
      status.textContent=what==='email'?'Address copied.':'Message copied. Paste it into your email or LinkedIn.';
      emit('inquiry_copy',what);
    } catch {
      status.textContent='Copy the selected text below.';
      const text=document.createElement('textarea');
      text.className='manual-copy';
      text.setAttribute('aria-label','Text to copy');
      text.readOnly=true;
      text.value=value;
      dialog.append(text);
      text.focus();
      text.select();
    }
  };
  find('#copy-email').onclick=()=>copy(email,'email');
  find('#copy-draft').onclick=()=>copy(draft(),'draft');
  function open() {
    if(sent) {
      sent=false;
      submit.disabled=false;
      submit.textContent='Send enquiry';
      requestId=undefined;
    }
    update();
    dialog.showModal();
    emit('inquiry_open','project');
  }
  for(const a of document.querySelectorAll('a.nav-cta,.btn[href$="#contact"],.saas-conversion .btn[href^="mailto:"]')) {
    a.setAttribute('aria-haspopup','dialog');
    a.onclick=e=>{
      if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open();
    };
  }
  if(direct){
    const actions=document.createElement('div');
    actions.className='direct-contact';
    actions.innerHTML='<button type="button" class="text-link" aria-haspopup="dialog">Send a project enquiry</button>';
    actions.firstChild.onclick=open;
    direct.after(actions);
  }
})();
