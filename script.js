/* =====================================================
   CANCIONES (YouTube, suenan dentro de la página)
   Para cambiar una canción, pega el código del video de
   YouTube (lo que viene después de "watch?v=" en el enlace).
   Ejemplo: youtube.com/watch?v=2Vcv12FdZJw  ->  '2Vcv12FdZJw'
   ===================================================== */
const SONGS = {
  yoko:    { yt: 'm7xXSUvEk0o' },
  gongoli: { yt: 'SlrxMRjY0zs' },
  esporti: { yt: '2Vcv12FdZJw' }
};

function mountPlayer(box){
  if (box.dataset.ready) return;
  box.dataset.ready = '1';
  const s = SONGS[box.dataset.song];
  if (!s || !s.yt) return;
  const wrap = document.createElement('div');
  wrap.className = 'yt';
  const btn = document.createElement('button');
  btn.className = 'yt-play';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Reproducir canción');
  btn.style.backgroundImage = 'url(https://i.ytimg.com/vi/' + s.yt + '/hqdefault.jpg)';
  btn.innerHTML = '<span>&#9654;</span>';
  btn.addEventListener('click', () => {
    // solo suena una canción a la vez
    document.querySelectorAll('.yt iframe').forEach(f => {
      const w = f.parentNode; f.remove();
      w.querySelector('.yt-play').style.display = '';
    });
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + s.yt + '?autoplay=1&rel=0&playsinline=1&modestbranding=1';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.title = 'Canción';
    wrap.appendChild(f);
    btn.style.display = 'none';
  });
  wrap.appendChild(btn);
  box.appendChild(wrap);
  const a = document.createElement('a');
  a.className = 'yt-open';
  a.target = '_blank'; a.rel = 'noopener';
  a.href = 'https://www.youtube.com/watch?v=' + s.yt;
  a.textContent = 'si no suena, ábrela en YouTube ↗';
  box.appendChild(a);
}

// Los reproductores se preparan al acercarse
(function(){
  const boxes = document.querySelectorAll('.song .player');
  if (!('IntersectionObserver' in window)) { boxes.forEach(mountPlayer); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting){ mountPlayer(e.target); io.unobserve(e.target); }
  }), { rootMargin: '300px' });
  boxes.forEach(b => io.observe(b));
})();

// Pétalos suaves (pocos, para que no pese)
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.getElementById('petals');
  const n = innerWidth < 600 ? 7 : 11;
  for (let i = 0; i < n; i++){
    const p = document.createElement('span');
    p.className = 'petal';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = (16 + Math.random() * 14) + 's';
    p.style.animationDelay = (-Math.random() * 25) + 's';
    p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    p.style.setProperty('--rot', (Math.random() * 540 + 180) + 'deg');
    p.style.transform = 'scale(' + (.7 + Math.random() * .8) + ')';
    box.appendChild(p);
  }
})();

// Aparecer al hacer scroll (con un pequeño escalonado)
(function(){
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .1, rootMargin: '0px 0px -5% 0px' });
  els.forEach((e, i) => { e.style.setProperty('--d', ((i % 4) * .08) + 's'); io.observe(e); });
})();

// Las fotos de la portada se mueven un poquito al hacer scroll
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ph = document.querySelectorAll('.hero-collage .ph');
  let tick = false;
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = Math.min(scrollY, innerHeight);
      ph.forEach(p => p.style.setProperty('--py', (y * (p.dataset.depth || 0) / 100) + 'px'));
      tick = false;
    });
  }, { passive: true });
})();

// Abrir la carta con el sello
(function(){
  const seal = document.getElementById('seal'), fold = document.getElementById('letter');
  seal.addEventListener('click', () => {
    seal.setAttribute('aria-expanded', 'true');
    seal.classList.add('open');
    fold.classList.add('open');
  });
})();

// Año del pie
document.getElementById('year').textContent = new Date().getFullYear();

// Fotos en grande (con flechas y deslizar)
(function(){
  const lb = document.getElementById('lightbox'), img = document.getElementById('lbImg');
  const items = [...document.querySelectorAll('#collage img, #strip img, .ph.side img')];
  let cur = 0;
  function show(i){
    cur = (i + items.length) % items.length;
    img.src = items[cur].currentSrc || items[cur].src;
    img.alt = items[cur].alt;
  }
  items.forEach((im, i) => im.closest('figure').addEventListener('click', () => { show(i); lb.hidden = false; }));
  const close = () => { lb.hidden = true; img.src = ''; };
  document.getElementById('lbClose').addEventListener('click', close);
  document.getElementById('lbPrev').addEventListener('click', e => { e.stopPropagation(); show(cur - 1); });
  document.getElementById('lbNext').addEventListener('click', e => { e.stopPropagation(); show(cur + 1); });
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  let x0 = null;
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();

// La pregunta
(function(){
  const yes = document.getElementById('yes'), no = document.getElementById('no'),
        ans = document.getElementById('answer'), choices = document.getElementById('choices');
  let noCount = 0;

  function confetti(){
    const cols = ['#d7a3a6', '#ecd0cc', '#fbf5ec', '#b8445f', '#f3dcd8'];
    for (let i = 0; i < 55; i++){
      const c = document.createElement('span');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = cols[i % cols.length];
      c.style.transform = 'scale(' + (.8 + Math.random() * 1.1) + ')';
      c.style.animationDuration = (3 + Math.random() * 3) + 's';
      c.style.animationDelay = (Math.random() * 1.2) + 's';
      c.style.setProperty('--dx', (Math.random() * 240 - 120) + 'px');
      c.style.setProperty('--rot', (Math.random() * 900 - 450) + 'deg');
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 8000);
    }
  }

  yes.addEventListener('click', () => {
    choices.style.display = 'none';
    ans.innerHTML =
      '<div class="msg"><span class="hand">Gracias, mi amor</span>' +
      '<p>Esta será la mejor decisión que tomaste, Anabell. Te prometo cuidarte, elegirte cada día y llenar tu vida de amor.</p>' +
      '<small>Te amo. — Tahiwo</small></div>';
    confetti(); setTimeout(confetti, 1400);
  });

  no.addEventListener('click', () => {
    noCount++;
    ans.innerHTML =
      '<div class="msg"><span class="hand">Avanza pedorra 😜</span>' +
      (noCount > 1 ? '<small>Ya, en serio… dale que sí.</small>' : '') + '</div>';
    ans.firstChild.classList.add('shake');
    // el Sí crece un poquito cada vez que dice que no
    yes.style.transform = 'scale(' + Math.min(1 + noCount * .12, 1.6) + ')';
    yes.style.margin = (noCount * 3) + 'px';
  });
})();
