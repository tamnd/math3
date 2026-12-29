Tales.start('chair-table', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 360, H = 262, mod = (x, n) => ((x % n) + n) % n;
  const num = x => String(Math.abs(x)).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',').replace(/^/, x < 0 ? '−' : ''), br = x => x < 0 ? `(${num(x)})` : num(x);
  const jobs = [
    { name: vi ? 'Bữa thứ 26' : 'Visit 26', n: 7, a: 83, b: 26 },
    { name: vi ? 'Lỗ hổng, 7 ghế' : 'A hole, 7 chairs', n: 7, a: 3, b: 4 },
    { name: vi ? 'Lỗ hổng, 12 ghế' : 'A hole, 12 chairs', n: 12, a: 2, b: 5 }];
  let j = 0, a, b, n, open, moves, seen;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bàn tròn với những chiếc ghế có số' : 'The round table with numbered chairs' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const modes = jobs.map((q, i) => btn(q.name, () => { j = i; reset(); }));
  const sum = () => vi ? `${num(a)} × ${br(b)} = ${num(a * b)}. Tích ngồi ghế ${mod(a * b, n)}.` : `${num(a)} × ${br(b)} = ${num(a * b)}. The product sits on chair ${mod(a * b, n)}.`;
  function reset() {
    ({ n, a, b } = jobs[j]); open = j > 0; moves = 0; seen = new Set(); modes.forEach((m, i) => m.setAttribute('aria-pressed', i === j)); controls(); draw();
    say.textContent = j === 0 ? (vi ? '83 ngồi ghế 6, còn 26 ngồi ghế 5. Tích 83 × 26 ngồi ghế nào? Hãy chọn một ghế.' : '83 sits on chair 6, and 26 sits on chair 5. On which chair does 83 × 26 sit? Choose one.')
      : (vi ? `Tìm hai chiếc ghế khác 0 mà tích của chúng ngồi ghế 0. Hoặc nói rằng không có. ${sum()}` : `Find two chairs that are not 0 and whose product sits on 0. Or say that there are none. ${sum()}`);
  }
  function guess(i) {
    open = true; controls(); draw();
    const right = i === 2;
    say.textContent = vi ? `${right ? 'Đúng.' : 'Không phải.'} 83 × 26 = 2.158, và 308 vòng, mỗi vòng 7, để lại 2. Bây giờ hãy bấm −7 và +7. Bạn có đẩy được tích sang ghế khác không?`
      : `${right ? 'Right.' : 'No.'} 83 × 26 = 2,158, and 308 rounds of 7 leave 2. Now press −7 and +7. Can you move the product to another chair?`;
  }
  function step(which, d) {
    const c = [a, b][which] + d;
    if (j ? c < 1 || c >= n : Math.abs(c) > 200) return;
    if (which) b = c; else a = c;
    moves++; draw();
    if (j) { say.textContent = sum() + (mod(a * b, n) === 0 ? (vi ? ' Một lỗ hổng. Hai ghế khác 0 cho ghế 0!' : ' A hole! Two chairs that are not 0 give 0.') : ''); if (mod(a * b, n) === 0) seen.add([a, b].sort().join()); return; }
    const small = Math.abs(a * b) < 7 && a * b >= 0;
    say.textContent = sum() + (small ? (vi ? ` Lần này chẳng cần bỏ đi vòng nào.` : ' This time there are no rounds left to throw away.') : moves > 5 ? (vi ? ` Đã bấm ${moves} lần, và nó vẫn ngồi yên. Hãy tìm hai số nhỏ nhất. Số âm cũng được.` : ` ${moves} moves, and it has not left its chair. Look for the smallest pair. It may be below zero.`) : '');
  }
  function none() {
    say.textContent = n === 7 ? (vi ? 'Đúng thế. 7 là số nguyên tố. Một tích chỉ chia hết cho 7 khi có một thừa số chia hết cho 7.' : 'You are right. 7 is prime. A product is a multiple of 7 only if one of the two factors is.')
      : (vi ? (seen.size ? 'Bạn vừa tìm thấy một cặp rồi mà.' : 'Có đấy. Hãy thử thêm. Số ghế ở đây không phải số nguyên tố.') : (seen.size ? 'But you have just found a pair.' : 'There is one. Try again. The number of chairs here is not prime.'));
  }
  function controls() {
    if (!open) { rows.replaceChildren(el('div', { class: 'row' }, ...[0, 1, 2, 3, 4, 5, 6].map(i => btn(String(i), () => guess(i), vi ? `Ghế ${i}` : `Chair ${i}`)))); return; }
    const d = j ? 1 : 7, who = vi ? ['số thứ nhất', 'số thứ hai'] : ['first number', 'second number'];
    const pair = w => [btn(`−${d}`, () => step(w, -d), vi ? `Bớt ${d} ở ${who[w]}` : `Take ${d} from the ${who[w]}`), btn(`+${d}`, () => step(w, d), vi ? `Thêm ${d} vào ${who[w]}` : `Add ${d} to the ${who[w]}`)];
    const x = el('span', {}, '×'), r = el('div', { class: 'row' }, ...pair(0), x, ...pair(1)); rows.replaceChildren(r);
    if (j) rows.append(el('div', { class: 'row' }, btn(vi ? 'Không có cặp nào' : 'There is no such pair', none)));
  }
  function draw() {
    const cx = 180, cy = 116, r = 88, ca = mod(a, n), cb = mod(b, n), cp = mod(a * b, n), w = n === 7 ? 34 : 29;
    const kids = [el('circle', { cx, cy, r: 56, fill: '#f7efe0', stroke: '#b08a5b', 'stroke-width': 6 })];
    const t = (x, y, s, size, c) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c, 'font-weight': 700 }, String(s));
    for (let i = 0; i < n; i++) {
      const u = -Math.PI / 2 + 2 * Math.PI * i / n, x = cx + r * Math.cos(u), y = cy + r * Math.sin(u), hit = open && i === cp;
      kids.push(el('rect', { x: x - w / 2, y: y - w / 2, width: w, height: w, rx: 7, fill: hit ? '#e9a58c' : '#ead7b6', stroke: hit ? '#c2410c' : '#3b3a36', 'stroke-width': hit ? 3.5 : 1.5 }), t(x, y + 6, i, 17, '#3b3a36'));
      if (i === ca) kids.push(el('circle', { cx: x - w * .42, cy: y - w * .42, r: 6, fill: '#1d4ed8', stroke: '#fff', 'stroke-width': 1.5 }));
      if (i === cb) kids.push(el('circle', { cx: x + w * .42, cy: y - w * .42, r: 6, fill: '#4d7c5a', stroke: '#fff', 'stroke-width': 1.5 }));
    }
    kids.push(t(cx, cy + 10, open ? cp : '?', 32, '#c2410c'), t(118, 250, num(a), 26, '#1d4ed8'), t(180, 250, '×', 22, '#3b3a36'), t(242, 250, br(b), 26, '#4d7c5a'));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, ...modes)); reset();
});
