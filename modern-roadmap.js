const svgNS = 'http://www.w3.org/2000/svg';
const icons = [
  '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4M8 10.5h5"/>',
  '<rect x="5" y="5" width="14" height="14" rx="1"/><path d="M8 9h8m-8 3h8m-8 3h4"/>',
  '<path d="M5 18.5h5l8.5-8.5-5-5L5 13.5v5ZM11.5 7l5 5M5 15l3.5 3.5"/>',
  '<path d="M5 5v14h14M8.5 15l3-4 3 1.5L18 8"/><circle cx="18" cy="8" r=".75"/>',
];

for (const roadmap of document.querySelectorAll('[data-roadmap]')) {
  const track = roadmap.querySelector('[data-tablist]');
  if (!track) continue;
  const nodes = [...track.querySelectorAll('button[data-tab]')];
  const panels = nodes.map(node => document.getElementById(node.dataset.tab));
  if (!nodes.length || panels.some(panel => !panel || !roadmap.contains(panel))) continue;

  const trackSvg = document.createElementNS(svgNS, 'svg');
  trackSvg.classList.add('roadmap-wiring');
  trackSvg.setAttribute('aria-hidden', 'true');
  const connections = nodes.slice(1).map(() => {
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('pathLength', '1');
    trackSvg.append(path);
    return path;
  });
  track.prepend(trackSvg);

  let active = 0;
  let frame = 0;
  let currentAnimation;
  const reduction = window.matchMedia('(prefers-reduced-motion: reduce)');

  function layout() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = track.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      trackSvg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
      const anchors = nodes.map(node => {
        const b = node.getBoundingClientRect();
        return {
          x: b.left - rect.left + b.width / 2,
          y: b.top - rect.top + b.height / 2,
          l: b.left - rect.left,
          r: b.right - rect.left,
          t: b.top - rect.top,
          b: b.bottom - rect.top,
        };
      });
      const twoColumns = anchors.length > 2 && anchors[2].x < anchors[1].x;
      connections.forEach((edge, i) => {
        const a = anchors[i], b = anchors[i + 1];
        let route;
        if (twoColumns && b.x < a.x) {
          const middle = (a.b + b.t) / 2;
          route = `M ${a.x} ${a.b} C ${a.x} ${middle} ${a.x} ${middle} ${(a.x + b.x) / 2} ${middle} S ${b.x} ${middle} ${b.x} ${b.t}`;
        } else {
          const middle = (a.r + b.l) / 2;
          route = `M ${a.r} ${a.y} C ${middle} ${a.y} ${middle} ${b.y} ${b.l} ${b.y}`;
        }
        edge.setAttribute('d', route);
      });
    });
  }

  function select(index, animate = false) {
    if (animate && index === active) return;
    active = index;
    nodes.forEach((node, i) => {
      node.setAttribute('aria-expanded', String(i === index));
      node.classList.toggle('is-visited', i < index);
      panels[i].hidden = i !== index;
    });
    connections.forEach((edge, i) => edge.classList.toggle('is-completed', i < index));
    currentAnimation?.cancel();
    if (animate && !reduction.matches && panels[index].animate) {
      currentAnimation = panels[index].animate([
        { opacity: 0.78, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 220, easing: 'cubic-bezier(.2,.7,.3,1)' });
    }
  }

  nodes.forEach((button, index) => {
    const original = button.querySelector('[aria-hidden]');
    const ordinal = String(index + 1).padStart(2, '0');
    const label = button.textContent.trim().replace(/^\d{2}\s*/, '');
    original?.remove();
    const title = document.createElement('span');
    title.className = 'roadmap-label';
    title.textContent = label;
    const number = document.createElement('span');
    number.className = 'roadmap-number';
    number.textContent = ordinal;
    number.setAttribute('aria-hidden', 'true');
    const graphic = document.createElement('span');
    graphic.className = 'roadmap-glyph';
    graphic.setAttribute('aria-hidden', 'true');
    graphic.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">${icons[index % icons.length]}</svg>`;
    button.replaceChildren(graphic, title, number);
    button.setAttribute('aria-controls', panels[index].id);
    button.addEventListener('click', () => select(index, true));
    button.addEventListener('keydown', event => {
      let next;
      if (['ArrowRight', 'ArrowDown'].includes(event.key)) next = (index + 1) % nodes.length;
      if (['ArrowLeft', 'ArrowUp'].includes(event.key)) next = (index - 1 + nodes.length) % nodes.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = nodes.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      nodes[next].focus();
      select(next, true);
    });
  });

  const cue = document.createElement('p');
  cue.className = 'roadmap-cue';
  cue.textContent = 'Select a step to see what you get.';
  track.after(cue);
  track.hidden = false;
  roadmap.classList.add('is-roadmap-ready');
  select(0);
  layout();
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(track);
  else window.addEventListener('resize', layout, { passive: true });
  window.addEventListener('pageshow', layout);
}
