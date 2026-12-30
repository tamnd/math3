Tales.start('turn-mirror', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#a65d5d', BLUE = '#2f6f9f', GOLD = '#b7791f', U = 36, X = 320, Y = 215;
  const POST = [3, 4], GOALS = [
    { at: [5, 0], name: vi ? 'lối ra vườn' : 'the garden', short: vi ? 'lối ra vườn' : 'garden', tag: [vi ? 62 : 40, 38] },
    { at: [-5, 0], name: vi ? 'tủ để chổi' : 'the cupboard', short: vi ? 'tủ chổi' : 'cupboard', tag: [-40, 34] },
    { at: [0, 5], name: vi ? 'hũ mứt mận' : 'the jar of plums', short: vi ? 'hũ mứt mận' : 'plums', tag: [vi ? -90 : -58, 2] },
    { at: [4, 4], name: vi ? 'cái đèn' : 'the lamp', short: vi ? 'đèn' : 'lamp', tag: [48, 6] }];
  let turn = 80, goal = 0, verdict = false;
  const found = new Set();
  const svg = el('svg', { viewBox: '0 0 640 430', role: 'img', 'aria-label': vi ? 'Tấm biển, tấm gương xoay quanh cái đinh, ảnh của tấm biển và bốn cái đích' : 'The signpost, the mirror that turns about the nail, the image of the signpost and four targets' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const at = ([x, y]) => [X + U * x, Y - U * y];
  const pair = (p, d) => `(${num(p[0], d)}${vi ? ';' : ','} ${num(p[1], d)})`;
  const seg = (p, q, stroke, w, more = {}) => { const [a, b] = at(p), [c, d] = at(q); return el('line', { x1: a, y1: b, x2: c, y2: d, stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...more }); };
  const image = deg => { const t = deg * Math.PI / 90, c = Math.cos(t), s = Math.sin(t); return [c * POST[0] + s * POST[1], s * POST[0] - c * POST[1]]; };
  const label = (x, y, words, fill) => el('text', { x, y, fill, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700 }, words);
  function draw() {
    const q = image(turn), y = GOALS[goal].at, miss = Math.hypot(q[0] - y[0], q[1] - y[1]), hit = miss < .1, g = [];
    if (hit) found.add(goal);
    for (let k = -8; k <= 8; k++) g.push(seg([k, -5.6], [k, 5.6], '#e3dccb', 1));
    for (let k = -5; k <= 5; k++) g.push(seg([-8.4, k], [8.4, k], '#e3dccb', 1));
    if (hit || verdict) g.push(el('circle', { cx: X, cy: Y, r: 5 * U, fill: 'none', stroke: GOLD, 'stroke-width': 2, 'stroke-dasharray': '3 7' }));
    const t = turn * Math.PI / 180, m = [5.6 * Math.cos(t), 5.6 * Math.sin(t)];
    g.push(seg([-m[0], -m[1]], m, '#6fa3b8', 9), seg([-m[0], -m[1]], m, '#d7e8ee', 4));
    g.push(seg(POST, q, INK, 2, { 'stroke-dasharray': '3 7' }));
    GOALS.forEach(({ at: p, short, tag }, i) => {
      const [a, b] = at(p);
      g.push(el('circle', { cx: a, cy: b, r: 13, fill: found.has(i) ? '#f1dca7' : 'none', stroke: GOLD, 'stroke-width': i === goal ? 5 : 2 }), label(a + tag[0], b + tag[1], short, i === goal ? INK : '#77736a'));
    });
    g.push(Tales.arrow(X, Y, ...at(POST), BLUE, 6), Tales.arrow(X, Y, ...at(q), RED, 6), el('circle', { cx: X, cy: Y, r: 6, fill: INK }));
    svg.replaceChildren(...g);
    const { name } = GOALS[goal], v = [POST[0] - y[0], POST[1] - y[1]];
    if (verdict && goal === 3) { found.add(3); say.textContent = vi ? 'Đúng rồi. Cái đèn cách đinh 5,66, còn tấm biển chỉ dài 5. Gương giữ nguyên mọi độ dài, nên ảnh không rời được đường tròn.' : 'You are right. The lamp is 5.66 from the nail, and the signpost is only 5 long. A mirror keeps every length, so the image cannot leave the circle.'; }
    else if (verdict) say.textContent = vi ? `Có chứ. ${name[0].toUpperCase() + name.slice(1)} cách đinh đúng bằng chiều dài tấm biển, nên có một tấm gương đưa ảnh tới đó. Xoay tiếp đi.` : `There is one. The target ${pair(y, 0)} is as far from the nail as the signpost is long, so one mirror sends the image there. Turn on.`;
    else if (hit) say.textContent = (vi ? `Tới ${name} rồi! Gương ở ${num(turn, 1)}°. Điểm cũ trừ điểm mới là ${pair(v, 0)}, vuông góc với gương.` : `The image has reached ${name}! The mirror is at ${num(turn, 1)}°. Old place minus new place is ${pair(v, 0)}, and this is square to the mirror.`) + (found.has(0) && found.has(1) && goal < 2 ? (vi ? ' Gương của lối ra vườn và gương của tủ chổi vuông góc với nhau.' : ' The mirrors of the garden and of the cupboard are square to each other.') : '');
    else say.textContent = vi ? `Đích là ${name}, ${pair(y, 0)}. Gương ở ${num(turn, 1)}°. Ảnh chỉ tới ${pair(q, 1)}, còn cách đích ${num(miss, 1)}.` : `The target is ${name}, ${pair(y, 0)}. The mirror is at ${num(turn, 1)}°. The image points to ${pair(q, 1)} and misses by ${num(miss, 1)}.`;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === goal));
  }
  const slider = el('input', { type: 'range', name: 'mirror', min: 0, max: 180, step: .5, value: turn, oninput: () => { turn = +slider.value; verdict = false; draw(); } });
  const button = (text, onclick) => el('button', { type: 'button', onclick }, text);
  const buttons = GOALS.map(({ short }, i) => button(short[0].toUpperCase() + short.slice(1), () => { goal = i; verdict = false; draw(); }));
  box.append(svg, say, el('label', { class: 'row' }, vi ? 'Xoay gương' : 'Turn the mirror', slider), el('div', { class: 'row' }, ...buttons),
    el('div', { class: 'row' }, button(vi ? 'Không gương nào làm được' : 'No mirror can do it', () => { verdict = true; draw(); })));
  draw();
});
