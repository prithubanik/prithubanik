(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  // Intro curtain, navigation and scroll progress.
  const loader = $('.intro-loader');
  window.addEventListener('load', () => setTimeout(() => loader?.classList.add('is-gone'), 650), { once: true });
  if (loader) setTimeout(() => loader.classList.add('is-gone'), 1800);
  const header = $('.site-header');
  const progress = $('.scroll-progress');
  const onScroll = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (progress) progress.style.width = `${Math.min(100, amount * 100)}%`;
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menu = $('.menu-toggle'); const nav = $('.main-nav');
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav?.classList.toggle('is-open', open);
  });
  $$('.main-nav a').forEach(link => link.addEventListener('click', () => { menu?.setAttribute('aria-expanded', 'false'); nav?.classList.remove('is-open'); }));

  // Light / dark mode toggle. Default is the designed dark palette.
  const themeToggle = $('.theme-toggle');
  themeToggle?.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    themeToggle.setAttribute('aria-label', document.body.classList.contains('light-theme') ? 'Switch to dark theme' : 'Switch to light theme');
  });

  // Reveal elements in sequence as sections enter the viewport.
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach(el => observer.observe(el));
  } else revealItems.forEach(el => el.classList.add('is-visible'));

  // Gentle pointer spotlight and magnet-like button response. Disabled for touch / reduced motion.
  if (finePointer && !reduceMotion) {
    const glow = $('.cursor-glow'); const dot = $('.cursor-dot'); let px = innerWidth / 2, py = innerHeight / 2;
    window.addEventListener('pointermove', e => {
      px = e.clientX; py = e.clientY;
      if (glow) { glow.style.left = `${px}px`; glow.style.top = `${py}px`; }
      if (dot) { dot.style.left = `${px}px`; dot.style.top = `${py}px`; }
    }, { passive: true });
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(); const dx = (e.clientX - r.left - r.width / 2) / r.width; const dy = (e.clientY - r.top - r.height / 2) / r.height;
        el.style.transform = `translate(${dx * 6}px,${dy * 5}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5; const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateX(${-y * 2.4}deg) rotateY(${x * 2.8}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
    const stage = $('.hero-stage');
    stage?.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5; const y = (e.clientY - r.top) / r.height - .5;
      stage.style.transform = `perspective(1200px) rotateY(${x * 3.2}deg) rotateX(${-y * 2.2}deg)`;
    });
    stage?.addEventListener('pointerleave', () => { stage.style.transform = ''; });
  }

  // Animated research constellation in the hero. It is decorative and pauses for reduced motion.
  const canvas = $('#research-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d'); let width = 0, height = 0, dpr = Math.min(window.devicePixelRatio || 1, 2); let frame = 0;
    const nodes = Array.from({ length: 38 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.1, phase: Math.random() * Math.PI * 2, speed: .002 + Math.random() * .004, hue: i % 4 }));
    const palette = ['#92e6cf', '#a1b9ff', '#c1a9f4', '#ecc88f'];
    const resize = () => { const rect = canvas.getBoundingClientRect(); width = rect.width; height = rect.height; canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const draw = () => {
      ctx.clearRect(0, 0, width, height); const points = nodes.map(n => ({ x: n.x * width + Math.sin(frame * n.speed + n.phase) * 10, y: n.y * height + Math.cos(frame * n.speed + n.phase) * 10, r: n.r, hue: n.hue }));
      for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
        const a = points[i], b = points[j], dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 118) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.strokeStyle = `rgba(138,191,190,${(1 - dist / 118) * .20})`; ctx.lineWidth = .7; ctx.stroke(); }
      }
      points.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = palette[p.hue]; ctx.globalAlpha = .48 + Math.sin(frame * .02 + p.x) * .25; ctx.shadowBlur = 12; ctx.shadowColor = palette[p.hue]; ctx.fill(); });
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      if (!reduceMotion) { frame++; requestAnimationFrame(draw); }
    };
    resize(); draw(); window.addEventListener('resize', resize, { passive: true });
  }

  // A compact live feed of public GitHub repositories. Curated research cards remain independent of the API.
  const repoContainer = $('#github-repos');
  if (repoContainer) {
    const createRepoCard = repo => {
      const card = document.createElement('a'); card.className = 'repo-card'; card.href = repo.html_url; card.target = '_blank'; card.rel = 'noopener';
      const title = document.createElement('strong'); title.textContent = repo.name;
      const desc = document.createElement('p'); desc.textContent = repo.description || 'Public repository · open on GitHub to explore the source.';
      const meta = document.createElement('div'); meta.className = 'repo-meta';
      const lang = document.createElement('span'); lang.textContent = repo.language || 'Source code';
      const stars = document.createElement('span'); stars.textContent = `★ ${repo.stargazers_count}`;
      const updated = document.createElement('span'); updated.textContent = new Date(repo.updated_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
      meta.append(lang, stars, updated); card.append(title, desc, meta); return card;
    };
    fetch('https://api.github.com/users/prithubanik/repos?sort=updated&per_page=100', { headers: { Accept: 'application/vnd.github+json' } })
      .then(response => { if (!response.ok) throw new Error(`GitHub API returned ${response.status}`); return response.json(); })
      .then(repos => {
        const filtered = repos.filter(repo => !repo.fork && repo.name.toLowerCase() !== 'knowme').slice(0, 4);
        repoContainer.replaceChildren();
        if (!filtered.length) throw new Error('No public repositories returned.');
        filtered.forEach(repo => repoContainer.append(createRepoCard(repo)));
      })
      .catch(() => {
        repoContainer.innerHTML = '<p class="repo-empty">GitHub’s public API did not respond just now. You can still browse the full repository list directly from my <a class="text-link" href="https://github.com/prithubanik" target="_blank" rel="noopener">GitHub profile ↗</a>.</p>';
      });
  }

  // Search the portfolio content locally — no API key or user data is sent anywhere.
  const searchButton = document.createElement('button');
  searchButton.className = 'portfolio-search-toggle'; searchButton.type = 'button'; searchButton.setAttribute('aria-label', 'Search this portfolio'); searchButton.innerHTML = '<span>⌕</span><small>FIND ON THIS SITE</small>';
  const searchPanel = document.createElement('div'); searchPanel.className = 'portfolio-search-panel'; searchPanel.innerHTML = '<div class="search-backdrop"></div><div class="search-dialog" role="dialog" aria-modal="true" aria-label="Search portfolio"><div class="search-dialog-top"><span>PORTFOLIO INDEX</span><button type="button" aria-label="Close search">ESC</button></div><label class="search-field"><span>⌕</span><input type="search" placeholder="Try ‘computer vision’, ‘Micron’, ‘RAG’…" autocomplete="off"></label><div class="search-results"><p>Search my research areas, projects, skills and publications.</p></div><div class="search-hint">PRESS ESC TO CLOSE · RESULTS STAY ON THIS DEVICE</div></div>';
  document.body.append(searchButton, searchPanel);
  const searchInput = $('input', searchPanel); const searchResults = $('.search-results', searchPanel);
  const closeSearch = () => { searchPanel.classList.remove('is-open'); searchButton.focus(); };
  searchButton.addEventListener('click', () => { searchPanel.classList.add('is-open'); setTimeout(() => searchInput.focus(), 80); });
  $('.search-backdrop', searchPanel).addEventListener('click', closeSearch); $('.search-dialog-top button', searchPanel).addEventListener('click', closeSearch);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && searchPanel.classList.contains('is-open')) closeSearch(); if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchPanel.classList.add('is-open'); setTimeout(() => searchInput.focus(), 80); } });
  const index = [
    ['Computer vision & scientific imaging', 'Research area', 'Deep learning, microscopy image analysis, segmentation, object detection, quantitative characterisation, PyTorch, OpenCV, Mask2Former, SAM3, U-Net, 3D vision.', '#research'],
    ['LLMs, NLP & knowledge extraction', 'Research area', 'Agentic workflows, scientific literature, structured output, evidence extraction, knowledge graph, RAG, LangGraph, Pydantic, Gemma.', '#research'],
    ['Multimodal AI & VLMs', 'Research area', 'Vision-language models, image and text retrieval, multimodal systems, RAG, Qdrant, Ollama.', '#research'],
    ['Micron cathode microstructure paper', 'Publication', 'Correlative multiscale microscopy and machine learning for quantitative analysis of cathode microstructural fragmentation in lithium-ion batteries. Published in Micron 210, Article 104148, DOI 10.1016/j.micron.2026.104148.', '#publication-micron'],
    ['Scientific data extraction pipeline', 'Master’s thesis', 'Rare-earth permanent magnets, magnetic properties, tables, plots, evidence provenance, SQLite knowledge graph, structured extraction.', '#project-thesis'],
    ['Electrode overhang measurement', 'GitHub project', 'Mask2Former, anode cathode segmentation, high-resolution microscopy, calibrated physical distances.', 'https://github.com/prithubanik/anode-cathode-distance'],
    ['AutoBoard AI', 'GitHub project', 'LangGraph agent, DuckDB, data profiling, chart generation and visual QA.', 'https://github.com/prithubanik/autoboard-ai'],
    ['Multimodal research assistant', 'Research project', 'On-premise RAG, Qdrant, cross-modal retrieval, scientific publications, micrograph collections.', '#work'],
    ['IMFAA research experience', 'Experience', 'Machine Learning Research Assistant and Machine Learning Intern at the Institute for Materials Research, Aalen University.', '#journey'],
    ['Download CV', 'Document', 'PDF resume, skills, experience, education, publications.', 'assets/Prithu_Banik_CV.pdf?v=20261214']
  ];
  const renderSearch = query => {
    const q = query.trim().toLowerCase(); searchResults.replaceChildren();
    if (!q) { const p = document.createElement('p'); p.textContent = 'Search my research areas, projects, skills and publications.'; searchResults.append(p); return; }
    const results = index.filter(item => item.join(' ').toLowerCase().includes(q)).slice(0, 7);
    if (!results.length) { const p = document.createElement('p'); p.textContent = 'No exact match. Try “microscopy”, “LLM”, “RAG” or “publication”.'; searchResults.append(p); return; }
    results.forEach(item => { const a = document.createElement('a'); a.className = 'search-result'; a.href = item[3]; const left = document.createElement('span'); const name = document.createElement('strong'); name.textContent = item[0]; const desc = document.createElement('small'); desc.textContent = item[2]; left.append(name, desc); const kind = document.createElement('em'); kind.textContent = item[1]; a.append(left, kind); a.addEventListener('click', () => closeSearch()); searchResults.append(a); });
  };
  searchInput.addEventListener('input', () => renderSearch(searchInput.value));
  const year = $('#current-year'); if (year) year.textContent = String(new Date().getFullYear());
})();
