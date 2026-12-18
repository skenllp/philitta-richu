const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const stage = $('#stage');
const film = $('#film');
const invite = $('#invite');
const musicButton = $('#music');
const SPEED = 1;      // butterfly video speed
const WORDS_AT = 0.7; // video second when the words start, as the butterfly appears
const ENTER_AT = 5.4; // video second when the invitation page starts to show

const rand = (a, b) => a + Math.random() * (b - a);
const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), WEDDING);
const add = (parent, tag, text, className = '') => {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = className;
  parent.append(el);
  return el;
};

/* ---------- fill in the details from config.js ---------- */
$$('[data-text]').forEach((el) => {
  const value = get(el.dataset.text);
  el.textContent = value == null ? '' : value;
});

// handwritten lines get an inner span that is "written" in when they scroll into view
$$('.script-reveal').forEach((el) => {
  const ink = document.createElement('span');
  ink.className = 'ink';
  ink.textContent = el.textContent;
  el.textContent = '';
  el.append(ink);
});

// parents: one line per "\n"; a line that is just "and" becomes a small connector
$$('[data-lines]').forEach((el) => {
  String(get(el.dataset.lines) || '').split('\n').forEach((line) => {
    const text = line.trim();
    if (text) add(el, 'span', text, /^(and|&)$/i.test(text) ? 'and' : 'line');
  });
});

WEDDING.closing.forEach((line) => add($('#closing'), 'p', line, 'lead reveal'));
$('#family').innerText = WEDDING.family.join('\n');

// each contact gets a name, a number and their own Call / WhatsApp buttons
const ICONS = { phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-phone"/></svg>', chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-chat"/></svg>' };
WEDDING.contacts.forEach((who) => {
  const card = add($('#contacts'), 'div', '', 'contact-card reveal');
  add(card, 'p', who.name, 'contact-name');
  const line = add(card, 'p', '', 'contact-phone');
  Object.assign(add(line, 'a', who.phone), { href: `tel:${who.tel}` });
  const row = add(card, 'div', '', 'buttons');
  const call = add(row, 'a', '', 'btn solid');
  call.href = `tel:${who.tel}`;
  call.innerHTML = `${ICONS.phone}Call`;
  const chat = add(row, 'a', '', 'btn');
  chat.href = `https://wa.me/${who.whatsapp}?text=${encodeURIComponent(WEDDING.contactMessage)}`;
  chat.target = '_blank';
  chat.rel = 'noopener';
  chat.innerHTML = `${ICONS.chat}WhatsApp`;
});

/* ---------- our little story ---------- */
(() => {
  const box = $('#story-text');
  const paragraphs = [].concat(WEDDING.story.text || []).filter(Boolean);
  if (paragraphs.length === 1) {
    // a single paragraph unfolds phrase by phrase, exactly as written
    const phrases = paragraphs[0].match(/[^,;]+[,;]?/g).map((p) => p.trim()).filter(Boolean);
    phrases.forEach((p, i) => add(box, 'p', p, `story-line${i === phrases.length - 1 && i > 0 ? ' last' : ''}`));
  } else {
    paragraphs.forEach((p) => add(box, 'p', p, 'story-para'));
  }
  const photos = WEDDING.story.photos || [];
  if (!photos.length) $('#photos').remove();
  else photos.forEach((src, i) => Object.assign(add($('#photos'), 'img', ''), { src, alt: `Our story, photo ${i + 1}`, loading: 'lazy' }));
  if (!paragraphs.length && !photos.length) $('#story').remove();
})();

/* ---------- events, map and calendar ---------- */
const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');

function addToCalendar(ev) {
  const start = new Date(ev.start);
  const clean = (s) => s.replace(/,/g, '\\,');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//EN', 'BEGIN:VEVENT',
    `UID:${ev.id}-${start.getTime()}@wedding`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + ev.minutes * 60000))}`,
    `SUMMARY:${clean(`${ev.calendarTitle || ev.title} - ${WEDDING.names}`)}`, `LOCATION:${clean(ev.map)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `${ev.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

function renderEvent(ev, slot, { label, directions }) {
  if (!ev || !slot) return;
  if (ev.kicker) add(slot, 'p', ev.kicker, 'eyebrow reveal');
  add(slot, 'h3', ev.title, 'event-title reveal');
  if (ev.date || ev.time) {
    const when = add(slot, 'p', '', 'when reveal');
    if (ev.date) add(when, 'span', ev.date, 'when-date');
    if (ev.weekday) add(when, 'span', ev.weekday, 'when-date');
    if (ev.time) add(when, 'span', ev.time, 'when-time');
  }
  const venue = add(slot, 'p', '', 'venue reveal');
  ev.venue.forEach((line, i) => add(venue, 'span', line, i ? 'v-line' : 'v-name'));
  const row = add(slot, 'div', '', 'buttons reveal');
  const q = encodeURIComponent(ev.map);
  Object.assign(add(row, 'a', label, 'btn solid'), {
    href: directions ? `https://www.google.com/maps/dir/?api=1&destination=${q}` : `https://www.google.com/maps/search/?api=1&query=${q}`,
    target: '_blank',
    rel: 'noopener',
  });
  add(row, 'button', 'Add to calendar', 'btn').onclick = () => addToCalendar(ev);
}
const findEvent = (id, i) => WEDDING.events.find((e) => e.id === id) || WEDDING.events[i];
renderEvent(findEvent('matrimony', 0), $('#ev-matrimony'), { label: 'Get Directions', directions: true });
renderEvent(findEvent('reception', 1), $('#ev-reception'), { label: 'View on map' });

