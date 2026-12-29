// The kit: a widget is a function (box, t) that fills a box. Without JavaScript the still picture stays.
const Tales = {
  lang: document.documentElement.lang === 'vi' ? 'vi' : 'en',
  num(x, d = 1) { const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d); return (Tales.lang === 'vi' ? s.replace('.', ',') : s).replace('-', '−'); },
  el(tag, attrs = {}, ...kids) {
    const svg = ['svg','g','line','rect','circle','ellipse','path','polygon','polyline','text','defs','clipPath'].includes(tag);
    const e = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v);
    e.append(...kids); return e;
  },
  arrow(x1, y1, x2, y2, color, w) {
    const { el } = Tales, L = Math.hypot(x2 - x1, y2 - y1), g = el('g');
    if (L < 1) { g.append(el('circle', { cx: x1, cy: y1, r: w, fill: color })); return g; }
    const a = Math.atan2(y2 - y1, x2 - x1), h = Math.min(6 + 2.4 * w, L * .7), p = s => `${x2 - h * Math.cos(a + s * .42)},${y2 - h * Math.sin(a + s * .42)}`;
    g.append(el('line', { x1, y1, x2: x2 - .8 * h * Math.cos(a), y2: y2 - .8 * h * Math.sin(a), stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }),
             el('polygon', { points: `${x2},${y2} ${p(1)} ${p(-1)}`, fill: color }));
    return g;
  },
  start(id, make) {
    const box = document.getElementById(id); if (!box) return;
    const still = box.querySelector('figure, p:has(img), img'), stage = Tales.el('div');
    (still || box.firstChild).replaceWith(stage); make(stage, Tales.lang); box.dataset.ready = id;
  },
  // For the check of the plays: how many pixels the page is wider than the screen.
  done() { const d = document.documentElement, over = d.scrollWidth - d.clientWidth; if (over > 0) d.dataset.wide = over; d.dataset.checked = 1; }
};
