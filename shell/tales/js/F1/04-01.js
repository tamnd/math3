Tales.start('packing-list', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 250, INK = '#3b3a36';
  const names = vi ? { duck: 'vịt gỗ', key: 'chìa khóa', candle: 'cây đèn nến', spoon: 'cái thìa' } : { duck: 'duck', key: 'key', candle: 'candlestick', spoon: 'spoon' }, all = Object.keys(names);
  // Job 1: a list with seven lines for a box with three things. Job 2: a list for the box that Quonna has packed. The number of lines is free, but it must differ from the number of things.
  const packed = ['key', 'spoon'];
  let job = 0, list = [], place = [0, 1, 2, 3], shaken = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), menu = el('div', { class: 'row' }), things = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (name, f, pressed) => { const b = el('button', { type: 'button', onclick: f }, name); if (pressed !== undefined) b.setAttribute('aria-pressed', pressed); return b; };
  const P = (d, fill, w = 1.4) => el('path', { d, fill, stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round' }), C = (cx, cy, r, fill, w = 1.4) => el('circle', { cx, cy, r, fill, stroke: INK, 'stroke-width': w });
  const pic = {
    duck: () => [P('M-22 -2 C-24 14 14 18 18 2 C19 -4 12 -6 8 -8 C2 -4 -14 -2 -22 -2 Z', '#e0b23c'), C(12, -14, 8.5, '#e0b23c'), P('M19 -15 L29 -12 L19 -9 Z', '#c2410c', 1), C(14, -16, 1, INK), C(-10, 16, 4, '#b08a5b', 1), C(9, 16, 4, '#b08a5b', 1)],
    key: () => [6.4, 3.6].flatMap((w, i) => [['circle', { cx: -14, cy: 0, r: 8 }], ['path', { d: 'M-5 0 H20 M12 0 V8 M19 0 V9' }]].map(([t, a]) => el(t, { ...a, fill: 'none', stroke: i ? '#c79a2b' : INK, 'stroke-width': w }))),
    candle: () => [P('M-14 16 H14 L10 10 H4 V-4 H9 V-9 H-9 V-4 H-4 V10 H-10 Z', '#c79a2b'), el('rect', { x: -5, y: -27, width: 10, height: 18, fill: '#fffdf7', stroke: INK }), P('M0 -27 v-5', 'none')],
    spoon: () => [P('M-2 6 L-3.4 26 Q0 30 3.4 26 L2 6 Z', '#d5dbe0'), el('ellipse', { cx: 0, cy: -8, rx: 9, ry: 14, fill: '#d5dbe0', stroke: INK, 'stroke-width': 1.4 })]
  };
  const at = (k, x, y, s, turn = 0) => { const g = el('g', { transform: `translate(${x} ${y}) rotate(${turn}) scale(${s})` }); g.append(...pic[k]()); return g; };
  const inside = () => job ? packed : all.filter(k => list.includes(k)), told = () => all.filter(k => list.includes(k));
  const fits = () => { const a = told(), b = inside(); return a.length === b.length && a.every(k => b.includes(k)); };
  const lines = n => vi ? `${n} dòng` : n === 1 ? '1 line' : `${n} lines`, count = n => vi ? `${n} vật` : n === 1 ? '1 thing' : `${n} things`;
  const start = j => { job = j; list = []; place = [0, 1, 2, 3]; shaken = 0; draw(); say.textContent = j ? (vi ? 'Hộp này do cô Quonna đóng. Hãy viết một danh sách đúng với nó, nhưng có ít nhất bốn dòng.' : 'Quonna has packed this box. Write a list that is right for it, but with four lines or more.') : (vi ? 'Hãy viết một danh sách bảy dòng cho một hộp có ba vật.' : 'Write a list with seven lines for a box with three things.'); };
  function write(k) {
    if (list.length > 7) { say.textContent = vi ? 'Tờ giấy hết chỗ rồi. Hãy xóa một dòng.' : 'The sheet is full. Rub out a line.'; return; }
    const had = list.includes(k); list.push(k); draw();
    const head = job ? (!packed.includes(k) ? (vi ? 'Vật này có trong danh sách mà không có trong hộp. ' : 'This is on the list, but it is not in the box. ') : had ? (vi ? 'Ghi lần nữa. Danh sách vẫn đúng như trước. ' : 'Once more. The list is as right as before. ') : '')
      : had ? (vi ? 'Nó ở trong hộp rồi. Hộp không thay đổi. ' : 'It is in there already. The box does not change. ') : (vi ? 'Hộp nhận thêm một vật. ' : 'The box takes it. ');
    say.textContent = head + judge();
  }
  function judge() {
    const n = list.length, m = told().length;
    if (!job) return n === 7 && m === 3 ? (vi ? 'Bảy dòng, ba vật. Xong! Bây giờ thử việc 2.' : 'Seven lines, three things. Done! Now try job 2.') : n > 6 ? (vi ? `${lines(n)}, ${count(m)}. Chưa phải. Hãy xóa bớt và thử lại.` : `${lines(n)}, ${count(m)}. Not yet. Rub something out and try again.`) : `${lines(n)}, ${count(m)}.`;
    if (!fits()) { const miss = packed.filter(k => !list.includes(k)); return miss.length ? (vi ? `Trong hộp còn có vật chưa ghi: ${miss.map(k => names[k]).join(', ')}.` : `In the box, but not on the list: ${miss.map(k => names[k]).join(', ')}.`) : (vi ? 'Hãy xóa dòng thừa.' : 'Rub out the line that is wrong.'); }
    return n < 4 ? (vi ? 'Danh sách đúng rồi. Làm cho nó dài hơn mà vẫn đúng nhé?' : 'The list is right. Can you make it longer, and keep it right?') : (vi ? `${lines(n)}, ${count(2)}, và danh sách đúng. Xong! Còn bao nhiêu danh sách khác cũng đúng?` : `${lines(n)}, ${count(2)}, and the list is right. Done! How many other lists are right too?`);
  }
  function rub() { if (!list.length) return; list.pop(); draw(); say.textContent = list.length || job ? judge() : (vi ? 'Tờ giấy trắng, hộp rỗng. Danh sách này cũng đúng.' : 'A blank sheet and an empty box. This list is right too.'); }
  function shake() { place = place.map((_, i) => place[(i + 1) % 4]); shaken++; draw(); say.textContent = (vi ? 'Lục cục! Mọi vật đổi chỗ. ' : 'Rumble! Everything lies in another place. ') + (vi ? `Trong hộp vẫn là ${count(inside().length)} ấy, nên vẫn là hộp ấy.` : 'The same things are in it, so it is the same box.'); }
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#e9e2d0' }), el('rect', { x: 14, y: 8, width: 132, height: 234, fill: '#fffdf7', stroke: INK })];
    for (let i = 0; i < 8; i++) kids.push(el('path', { d: `M22 ${35 + i * 28} H138`, stroke: '#c9bfa8' }));
    list.forEach((k, i) => kids.push(el('text', { x: 26, y: 30 + i * 28, 'font-size': 14, fill: '#8b8476' }, String(i + 1)), at(k, 84, 21 + i * 28, .5)));
    kids.push(P('M176 196 L194 96 H390 L408 196 Z', '#8f6b3c', 1.6), P('M194 96 L202 54 H398 L390 96 Z', '#c99f66', 1.6));
    inside().forEach(k => { const p = place[all.indexOf(k)]; kids.push(at(k, 218 + p * 49, 146, 1.05, shaken * 37 % 50 * (p % 2 ? 1 : -1))); });
    kids.push(el('rect', { x: 176, y: 184, width: 232, height: 30, fill: '#c99f66', stroke: INK, 'stroke-width': 1.6 }), el('text', { x: 292, y: 238, 'font-size': 20, 'text-anchor': 'middle', fill: INK }, String(inside().length)));
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', (vi ? 'Danh sách: ' : 'The list: ') + (list.map(k => names[k]).join(', ') || (vi ? 'trống' : 'blank')) + (vi ? '. Trong hộp: ' : '. In the box: ') + (inside().map(k => names[k]).join(', ') || (vi ? 'không có gì' : 'nothing')) + '.');
    menu.replaceChildren(...[0, 1].map(i => btn((vi ? 'Việc ' : 'Job ') + (i + 1), () => start(i), i === job)));
    things.replaceChildren(...all.map(k => btn(names[k], () => write(k))));
    tools.replaceChildren(btn(vi ? 'Xóa dòng cuối' : 'Rub out the last line', rub), btn(vi ? 'Lắc hộp' : 'Shake the box', shake), btn(vi ? 'Làm lại' : 'Again', () => start(job)));
  }
  box.append(menu, svg, things, say, tools);
  start(0);
});
