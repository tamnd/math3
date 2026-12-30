Tales.start('rubber-sheet', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', BLUE = '#2a6fbb', ORANGE = '#d9730d', RAD = Math.PI / 180;
  // rows of the machine, and its lines as [degrees, eigenvalue]
  const machines = [
    { m: [2, 1, 1, 2], lines: [[45, 3], [-45, 1]], name: vi ? 'Bản đồ cao su' : 'The rubber map' },
    { m: [1, 1, 0, 1], lines: [[0, 1]], name: vi ? 'Máy xô nghiêng' : 'The sideways push' },
    { m: [1, 0, 0, -1], lines: [[0, 1], [90, -1]], name: vi ? 'Tấm gương' : 'The mirror' },
    { m: [2, 0, 1, 1], lines: [[45, 2], [90, 1]], name: vi ? 'Máy ép lệch' : 'The crooked press' },
    { m: [0, -1, 1, 0], lines: [], name: vi ? 'Quay một phần tư vòng' : 'The quarter turn' }];
  const S = 360, c = S / 2, u = 52;
  let k = 0, deg = 20, passes = 0, found = new Set(), guess = null;
  const svg = el('svg', { viewBox: `0 0 ${S} ${S}`, role: 'img', style: 'touch-action:none', 'aria-label': vi ? 'Mũi tên xanh đi vào và mũi tên cam đi ra' : 'The blue arrow that goes in and the orange arrow that comes out' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), verdict = el('p', { class: 'say', 'aria-live': 'polite' });
  const slider = el('input', { type: 'range', name: 'direction', min: -180, max: 180, step: 1, 'aria-label': vi ? 'Hướng của mũi tên xanh' : 'Direction of the blue arrow', oninput: () => set(+slider.value) });
  const pick = el('select', { name: 'machine', 'aria-label': vi ? 'Chọn cỗ máy' : 'Choose a machine', onchange: () => { k = +pick.value; deg = 20; passes = 0; found = new Set(); guess = null; draw(); } },
    ...machines.map((q, i) => el('option', { value: i }, q.name)));
  const again = el('button', { type: 'button', onclick: next }, vi ? 'Thêm một lượt' : 'One more pass');
  const guesses = [0, 1, 2].map(n => el('button', { type: 'button', 'aria-label': vi ? `Bạn đoán có ${n} đường thẳng` : `My guess is ${n} ${n === 1 ? 'line' : 'lines'}`, onclick: () => { guess = n; draw(); } }, String(n)));
  function out() { const [p, q, r, s] = machines[k].m, x = Math.cos(deg * RAD), y = Math.sin(deg * RAD); return [p * x + q * y, r * x + s * y]; }
  // the exact lines are known, so an arrow that is only near a line does not count as found
  const onLine = () => machines[k].lines.findIndex(([line]) => Math.abs(Math.sin((deg - line) * RAD)) < 1e-6);
  // on a line the angle stays exact, or the rounding of the computer would push the arrow off it after many passes
  function next() { const i = onLine(), [x, y] = out(); if (i < 0) deg = Math.atan2(y, x) / RAD; else if (machines[k].lines[i][1] < 0) deg += deg > 0 ? -180 : 180; passes++; draw(); }
  function set(d) { deg = d; passes = 0; draw(); }
  const at = ([x, y]) => [c + u * x, c - u * y];
  function draw() {
    const { m: [p, q, r, s], lines } = machines[k], v = [Math.cos(deg * RAD), Math.sin(deg * RAD)], w = out(), kids = [];
    for (let i = -4; i <= 4; i++) for (const ends of [[[i, -4], [i, 4]], [[-4, i], [4, i]]]) {
      const [A, B] = ends.map(([x, y]) => at([p * x + q * y, r * x + s * y]));
      kids.push(el('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: '#e3dcc9' }));
    }
    const hit = onLine();
    if (hit >= 0) found.add(hit);
    for (const i of found) { const b = lines[i][0] * RAD, R = 5, [A, B] = [[-R * Math.cos(b), -R * Math.sin(b)], [R * Math.cos(b), R * Math.sin(b)]].map(at);
      kids.push(el('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: '#2b2b2b', 'stroke-width': 1.5, 'stroke-dasharray': '6 5' })); }
    kids.push(arrow(c, c, ...at(w), ORANGE, 6), arrow(c, c, ...at(v), BLUE, 4));
    svg.replaceChildren(...kids); slider.value = Math.round(deg);
    const turn = Math.abs(Math.atan2(v[0] * w[1] - v[1] * w[0], v[0] * w[0] + v[1] * w[1]) / RAD), D = x => num(x, 1) + '°', near = turn < 0.05 ? (vi ? 'chưa đến 0,1°' : 'less than 0.1°') : D(turn);
    const count = passes ? (vi ? `Số lượt đã qua: ${passes}. ` : `Passes so far: ${passes}. `) : '';
    say.textContent = count + (hit >= 0
      ? (vi ? `Mũi tên ở ${D(deg)} giữ nguyên đường thẳng của nó. Trị riêng là ${num(lines[hit][1], 0)}.` : `The arrow at ${D(deg)} keeps its line. The eigenvalue is ${num(lines[hit][1], 0)}.`)
      : (vi ? `Vào ở ${D(deg)}, ra ở ${D(Math.atan2(w[1], w[0]) / RAD)}. Mũi tên đã quay ${near}.` : `In at ${D(deg)}, out at ${D(Math.atan2(w[1], w[0]) / RAD)}. The arrow has turned by ${near}.`))
      + (found.size ? (vi ? ` Số đường thẳng đã tìm được: ${found.size}.` : ` Lines found: ${found.size}.`) : '');
    guesses.forEach((b, n) => b.setAttribute('aria-pressed', String(guess === n)));
    verdict.textContent = guess === null ? (vi ? 'Cỗ máy này có mấy đường được giữ nguyên? Hãy đoán trước.' : 'How many lines stay in this machine? Guess first.')
      : found.size < lines.length ? (vi ? `Bạn đoán ${guess}. Hãy tìm tiếp: vẫn còn đường thẳng chưa tìm ra.` : `Your guess is ${guess}. Keep looking: there is a line that you have not found.`)
      : (vi ? `Bạn đoán ${guess}. Cỗ máy này ${lines.length ? `giữ nguyên đúng ${lines.length} đường` : 'không giữ nguyên đường nào'}${guess === lines.length ? ', bạn đoán đúng' : ''}.` : `Your guess is ${guess}. This machine has ${['no line that stays', 'exactly 1 line that stays', 'exactly 2 lines that stay'][lines.length]}${guess === lines.length ? ', and you are right' : ''}.`);
  }
  const drag = e => { if (e.type === 'pointerdown') svg.setPointerCapture(e.pointerId); else if (!e.buttons) return;
    const r = svg.getBoundingClientRect(); set(Math.round(Math.atan2(r.top + r.height / 2 - e.clientY, e.clientX - r.left - r.width / 2) / RAD)); };
  svg.addEventListener('pointerdown', drag); svg.addEventListener('pointermove', drag);
  box.append(svg, say, el('div', { class: 'row' }, slider), el('div', { class: 'row' }, pick, again), verdict, el('div', { class: 'row' }, vi ? 'Bạn đoán:' : 'My guess:', ...guesses)); draw();
});
