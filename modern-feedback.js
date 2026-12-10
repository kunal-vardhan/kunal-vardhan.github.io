const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
for (const root of document.querySelectorAll('[data-client-feedback]')) {
  const stage = root.querySelector('[data-feedback-stage]');
  const tabsWrap = root.querySelector('[data-feedback-tabs]');
  const tabs = [...(tabsWrap?.querySelectorAll('button[aria-controls]') || [])];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  if (!stage || !tabsWrap || tabs.length < 2 || panels.some(panel => !panel || !stage.contains(panel))) continue;

  let selected = 0, sheetMotion = null, tiltFrame = 0;
  const resetTilt = () => {
    if (tiltFrame) cancelAnimationFrame(tiltFrame);
    tiltFrame = 0;
    stage.classList.remove('is-following');
    for (const name of ['rotate-x','rotate-y','spot-x','spot-y']) stage.style.removeProperty('--feedback-'+name);
  };
  function choose(next, moveFocus=false, animate=true) {
    if (next === selected && !animate) return;
    sheetMotion?.cancel();
    resetTilt();
    tabs.forEach((tab, i) => {
      const active = i === next;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
      panels[i].tabIndex = active ? 0 : -1;
    });
    if (animate && next !== selected && !reduced.matches && panels[next].animate) {
      const direction = next > selected ? 1 : -1;
      sheetMotion = panels[next].animate(
        [
          { transform:`translate3d(${direction * 13}px,8px,-16px) rotateY(${direction * 3}deg)`, opacity:.62 },
          { transform:'translate3d(0,0,0) rotateY(0deg)', opacity:1 }
        ],
        {duration:270,easing:'cubic-bezier(.2,.64,.27,1)'}
      );
    }
    selected = next;
    if (moveFocus) tabs[next].focus({preventScroll:true});
  }
  tabsWrap.setAttribute('role','tablist');
  tabs.forEach((tab,i) => {
    tab.setAttribute('role','tab');
    panels[i].setAttribute('role','tabpanel');
    panels[i].setAttribute('aria-labelledby',tab.id);
    tab.addEventListener('click',() => choose(i));
    tab.addEventListener('keydown',event => {
      const keys = ['ArrowRight','ArrowLeft','Home','End'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0
        : event.key === 'End' ? tabs.length - 1
        : (i + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      choose(next,true);
    });
  });
  // Toggle visibility only after all controls are initialized. Without script,
  // all testimonials are readable and the ornamental tab bar is omitted.
  selected = -1;
  choose(0,false,false);
  tabsWrap.hidden = false;

  stage.addEventListener('pointermove',event => {
    if (reduced.matches || !finePointer.matches || event.pointerType !== 'mouse') return;
    if (tiltFrame) cancelAnimationFrame(tiltFrame);
    const {clientX,clientY} = event;
    tiltFrame = requestAnimationFrame(() => {
      tiltFrame = 0;
      const bounds = stage.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const clamp = value => Math.max(0,Math.min(1,value));
      const px = clamp((clientX - bounds.left) / bounds.width);
      const py = clamp((clientY - bounds.top) / bounds.height);
      stage.classList.add('is-following');
      stage.style.setProperty('--feedback-rotate-x',`${((.5-py) * 3).toFixed(2)}deg`);
      stage.style.setProperty('--feedback-rotate-y',`${((px-.5) * 4).toFixed(2)}deg`);
      stage.style.setProperty('--feedback-spot-x',`${(px*100).toFixed(1)}%`);
      stage.style.setProperty('--feedback-spot-y',`${(py*100).toFixed(1)}%`);
    });
  },{passive:true});
  stage.addEventListener('pointerleave',resetTilt);
  stage.addEventListener('pointercancel',resetTilt);
  window.addEventListener('pagehide',() => {resetTilt();sheetMotion?.cancel();});
  reduced.addEventListener?.('change',() => {resetTilt();sheetMotion?.cancel();});
}
