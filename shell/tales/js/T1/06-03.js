Tales.start('corner-gaps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', C = ['#d98a5b', '#e8c25a', '#7fa8c4', '#a9c48a'], INK = '#3b3a36';
  // a load is given by the sides of its two floors
  const jobs = [[[3, 2], [2, 1]], [[3, 1], [2, 1]], [[4, 1], [2, 1]], [[3, 2], [3, 1]], [[2, 1], [2, 1]], [[4, 1], [3, 2]]];
  const size = ([a, b]) => a * a + b * b;
  let job = jobs[0], way = 0, full = false;
  const svg = el('svg', { viewBox: '0 0 360 300', role: 'img', 'aria-label': vi ? 'Bốn hình vuông trên cỏ' : 'Four squares in the grass' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const sides = () => { const [[a, b], [c, d]] = job; return [a * c, b * d, a * d, b * c]; };
  const pair = () => { const [p, q, r, s] = sides(); return way ? [[r, C[2]], [s, C[3]], [p, C[0]], [q, C[1]]] : [[p, C[0]], [q, C[1]], [r, C[2]], [s, C[3]]]; };
  function start(j) {
    job = j; way = 0; full = false;
    picks.forEach((b, i) => b.setAttribute('aria-pressed', jobs[i] === job));
    const [p, q, r, s] = sides(), n = size(job[0]), m = size(job[1]);
    draw();
    say.textContent = vi ? `${m} lần xe ${n} viên. Trên cỏ có bốn hình vuông, cạnh ${p}, ${q}, ${r} và ${s}. Hai cái đang chạm góc. Bạn lấp hai chỗ hở đi.` : `${m} times the load of ${n}. In the grass lie four squares with the sides ${p}, ${q}, ${r} and ${s}. Two of them stand corner to corner. Fill the gaps.`;
  }
  function turn() {
    way = 1 - way; full = false; draw();
    const [[p], [q]] = pair();
    say.textContent = vi ? `Bây giờ ${p} và ${q} chạm góc nhau. Hai chỗ hở vẫn là ${2 * p * q} viên. Còn thừa bao nhiêu?` : `Now ${p} and ${q} stand corner to corner. The gaps are ${2 * p * q} tiles as before. How many will be left?`;
  }
  function fill() {
    if (full) { say.textContent = vi ? 'Chỗ hở đã lấp rồi. Bạn thử đôi kia xem.' : 'The gaps are full. Try the other pair.'; return; }
    full = true; draw();
    const [[p], [q], [r], [s]] = pair(), w = p + q, k = Math.abs(r - s), n = size(job[0]) * size(job[1]);
    say.textContent = (vi ? `${r * r} + ${s * s} = ${r * r + s * s} viên, ${2 * p * q} viên vào chỗ hở. ` : `${r * r} + ${s * s} = ${r * r + s * s} tiles, and ${2 * p * q} go into the gaps. `) + (k
      ? (vi ? `Còn ${k * k}. Vậy ${n} = ${w * w} + ${k * k}.` : `${k * k} ${k === 1 ? 'is' : 'are'} left. So ${n} = ${w * w} + ${k * k}.`)
      : (vi ? `Không còn viên nào. Vậy ${n} = ${w * w}, và ban nhạc ngồi dưới cỏ.` : `Nothing is left. So ${n} = ${w * w}, and the band sits in the grass.`));
  }
  function draw() {
    const [[p, a], [q, b], [r, c], [s, d]] = pair(), w = p + q, k = Math.abs(r - s), kids = [], u = Math.min(200 / w, 128 / Math.max(r, s, 5));
    const tiles = (n, x, y, f) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) one(x + i * u, y + j * u, f); };
    const one = (x, y, f) => kids.push(el('rect', { x: x.toFixed(2), y: y.toFixed(2), width: u.toFixed(2), height: u.toFixed(2), fill: f, stroke: INK, 'stroke-width': u > 13 ? 1.2 : .8 }));
    const word = (x, y, t, f) => kids.push(el('text', { x, y, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: f || INK }, String(t)));
    const X = 12, Y = 12, x1 = X + w * u + 16;
    kids.push(el('rect', { x: X, y: Y, width: w * u, height: w * u, fill: '#fff', stroke: INK, 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }));
    tiles(p, X, Y, a); tiles(q, X + p * u, Y + p * u, b);
    if (full) {
      const cells = [], big = r > s ? [r, c, s, d] : [s, d, r, c];
      for (let j = 0; j < p; j++) for (let i = 0; i < q; i++) cells.push([p + i, j]);
      for (let j = 0; j < q; j++) for (let i = 0; i < p; i++) cells.push([i, p + j]);
      // the small square goes into the gaps first, then as much of the large one as is needed
      cells.forEach(([i, j], t) => one(X + i * u, Y + j * u, t < big[2] * big[2] ? big[3] : big[1]));
      tiles(k, x1, Y, big[1]);
      word(180, 288, `${size(job[0])} · ${size(job[1])} = ${w}² + ${k}²`);
    } else {
      word(X + (p + q / 2) * u, Y + p * u / 2 + 8, p * q, '#b0413e'); word(X + p * u / 2, Y + (p + q / 2) * u + 8, p * q, '#b0413e');
      tiles(r, x1, Y, c); tiles(s, x1, Y + r * u + 8, d);
      word(180, 288, `${size(job[0])} · ${size(job[1])} = ${p}² + ${q}² + ${r}² + ${s}²`);
    }
    svg.replaceChildren(...kids);
  }
  const picks = jobs.map(j => btn(`${size(j[0])} × ${size(j[1])}`, () => start(j), vi ? `Xe ${size(j[0])} viên, ${size(j[1])} lần` : `The load of ${size(j[0])}, ${size(j[1])} times`));
  box.append(el('div', { class: 'row' }, ...picks), svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Lấp chỗ hở' : 'Fill the gaps', fill), btn(vi ? 'Đổi sang đôi kia' : 'Take the other pair', turn)));
  start(jobs[0]);
});
