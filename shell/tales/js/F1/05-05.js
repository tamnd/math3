Tales.start('undo-it', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36';
  const M = { d: ['×2', x => 2 * x], h: ['÷2', x => x / 2], a: ['+1', x => x + 1], s: ['−1', x => x - 1], p: ['+3', x => x + 3], m: ['−3', x => x - 3], q: ['x²', x => x * x], r: ['√', x => Math.sqrt(x)] };
  // A job: the number that went in, the machines on the way there, the machines to choose from. The only ways back are in sums.py.
  const JOBS = [[11, 'ds', 'dhas'], [6, 'pds', 'dhaspm'], [-1, 'mq', 'dhpmr']];
  let job = 0, row = [], ran = false, open = false, over = false;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Hàng trên: đường đi. Hàng dưới: đường về, đọc từ phải sang trái' : 'Upper row: the way there. Lower row: the way back, from right to left' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), head = el('p', {}), pick = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, off) => { const b = el('button', { type: 'button', onclick: f }, t); if (off) b.disabled = true; return b; };
  const show = x => { const s = x < 0 ? '−' : '', y = Math.abs(x); return Number.isInteger(y) ? s + y : (y * 2) % 2 === 1 ? `${s}${Math.floor(y) || ''}½` : s + (Math.round(y * 100) / 100).toFixed(2).replace('.', vi ? ',' : '.'); };
  const there = () => { const v = [JOBS[job][0]]; for (const c of JOBS[job][1]) v.push(M[c][1](v[v.length - 1])); return v; };
  const back = () => { const t = there(), v = [t[t.length - 1]]; for (const c of row) v.push(M[c][1](v[v.length - 1])); return v; };
  function draw() {
    const ms = JOBS[job][1], n = ms.length, t = there(), v = back(), dx = 344 / (2 * n), w = Math.min(58, dx * .95), kids = [el('rect', { width: 420, height: 236, fill: '#e9dcc3' })];
    const num = (x, y, s, red) => kids.push(el('circle', { cx: x, cy: y, r: 21, fill: '#fffdf7', stroke: red ? '#a5381a' : INK, 'stroke-width': 2.2 }), el('text', { x, y: y + 6, 'font-size': s.length > 3 ? 14 : 18, 'text-anchor': 'middle', fill: red ? '#a5381a' : INK }, s));
    const box1 = (x, y, s, fill) => kids.push(el('rect', { x: x - w / 2, y: y - 25, width: w, height: 50, rx: 8, fill: fill || 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': fill ? 'none' : '5 5' }), el('text', { x, y: y + 8, 'font-size': 22, 'text-anchor': 'middle', fill: INK }, s));
    for (let i = 0; i < n; i++) {
      const x = 38 + (2 * i + 1) * dx, c = row[n - 1 - i];
      box1(x, 60, M[ms[i]][0], '#f3d9a0'); box1(x, 176, c ? M[c][0] : '?', c ? '#cfe0d6' : '');
    }
    for (let i = 0; i <= n; i++) {
      const x = 38 + 2 * i * dx, k = n - i;
      num(x, 60, i === n || open ? show(t[i]) : '?');
      num(x, 176, k === 0 ? show(v[0]) : ran && k < v.length ? show(v[k]) : '?', ran && k > 0 && v[k] !== t[i]);
    }
    kids.push(el('path', { d: 'M40 118 H100 M92 112 L100 118 L92 124', fill: 'none', stroke: INK, 'stroke-width': 3 }), el('path', { d: 'M380 118 H320 M328 112 L320 118 L328 124', fill: 'none', stroke: '#a5381a', 'stroke-width': 3 }));
    svg.replaceChildren(...kids);
    head.textContent = (vi ? `Việc ${job + 1}/3: ` : `Job ${job + 1}/3: `) + [vi ? 'Máy cuối cùng cho ra 21. Số nào đã đi vào?' : 'The last machine gave 21. Which number went in?', vi ? 'Lần này là ba máy, và số đi ra là 17.' : 'Three machines this time, and 17 came out.', vi ? 'Ông giám đốc giữ kín một số. Máy cho ra 16. Ông đã cho số nào vào?' : 'The director keeps his number secret. 16 came out. Which number did he put in?'][job];
    pick.replaceChildren(...[...JOBS[job][2]].map(c => btn(M[c][0], () => add(c), over || row.length >= n)), btn(vi ? 'Lấy máy cuối ra' : 'Take out the last', undo, over || !row.length));
    tools.replaceChildren(btn(vi ? 'Cho số chạy ngược' : 'Send it back', run, over), btn(vi ? 'Số này không đọc ngược được' : 'It cannot be read backwards', refuse, over), btn(vi ? 'Làm lại từ đầu' : 'Again', start));
  }
  function add(c) { row.push(c); ran = false; open = false; draw(); const k = JOBS[job][1].length - row.length; say.textContent = k ? (vi ? `Máy ${M[c][0]} đã đứng vào hàng dưới. Còn ${k} máy nữa.` : `Machine ${M[c][0]} is in the lower row. ${k} more to go.`) : (vi ? 'Đủ máy rồi. Cho số chạy ngược thử xem.' : 'The row is full. Send the number back.'); }
  function undo() { const c = row.pop(); ran = false; draw(); say.textContent = vi ? `Đã lấy máy ${M[c][0]} ra.` : `Machine ${M[c][0]} is out again.`; }
  function run() {
    const [a, ms] = JOBS[job];
    if (row.length < ms.length) { say.textContent = vi ? 'Hàng dưới vẫn còn chỗ trống. Bắt đầu từ bên phải.' : 'There is still a gap in the lower row. Begin on the right.'; return; }
    const v = back(), z = v[v.length - 1], path = v.map(show).join(', '), good = z === a;
    ran = true;
    if (job === 2) {
      draw();
      say.textContent = z === 7 ? (vi ? `${path}. Số 7 cũng cho ra 16. Nhưng ông giám đốc lắc đầu: "Không phải số của tôi." Bây giờ thì sao?` : `${path}. The number 7 does give 16. But the director shakes his head: "Not mine." What now?`) : (vi ? `${path}. Cho ${show(z)} vào hàng trên thì không ra 16.` : `${path}. Put ${show(z)} in above, and 16 does not come out.`);
      return;
    }
    if (!good) {
      draw();
      say.textContent = (Number.isInteger(z) ? (vi ? `${path}. Cho ${show(z)} vào hàng trên thì không ra ${show(v[0])}.` : `${path}. Put ${show(z)} in above, and ${show(v[0])} does not come out.`) : (vi ? `${path}. Làm gì có chiếc ghế ${show(z)}.` : `${path}. There is no seat ${show(z)}.`)) + (vi ? ' Máy nào làm việc sau cùng ở hàng trên?' : ' Which machine worked last in the upper row?');
      return;
    }
    job++; row = []; ran = false; open = false; draw();
    say.textContent = vi ? `${path}. Đúng số ${show(a)}! Đây là việc tiếp theo.` : `${path}. It was ${show(a)}! Here is the next job.`;
  }
  function refuse() {
    if (job < 2) { say.textContent = vi ? 'Đọc được đấy. Máy nào ở hàng trên cũng có một máy làm ngược lại nó.' : 'It can. For each machine above there is one that undoes it.'; return; }
    over = true; open = true; draw();
    say.textContent = vi ? 'Đúng vậy. Số của ông là −1: −1 bớt 3 là −4, bình phương lên là 16. Nhưng 7 cũng cho ra 16. Hai số chung một cái móc, và máy x² đã quên mất dấu trừ.' : 'You are right. His number was −1: take away 3, that is −4, and its square is 16. But 7 gives 16 too. Two numbers share one hook, and the machine x² has forgotten the minus sign.';
  }
  function start() { job = 0; row = []; ran = false; open = false; over = false; draw(); say.textContent = vi ? 'Chọn máy đầu tiên cho đường về. Nó đứng ở ngoài cùng bên phải.' : 'Choose the first machine for the way back. It stands on the far right.'; }
  box.append(head, svg, pick, say, tools);
  start();
});
