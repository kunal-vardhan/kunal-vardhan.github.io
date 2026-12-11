// Keep the readable HTML and its links available if WebGL or the bundle fails.
const stage = document.getElementById('words-in-space');
const fallback = (reason) => {
  stage.dataset.renderStatus = reason?.message || String(reason || 'scene-error');
  console.warn('Words in Space fallback:', stage.dataset.renderStatus);
  stage?.classList.remove('world-ready');
  stage?.classList.add('world-fallback');
  stage?.style.removeProperty('--intro-opacity');
  document.querySelector('.world-intro')?.removeAttribute('inert');
  document.querySelector('.world-proof')?.removeAttribute('inert');
  const motion = stage?.querySelector('.world-motion'); if (motion) motion.hidden = true;
  const hint = stage?.querySelector('.world-scroll-label'); if (hint) hint.textContent = 'Explore the work below';
};
if (stage) {
  const syncHeader = () => document.body.classList.toggle('in-world', stage.getBoundingClientRect().bottom > 85);
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  if (gl) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    import('./world.jsx').then(({ mountWorld }) => mountWorld(stage, fallback)).catch(fallback);
  } else fallback('webgl2-unavailable');
}
