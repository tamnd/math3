Tales.start('nine-holes', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 254, K = 27, X = 126, Y = 178, INK = '#3b3a36', GOLD = '#b98d3c', GREY = '#55524b', RED = '#c43c0f';
  const n0 = x => num(x, 0), tup = v => v.map(n0).join(vi ? '; ' : ', '), use = (m, [x, y]) => m.map(r => r[0] * x + r[1] * y + r[2]);
  const ring = Array.from({ length: 20 }, (_, k) => [.34 * Math.cos(Math.PI * k / 10), 2.64 + .36 * Math.sin(Math.PI * k / 10)]);
  const boy = [ring, [[-.36, 2.12], [-.09, 2.12], [-.09, 2.4], [.09, 2.4], [.09, 2.12], [1, 2.08], [1, 1.92], [.33, 1.88], [.27, 0], [.06, 0], [.02, .95], [-.02, .95], [-.06, 0], [-.27, 0], [-.32, 1.7], [-.44, 1.1], [-.58, 1.14]]];
  const church = [[[1, 0], [3, 0], [3, 1], [1, 1]], [[1, .15], [1.7, .15], [1.7, .85], [1, .85]], [[.92, .36], [1.04, .36], [1.04, .64], [.92, .64]]];
  const wall = [[2, 1, 2], [1, 1, 1]], push = [[1, 0, -1], [0, 1, 0]], turn = [[0, -1, 1], [1, 0, -1]], home = [[1, -1, -1], [-1, 2, 0]], same = [[1, 0, 0], [0, 1, 0]];
  const jobs = [
    { name: vi ? 'Đẩy' : 'Push', from: church, marks: [[1, 0], [3, 0], [3, 1]], who: vi ? ['cửa', 'đàn', 'sau đàn'] : ['door', 'organ', 'behind the organ'], want: push, ask: vi ? 'Đẩy nhà thờ sang trái một bước.' : 'Push the church one step to the left.', won: vi ? 'Đúng rồi. Hai cột đầu vẫn như cũ, cả việc đẩy nằm ở cột thứ ba.' : 'That is it. The first two columns are as they were, and the whole push stands in the third one.' },
    { name: vi ? 'Quay tại chỗ' : 'Turn on the spot', from: church, marks: [[1, 0], [3, 0], [3, 1]], who: vi ? ['cửa', 'đàn', 'sau đàn'] : ['door', 'organ', 'behind the organ'], want: turn, ask: vi ? 'Quay nhà thờ sang trái một phần tư vòng, góc cạnh cửa phải ở yên tại 1; 0.' : 'Turn the church by a quarter to the left. Its corner by the door must stay at 1, 0.', won: vi ? 'Đúng rồi. Góc cạnh cửa không nhúc nhích, vậy mà cột thứ ba không phải là 0; 0. Nó phải đem về chỗ cũ những gì phép quay đã mang đi mất.' : 'That is it. The corner by the door has not moved, and still the third column is not 0, 0. It has to fetch back what the turn has carried away.' },
    { name: vi ? 'Đưa bóng về' : 'Bring the shadow home', from: boy.map(s => s.map(p => use(wall, p))), marks: [[2, 1], [5, 4], [6, 4]], who: vi ? ['chân', 'đầu', 'tay'] : ['feet', 'head', 'hand'], want: home, ask: vi ? 'Đưa cái bóng về cái đinh, thẳng thắn trở lại.' : 'Bring the shadow back to the nail, and make it straight.', won: vi ? 'Đúng rồi. Bốn số bên trái dựng nó thẳng lại, cột thứ ba đưa nó về nhà. Một tấm biển, hai việc.' : 'That is it. The four numbers on the left put it straight, and the third column brings it home. One plate, two jobs.' }];
  let j = 0, m, done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Mặt kính có ô vuông, hình xám đã qua tấm biển và hình nét đứt cần đến' : 'The glass with squares, the grey picture after the plate, and the dashed picture where it must go' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const pick = jobs.map((q, i) => el('button', { type: 'button', onclick: () => start(i) }, q.name));
  const words = vi ? ['cột một', 'cột hai', 'cột ba'] : ['first column', 'second column', 'third column'];
  const cell = 'width:4.2rem;min-height:40px;font:inherit;text-align:center;border:1.5px solid #3b3a36;border-radius:8px;background:#fff';
  const holes = [0, 1].map(r => [0, 1, 2].map(c => el('input', { type: 'number', name: `hole-${r}-${c}`, min: -3, max: 3, step: 1, value: same[r][c], style: cell, 'aria-label': (vi ? `hàng ${r + 1}, ` : `row ${r + 1}, `) + words[c], oninput: e => { const v = Math.round(Number(e.target.value)); m[r][c] = Number.isFinite(v) ? Math.max(-3, Math.min(3, v)) : 0; look(); } })));
  const last = [0, 0, 1].map(v => el('span', { style: 'width:4.2rem;text-align:center;opacity:.6' }, String(v)));
  const reset = el('button', { type: 'button', onclick: () => start(j) }, vi ? 'Làm lại từ đầu' : 'Start again');
  function start(i) { j = i; m = same.map(r => [...r]); holes.forEach((r, a) => r.forEach((h, c) => { h.value = m[a][c]; })); draw(); say.textContent = jobs[j].ask + (vi ? ' Lúc đầu tấm biển để yên mọi thứ.' : ' At first the plate leaves everything where it is.'); }
  function look() {
    const q = jobs[j], ends = q.marks.map(p => use(m, p)), aim = q.marks.map(p => use(q.want, p)), ok = ends.every((p, i) => p.join() === aim[i].join());
    if (ok) done[j] = true;
    draw();
    if (ok) { say.textContent = q.won; return; }
    const four = [0, 1].every(r => [0, 1].every(c => m[r][c] === q.want[r][c]));
    let s = q.who.map((w, i) => `${w} ${tup(ends[i])}` + (vi ? `, phải là ${tup(aim[i])}` : `, must be ${tup(aim[i])}`)).join(' · ') + '.';
    if (m[0][0] * m[1][1] === m[0][1] * m[1][0]) s += vi ? ' Bốn số bên trái ép hình bẹp dí.' : ' The four numbers on the left press the picture flat.';
    else if (j === 2 && four && m[0][2] === -1 && m[1][2] === 1) s += vi ? ' Đó là tấm biển của Oliver: bước trước, dựng thẳng sau. Cậu bé lơ lửng cao một ô.' : ' This is Oliver’s plate: first the step, and then the straightening. The boy hangs one square too high.';
    else if (four) s += vi ? ' Hình đã đúng dáng, chỉ chưa đúng chỗ. Cột thứ ba dời cả hình đi.' : ' The picture is the right way round, only in the wrong place. The third column moves all of it.';
    else if (m[0][2] === 0 && m[1][2] === 0) s += vi ? ' Với cột thứ ba bằng 0; 0 thì chỗ trên cái đinh ở yên.' : ' With 0, 0 in the third column the spot over the nail stays.';
    else s += vi ? ` Chỗ trên cái đinh bây giờ ở ${tup([m[0][2], m[1][2]])}, đúng như cột thứ ba.` : ` The spot over the nail is now at ${tup([m[0][2], m[1][2]])}, just as the third column says.`;
    say.textContent = s;
  }
  function draw() {
    const q = jobs[j], at = ([x, y]) => [X + K * x, Y - K * y], d = (g, f) => g.map(s => 'M' + s.map(p => at(f(p)).map(v => v.toFixed(1)).join(' ')).join(' L') + ' Z').join(' ');
    const kids = [el('rect', { width: W, height: H, fill: '#e9f1fb', rx: 8 })];
    for (let i = -4; i <= 12; i++) kids.push(el('line', { x1: X + K * i, x2: X + K * i, y1: 0, y2: H, stroke: i ? '#c9d6e6' : '#8f9cab' }));
    for (let i = -2; i <= 6; i++) kids.push(el('line', { x1: 0, x2: W, y1: Y - K * i, y2: Y - K * i, stroke: i ? '#c9d6e6' : '#8f9cab' }));
    const goal = j === 2 ? boy : church, f = j === 2 ? p => p : p => use(q.want, p);
    kids.push(el('path', { d: d(q.from, p => use(m, p)), fill: j === 2 ? GREY : '#d98b5f', 'fill-opacity': j === 2 ? .7 : .8, stroke: j === 2 ? 'none' : INK, 'stroke-width': 1.4 }));
    kids.push(el('path', { d: d(goal, f), fill: 'none', stroke: INK, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }));
    q.marks.forEach((p, i) => { const [x, y] = at(use(m, p)); kids.push(el('circle', { cx: x, cy: y, r: 5.5, fill: [INK, '#1d4ed8', RED][i], stroke: '#fff', 'stroke-width': 1.5 })); });
    const [nx, ny] = at([m[0][2], m[1][2]]);
    kids.push(el('circle', { cx: X, cy: Y, r: 4.5, fill: GOLD, stroke: INK }), el('circle', { cx: nx, cy: ny, r: 10, fill: 'none', stroke: GOLD, 'stroke-width': 3 }));
    svg.replaceChildren(...kids); pick.forEach((b, i) => { b.setAttribute('aria-pressed', i === j); b.textContent = jobs[i].name + (done[i] ? ' ✓' : ''); });
  }
  box.append(svg, say, el('div', { class: 'row' }, ...pick), el('div', { class: 'row' }, ...holes[0]), el('div', { class: 'row' }, ...holes[1]), el('div', { class: 'row' }, ...last), el('div', { class: 'row' }, reset)); start(0);
});
