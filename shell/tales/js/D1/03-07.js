// Two plays: a bucket of a hundred slips, and the stair divided by the number of its own step.
Tales.start('cat-votes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#2b2b2b', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a', ALL = 100;
  let yes = 60, readings = 0, good = 0, lead = null;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Đường cho biết phiếu thuận hơn phiếu chống bao nhiêu sau mỗi lá phiếu.' : 'A line that shows by how much yes is ahead after each slip.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = i => 50 + 5.6 * i, Y = v => 250 - 2.3 * v, tie = way => way.findIndex((v, i) => i > 0 && v <= 0);
  function read() {
    const slips = Array.from({ length: ALL }, (_, i) => i < yes ? 1 : -1), way = [0];
    for (let i = ALL - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [slips[i], slips[j]] = [slips[j], slips[i]]; }
    for (const s of slips) way.push(way[way.length - 1] + s);
    lead = way; readings++;
    if (tie(way) < 0) good++;
  }
  function show() {
    const text = (x, y, s, at = 'start') => el('text', { x, y, 'text-anchor': at, 'font-size': 17, fill: INK }, s);
    const kids = [el('line', { x1: X(0), x2: X(ALL), y1: Y(0), y2: Y(0), stroke: GREY, 'stroke-width': 2, 'stroke-dasharray': '7 5' }),
      text(X(0), 24, vi ? 'bên thuận hơn (số phiếu)' : 'yes is ahead by (votes)'), text(X(ALL), 312, vi ? 'lá phiếu thứ 100' : 'slip 100', 'end'), text(X(0), 312, vi ? 'đường hòa: nét đứt' : 'dashed: a tie'),
      ...[0, 40, 80].map(v => text(X(0) - 8, Y(v) + 6, String(v), 'end'))];
    let s = vi ? `Trong xô có ${yes} phiếu thuận và ${ALL - yes} phiếu chống. ` : `The bucket holds ${yes} yes and ${ALL - yes} no. `;
    if (lead) {
      const t = tie(lead);
      kids.push(el('polyline', { points: lead.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
      if (t > 0) kids.push(el('circle', { cx: X(t), cy: Y(lead[t]), r: 9, fill: 'none', stroke: ORANGE, 'stroke-width': 3 }));
      s += t < 0 ? (vi ? 'Lần đọc vừa rồi, bên thuận dẫn trước suốt. ' : 'In the last reading yes was ahead after every slip. ')
        : (vi ? `Lần đọc vừa rồi, sau lá phiếu thứ ${t} bên thuận không dẫn trước. ` : `In the last reading yes was not ahead after slip ${t}. `);
      s += vi ? `Tính chung ${readings} lần đọc: ${good} lần dẫn trước suốt.` : `All together: always ahead in ${good} of ${readings} readings.`;
    } else s += vi ? 'Đoán trước, rồi hãy đọc phiếu.' : 'Guess first, and then read the bucket.';
    svg.replaceChildren(...kids); say.textContent = s;
  }
  const many = k => () => { for (let i = 0; i < k; i++) read(); show(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const out = el('span', {}, String(yes));
  const slider = el('input', { type: 'range', name: 'yes', min: 51, max: 99, step: 1, value: yes, 'aria-label': vi ? 'Số phiếu thuận trong 100 lá phiếu' : 'The number of yes slips out of 100',
    oninput: e => { yes = +e.target.value; out.textContent = String(yes); readings = good = 0; lead = null; show(); } });
  box.append(svg, say,
    el('div', { class: 'row' }, el('label', {}, vi ? 'Phiếu thuận ' : 'Yes slips ', slider, ' ', out)),
    el('div', { class: 'row' },
      button(vi ? 'Đọc một lần' : 'Read once', vi ? 'Đọc cả xô phiếu một lần' : 'Read the bucket once', many(1)),
      button(vi ? 'Đọc 100 lần' : 'Read 100 times', vi ? 'Đọc cả xô phiếu một trăm lần' : 'Read the bucket a hundred times', many(100))));
  show();
});

Tales.start('painted-stair', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#2b2b2b', ORANGE = '#d9730d', BLUE = '#2a6fbb', PALE = '#e6e6e6', LAST = 30;
  let d = 6, open = false;
  const seen = new Map();
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Bậc thang với số dư khi chia cho số thứ tự của bậc cuối. Viên có màu là viên có số dư.' : 'The stair with the remainders on division by the number of the last step. A coloured stone has a remainder.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  // by adding only, and of each sum only the remainder
  function stair() {
    const rows = [[1]];
    while (rows.length <= d) { const r = rows[rows.length - 1]; rows.push([1, ...r.slice(1).map((v, i) => (v + r[i]) % d), 1]); }
    return rows;
  }
  function show() {
    const rows = stair(), dy = Math.min(38, 314 / (d + 1)), dx = Math.min(66, 610 / (d + 1)), kids = [], w = dx * 0.86, h = dy * 0.8;
    rows.forEach((r, n) => r.forEach((v, k) => {
      const x = 320 + (k - n / 2) * dx, y = 8 + dy * (n + 0.5), hidden = n === d && !open, last = n === d;
      kids.push(el('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: Math.min(5, h / 4), fill: hidden ? PALE : v ? (last ? ORANGE : BLUE) : '#fff', stroke: hidden || v ? 'none' : '#b5b5b5', 'stroke-width': 1 }));
      if (w > 24 && h > 16) kids.push(el('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 600, fill: hidden || !v ? INK : '#fff' }, hidden ? '?' : String(v)));
    }));
    svg.replaceChildren(...kids);
    let s = vi ? `Bậc ${d}, chia cho ${d}. ` : `Step ${d}, divided by ${d}. `;
    if (open) {
      const n = rows[d].slice(1, -1).filter(v => v).length;
      s += n ? (vi ? `Giữa hai đầu có ${d - 1} viên đá, ${n} viên không chia hết cho ${d}. Bậc này không trống ở giữa. ` : `Of the ${d - 1} stones between the ends ${n} ${n === 1 ? 'is' : 'are'} not divisible by ${d}. The step is not empty inside. `)
        : (vi ? `Mọi viên đá giữa hai đầu đều chia hết cho ${d}. Bậc này trống ở giữa. ` : `${d === 2 ? 'The stone' : 'All stones'} between the ends ${d === 2 ? 'is' : 'are'} divisible by ${d}. The step is empty inside. `);
      seen.set(d, n === 0);
    } else s += vi ? 'Bậc này có trống ở giữa không? Đoán trước, rồi hãy mở. ' : 'Is it empty inside? Guess first, and then uncover it. ';
    const empty = [...seen].filter(([, e]) => e).map(([n]) => n).sort((a, b) => a - b);
    if (seen.size) s += vi ? `Đã mở ${seen.size} bậc. Các bậc trống ở giữa: ${empty.join(', ') || 'chưa có'}.` : `Uncovered so far: ${seen.size}. Empty inside: ${empty.join(', ') || 'none yet'}.`;
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const out = el('span', {}, String(d));
  const slider = el('input', { type: 'range', name: 'step', min: 2, max: LAST, step: 1, value: d, 'aria-label': vi ? 'Số thứ tự của bậc' : 'The number of the step', oninput: e => go(+e.target.value) });
  function go(n) { d = Math.min(LAST, Math.max(2, n)); open = false; slider.value = d; out.textContent = String(d); show(); }
  box.append(svg, say,
    el('div', { class: 'row' }, el('label', {}, vi ? 'Bậc ' : 'Step ', slider, ' ', out)),
    el('div', { class: 'row' },
      button(vi ? 'Mở bậc này' : 'Uncover the step', vi ? 'Mở bậc đang che' : 'Uncover the covered step', () => { open = true; show(); }),
      button(vi ? 'Bậc tiếp theo' : 'Next step', vi ? 'Sang bậc tiếp theo' : 'Go to the next step', () => go(d + 1))));
  show();
});
