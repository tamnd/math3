Tales.start('silver-bell', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BRASS = '#d9b45a', RED = '#c2410c';
  const clocks = [['√2', 1, 1, Math.SQRT2], ['7 : 5', 7, 5, 7 / 5], ['17 : 12', 17, 12, 17 / 12]];
  let c = 0, q, best, list, rang;
  const svg = el('svg', { viewBox: '0 0 360 262', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), log = el('p', { 'aria-live': 'polite' });
  const btn = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const off = k => { const [, a, b, r] = clocks[c]; if (c) { const m = (k * a) % b; return (m * 2 > b ? m - b : m) / b; } const x = k * r; return x - Math.round(x); };
  const days = k => Math.round(k * clocks[c][3]);
  function start(i) { c = i; q = 0; best = 9; list = []; rang = false; draw(); say.textContent = vi ? 'Cả hai đang đứng ở vạch giữa trưa. Cho Đêm đi một vòng xem.' : 'Both stand on the noon line. Let Night walk once round.'; }
  function step(n) { if (rang) return; for (let i = 0; i < n && !rang; i++) one(); tell(); draw(); }
  function one() { q++; const g = off(q), d = Math.abs(g); if (d < best - 1e-12) { best = d; list.push(days(q)); } if (c && g === 0) rang = true; }
  function record() { if (rang || q > 200000) return; const n = list.length; do one(); while (list.length === n && !rang); tell(); draw(); }
  function tell() {
    if (rang) { say.textContent = vi ? `Keng! Đêm đi ${q} vòng, Ngày đi ${days(q)} vòng, và chuông bạc kêu.` : `Ding! Night has gone ${q} times round and Day ${days(q)} times, and the silver bell rings.`; return; }
    const g = off(q), cm = Math.abs(g) * 400, dist = cm >= 1 ? `${num(cm, 1)} cm` : `${num(cm * 10, 2)} mm`;
    say.textContent = (vi ? `Đêm vừa xong vòng thứ ${q}. ` : `Night has finished round ${q}. `) + (g < 0 ? (vi ? `Ngày chưa tới, còn cách ${dist}.` : `Day is not there yet, ${dist} are missing.`) : (vi ? `Ngày đã đi mất, qua vạch ${dist}.` : `Day is already gone, ${dist} past the line.`))
      + (list[list.length - 1] === days(q) && Math.abs(g) === best ? (vi ? ' Gần hơn mọi lần trước!' : ' Nearer than ever before!') : '');
  }
  function draw() {
    const cx = 180, cy = 158, r = 68, R = r * clocks[c][3], g = q ? off(q) : 0, a = g * 2 * Math.PI - Math.PI / 2, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), near = Math.abs(g) < .02;
    const kids = [el('circle', { cx, cy, r: R, fill: '#e4eef0', stroke: '#b98a35', 'stroke-width': 4 })];
    if (!c) kids.push(el('rect', { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, fill: BRASS, stroke: INK, 'stroke-width': 1.6 }));
    kids.push(el('circle', { cx, cy, r, fill: '#fffdf7', stroke: '#b98a35', 'stroke-width': 4 }), el('line', { x1: cx, y1: 4, x2: cx, y2: cy - r + 6, stroke: RED, 'stroke-width': 2.4 }));
    kids.push(el('path', { d: `M${cx - 9} ${cy - R} l3 -26 h12 l3 26 Z`, fill: '#3d5a80', stroke: INK, 'stroke-width': 1.6 }), el('circle', { cx, cy: cy - R - 33, r: 8, fill: '#dfe6ee', stroke: INK, 'stroke-width': 1.6 }));
    kids.push(el('path', { d: `M${x - 9} ${y} l6 -20 h6 l6 20 Z`, fill: '#f2c84b', stroke: INK, 'stroke-width': 1.6 }), el('circle', { cx: x, cy: y - 26, r: 8, fill: '#ffd95e', stroke: INK, 'stroke-width': 1.6 }));
    if (near && !rang && q) kids.push(el('circle', { cx: x, cy: y - 26, r: 13, fill: 'none', stroke: RED, 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }));
    kids.push(el('text', { x: cx, y: cy + 14, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: INK }, String(q)));
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', vi ? `Mặt đồng hồ sau ${q} vòng của Đêm` : `The dial after ${q} rounds of Night`);
    log.textContent = list.length ? (vi ? 'Những ngày gần hơn mọi lần trước: ' : 'Days that were nearer than ever before: ') + list.slice(-8).join(', ') : '';
    picks.forEach((b, i) => b.setAttribute('aria-pressed', i === c));
  }
  const picks = clocks.map(([n], i) => btn(n, () => start(i)));
  box.append(el('p', {}, vi ? 'Vòng to dài gấp mấy lần vòng nhỏ?' : 'How many times as long is the large ring?'), el('div', { class: 'row' }, ...picks), svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Một vòng' : 'One round', () => step(1)), btn(vi ? 'Mười vòng' : 'Ten rounds', () => step(10)), btn(vi ? 'Tới lần gần hơn' : 'Until it is nearer', record)), log);
  start(0);
});
