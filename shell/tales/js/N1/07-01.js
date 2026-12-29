Tales.start('which-number-stays', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 196;
  const sq = t => t * t / 10, cube = t => t ** 3 / 100;
  const rounds = [
    { a: 10, v: 2, mean: h => 2 + h / 10, pick: [1.9, 1.99, 2, 2.001, 2.1], w: .12 },
    { a: 5, v: 1, mean: h => 1 + h / 10, pick: [.5, .99, 1, 1.05, 2.5], w: .12 },
    { a: 3, v: .6, mean: h => .6 + h / 10, pick: [.3, .59, .6, .61, .9], w: .12 },
    { a: 10, v: 3, cube: true, mean: h => 3 + 3 * h / 10 + h * h / 100, pick: [2, 2.7, 3, 3.03, 3.31], w: .38 }];
  const steps = [1, .5, .1, .01, 0];
  let k = 0, h = null, seen = [], bad = null, won = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Trục số với các tốc độ trung bình đã tính' : 'A number line with the averages found so far' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), before = el('div', { class: 'row' }), after = el('div', { class: 'row' }), names = el('div', { class: 'row' });
  const places = x => (String(x).split('.')[1] || '').length, show = x => { x = Math.round(x * 1e7) / 1e7; return num(x, places(x)); };
  const t = (x, y, s, c = '#3b3a36', size = 14) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c }, s);
  const button = (s, f, l) => el('button', { type: 'button', onclick: f, ...(l ? { 'aria-label': l } : {}) }, s);
  const q = () => rounds[k];
  function draw() {
    const { v, w, mean } = q(), X = x => W / 2 + (x - v) / w * 175, c = [], y = 96;
    c.push(el('line', { x1: 14, x2: W - 14, y1: y, y2: y, stroke: '#3b3a36', 'stroke-width': 2 }));
    const lo = seen.filter(s => s < 0).map(mean), hi = seen.filter(s => s > 0).map(mean), a = lo.length ? Math.max(...lo) : null, b = hi.length ? Math.min(...hi) : null;
    if (a !== null) c.push(el('rect', { x: 14, y: y - 15, width: X(a) - 14, height: 30, fill: '#1d4ed8', opacity: .2 }));
    if (b !== null) c.push(el('rect', { x: X(b), y: y - 15, width: W - 14 - X(b), height: 30, fill: '#15803d', opacity: .2 }));
    for (const s of seen) { const x = X(mean(s)), col = s < 0 ? '#1d4ed8' : '#15803d'; c.push(el('line', { x1: x, x2: x, y1: y - 15, y2: y + 15, stroke: col, 'stroke-width': s === h ? 5 : 2.4 })); }
    if (h) { const x = Math.max(44, Math.min(W - 44, X(mean(h)))); c.push(t(x, y - 28, show(mean(h)), h < 0 ? '#1d4ed8' : '#15803d', 19)); }
    if (won) c.push(el('circle', { cx: X(v), cy: y, r: 9, fill: '#c2410c', stroke: '#3b3a36', 'stroke-width': 1.6 }), t(X(v), y + 42, show(v), '#c2410c', 22));
    else if (bad !== null) { const x = Math.max(30, Math.min(W - 30, X(bad))); c.push(el('line', { x1: x - 8, x2: x + 8, y1: y - 8, y2: y + 8, stroke: '#c2410c', 'stroke-width': 4 }), el('line', { x1: x - 8, x2: x + 8, y1: y + 8, y2: y - 8, stroke: '#c2410c', 'stroke-width': 4 }), t(x, y + 42, show(bad), '#c2410c', 18)); }
    else c.push(t(W / 2, y + 44, '?', '#c2410c', 26));
    svg.replaceChildren(...c);
  }
  function look(s) {
    const { a, mean, cube: third } = q(), f = third ? cube : sq; h = s; bad = null;
    if (!s) { h = null; draw(); say.textContent = vi ? 'Không mét trong không giây. Không chia cho không, và đồng hồ không chỉ gì hết. Hãy chọn một quãng ngắn nhưng khác không.' : 'Nought metres in nought seconds. That is nought divided by nought, and the watch shows nothing. Choose a stretch that is short, but not nought.'; return; }
    if (!seen.includes(s)) seen.push(s); draw();
    const way = Math.abs(f(a + s) - f(a)), T = show(Math.abs(s)), side = s < 0 ? (vi ? 'trước' : 'before') : vi ? 'sau' : 'after';
    say.textContent = vi ? `${T} giây ${side} tiếng đếm ${a}: đi được ${show(way)} mét. Trung bình ${show(mean(s))} mét mỗi giây.` : `${T} s ${side} the count of ${a}: a way of ${show(way)} metres. The average is ${show(mean(s))} metres a second.`;
  }
  function name(n) {
    const { v, mean } = q();
    if (seen.length < 2) { say.textContent = vi ? 'Chưa đâu. Hãy xem ít nhất hai quãng đã.' : 'Not yet. Look at two stretches first.'; return; }
    if (n === v) { won = true; bad = null; h = null; draw(); say.textContent = (vi ? `Đúng, ${show(v)}. Các số phía trước đẩy lên, các số phía sau đẩy xuống, và chỉ còn số này ở lại.` : `Yes, ${show(v)}. The averages before push up, the ones after push down, and only this number stays.`) + (k === 3 ? (vi ? ' Quy tắc này là t nhân t nhân t, chia 100.' : ' This rule was t times t times t, divided by 100.') : ''); return; }
    const d = n < v ? -1 : 1; let s = 1; while (d * (mean(d * s) - n) >= 0) s /= 10;
    won = false; bad = n; h = null; draw(); const T = show(s), m = show(mean(d * s));
    say.textContent = vi ? `${show(n)} bị đẩy đi. Trong ${T} giây ${d < 0 ? 'trước' : 'sau'} đó, trung bình là ${m}, và quãng càng ngắn thì nó càng ${d < 0 ? 'lớn' : 'nhỏ'}.` : `${show(n)} is pushed away. In the ${T} s ${d < 0 ? 'before' : 'after'}, the average is ${m}, and for shorter times it is even ${d < 0 ? 'larger' : 'smaller'}.`;
  }
  function go(n) {
    k = (n + rounds.length) % rounds.length; h = null; seen = []; bad = null; won = false; say.textContent = '';
    ask.textContent = (vi ? `Lượt ${k + 1}. ` : `Round ${k + 1}. `) + (q().cube ? (vi ? 'Một nút bấc khác, quy tắc giữ kín. Tốc độ của nó đúng lúc đếm 10?' : 'Another cork with a secret rule. How fast is it at the count of 10?') : vi ? `Nút bấc của bác thợ xay. Tốc độ của nó đúng lúc đếm ${q().a}?` : `The miller's cork. How fast is it at the count of ${q().a}?`);
    names.replaceChildren(...q().pick.map(x => button(show(x), () => name(x), vi ? `tốc độ là ${show(x)}` : `the speed is ${show(x)}`))); draw();
  }
  before.append(vi ? 'Trước: ' : 'Before: ', ...steps.slice(0, 4).map(s => button(show(s) + ' s', () => look(-s), (vi ? 'trước ' : 'before ') + show(s))));
  after.append(vi ? 'Sau: ' : 'After: ', ...steps.map(s => button(show(s) + ' s', () => look(s), (vi ? 'sau ' : 'after ') + show(s))));
  box.append(ask, svg, before, after, el('p', {}, vi ? 'Tốc độ ở đúng khoảnh khắc ấy là:' : 'The speed at the instant is:'), names, say, el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => go(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => go(k + 1))));
  go(0);
});
