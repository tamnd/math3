Tales.start('barn', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 440, H = 300, C = ['#1d4ed8', '#c2410c', '#3f7d58'];
  const T = (e, v) => vi ? v : e, minus = s => String(s).replace('-', '−');
  const names = T(['blue', 'red', 'green'], ['xanh dương', 'đỏ', 'xanh lá']);
  const jobs = [
    { name: T('The old barn', 'Nhà kho cũ'), m: [[2, 1, 1], [2, 3, 1], [2, 2, 4]], tip: T('Begin with the first column. Take blue away from red.', 'Bắt đầu từ cột thứ nhất. Lấy đỏ trừ xanh dương.') },
    { name: T('A nought in the way', 'Số không cản đường'), m: [[0, 2, 1], [1, 1, 0], [2, 0, 3]], tip: T('With a nought in the corner blue cannot pull. Find a row that can take its place.', 'Ở góc là số không thì xanh dương chẳng kéo được ai. Hãy tìm hàng khác thế chỗ nó.') },
    { name: T('Hardly used', 'Gần như mới'), m: [[1, 2, 1], [2, 1, 0], [3, 3, 1]], tip: T('Pull as usual, and look at the last row.', 'Cứ kéo như thường, rồi nhìn hàng cuối.') }];
  const times = [['½', .5], ['1', 1], ['2', 2], ['3', 3], ['−1', -1]];
  let job = 0, m, factor, swaps, steps, k = 1, to = 1, from = 0, past;
  const det = a => a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
  const show = x => minus(num(Math.round(x * 1000) / 1000, Number.isInteger(x) ? 0 : 2));
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T('A leaning box, its table of three edges and a brass number', 'Một cái hộp nghiêng, bảng ba cạnh của nó và con số bằng đồng') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const done = () => [[1, 0], [2, 0], [2, 1]].every(([i, j]) => Math.abs(m[i][j]) < 1e-9);
  function draw() {
    const p = v => [v[0] + .38 * v[1], -(v[2] + .42 * v[1])], add = (...v) => [0, 1, 2].map(i => v.reduce((s, x) => s + x[i], 0));
    const [a, b, c] = m, O = [0, 0, 0], all = [O, a, b, c, add(a, b), add(a, c), add(b, c), add(a, b, c)].map(p);
    const lo = i => Math.min(...all.map(q => q[i])), hi = i => Math.max(...all.map(q => q[i]));
    const s = Math.min(34, 240 / Math.max(1, hi(0) - lo(0)), 262 / Math.max(1, hi(1) - lo(1)));
    const at = v => { const q = p(v); return [18 + (q[0] - lo(0)) * s, 282 - (hi(1) - q[1]) * s]; };
    const face = (o, u, v, f) => el('polygon', { points: [o, add(o, u), add(o, u, v), add(o, v)].map(x => at(x).join(',')).join(' '), fill: f, 'fill-opacity': .62, stroke: '#1f2430', 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
    const g = [el('rect', { width: W, height: H, fill: '#efe3cb' }), face(O, a, b, '#a8743f'), face(O, b, c, '#d9a066'), face(b, a, c, '#c98c50'), face(O, a, c, '#d9a066'), face(a, b, c, '#bb7f49'), face(c, a, b, '#efc896')];
    m.forEach((r, i) => { if (Math.hypot(...r) > 1e-9) g.push(Tales.arrow(...at(O), ...at(r), C[i], 4)); });
    m.forEach((r, i) => r.forEach((x, j) => {
      if (i > j) g.push(el('rect', { x: 287 + j * 46, y: 41 + i * 38, width: 42, height: 32, rx: 5, fill: Math.abs(x) < 1e-9 ? '#cfe0b4' : '#fffdf7' }));
      g.push(el('text', { x: 308 + j * 46, y: 64 + i * 38, 'font-size': 20, 'text-anchor': 'middle', fill: C[i] }, show(x)));
    }));
    g.push(el('path', { d: 'M290 34 h-8 v122 h8 M422 34 h8 v122 h-8', fill: 'none', stroke: '#1f2430', 'stroke-width': 2 }));
    g.push(el('rect', { x: 302, y: 190, width: 108, height: 44, rx: 5, fill: '#c9a13b', stroke: '#1f2430' }), el('text', { x: 356, y: 220, 'font-size': 24, 'text-anchor': 'middle', fill: '#1f2430' }, show(det(m))));
    svg.replaceChildren(...g);
  }
  function tell(first) {
    draw(); undo.disabled = !past.length;
    if (!done()) { say.textContent = first; return; }
    const d = det(m), old = det(jobs[job].m), prod = m.map((r, i) => show(r[i])).join(' · ');
    const flat = Math.abs(d) < 1e-9, same = Math.abs(d - old) < 1e-9;
    say.textContent = `${first} ${T(`Straight. The slanted line gives ${prod} = ${show(d)}.`, `Thẳng rồi. Đường chéo cho ${prod} = ${show(d)}.`)} ${flat ? T('No straw fits in. The barn was flat from the start.', 'Không nhét nổi một cọng cỏ. Nhà kho này dẹt lép từ đầu.')
      : same ? T(`That is also the number of the barn at the start. You needed ${steps} steps.`, `Đó cũng là con số của nhà kho lúc đầu. Bạn cần ${steps} bước.`)
        : T(`But the barn at the start had another number. You must still put right ${[swaps % 2 ? 'the sign' : '', factor !== 1 ? `the factor ${show(factor)}` : ''].filter(Boolean).join(' and ')}: the true number is ${show(old)}.`, `Nhưng nhà kho lúc đầu có con số khác. Bạn còn phải sửa ${[swaps % 2 ? 'cái dấu' : '', factor !== 1 ? `thừa số ${show(factor)}` : ''].filter(Boolean).join(' và ')}: con số đúng là ${show(old)}.`)}`;
  }
  const keep = () => past.push(JSON.stringify([m, factor, swaps, steps]));
  function pull() {
    keep(); steps++; m[to] = m[to].map((x, j) => { const y = x - k * m[from][j]; return Math.abs(y) < 1e-9 ? 0 : y; });
    tell(T(`From ${names[to]} you have taken ${times.find(t => t[1] === k)[0]} times ${names[from]}. The brass number has not moved.`, `Bạn đã lấy hàng ${names[to]} trừ đi ${times.find(t => t[1] === k)[0]} lần hàng ${names[from]}. Con số bằng đồng không nhúc nhích.`));
  }
  function twice() { keep(); steps++; factor *= 2; m[to] = m[to].map(x => 2 * x); tell(T(`The ${names[to]} edge is twice as long. That was not a pull. The number has doubled.`, `Cạnh ${names[to]} dài gấp đôi. Đó không phải là kéo. Con số tăng gấp đôi.`)); }
  function swap() { keep(); steps++; swaps++; [m[to], m[from]] = [m[from], m[to]]; tell(T('Two rows have changed places. The number has turned its sign.', 'Hai hàng đã đổi chỗ. Con số đổi dấu.')); }
  function back() { [m, factor, swaps, steps] = JSON.parse(past.pop()); tell(T('One step back.', 'Lùi một bước.')); }
  const press = (list, i) => list.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  function start(i) { job = i; m = jobs[i].m.map(r => [...r]); factor = 1; swaps = 0; steps = 0; past = []; press(jobB, i); tell(jobs[i].tip); }
  function pick() { if (to === from) from = (to + 1) % 3; press(toB, to); press(fromB, from); press(kB, times.findIndex(t => t[1] === k)); dbl.textContent = T(`Make ${names[to]} twice as long`, `Nhân đôi hàng ${names[to]}`); swp.textContent = T(`Exchange ${names[to]} and ${names[from]}`, `Đổi chỗ ${names[to]} với ${names[from]}`); }
  const b = (name, f) => el('button', { type: 'button', onclick: f }, name);
  const jobB = jobs.map((j, i) => b(j.name, () => start(i)));
  const toB = names.map((n, i) => b(n, () => { if (i === from) from = to; to = i; pick(); }));
  const fromB = names.map((n, i) => b(n, () => { if (i === to) to = from; from = i; pick(); }));
  const kB = times.map(t => b(t[0], () => { k = t[1]; pick(); }));
  const undo = b(T('One step back', 'Lùi một bước'), back), dbl = b('', twice), swp = b('', swap), word = s => el('span', {}, s);
  box.append(svg, say, el('div', { class: 'row' }, ...jobB), el('div', { class: 'row' }, word(T('From', 'Lấy hàng')), ...toB), el('div', { class: 'row' }, word(T('take', 'trừ')), ...kB, word(T('times', 'lần hàng')), ...fromB),
    el('div', { class: 'row' }, b(T('Pull', 'Kéo'), pull), dbl, swp, undo));
  pick(); start(0);
});
