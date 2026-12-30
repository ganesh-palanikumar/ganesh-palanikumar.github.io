import { initStudio } from './dusk.js';
import { initReader } from './reader.js';

const frame = document.querySelector('#frame');
const nav = frame.querySelector('#navigation');
const menu = frame.querySelector('.menu');
const bar = frame.querySelector('.studioBar');
const line = bar.querySelector('.readingLine');
const sections = [...frame.querySelectorAll('.interior > .block')].reverse();

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
  menu.querySelector('span').textContent = open ? 'Close' : 'Menu';
  nav.classList.toggle('visible', open);
}
menu.hidden = false;
menu.addEventListener('click', () => setMenu(!nav.classList.contains('visible')));
document.addEventListener('click', event => {
  if (nav.classList.contains('visible') && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('visible')) {
    setMenu(false);
    menu.focus();
  }
});
// Safari can blur the menu button without focusing a pressed link. Let the
// click finish unless focus has actually moved outside the navigation bar.
document.addEventListener('focusin', event => {
  if (nav.classList.contains('visible') && !bar.contains(event.target)) setMenu(false);
});
window.addEventListener('blur', () => {
  if (nav.classList.contains('visible')) setMenu(false);
});

let active;
let scheduled = false;
function trackScroll() {
  scheduled = false;
  const end = document.documentElement.scrollHeight - innerHeight;
  line.style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / Math.max(1, end))) + ')';
  bar.classList.toggle('overPage', scrollY > 26);
  if (!sections.length) return;
  const threshold = Math.max(176, Math.min(320, innerHeight * .3));
  const current = sections.find(el => el.getBoundingClientRect().top < threshold);
  const id = scrollY >= end - 4 ? 'about' : current?.id;
  if (id === active) return;
  active = id;
  for (const link of nav.querySelectorAll('[data-link]')) {
    if (link.dataset.link === id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function schedule() {
  if (!scheduled) requestAnimationFrame(trackScroll);
  scheduled = true;
}
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
new ResizeObserver(schedule).observe(frame);

const dialog = document.querySelector('#reader');
if (dialog) {
  initReader(frame, dialog);
  initStudio(frame, dialog);
}
trackScroll();
