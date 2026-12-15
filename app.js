(() => {
  if (typeof window.matchMedia !== 'function') return;
  const menuButton = document.getElementById('menu-toggle');
  const header = document.querySelector('.site-header');
  const nav = document.getElementById('site-nav');
  const compact = window.matchMedia('(max-width: 760px)');
  if (menuButton && nav && header && typeof compact.addEventListener === 'function') {
    function setMenu(open) {
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      nav.classList.toggle('is-open', open);
    }
    menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuButton.focus(); }
    });
    const closeOutside = (event) => { if (!header.contains(event.target) && nav.classList.contains('is-open')) setMenu(false); };
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('click', closeOutside);
    compact.addEventListener('change', () => setMenu(false));
    document.documentElement.classList.add('js');
    menuButton.hidden = false;
  }

  const hero = document.querySelector('.hero');
  const toggle = document.getElementById('motion-toggle');
  const image = hero?.querySelector('.hero-illustration');
  const snow = hero?.querySelector('.snowfall');
  const water = hero?.querySelector('.water-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!image || !toggle || !snow || !water || typeof IntersectionObserver !== 'function' ||
      typeof reduced.addEventListener !== 'function') return;

  // Assign individual speeds once. CSS owns the animation and its pause state.
  function scatterSnow() {
    const flakes = document.createDocumentFragment();
    const total = compact.matches ? 41 : 84;
    for (let i = 0; i < total; i++) {
      const flake = document.createElement('i');
      const depth = Math.random();
      const seconds = 17 - depth * 9 + Math.random() * 3;
      flake.style.setProperty('--x', `${Math.random() * 100}%`);
      flake.style.setProperty('--size', `${1 + depth ** 3 * 3.3}px`);
      flake.style.setProperty('--duration', `${seconds}s`);
      flake.style.setProperty('--delay', `${-Math.random() * seconds}s`);
      flake.style.setProperty('--drift', `${Math.random() * 94 - 30}px`);
      flake.style.setProperty('--alpha', .3 + depth * .54);
      flakes.append(flake);
    }
    snow.append(flakes);
  }

  // Sample narrow horizontal strips of the actual reflection, not the shoreline.
  const ctx = window.CSS && CSS.supports('width', '1cqh') && water.getContext('2d');
  const portrait = matchMedia('(orientation: portrait)');
  let sourceY = 0;
  let scale = 1;
  let time = 0;
  let last = null;
  let frame = 0;
  let visible = false;
  let userPaused = false;

  function paintPool() {
    const { width, height } = water;
    ctx.clearRect(0, 0, width, height);
    const rowScale = (image.naturalHeight - sourceY) / height;
    for (let y = 0; y < height; y++) {
      const depth = y / height;
      const phase = Math.sqrt(depth + .1) * 124;
      const wave = Math.sin(phase * .57 - time * 1.8) + .54 * Math.sin(phase * 1.57 + time * 2.2);
      const shift = (.9 + depth * 3.4) * wave * scale;
      const lift = (.22 + depth * .76) * Math.sin(phase - time * 1.32 + wave * .6);
      const sy = sourceY + y * rowScale + lift;
      ctx.drawImage(image, 0, sy, image.naturalWidth, rowScale, shift, y, width, 1);
    }
  }

  function tick(now) {
    if (last === null || now - last >= 1000 / 30 - 1) {
      if (last !== null) time += Math.min(now - last, 80) / 1000;
      last = now;
      paintPool();
    }
    frame = requestAnimationFrame(tick);
  }

  function syncMotion() {
    const paused = userPaused || reduced.matches || !visible || document.hidden;
    if (!paused && !snow.childElementCount) {
      scatterSnow();
      hero.classList.add('has-motion');
    }
    hero.classList.toggle('is-paused', paused);
    toggle.disabled = reduced.matches;
    toggle.toggleAttribute('data-stopped', userPaused || reduced.matches);
    const label = reduced.matches ? '端末の設定により停止中' : userPaused ? '動きを再生する' : '動きを止める';
    toggle.lastElementChild.textContent = label;
    toggle.title = label;
    if (paused || !ctx || !water.width || !image.complete || !image.naturalWidth) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
    } else if (!frame) {
      frame = requestAnimationFrame(tick);
    }
  }

  function fitPool() {
    if (!ctx) return;
    const { naturalWidth: w, naturalHeight: h } = image;
    if (!image.complete || !w || (w < h) !== portrait.matches) {
      water.width = 0;
    } else {
      const fraction = parseFloat(getComputedStyle(water).getPropertyValue('--water-height')) / 100;
      sourceY = h * (1 - fraction);
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      const width = Math.min(w, 1440, Math.round(water.clientWidth * ratio));
      scale = width / w;
      water.width = width;
      water.height = Math.round((h - sourceY) * scale);
      if (width && hero.classList.contains('has-motion')) paintPool();
    }
    syncMotion();
  }

  toggle.addEventListener('click', () => { userPaused = !userPaused; syncMotion(); });
  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener('change', syncMotion);
  image.addEventListener('load', fitPool);
  image.addEventListener('error', fitPool);
  window.addEventListener('resize', fitPool);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  });
  observer.observe(hero);
  toggle.hidden = false;
  fitPool();
  syncMotion();
})();
