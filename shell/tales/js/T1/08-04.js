Tales.start('nut-boxes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', MAX = 300;
  let n = 8;
  const svg = el('svg', { viewBox: '0 0 360 230', role: 'img', 'aria-label': vi ? 'Hộp tam giác và hộp vuông' : 'The triangular box and the square box' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const put = (x, y, s, size, c) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c || '#3b3a36' }, s);
  const num = k => Tales.num(k, 0);
  const DOOR = { 1: '3 | 2', 8: '17 | 12', 49: '99 | 70', 288: '577 | 408' };
  function step(k) { n = Math.max(1, Math.min(MAX, n + k)); draw(); }
  function draw() {
    const t = n * (n + 1) / 2, m = Math.floor(Math.sqrt(t)), rest = t - m * m, full = rest === 0, kids = [], W = 140;
    const u = W / n, v = W / (m + (rest ? 1 : 0));
    if (n <= 24) {
      for (let j = 0; j < n; j++) for (let i = 0; i <= j; i++) kids.push(el('circle', { cx: (90 + (i - j / 2) * u).toFixed(1), cy: (24 + (j + .5) * u).toFixed(1), r: Math.min(9, u * .44).toFixed(1), fill: '#c98f4e', stroke: '#3b3a36', 'stroke-width': .8 }));
      for (let k = 0; k < t; k++) { const over = k >= m * m, i = over ? (k - m * m < m + 1 ? k - m * m : m) : k % m, j = over ? (k - m * m < m + 1 ? m : 2 * m - (k - m * m)) : Math.floor(k / m); kids.push(el('circle', { cx: (200 + (i + .5) * v).toFixed(1), cy: (24 + (j + .5) * v).toFixed(1), r: Math.min(9, v * .44).toFixed(1), fill: over ? '#fff' : '#c98f4e', stroke: over ? '#c2410c' : '#3b3a36', 'stroke-width': over ? 1.8 : .8 })); }
    } else {
      kids.push(el('path', { d: 'M90 24 L160 164 H20 Z', fill: '#c98f4e', stroke: '#3b3a36', 'stroke-width': 2 }));
      const q = W * m / Math.sqrt(t);
      kids.push(el('rect', { x: 200, y: 24, width: q.toFixed(1), height: q.toFixed(1), fill: '#c98f4e', stroke: '#3b3a36', 'stroke-width': 2 }));
      if (rest) kids.push(el('rect', { x: 200, y: 168, width: Math.max(3, W * rest / (2 * m + 1)).toFixed(1), height: 7, fill: '#fff', stroke: '#c2410c', 'stroke-width': 1.8 }));
      kids.push(put(90, 134, n, 26), put(200 + q / 2, 24 + q / 2 + 9, m, 26));
    }
    kids.push(put(180, 206, full ? `${num(t)} = ${num(m)} · ${num(m)}` : `${num(t)} = ${num(m)} · ${num(m)} + ${num(rest)}`, 22, full ? '#4d7c5a' : '#3b3a36'));
    svg.replaceChildren(...kids);
    let s = vi ? `${num(n)} hàng cần ${num(t)} hạt. ` : `${num(n)} ${n === 1 ? 'row takes' : 'rows take'} ${num(t)} ${t === 1 ? 'nut' : 'nuts'}. `;
    if (!full) s += vi ? `Hộp vuông chứa ${num(m)} nhân ${num(m)}, còn thừa ${num(rest)} hạt.` : `The square box takes ${num(m)} by ${num(m)}, and ${num(rest)} are left over.`;
    else {
      s += vi ? `Cả hai hộp đều đầy, và trên cửa có ${DOOR[n]}. ` : `Both boxes are full, and on the door stands ${DOOR[n]}. `;
      s += n === 1 || n === 8 ? (vi ? 'Nhưng thế này còn nhẹ quá. Số tiếp theo nằm ở đâu?' : 'But this is too light. Where is the next one?') : n === 49 ? (vi ? 'Cửa kho thóc mở ra! Còn một số nữa, trước hàng 300.' : 'The barn opens! There is one more before row 300.') : (vi ? 'Đó là số thứ tư. Giữa bốn số ấy không còn số nào khác.' : 'That is the fourth one. Between the four there is no other.');
    }
    say.textContent = s;
  }
  const nudge = [-50, -10, -1, 1, 10, 50];
  box.append(svg, say, el('div', { class: 'row' }, ...nudge.map(k => btn(k > 0 ? `+${k}` : `−${-k}`, () => step(k), vi ? (k > 0 ? `Thêm ${k} hàng` : `Bớt ${-k} hàng`) : (k > 0 ? `${k} more rows` : `${-k} fewer rows`)))));
  draw();
});
