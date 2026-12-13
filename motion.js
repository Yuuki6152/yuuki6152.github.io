const root = document.documentElement;
const scene = document.querySelector('.scene');
const motion = document.querySelector('#motion');
const choices = document.querySelectorAll('[data-time]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let moving;

function centerSky() {
  scene.style.removeProperty('--dx');
  scene.style.removeProperty('--dy');
}
function setMotion(enabled) {
  moving = enabled;
  root.classList.toggle('moving', enabled);
  motion.textContent = enabled ? 'Ⅱ' : '▶';
  motion.title = enabled ? 'アニメーションを停止' : 'アニメーションを再生';
  motion.setAttribute('aria-label', motion.title);
  if (!enabled) centerSky();
}

setMotion(!reduced.matches);
motion.addEventListener('click', () => setMotion(!moving));
reduced.addEventListener('change', () => setMotion(!reduced.matches));
choices.forEach(button => button.addEventListener('click', () => {
  root.dataset.sky = button.dataset.time;
  choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
}));
document.querySelector('.controls').hidden = false;

scene.addEventListener('pointermove', event => {
  if (!moving || event.pointerType !== 'mouse') return;
  const box = scene.getBoundingClientRect();
  scene.style.setProperty('--dx', ((event.clientX - box.left) / box.width - .5) * 5 + 'px');
  scene.style.setProperty('--dy', ((event.clientY - box.top) / box.height - .5) * 3 + 'px');
});
scene.addEventListener('pointerleave', centerSky);

for (const card of document.querySelectorAll('article')) {
  card.addEventListener('pointermove', event => {
    if (!moving || event.pointerType !== 'mouse') return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', event.clientX - box.left + 'px');
    card.style.setProperty('--y', event.clientY - box.top + 'px');
  });
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (moving) entry.target.animate(
        [{opacity:.3, transform:'translateY(15px)'}, {opacity:1, transform:'translateY(0)'}],
        {duration:440, easing:'ease-out'}
      );
    }
  }, {threshold:.12});
  document.querySelectorAll('article, #skills, #quests').forEach(item => observer.observe(item));
}
