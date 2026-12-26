'use strict';
{
  const root = document.documentElement;
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WEDDING = Date.parse('2027-01-10T11:00:00+05:30');

  /* ---------- Music ---------- */
  const music = $('music'), toggle = $('toggle');
  const VOLUME = 0.7;
  let resume = false, fade = 0;

  const play = () => {
    clearInterval(fade);
    music.volume = 0;
    fade = setInterval(() => {
      music.volume = Math.min(VOLUME, music.volume + 0.02);
      if (music.volume >= VOLUME) clearInterval(fade);
    }, 60);
    music.play().catch(() => clearInterval(fade)); // the button stays on "play"
  };
  const sync = () => {
    const on = !music.paused;
    toggle.classList.toggle('playing', on);
    toggle.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  };
  music.addEventListener('play', sync);
  music.addEventListener('pause', sync);
  toggle.addEventListener('click', () => { music.paused ? play() : music.pause(); });

  const leave = () => { if (!music.paused) { resume = true; music.pause(); } };
  const back = () => { if (resume) { resume = false; play(); } };
  document.addEventListener('visibilitychange', () => document.hidden ? leave() : back());
  addEventListener('pagehide', leave);
  addEventListener('pageshow', back);

  // Fetch the music only after everything on the first screen has loaded
  addEventListener('load', () => { music.preload = 'auto'; });

  /* ---------- Petals ---------- */
  const canvas = $('petals'), ctx = canvas.getContext('2d');
  const sprites = [['#8E2436', '#C2495A'], ['#E9A9A8', '#F8DAD6'], ['#D98088', '#F3C3C0']].map(([a, b]) => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createLinearGradient(16, 60, 44, 6);
    g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g;
    x.beginPath(); x.moveTo(32, 61);
    x.bezierCurveTo(4, 44, 6, 10, 26, 5); x.quadraticCurveTo(32, 12, 37, 5);
    x.bezierCurveTo(60, 12, 58, 46, 32, 61); x.fill();
    return c;
  });
  let W, H, petals = [], frame = 0, last = 0;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  const petal = (y, keep) => ({ x: Math.random() * W, y, keep, s: 12 + Math.random() * 14, v: keep ? 24 + Math.random() * 20 : 110 + Math.random() * 130,
    a: Math.random() * 6.28, w: (Math.random() - .5) * 1.6, p: Math.random() * 6.28, i: sprites[Math.random() * 3 | 0] });
  const draw = t => {
    const dt = Math.min((t - last) / 1000, .05); last = t;
    ctx.clearRect(0, 0, W, H);
    petals = petals.filter(p => {
      p.y += p.v * dt; p.p += dt * 1.3; p.x += Math.sin(p.p) * 26 * dt; p.a += p.w * dt;
      if (p.y > H + 30) { if (!p.keep) return false; p.y = -30; p.x = Math.random() * W; }
      ctx.save(); ctx.globalAlpha = p.keep ? .5 : .92; ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.scale(.55 + .45 * Math.abs(Math.cos(p.p)), 1); ctx.drawImage(p.i, -p.s / 2, -p.s / 2, p.s, p.s); ctx.restore();
      return true;
    });
    frame = petals.length ? requestAnimationFrame(draw) : 0;
  };
  const startPetals = () => {
    if (calm) return;
    size(); addEventListener('resize', size);
    const n = W < 700 ? 44 : 80;
    for (let i = 0; i < n; i++) petals.push(petal(-20 - Math.random() * H * .9, false));
    for (let i = 0; i < 7; i++) petals.push(petal(-30 - i * H / 7, true));
    last = performance.now(); frame = requestAnimationFrame(draw);
  };

  /* ---------- Opening ---------- */
  const main = $('main'), cover = $('cover');
  main.inert = true;
  history.scrollRestoration = 'manual';
  const reveal = () => {
    const items = document.querySelectorAll('.r');
    if (!('IntersectionObserver' in window)) { items.forEach(e => e.classList.add('in')); return; }
    const seen = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    items.forEach(e => seen.observe(e));
  };
  $('open').addEventListener('click', () => {
    play();
    scrollTo(0, 0);
    startPetals();
    root.classList.add('opening');
    setTimeout(reveal, calm ? 0 : 900);
    setTimeout(() => {
      cover.remove();
      main.inert = false;
      root.classList.remove('closed', 'opening');
      main.focus({ preventScroll: true });
    }, calm ? 60 : 1900);
    setTimeout(() => root.classList.add('settled'), 5000); // petals drift behind the text
  }, { once: true });

  /* ---------- Countdown ---------- */
  const two = n => String(n).padStart(2, '0');
  let clock = 0;
  const tick = () => {
    const left = Math.floor((WEDDING - Date.now()) / 1000);
    if (left <= 0) {
      $('timer').hidden = $('count-title').hidden = true; $('past').hidden = false;
      clearInterval(clock); return;
    }
    $('d').textContent = Math.floor(left / 86400);
    $('h').textContent = two(Math.floor(left / 3600) % 24);
    $('m').textContent = two(Math.floor(left / 60) % 60);
    $('s').textContent = two(left % 60);
  };
  clock = setInterval(tick, 1000); tick();

  /* ---------- Share ---------- */
  $('share').href = 'https://wa.me/?text=' + encodeURIComponent(
    'Nisrin & Mansoor\nWedding Invitation, 10 January 2027\n' + location.href.split(/[?#]/)[0]);
}
