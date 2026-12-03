// Fade sections in as they scroll into view.
const targets = document.querySelectorAll('.project, .demo, .skill-group, .section-head, .tl-item');
targets.forEach(el => el.classList.add('reveal'));

const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
targets.forEach(el => io.observe(el));

// FuelLog swipeable screenshot carousel.
(function () {
  const track = document.getElementById('fuellog-carousel');
  if (!track) return;
  const dotsWrap = document.getElementById('fuellog-dots');
  const caption = document.getElementById('fuellog-caption');
  const slides = [...track.querySelectorAll('img')];
  const captions = [
    'Today: calories and macros at a glance',
    'Log food by photo, description, barcode, or by hand',
    'The AI breaks a meal into items you can edit',
    'Weekly check-in adjusts your goal from your weight trend',
    'Trends: daily calories against your goal, plus weight',
    'A personal plan with targets and a timeline',
  ];

  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Screen ${i + 1}`);
    b.addEventListener('click', () => go(i));
    dotsWrap.appendChild(b);
    return b;
  });

  let idx = 0;
  let startX = 0, startScroll = 0, down = false, moved = false;
  let settle, animUntil = 0;
  const current = () => idx;
  const go = i => {
    idx = Math.max(0, Math.min(slides.length - 1, i));
    animUntil = Date.now() + 700;
    track.scrollTo({ left: idx * track.clientWidth, behavior: 'smooth' });
    update();
  };
  const update = () => {
    const i = idx;
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    caption.textContent = captions[i] || '';
  };

  // After a swipe settles, sync the index to where the user actually landed.
  track.addEventListener('scroll', () => {
    clearTimeout(settle);
    settle = setTimeout(() => {
      if (down || Date.now() < animUntil) return;
      idx = Math.round(track.scrollLeft / track.clientWidth);
      update();
    }, 120);
  }, { passive: true });
  document.querySelectorAll('.cc-btn').forEach(btn =>
    btn.addEventListener('click', () => go(current() + Number(btn.dataset.dir)))
  );
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
  });

  // Mouse drag to swipe on desktop (touch swipes natively).
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = false; startX = e.clientX; startScroll = track.scrollLeft;
    track.classList.add('dragging');
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 3) moved = true;
    track.scrollLeft = startScroll - dx;
  });
  const end = e => {
    if (!down) return;
    down = false;
    track.classList.remove('dragging');
    const dx = e.clientX - startX;
    const base = Math.round(startScroll / track.clientWidth);
    go(moved && Math.abs(dx) > 40 ? base + (dx < 0 ? 1 : -1) : base);
  };
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);

  update();
})();

// Click a graph to see it full size.
(function () {
  const box = document.getElementById('lightbox');
  if (!box) return;
  const img = box.querySelector('img');
  const close = () => { box.hidden = true; img.src = ''; };
  document.querySelectorAll('.graph-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      img.src = btn.dataset.full;
      img.alt = btn.querySelector('img').alt;
      box.hidden = false;
    })
  );
  box.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