/* ---------- garden decorations ---------- */
// pastel petals
const PETALS = ['#f6c4d2', '#f2b0c4', '#fbdde6', '#d8cbf1', '#c6daf4', '#fff3e6'];
$$('[data-petals]').forEach((box) => {
  for (let i = 0; i < +box.dataset.petals; i++) {
    const dur = rand(16, 28);
    add(box, 'span', '', 'petal').style.cssText = `--x:${rand(2, 96).toFixed(1)}%;--w:${rand(8, 16).toFixed(1)}px;`
      + `--dur:${dur.toFixed(1)}s;--delay:${(-rand(0, dur)).toFixed(1)}s;--drift:${rand(-70, 70).toFixed(0)}px;`
      + `--fl:${rand(2.8, 5.5).toFixed(1)}s;--c:${PETALS[i % PETALS.length]}`;
  }
});
const fallRange = new ResizeObserver((entries) => entries.forEach((e) => {
  e.target.style.setProperty('--fall', `${Math.round(e.contentRect.height + 60)}px`);
}));
$$('[data-petals]').forEach((box) => fallRange.observe(box));

// golden glints around the date
$$('[data-sparkles]').forEach((box) => {
  for (let i = 0; i < +box.dataset.sparkles; i++) {
    const left = i % 2 ? rand(70, 95) : rand(5, 30);
    add(box, 'span', '', 'sparkle').style.cssText = `--x:${left.toFixed(1)}%;--y:${rand(6, 62).toFixed(1)}%;`
      + `--s:${rand(7, 13).toFixed(0)}px;--t:${rand(3.5, 6.5).toFixed(1)}s;--d:${(-rand(0, 6)).toFixed(1)}s`;
  }
});

// fireflies drifting through the evening
$$('[data-fireflies]').forEach((box) => {
  for (let i = 0; i < +box.dataset.fireflies; i++) {
    add(box, 'span', '', 'firefly').style.cssText = `--x:${rand(4, 96).toFixed(1)}%;--y:${rand(14, 97).toFixed(1)}%;`
      + `--dx:${rand(-46, 46).toFixed(0)}px;--dy:${rand(-54, 54).toFixed(0)}px;--dur:${rand(7, 14).toFixed(1)}s;`
      + `--gl:${rand(2.6, 5.4).toFixed(1)}s;--delay:${(-rand(0, 12)).toFixed(1)}s`;
  }
});

