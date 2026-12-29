Tales.start('enough-candle', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 480, H = 366, INK = '#3b3a36', RED = '#c2410c', GREY = '#a59f92', DOT = vi ? ',' : '.';
  // goal: the digits that are wanted. q: the step is 1/q. M: the largest height in it. wax: how much candle there is
  const rounds = [
    { goal: 3, q: 1, M: 3, wax: 45 }, { goal: 6, q: 1, M: 3, wax: 100 }, { goal: 10, q: 1, M: 3, wax: 190 }, { goal: 9, q: 2, M: 2, wax: 125 }];
  let k = 0, n = 4, d = 4, res = null;
  const r = () => rounds[k], cost = () => n * d, show = (t, m = d) => { const s = String(t).padStart(m + 1, '0'); return s.slice(0, -m) + DOT + s.slice(-m); };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Cột số và ngọn nến' : 'The column of numbers and the candle' });
  const ask = el('p', {}), here = el('b', {}), ends = el('p', { style: 'font-family:monospace;overflow-wrap:anywhere' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  function count() {                          // whole numbers in units of the last place, below 2^53
    const U = 10 ** d, t = [U]; let own = 0, dirty = false, F = 1;
    for (let j = 1; j <= n; j++) { const b = j * r().q, a = t[j - 1]; if (a % b) dirty = true; if (dirty) own++; t.push(Math.floor((2 * a + b) / (2 * b))); }
    for (let j = 1; j <= n + 1; j++) F *= j * r().q;
    const s = t.reduce((x, y) => x + y, 0), miss = Math.ceil(r().M * U / F), lo = s - own, hi = s + own + miss;
    let safe = -1; while (safe < d && Math.floor(lo / 10 ** (d - safe - 1)) === Math.floor(hi / 10 ** (d - safe - 1))) safe++;
    return { t, s, own, miss, lo, hi, safe };
  }
  function draw() {
    const s = [], left = Math.max(0, r().wax - (res ? cost() : 0)), out = res && cost() > r().wax, top = 312 - 250 * left / 190, dark = out ? '#4d4652' : '#fffdf6';
    s.push(el('rect', { x: 8, y: 6, width: 356, height: H - 14, fill: dark, stroke: INK, 'stroke-width': 1.6 }));
    for (let j = 0; j <= n; j++) {
      const y = 28 + 20 * j;
      s.push(el('text', { x: 40, y, 'text-anchor': 'end', 'font-size': 15, fill: out ? '#6a6270' : GREY }, String(j)));
      if (res && !out) s.push(el('text', { x: 56, y, 'font-size': 17, 'font-family': 'monospace', fill: INK }, show(res.t[j])));
      else s.push(el('line', { x1: 58, y1: y - 4, x2: 58 + 10.2 * (d + 2), y2: y - 4, stroke: out ? '#6a6270' : GREY, 'stroke-width': 2, 'stroke-dasharray': '6 4' }));
    }
    s.push(el('path', { d: 'M386 312 H458 L446 324 H398 Z', fill: '#8fb0c4', stroke: INK, 'stroke-width': 1.6 }));
    if (left > 0) s.push(el('rect', { x: 410, y: top, width: 24, height: 312 - top, fill: '#fbf3dc', stroke: INK, 'stroke-width': 1.6 }), el('path', { d: `M422 ${top - 30} C434 ${top - 14} 431 ${top - 4} 422 ${top - 4} C413 ${top - 4} 410 ${top - 14} 422 ${top - 30} Z`, fill: '#f0a63a', stroke: INK, 'stroke-width': 1.3 }));
    s.push(el('text', { x: 422, y: 348, 'text-anchor': 'middle', 'font-size': 18, fill: INK }, String(left)));
    svg.replaceChildren(...s);
    here.textContent = vi ? `Đến số hạng ${n}, mỗi số ${d} chữ số. Tốn ${cost()} phần nến.` : `Up to line ${n}, with ${d} digits. That costs ${cost()} parts of the candle.`;
    if (res && !out) {
      const two = x => { const t = show(x), c = Math.max(0, res.safe) + (res.safe >= 0 ? 2 : 0); return [el('b', { style: `color:${RED}` }, t.slice(0, c)), el('span', { style: `color:${GREY}` }, t.slice(c))]; };
      ends.replaceChildren(...two(res.lo), el('br', {}), ...two(res.hi));
    } else ends.replaceChildren();
  }
  const set = (a, b) => { n = Math.min(15, Math.max(2, n + a)); d = Math.min(14, Math.max(2, d + b)); res = null; say.textContent = ''; draw(); };
  function reckon() {
    res = count(); draw();
    const g = r().goal, x = res;
    if (cost() > r().wax) { say.textContent = vi ? `Phụt! Nến tắt trước khi xong cột số. Chỉ có ${r().wax} phần thôi. Lấy ít số hạng hơn hoặc ít chữ số hơn.` : `Puff! The candle is out before the column is done. There were only ${r().wax} parts. Take fewer lines or fewer digits.`; return; }
    const both = vi ? `Phần bỏ đi nhiều nhất ${x.miss} đơn vị cuối, phần làm tròn nhiều nhất ${x.own}.` : `What is left out is at most ${x.miss} in the last place, and your own rounding is at most ${x.own}.`;
    if (x.safe >= g) say.textContent = both + (vi ? ` Chắc được ${x.safe} chữ số sau dấu phẩy. Viết bằng mực được rồi!` : ` So ${x.safe} digits behind the point are safe. You may take the ink!`);
    else {
      const few = vi ? ` Mới chắc được ${Math.max(0, x.safe)} chữ số, mà cần ${g}.` : ` Only ${x.safe === 1 ? '1 digit is' : `${Math.max(0, x.safe)} digits are`} safe, and you need ${g}.`;
      say.textContent = both + few + (x.miss > x.own ? (vi ? ' Lỗi ở phần bỏ đi. Lấy thêm số hạng.' : ' The rest that you left out is to blame. Take more lines.') : (vi ? ' Lỗi ở phần làm tròn. Viết thêm chữ số.' : ' Your own rounding is to blame. Carry more digits.'));
    }
  }
  function go(m) {
    k = (m + rounds.length) % rounds.length; n = 4; d = 4; res = null; say.textContent = '';
    ask.textContent = (vi ? `Lượt ${k + 1}. ` : `Round ${k + 1}. `) + (r().q === 1
      ? (vi ? `Tìm ${r().goal} chữ số chắc chắn của số e. Nến có ${r().wax} phần.` : `Find ${r().goal} safe digits of e. The candle has ${r().wax} parts.`)
      : (vi ? `Bây giờ chỉ đi nửa giờ, và nước ở dưới 2. Tìm ${r().goal} chữ số chắc chắn. Nến chỉ có ${r().wax} phần.` : `Now go only half an hour, and there the water stays below 2. Find ${r().goal} safe digits. The candle has only ${r().wax} parts.`));
    draw();
  }
  box.append(ask, svg, here, el('div', { class: 'row' }, button(vi ? 'Bớt số hạng' : 'Fewer lines', () => set(-1, 0)), button(vi ? 'Thêm số hạng' : 'More lines', () => set(1, 0)), button(vi ? 'Bớt chữ số' : 'Fewer digits', () => set(0, -1)), button(vi ? 'Thêm chữ số' : 'More digits', () => set(0, 1)), button(vi ? 'Tính' : 'Calculate', reckon)), ends, say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => go(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => go(k + 1))));
  go(0);
});
