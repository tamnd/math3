Tales.start('name-metre', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 196, metres = [2, 3, 5, 4, 6, 7, 10, 8, 12];
  let row = 0, at = 0, n = 4, asked = false;
  const goal = () => row ? [2, 1, 3][at % 3] : metres[at % metres.length], big = x => x.toLocaleString(vi ? 'vi-VN' : 'en-US');
  const harmonic = m => {                                                     // the exact sum for a short pile, and Euler's formula for a long one
    if (m > 5000) return Math.log(m) + 0.5772156649015329 + 1 / (2 * m) - 1 / (12 * m * m);
    let s = 0;
    for (let i = m; i > 0; i--) s += 1 / i;
    return s;
  };
  const out = m => row ? 2 - 2 ** (1 - m) : harmonic(m), sure = m => row ? out(m) : 1 + Math.floor(Math.log2(m) + 1e-9) / 2;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Các bó bậc trên một thanh ngang, và cái cọc của mét được gọi' : 'The bundles of steps on a bar, and the post of the metre that was named' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const t = (x, y, s, size = 15, a = 'middle', fill = '#3b3a36') => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill }, s);
  function draw() {
    const g = goal(), max = Math.max(g + 1, 4), X = m => 14 + m / max * (W - 28), c = [];
    for (let m = 0; m <= max; m++) c.push(el('line', { x1: X(m), x2: X(m), y1: 92, y2: 101, stroke: '#3b3a36', 'stroke-width': 1.5 }), t(X(m), 118, String(m), 14));
    c.push(el('line', { x1: X(0), x2: X(max), y1: 92, y2: 92, stroke: '#3b3a36', 'stroke-width': 2 }));
    let a = 0, i = 1;
    for (let k = 0; i <= n && a < max; k++) {                                 // one bundle, or one step of the master
      const last = row ? i : Math.min(n, 2 ** k), b = Math.min(out(last), max);
      c.push(el('rect', { x: X(a), y: 62, width: Math.max(0, X(b) - X(a)), height: 30, fill: k % 2 ? '#c79a2b' : '#1d4ed8', opacity: row || last === 2 ** k ? 1 : .55, stroke: '#fffdf7', 'stroke-width': X(b) - X(a) > 3 ? 1 : 0 }));
      a = b; i = last + 1;
      if (k > 60) break;
    }
    c.push(el('line', { x1: X(g), x2: X(g), y1: 26, y2: 100, stroke: '#c2410c', 'stroke-width': 3 }), t(X(g), 20, (vi ? 'mét ' : 'metre ') + g, 16, 'middle', '#c2410c'));
    c.push(t(14, 150, (vi ? 'Đá: ' : 'Stones: ') + big(n), 17, 'start'));
    if (!row) c.push(t(W - 14, 150, (vi ? 'Chắc chắn được: ' : 'Surely: ') + num(sure(n), 1) + ' m', 15, 'end', '#1d4ed8'));
    c.push(t(W - 14, 176, (vi ? 'Thật ra: ' : 'In truth: ') + (asked ? num(out(n), out(n) > 5 ? 3 : 4) + ' m' : '?'), 15, 'end'));
    svg.replaceChildren(...c);
  }
  const set = f => () => { n = Math.max(1, Math.min(2 ** 20, f(n))); asked = false; draw(); say.textContent = vi ? 'Số ấy đủ chưa? Hãy đếm thử.' : 'Is that enough? Count.'; };
  function count() {
    asked = true; draw();
    const g = goal(), h = out(n);
    if (row && g > 1) say.textContent = vi ? 'Chưa đủ. Còn thiếu đúng bằng bậc cuối cùng.' : 'Not enough. What is missing is as long as the last step.';
    else if (h < g) say.textContent = vi ? `Chưa đủ. Còn thiếu ${num(g - h, 4)} mét.` : `Not enough. ${num(g - h, 4)} metres are missing.`;
    else if (n > 1 && out(n - 1) >= g) say.textContent = vi ? 'Đủ, mà còn thừa. Bớt đi được mấy viên?' : 'Enough, and some are left over. With how few can you do it?';
    else say.textContent = vi ? `Đúng. ${big(n)} là số nhỏ nhất mà đủ.` : `Yes. ${big(n)} is the smallest number that is enough.`;
  }
  function never() {
    say.textContent = row && goal() > 1 ? (vi ? 'Đúng. Chồng đá này không bao giờ tới hai mét.' : 'Yes. This pile never gets to two metres.')
      : vi ? 'Không phải. Cứ gấp đôi số đá là được thêm ít nhất nửa mét.' : 'No. Each time you double the stones, you get at least half a metre more.';
    if (row && goal() === 1) say.textContent = vi ? 'Không phải. Mét đầu tiên chỉ cần một viên.' : 'No. The first metre needs only one stone.';
  }
  function start() { asked = false; draw(); say.textContent = vi ? `Bác thợ đá gọi mét ${goal()}. Cần bao nhiêu viên?` : `The mason names metre ${goal()}. How many stones does it take?`; }
  const rows = [vi ? 'Bậc dài nhất' : 'Largest steps', vi ? 'Của ông thầy' : 'The master'].map((s, i) => button(s, () => pick(i)));
  function pick(i) { row = i; at = 0; n = i ? 1 : 4; rows.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); start(); }
  box.append(svg, say,
    el('div', { class: 'row' }, ...rows),
    el('div', { class: 'row' }, button('−10', set(k => k - 10)), button('−1', set(k => k - 1)), button('+1', set(k => k + 1)), button('+10', set(k => k + 10)), button('× 2', set(k => k * 2))),
    el('div', { class: 'row' }, button(vi ? 'Đếm thử' : 'Count', count), button(vi ? 'Không số nào đủ' : 'No number is enough', never), button(vi ? 'Mét khác' : 'Another metre', () => { at++; start(); })));
  pick(0);
});
