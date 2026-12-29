Tales.start('take-away', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', short = x => num(x, Math.abs(x - Math.round(x)) < 1e-9 ? 0 : 1);
  const machines = [
    { m: [4, 1, 2, 3], n: 2, name: vi ? 'Bàn vẽ mẫu của bà Nell' : 'The pattern board of Nell' },
    { m: [2, 1, 1, 2], n: 2, name: vi ? 'Tấm cao su hôm thứ hai' : 'The rubber sheet of Monday' },
    { m: [1, 1, 0, 1], n: 1, name: vi ? 'Bộ bài trượt' : 'The sliding cards' },
    { m: [0, -1, 1, 0], n: 0, name: vi ? 'Đĩa hát, một phần tư vòng' : 'The record, a quarter turn' }];
  let k = 0, lam = 1, found = new Set();
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Bên trái: ô vuông còn lại. Bên phải: đường cong của diện tích.' : 'Left: the square that is left. Right: the curve of its size.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slider = el('input', { type: 'range', name: 'number', min: -1, max: 7, step: 0.1, value: 1, 'aria-label': vi ? 'Con số bớt đi' : 'The number that you take away', oninput: () => { lam = Math.round(10 * slider.value) / 10; draw(); } });
  const pick = el('select', { name: 'machine', 'aria-label': vi ? 'Chọn cỗ máy' : 'Choose a machine', onchange: () => { k = +pick.value; found = new Set(); draw(); } },
    ...machines.map((q, i) => el('option', { value: i }, q.name)));
  const size = l => { const [a, b, c, d] = machines[k].m; return (a - l) * (d - l) - b * c; };
  function draw() {
    const [a, b, c, d] = machines[k].m, kids = [], u = 22, X = x => 150 + u * x, Y = y => 170 - u * y;
    for (let i = -6; i <= 6; i++) kids.push(el('line', { x1: X(i), y1: Y(-5.5), x2: X(i), y2: Y(7), stroke: '#ece6d6' }));
    for (let j = -5; j <= 7; j++) kids.push(el('line', { x1: X(-6), y1: Y(j), x2: X(6), y2: Y(j), stroke: '#ece6d6' }));
    const e = [a - lam, c], n = [b, d - lam], P = [[0, 0], e, [e[0] + n[0], e[1] + n[1]], n], s = size(lam), flat = Math.abs(s) < 1e-6;
    if (flat) found.add(lam);
    const colour = flat ? '#c2410c' : s > 0 ? '#1d4ed8' : '#c79a2b';
    kids.push(el('polygon', { points: P.map(([x, y]) => X(x).toFixed(1) + ',' + Y(y).toFixed(1)).join(' '), fill: colour, 'fill-opacity': 0.22, stroke: colour, 'stroke-width': flat ? 5 : 2.5, 'stroke-linejoin': 'round' }),
      el('circle', { cx: X(0), cy: Y(0), r: 4, fill: '#3b3a36' }));
    const U = l => 372 + 30 * l, V = z => 170 - 12 * z, pts = [];
    for (let l = -1; l <= 7.001; l += 0.05) if (V(size(l)) > 12 && V(size(l)) < 292) pts.push(U(l).toFixed(1) + ',' + V(size(l)).toFixed(1));
    kids.push(el('line', { x1: U(-1), y1: V(0), x2: U(7), y2: V(0), stroke: '#3b3a36', 'stroke-width': 1.5 }), el('polyline', { points: pts.join(' '), fill: 'none', stroke: '#d8d2c2', 'stroke-width': 3 }));
    for (let l = 0; l <= 7; l++) kids.push(el('line', { x1: U(l), y1: V(0) - 4, x2: U(l), y2: V(0) + 4, stroke: '#3b3a36' }), el('text', { x: U(l), y: V(0) + 48, 'font-size': 13, 'text-anchor': 'middle', fill: '#3b3a36' }, String(l)));
    for (const f of found) kids.push(el('circle', { cx: U(f), cy: V(0), r: 6, fill: '#c2410c' }));
    const y = Math.max(12, Math.min(290, V(s))); kids.push(el('line', { x1: U(lam), y1: V(0), x2: U(lam), y2: y, stroke: colour, 'stroke-width': 2 }), el('circle', { cx: U(lam), cy: y, r: 7, fill: colour }));
    svg.replaceChildren(...kids); slider.value = lam;
    const all = machines[k].n, got = found.size;
    const first = vi ? `Bớt đi ${short(lam)}: ô vuông còn lại rộng ${num(s, Math.abs(s - Math.round(s)) < 1e-9 ? 0 : 2)}. ` : `Take away ${short(lam)}: the size of the square is ${num(s, Math.abs(s - Math.round(s)) < 1e-9 ? 0 : 2)}. `;
    const second = flat
      ? (vi ? `Nó dẹp lép! Có một mũi tên được nhân với ${short(lam)} mà không đổi phương. ` : `It is flat! Some arrow is multiplied by ${short(lam)} and does not turn. `)
      : (vi ? 'Vẫn còn chỗ, nên không mũi tên nào bị nhân đúng với số ấy. ' : 'There is still room in it, so no arrow is multiplied by exactly that number. ');
    const third = all === 0
      ? (vi ? 'Đường cong của cỗ máy này không chạm đường ngang ở đâu cả.' : 'The curve of this machine never meets the line.')
      : got === all ? (vi ? `Bạn đã tìm đủ: ${got}.` : `You have found all of them: ${got}.`) : (vi ? `Đã tìm được: ${got}.` : `Found so far: ${got}.`);
    say.textContent = first + second + third;
  }
  const step = x => el('button', { type: 'button', onclick: () => { lam = Math.max(-1, Math.min(7, Math.round(10 * (lam + x)) / 10)); draw(); } }, (x > 0 ? '+' : '−') + short(Math.abs(x)));
  box.append(svg, say, el('div', { class: 'row' }, slider), el('div', { class: 'row' }, step(-1), step(-0.1), step(0.1), step(1), pick)); draw();
});
