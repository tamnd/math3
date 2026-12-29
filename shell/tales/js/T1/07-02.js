Tales.start('cellar-stairs', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', C = ['#efcf86', '#dd8a5e', '#8fb3a6', '#7fa8c4', '#c9a7d8'], RED = '#c2410c';
  const jobs = [[43, 30], [99, 8], [8, 5], [45, 16]];
  let a = [2, 3, 4, 2], job = -1, tried = 0;
  const svg = el('svg', { viewBox: '0 0 360 176', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), miss = el('p', { 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const rows = () => { let p = [1, a[0]], q = [0, 1]; const out = [[a[0], 1]]; for (const k of a.slice(1)) { p = [p[1], k * p[1] + p[0]]; q = [q[1], k * q[1] + q[0]]; out.push([p[1], q[1]]); } return out; };
  const five = { style: 'display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:0 1.4%' }, minus = el('div', five), plus = el('div', five);
  function set(i, d) { if (a[i] + d < 1 || a[i] + d > 12) return; a[i] += d; tried++; draw(); }
  function draw() {
    const f = rows(), n = a.length, w = 350 / 5, kids = [];
    f.forEach(([p, q], i) => {
      const x = 40 + i * w, fs = Math.max(String(p).length, String(q).length) > 4 ? 19 : Math.max(String(p).length, String(q).length) > 3 ? 23 : 28;
      kids.push(el('rect', { x: x - 27, y: 6, width: 54, height: 44, fill: C[i], stroke: INK, 'stroke-width': 1.8 }), el('text', { x, y: 39, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 700, fill: INK }, String(a[i])));
      kids.push(el('text', { x, y: 98, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 700, fill: INK }, String(p)), el('line', { x1: x - 26, y1: 112, x2: x + 26, y2: 112, stroke: INK, 'stroke-width': 2.4 }), el('text', { x, y: 146, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 700, fill: INK }, String(q)));
    });
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', (vi ? 'Các tầng và phân số: ' : 'Floors and fractions: ') + f.map(([p, q], i) => `${a[i]}: ${p}/${q}`).join('; '));
    minus.replaceChildren(...a.map((k, i) => btn('−', () => set(i, -1), vi ? `Tầng ${i + 1} bớt 1` : `Floor ${i + 1} down by 1`)));
    plus.replaceChildren(...a.map((k, i) => btn('+', () => set(i, 1), vi ? `Tầng ${i + 1} thêm 1` : `Floor ${i + 1} up by 1`)));
    if (n > 1) {
      const [p, q] = f[n - 1], [r, s] = f[n - 2];
      say.textContent = `${a[n - 1]}·${r} + ${n > 2 ? f[n - 3][0] : 1} = ${p},  ${a[n - 1]}·${s} + ${n > 2 ? f[n - 3][1] : 0} = ${q}`;
      miss.textContent = (vi ? `Nhân chéo hai cột cuối: ${p}·${s} = ${p * s} và ${r}·${q} = ${r * q}. Lệch nhau 1.` : `The last two columns crosswise: ${p}·${s} = ${p * s} and ${r}·${q} = ${r * q}. They miss each other by 1.`)
        + (tried > 11 ? (vi ? ' Bạn thử nhiều lắm rồi, và lần nào cũng là 1.' : ' You have tried many towers now, and it was 1 each time.') : '');
    } else { say.textContent = vi ? 'Chỉ còn tầng mái.' : 'Only the floor under the roof is left.'; miss.textContent = ''; }
    if (job >= 0) {
      const [p, q] = jobs[job], z = f[n - 1], hit = z[0] === p && z[1] === q;
      task.textContent = (vi ? `Hãy xây ngọn tháp của ${p}/${q}.` : `Build the tower of ${p}/${q}.`) + (hit ? (vi ? ' Đúng rồi, và bạn chưa phải xuống hầm!' : ' That is it, and you have not been in the cellar!') : z[0] * q === p * z[1] ? '' : z[0] * q < p * z[1] ? (vi ? ' Phân số cuối còn nhỏ quá.' : ' The last fraction is still too small.') : (vi ? ' Phân số cuối còn lớn quá.' : ' The last fraction is still too large.'));
    }
  }
  const task = el('p', { class: 'say', 'aria-live': 'polite' }, vi ? 'Đổi các tầng, rồi xem hai hàng số.' : 'Change the floors and watch the two rows.');
  box.append(task, plus, svg, minus,
    el('div', { class: 'row' }, btn(vi ? 'Thêm một tầng' : 'One floor more', () => { if (a.length < 5) { a.push(1); draw(); } }), btn(vi ? 'Bớt một tầng' : 'One floor less', () => { if (a.length > 1) { a.pop(); draw(); } }), btn(vi ? 'Bài toán mới' : 'A new job', () => { job = (job + 1) % jobs.length; a = [1, 1]; draw(); })),
    say, miss);
  draw();
});