// the fairy lights painted in the evening garden: [x %, y % of the full picture]
[[89.5, .39], [.3, .87], [4.5, 2.37], [86.1, 2.63], [10.1, 2.96], [79.8, 3.96], [14.7, 4.76], [75.2, 4.82], [19.7, 5.57],
  [70.2, 5.59], [29.4, 5.88], [55.5, 6.41], [62.3, 6.82], [6.2, 7.16], [40.1, 7.08], [33.7, 7.2], [52.6, 7.63],
  [45.6, 7.73], [24.3, 8.54], [31.5, 8.58], [16.1, 9.16]].forEach(([x, y]) => {
  add($('#twinkles'), 'span', '', 'twinkle').style.cssText = `--x:${x}%;--y:${((y * 1672) / 268).toFixed(1)}%;`
    + `--t:${rand(2.4, 4.8).toFixed(1)}s;--d:${(-rand(0, 5)).toFixed(1)}s`;
});

// a second, finer string of fairy lights over the closing words
(() => {
  const svg = $('#garland');
  const strand = (p0, c, p1, count, scale) => {
    const at = (t, i) => (1 - t) ** 2 * p0[i] + 2 * (1 - t) * t * c[i] + t * t * p1[i];
    let out = `<path class="wire" d="M${p0} Q${c} ${p1}"/>`;
    for (let k = 0; k < count; k++) {
      const t = 0.04 + (k / (count - 1)) * 0.92;
      const x = at(t, 0).toFixed(1);
      const y = (at(t, 1) + 3).toFixed(1);
      out += `<circle class="halo" cx="${x}" cy="${y}" r="${(7 * scale).toFixed(1)}" fill="url(#bulb-glow)" style="--t:${rand(2.2, 4.6).toFixed(1)}s;--d:${(-rand(0, 4)).toFixed(1)}s"/>`
        + `<circle cx="${x}" cy="${y}" r="${(1.5 * scale).toFixed(1)}" fill="#fff8e2"/>`;
    }
    return out;
  };
  svg.innerHTML = '<defs><radialGradient id="bulb-glow"><stop offset="0" stop-color="#fff6d8"/>'
    + '<stop offset=".35" stop-color="#ffd98a" stop-opacity=".6"/><stop offset="1" stop-color="#ffc870" stop-opacity="0"/></radialGradient></defs>'
    + strand([-10, 4], [140, 64], [410, 10], 14, 1)
    + strand([-10, 20], [260, 84], [410, 2], 11, 0.75);
})();

/* ---------- opening ---------- */
document.body.classList.add('locked');
history.scrollRestoration = 'manual';
let entered = false;

const showWords = () => stage.classList.add('invited');

function enter() {
  if (entered) return;
  entered = true;
  showWords();
  setTimeout(() => {
    scrollTo(0, 0);
    $('#opening').classList.add('gone');
    document.body.classList.remove('locked');
    invite.inert = false;
    musicButton.hidden = false;
    startReveals();
    $$('.foil').forEach(paint);
  }, 300);
}

const envelope = $('#envelope');
const BUTTERFLY_AT = 6.9; // envelope video second when the butterfly film takes over (the envelope fades out)
let butterflyStarted = false;

// the butterfly film plays once the envelope has opened (it is the same film as before, untouched)
function startButterfly() {
  if (butterflyStarted) return;
  butterflyStarted = true;
  envelope.classList.add('done');
  film.defaultPlaybackRate = film.playbackRate = SPEED;
  film.currentTime = 0;
  film.play().catch(enter);
}

