Tales.start('cabbage-form', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', RED = '#c2410c', GREEN = '#4d7c5a', INK = '#3b3a36', GOLD = '#c79a2b', Y = 190, TALL = 120;
  const herd = [89, 144];
  while (herd.length < 14) herd.push(herd.at(-1) + herd.at(-2));
  let t = 1500;
  // crates for each pair in month n; 1 is right
  const share = n => 144 * (t / 1000) ** n / herd[n + 1];
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': vi ? 'Mười hai cột, mỗi tháng một cột. Cột chúc xuống là thỏ đói, cột dựng lên là bắp cải thối.' : 'Twelve bars, one for each month. A bar that goes down is hungry rabbits, a bar that goes up is rotten cabbages.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18) => el('text', { x, y, fill: INK, 'font-size': size, 'text-anchor': 'middle' }, s);
  function draw() {
    const kids = [el('rect', { width: 640, height: 340, fill: '#fffdf7' }), el('rect', { x: 230, y: 8, width: 180, height: 46, fill: '#fff', stroke: INK, 'stroke-width': 2.5 }), text(320, 40, '× ' + num(t / 1000, 3), 28)];
    kids.push(el('rect', { x: 26, y: Y - 12, width: 588, height: 24, fill: '#cfe3c4' }));
    for (let n = 1; n <= 12; n++) {
      const r = share(n) - 1, h = TALL * Math.sqrt(Math.min(1, Math.abs(r))), x = 34 + (n - 1) * 49;
      kids.push(el('rect', { x, y: r < 0 ? Y : Y - h, width: 34, height: h, fill: r < 0 ? RED : GOLD, opacity: 0.88 }), text(x + 17, 332, n));
    }
    kids.push(el('line', { x1: 26, x2: 614, y1: Y, y2: Y, stroke: GREEN, 'stroke-width': 3 }));
    svg.replaceChildren(...kids);
  }
  function month(n) {
    const r = share(n) - 1, p = Math.round(Math.abs(r) * 100);
    if (!p) return vi ? 'gần như vừa khít' : 'the crates fit almost exactly';
    if (r < 0) return vi ? `cứ 100 đôi thì ${p} đôi không có bắp cải` : `${p} of each 100 pairs ${p === 1 ? 'has' : 'have'} no cabbage`;
    return vi ? `cứ 100 thùng được ăn thì có ${p} thùng để thối` : `for each 100 crates that are eaten, ${p} ${p === 1 ? 'rots' : 'rot'}`;
  }
  function tell() {
    const all = Array.from({ length: 12 }, (_, i) => Math.abs(share(i + 1) - 1)), good = all.every(r => r < 0.01);
    const head = vi ? `Trong ô: ${num(t / 1000, 3)}. ` : `In the box: ${num(t / 1000, 3)}. `;
    if (good) {
      const end = t === 1618 ? (vi ? 'Với ba chữ số thì không số nào tốt hơn.' : 'With three digits, no number is better.') : (vi ? 'Còn một số tốt hơn nữa.' : 'One number is still better.');
      say.textContent = head + (vi ? 'Tháng nào lũ thỏ cũng đủ ăn, và hàng rào đứng vững. ' : 'In each month the rabbits have what they need, and the fence stands. ') + end;
      return;
    }
    const near = t >= 1600 && t <= 1640 ? (vi ? ' Lúc đầu trông cũng được, nhưng lỗi cứ lớn dần theo từng tháng.' : ' At first it looks right, but the mistake grows each month.') : '';
    say.textContent = head + (vi ? `Sau một tháng: ${month(1)}. Sau mười hai tháng: ${month(12)}.` : `After one month: ${month(1)}. After twelve months: ${month(12)}.`) + near;
  }
  const change = d => () => { t = Math.max(1400, Math.min(1800, t + d)); draw(); tell(); };
  const button = (d, sign) => { const s = sign + num(d / 1000, String(d).length === 3 ? 1 : d === 10 ? 2 : 3); return el('button', { type: 'button', 'aria-label': (sign === '+' ? (vi ? 'Thêm ' : 'Add ') : (vi ? 'Bớt ' : 'Take away ')) + s.slice(1), onclick: change(sign === '+' ? d : -d) }, s); };
  box.append(svg, say, ...['−', '+'].map(sign => el('div', { class: 'row' }, ...[100, 10, 1].map(d => button(d, sign))))); draw(); tell();
});
