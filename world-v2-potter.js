(() => {
  const body = document.body;
  if (!body?.classList.contains('world-v2')) return;

  /* Small visual corrections shared across the live site. */
  if (!document.querySelector('link[href^="/visual-cleanup.css"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/visual-cleanup.css?v=1';
    document.head.appendChild(link);
  }

  const setHeroCopy = (container, title, intro) => {
    if (!container) return;
    const heading = container.querySelector('h1');
    if (heading && title) heading.textContent = title;
    const introP = [...container.children].find(el =>
      el.tagName === 'P' &&
      !el.classList.contains('eyebrow') &&
      !el.classList.contains('hero-kicker') &&
      !el.classList.contains('world-hp-note')
    );
    if (introP && intro) introP.textContent = intro;
  };

  const addNote = (container, text) => {
    if (!container || container.querySelector('.world-hp-note')) return;
    const note = document.createElement('p');
    note.className = 'world-hp-note';
    note.textContent = text;
    container.appendChild(note);
  };

  const pageHero = document.querySelector('.page-hero .container, .case-page-hero .container');

  if (body.classList.contains('page-home')) {
    const heroCopy = document.querySelector('.hero-copy');
    setHeroCopy(
      heroCopy,
      'SEO content strategy for complex B2B products',
      'I plan and write the content buyers need to understand, compare, and choose complex software. My work spans B2B SaaS, APIs, logistics, cybersecurity, and enterprise software.'
    );
    addNote(heroCopy, '50+ Harry Potter rewatches. That explains some of the website.');
  } else if (body.classList.contains('page-strategy')) {
    setHeroCopy(
      pageHero,
      "How I decide what content to publish next",
      'First I need to understand the product, the buyer, the questions they ask, what already exists, what competitors cover, and what the business actually needs. Then I plan what to create, refresh, or connect.'
    );
  } else if (body.classList.contains('page-work')) {
    setHeroCopy(
      pageHero,
      'Selected B2B SaaS writing and strategy',
      'Start with three selected samples or browse the full collection by format. You can read the published pages or look through the original layouts in the previews.'
    );
  } else if (body.classList.contains('page-cases')) {
    setHeroCopy(
      pageHero,
      'B2B SaaS case studies',
      'Each case study shows the problem, my role, what I created, how I approached it, and the results I can still support with evidence.'
    );
  } else if (body.classList.contains('page-about')) {
    setHeroCopy(
      pageHero,
      'I’m Kunal, a content marketing specialist and SEO strategist.',
      "My background is in biotechnology. Learning to read technical material and explain it clearly still helps me, whether I’m working on APIs, logistics software, or digital adoption."
    );
    addNote(pageHero, 'Harry Potter has been rewatched 50+ times. That explains some things.');
  } else if (body.classList.contains('page-case')) {
  }

  const footer = document.querySelector('.site-footer .footer-wrap');
  if (footer && !footer.querySelector('.world-footer-note')) {
    const note = document.createElement('span');
    note.className = 'world-footer-note';
    note.textContent = 'Mischief managed-ish.';
    const homeLink = footer.querySelector('a');
    if (homeLink) footer.insertBefore(note, homeLink);
    else footer.appendChild(note);
  }
})();
