Tales.start('pick-wheel', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#a9a39a', ORANGE = '#e58a3a', BLUE = '#1d4ed8', LOW = 2, HIGH = 16;
  const n = v => v < 10000 && vi ? String(v) : v.toLocaleString('en-US');
  const RIDDLES = [
    { k: 3, count: 2, n: 1732, name: vi ? 'hai lập phương' : 'two cubes' },
    { k: 3, count: 3, n: 1003, name: vi ? 'ba lập phương' : 'three cubes' },
    { k: 2, count: 2, n: 2027, name: vi ? 'hai bình phương' : 'two squares' },
    { k: 2, count: 3, n: 4007, name: vi ? 'ba bình phương' : 'three squares' },
    { k: 3, count: 3, n: 33, name: vi ? 'ba lập phương' : 'three cubes' }];
  let which = 0, wheel = 10; const tried = RIDDLES.map(() => new Set());
  // the places that a sum of count k-th powers can reach on the wheel of m
  function reach(k, count, m) {
    let sums = new Set([0]); const one = new Set(Array.from({ length: m }, (_, x) => x ** k % m));
    for (let i = 0; i < count; i++) { const next = new Set(); for (const s of sums) for (const p of one) next.add((s + p) % m); sums = next; }
    return sums;
  }
  const no = (r, m) => !reach(r.k, r.count, m).has(r.n % m);
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Một bánh xe có đánh số. Những chỗ tổng có thể dừng thì sáng, và một mũi tên chỉ vào chỗ của con số trong câu đố.' : 'A wheel with numbered places. The places that the sum can reach are bright, and an arrow points to the place of the number of the riddle.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, c = INK, size = 17, a = 'middle', bold = false) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a, 'font-weight': bold ? 700 : 400 }, s);
  const picks = RIDDLES.map((r, i) => el('button', { type: 'button', onclick: () => { which = i; draw(); } }, `${n(r.n)}: ${r.name}`));
  const slider = el('input', { type: 'range', min: LOW, max: HIGH, step: 1, value: wheel, 'aria-label': vi ? 'Số răng của bánh xe' : 'Teeth of the wheel', oninput: e => { wheel = +e.target.value; draw(); } });
  const step = d => () => { wheel = Math.min(HIGH, Math.max(LOW, wheel + d)); draw(); };
  const less = el('button', { type: 'button', onclick: step(-1) }, vi ? 'bớt một răng' : 'one tooth less'), more = el('button', { type: 'button', onclick: step(1) }, vi ? 'thêm một răng' : 'one tooth more');
  function draw() {
    const r = RIDDLES[which], m = wheel, ok = reach(r.k, r.count, m), stop = r.n % m, dark = !ok.has(stop), kids = [], cx = 180, cy = 176, R = 122;
    tried[which].add(m);
    kids.push(el('circle', { cx, cy, r: R, fill: 'none', stroke: GREY, 'stroke-width': 2 }));
    const at = (v, q) => [cx + q * Math.sin(2 * Math.PI * v / m), cy - q * Math.cos(2 * Math.PI * v / m)];
    const [x1, y1] = at(stop, 20), [x2, y2] = at(stop, R - 24);
    kids.push(Tales.arrow(x1, y1, x2, y2, BLUE, 4), el('circle', { cx, cy, r: 6, fill: INK }));
    for (let v = 0; v < m; v++) {
      const [x, y] = at(v, R), lit = ok.has(v);
      kids.push(el('circle', { cx: x, cy: y, r: 19, fill: lit ? '#f4c08e' : '#fff', stroke: v === stop ? BLUE : lit ? ORANGE : GREY, 'stroke-width': v === stop ? 4 : 2 }), text(x, y + 6, String(v), lit ? INK : '#77726a', 17, 'middle', lit));
    }
    kids.push(text(360, 60, `${n(r.n)} = ${n(Math.floor(r.n / m))} · ${m} + ${stop}`, BLUE, 19, 'start', true));
    kids.push(el('circle', { cx: 372, cy: 104, r: 11, fill: '#f4c08e', stroke: ORANGE, 'stroke-width': 2 }), text(394, 110, vi ? `${r.name} đến được` : `${r.name} can stop here`, INK, 17, 'start'));
    kids.push(el('circle', { cx: 372, cy: 140, r: 11, fill: '#fff', stroke: GREY, 'stroke-width': 2 }), text(394, 146, vi ? 'khe hở' : 'a gap', INK, 17, 'start'));
    kids.push(text(360, 200, vi ? 'bánh xe đã thử:' : 'wheels tried:', INK, 16, 'start'));
    for (let w = LOW; w <= HIGH; w++) {
      const i = w - LOW, x = 360 + (i % 8) * 34, y = 214 + Math.floor(i / 8) * 34, seen = tried[which].has(w), bad = seen && no(r, w);
      kids.push(el('rect', { x, y, width: 29, height: 28, rx: 5, fill: bad ? INK : seen ? '#f4c08e' : '#fff', stroke: w === m ? BLUE : GREY, 'stroke-width': w === m ? 3 : 1 }), text(x + 14.5, y + 20, String(w), bad ? '#fff' : seen ? INK : GREY, 15));
    }
    kids.push(text(360, 312, vi ? 'nền tối: nói không' : 'dark: it says no', INK, 15, 'start'));
    svg.replaceChildren(...kids);
    slider.value = wheel; less.disabled = m === LOW; more.disabled = m === HIGH;
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(i === which)));
    const list = [...ok].sort((a, b) => a - b).join(', '), all = tried[which].size === HIGH - LOW + 1, every = Array.from({ length: HIGH - LOW + 1 }, (_, i) => i + LOW).some(w => no(r, w));
    let s = vi ? `Trên bánh xe ${m}, số ${n(r.n)} dừng ở ${stop}. Tổng ${r.name} đến được: ${list}. ` : `On the wheel of ${m} the number ${n(r.n)} stops at ${stop}. The sum of ${r.name} can stop at ${list}. `;
    s += dark ? (vi ? `Chỗ ${stop} là khe hở, nên bánh xe nói không, và như thế là mãi mãi.` : `At ${stop} there is a gap, so the wheel says no, and that is for ever.`) : (vi ? 'Chỗ ấy sáng, nên bánh xe chẳng nói được gì.' : 'That place is bright, so this wheel tells us nothing.');
    if (all && !every) s += vi ? ' Đã thử đủ mười lăm bánh xe mà không chiếc nào nói không. Làm thêm bánh xe lớn hơn cũng vô ích: số 33 có lời giải, tìm ra năm 2019, trong đó có cả số âm.' : ' All fifteen wheels have been tried, and none says no. Larger ones will not help: 33 has a solution, found in 2019, in which numbers below zero are allowed.';
    say.textContent = s;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, less, slider, more)); draw();
});