$('#seal').addEventListener('click', () => {
  stage.classList.add('open');
  $('#seal').disabled = true;
  Music.play();
  // unlock the butterfly film inside the tap so it can start by itself later
  envelope.addEventListener('playing', () => setTimeout(() => film.play().then(() => { film.pause(); film.currentTime = 0; }).catch(() => {}), 600), { once: true });
  envelope.play().catch(startButterfly);
});
envelope.addEventListener('timeupdate', () => { if (envelope.currentTime >= BUTTERFLY_AT) startButterfly(); });
envelope.addEventListener('ended', startButterfly);
envelope.addEventListener('error', startButterfly);
film.addEventListener('timeupdate', () => {
  if (film.currentTime >= WORDS_AT) showWords();
  if (film.currentTime >= ENTER_AT) enter();
});
film.addEventListener('ended', enter);
film.addEventListener('error', enter);

musicButton.addEventListener('click', () => {
  const on = musicButton.getAttribute('aria-pressed') !== 'true';
  musicButton.setAttribute('aria-pressed', on);
  musicButton.textContent = on ? '♪ Music on' : '♪ Music off';
  on ? Music.play() : Music.pause();
});

/* ---------- reveals on scroll ---------- */
function startReveals() {
  const watcher = new IntersectionObserver((entries) => {
    let k = 0;
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.style.transitionDelay = `${(k++ * 0.16).toFixed(2)}s`;
      e.target.classList.add('in');
      watcher.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  $$('.reveal, .script-reveal, .draw, .bed').forEach((el) => watcher.observe(el));

  // the story unfolds a line at a time as it is scrolled into the middle of the screen
  const story = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); story.unobserve(e.target); }
  }), { threshold: 0, rootMargin: '0px 0px -24% 0px' });
  $$('.story-line, .story-para').forEach((el) => story.observe(el));
}

// only run the looping animations of the parts that are on screen
const live = new IntersectionObserver((entries) => entries.forEach((e) => {
  e.target.classList.toggle('live', e.isIntersecting);
}), { rootMargin: '150px 0px' });
$$('[data-anim]').forEach((el) => live.observe(el));

/* ---------- gentle parallax, and day turning to evening beyond the column ---------- */
const drifting = [...$$('[data-parallax]')];
const evening = $('#evening');
const wide = matchMedia('(min-width: 700px)');
let ticking = false;
function onScroll() {
  ticking = false;
  const vh = innerHeight;
  drifting.forEach((el) => {
    const box = el.parentElement.getBoundingClientRect();
    if (box.bottom < -200 || box.top > vh + 200) return;
    const offset = el.closest('.hero') ? box.top : box.top + box.height / 2 - vh / 2;
    el.style.transform = `translate3d(0, ${(offset * +el.dataset.parallax).toFixed(1)}px, 0)`;
  });
  document.body.classList.toggle('past-hero', scrollY > 40);
  if (wide.matches) {
    const t = Math.min(1, Math.max(0, (vh - evening.getBoundingClientRect().top) / (vh * 1.3)));
    document.documentElement.style.setProperty('--eve', t.toFixed(3));
  }
}
addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
}, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ---------- scroll-down button: a slow, gentle glide to the next page ---------- */
function glideTo(targetY, ms = 2800) {
  const from = scrollY;
  const distance = targetY - from;
  const t0 = performance.now();
  let stopped = false;
  const stop = () => { stopped = true; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => removeEventListener(t, stop)); };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => addEventListener(t, stop, { passive: true }));
  (function step(now) {
    if (stopped) return;
    const p = Math.min(1, (now - t0) / ms);
    const eased = p < 0.5 ? 4 * p ** 3 : 1 - ((-2 * p + 2) ** 3) / 2;
    scrollTo(0, from + distance * eased);
    if (p < 1) requestAnimationFrame(step); else stop();
  }(t0));
}
$('#scroll-down').addEventListener('click', () => {
  glideTo($('#save').getBoundingClientRect().top + scrollY);
});

