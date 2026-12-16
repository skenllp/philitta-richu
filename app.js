const $ = (s) => document.querySelector(s);
const stage = $('#stage');
const film = $('#film');
const invite = $('#invite');
const musicButton = $('#music');
const SPEED = 1;      // butterfly video speed
const WORDS_AT = 0.7; // video second when the words start, as the butterfly appears
const ENTER_AT = 5.4; // video second when the invitation page starts to show

/* ---------- fill in the details from config.js ---------- */
document.querySelectorAll('[data-text]').forEach((el) => {
  el.textContent = el.dataset.text.split('.').reduce((o, k) => o[k], WEDDING);
});

const add = (parent, tag, text, className = '') => {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = className;
  parent.append(el);
  return el;
};

WEDDING.closing.forEach((line) => add($('#closing'), 'p', line, 'lead reveal'));
$('#family').innerText = WEDDING.family.join('\n');
$('#call').href = `tel:${WEDDING.contact.tel}`;
$('#whatsapp').href = `https://wa.me/${WEDDING.contact.whatsapp}?text=${encodeURIComponent(WEDDING.contact.message)}`;

if (!WEDDING.story.photos.length) $('#story').remove();
else WEDDING.story.photos.forEach((src, i) => {
  Object.assign(add($('#photos'), 'img', ''), { src, alt: `Our story, photo ${i + 1}`, loading: 'lazy' });
});

/* ---------- events, map and calendar ---------- */
const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');

function addToCalendar(ev) {
  const start = new Date(ev.start);
  const clean = (s) => s.replace(/,/g, '\\,');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//EN', 'BEGIN:VEVENT',
    `UID:${ev.id}-${start.getTime()}@wedding`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + ev.minutes * 60000))}`,
    `SUMMARY:${clean(`${ev.title} - ${WEDDING.names}`)}`, `LOCATION:${clean(ev.map)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `${ev.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

WEDDING.events.forEach((ev) => {
  const card = add($('#events'), 'article', '', 'event reveal');
  add(card, 'p', ev.kicker, 'eyebrow');
  add(card, 'h3', ev.title);
  add(card, 'p', `${ev.date} · ${ev.time}`);
  add(card, 'p', '').innerText = ev.venue.join('\n');
  const row = add(card, 'div', '', 'buttons');
  Object.assign(add(row, 'a', 'View on map', 'btn solid'), {
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.map)}`,
    target: '_blank',
    rel: 'noopener',
  });
  add(row, 'button', 'Add to calendar', 'btn').onclick = () => addToCalendar(ev);
});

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
    document.querySelectorAll('.card canvas').forEach(paint);
  }, 300);
}

$('#seal').addEventListener('click', () => {
  stage.classList.add('open');
  $('#seal').disabled = true;
  Music.play();
  // unlock playback inside the tap, then hold until the top flap is moving
  film.defaultPlaybackRate = film.playbackRate = SPEED;
  film.play().then(() => {
    film.pause();
    setTimeout(() => film.play(), 900);
  }).catch(enter);
});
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

/* ---------- fade sections in on scroll ---------- */
function startReveals() {
  const watcher = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); watcher.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => watcher.observe(el));
}

/* ---------- scratch cards ---------- */
function paint(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  const g = c.createLinearGradient(0, 0, width, height);
  g.addColorStop(0, '#b89a63');
  g.addColorStop(0.5, '#eadbb5');
  g.addColorStop(1, '#a8854a');
  c.fillStyle = g;
  c.fillRect(0, 0, width, height);
  c.fillStyle = '#3b2245';
  c.font = '500 10px Montserrat, sans-serif';
  c.textAlign = 'center';
  c.fillText('SCRATCH', width / 2, height / 2);

  c.globalCompositeOperation = 'destination-out';
  const rub = (e) => {
    c.beginPath();
    c.arc(e.offsetX, e.offsetY, 18, 0, Math.PI * 2);
    c.fill();
  };
  canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); rub(e); };
  canvas.onpointermove = (e) => { if (e.buttons) rub(e); };
  canvas.onpointerup = () => {
    const data = c.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    for (let i = 3; i < data.length; i += 4) if (!data[i]) clear++;
    if (clear / (data.length / 4) > 0.35) canvas.classList.add('cleared');
  };
  canvas.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); canvas.classList.add('cleared'); }
  };
}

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