/* ---------- scratch to reveal the day ---------- */
function paint(canvas) {
  if (canvas.classList.contains('cleared')) return;
  const { width, height } = canvas.getBoundingClientRect();
  if (!width) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.dataset.size = Math.round(width);
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const r = Math.min(width, height) / 2;
  const cx = width / 2;
  const cy = height / 2;

  // champagne-gold foil medallion
  const g = c.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.08, cx, cy, r);
  g.addColorStop(0, '#fcf2d8');
  g.addColorStop(0.42, '#e6cd96');
  g.addColorStop(0.78, '#c9a565');
  g.addColorStop(1, '#a7834a');
  c.fillStyle = g;
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  c.fill();
  c.save();
  c.clip();
  c.globalAlpha = 0.1;
  c.strokeStyle = '#fff';
  for (let i = -r * 1.4; i < r * 1.4; i += 3) {
    c.beginPath();
    c.moveTo(cx - r, cy + i);
    c.lineTo(cx + r, cy + i - r * 0.35);
    c.stroke();
  }
  c.restore();
  c.lineWidth = 1;
  c.strokeStyle = 'rgba(255, 249, 230, .9)';
  c.beginPath(); c.arc(cx, cy, r - r * 0.07, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(130, 96, 44, .45)';
  c.beginPath(); c.arc(cx, cy, r - r * 0.1, 0, Math.PI * 2); c.stroke();

  c.fillStyle = '#233f86';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `400 ${Math.max(14, r * 0.3).toFixed(0)}px 'Great Vibes', cursive`;
  c.fillText('Our Day', cx, cy - r * 0.08);
  c.font = `500 ${Math.max(7.5, r * 0.085).toFixed(1)}px Montserrat, sans-serif`;
  c.fillText('S C R A T C H', cx, cy + r * 0.3);
  // a tiny heart
  const h = r * 0.07;
  const hy = cy - r * 0.46;
  c.beginPath();
  c.moveTo(cx, hy + h);
  c.bezierCurveTo(cx - h * 2, hy - h * 0.3, cx - h * 0.7, hy - h * 1.5, cx, hy - h * 0.5);
  c.bezierCurveTo(cx + h * 0.7, hy - h * 1.5, cx + h * 2, hy - h * 0.3, cx, hy + h);
  c.fill();

  const opaque = () => {
    const data = c.getImageData(0, 0, canvas.width, canvas.height).data;
    let n = 0;
    for (let i = 3; i < data.length; i += 16) if (data[i] > 8) n++;
    return n;
  };
  const total = opaque();

  c.globalCompositeOperation = 'destination-out';
  c.lineCap = 'round';
  c.lineWidth = r * 0.5;
  let last = null;
  const rub = (e) => {
    c.beginPath();
    if (last) { c.moveTo(last.x, last.y); c.lineTo(e.offsetX, e.offsetY); c.stroke(); }
    c.arc(e.offsetX, e.offsetY, r * 0.25, 0, Math.PI * 2);
    c.fill();
    last = { x: e.offsetX, y: e.offsetY };
  };
  const reveal = () => {
    canvas.classList.add('cleared');
    canvas.closest('section').classList.add('date-revealed');
  };
  const check = () => {
    last = null;
    if (1 - opaque() / total > 0.45) reveal();
  };
  canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); last = null; rub(e); };
  canvas.onpointermove = (e) => { if (e.buttons) rub(e); };
  canvas.onpointerup = check;
  canvas.onpointercancel = check;
  canvas.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); }
  };
}
addEventListener('resize', () => {
  if (!entered) return;
  $$('.foil').forEach((f) => {
    if (Math.round(f.getBoundingClientRect().width) !== +f.dataset.size) paint(f);
  });
});

/* ---------- countdown ---------- */
function countdown() {
  let left = Math.max(0, new Date(WEDDING.date.countdownTo) - Date.now()) / 1000;
  [['d', 86400], ['h', 3600], ['m', 60], ['s', 1]].forEach(([id, size]) => {
    $(`#${id}`).textContent = String(Math.floor(left / size)).padStart(2, '0');
    left %= size;
  });
}
countdown();
setInterval(countdown, 1000);
