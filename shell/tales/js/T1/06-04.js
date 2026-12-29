Tales.start('slanting-horse', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#b0413e', steps = [[3, 0], [1, 1], [2, 1], [3, 2], [4, 1]];
  const U = 17, X = 29, Y = 138, W = [-1, 18], H = [-7, 7];
  let s = steps[0], at = [0, 0], dir = [1, 0], path = [[0, 0]], homes = [];
  const svg = el('svg', { viewBox: '0 0 360 300', role: 'img', 'aria-label': vi ? 'Thành phố, cái giếng và con ngựa' : 'The town, the well and the horse' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], norm = p => p[0] * p[0] + p[1] * p[1];
  const next = () => { const d = mul(s, dir); return [at[0] + d[0], at[1] + d[1]]; };
  const inside = p => p[0] >= W[0] && p[0] <= W[1] && p[1] >= H[0] && p[1] <= H[1];
  function start(q) {
    s = q; at = [0, 0]; dir = [1, 0]; path = [at]; homes = [];
    picks.forEach((b, i) => b.setAttribute('aria-pressed', steps[i] === s)); draw();
    say.textContent = vi ? `Con ngựa này đi thẳng ${s[0]}, trái ${s[1]}. Nó đứng ở giếng và nhìn dọc phố chính.` : `This horse goes ${s[0]} ahead and ${s[1]} to the left. It stands at the well and looks along the main street.`;
  }
  function turn(d, word) {
    dir = mul(dir, d); draw();
    say.textContent = inside(next()) ? word : word + (vi ? ' Bước tới nữa thì ra khỏi thành phố.' : ' One more step ahead would leave the town.');
  }
  function step() {
    const to = next();
    if (!inside(to)) { say.textContent = vi ? 'Đằng ấy hết thành phố rồi. Bạn cho ngựa quay đi.' : 'The town ends there. Turn the horse.'; return; }
    at = to; path.push(at);
    const n = norm(at), N = norm(s); homes.push(n); draw();
    if (n === 0) { say.textContent = vi ? 'Ngựa lại về giếng, nhà số 0.' : 'The horse is back at the well, house number 0.'; return; }
    if (at[1] === 0 && at[0] > 0) {
      say.textContent = s[1] === 0
        ? (vi ? `Ô thứ ${at[0]} trên phố chính, nhà số ${n}. Con này lúc nào cũng đi thẳng. Muốn chia số 3 thì phải có con ngựa khác, mà nó phải có nhà số 3.` : `Block ${at[0]} of the main street, house number ${n}. This horse only goes straight. To divide the 3 one needs another one, and it would need a house number 3.`)
        : (vi ? `Về phố chính rồi, ở ô thứ ${at[0]}! Ô này là ${at[0] / N} lần ${N}, và ${N} là số nhà đầu tiên của con ngựa này.` : `Back on the main street, at block ${at[0]}! That is ${at[0] / N} times ${N}, and ${N} is the number of the first house of this horse.`);
      return;
    }
    say.textContent = vi ? `Nhà số ${n}, tức là ${N} lần ${n / N}.` : `House number ${n}, that is ${N} times ${n / N}.`;
  }
  function draw() {
    const kids = [], px = p => X + p[0] * U, py = p => Y - p[1] * U, N = norm(s);
    for (let a = W[0]; a <= W[1]; a++) kids.push(el('path', { d: `M${X + a * U} ${Y - H[1] * U} V${Y - H[0] * U}`, stroke: '#d8ccb2', 'stroke-width': 2 }));
    for (let c = H[0]; c <= H[1]; c++) kids.push(el('path', { d: `M${X + W[0] * U} ${Y - c * U} H${X + W[1] * U}`, stroke: c ? '#d8ccb2' : '#e0b53f', 'stroke-width': c ? 2 : 7 }));
    if (s[1]) kids.push(el('text', { x: X + N * U + 15, y: Y - 8, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: INK }, path.some(p => p[1] === 0 && p[0] === N) ? String(N) : '?'));
    kids.push(el('path', { d: 'M' + path.map(p => `${px(p)} ${py(p)}`).join(' L'), fill: 'none', stroke: RED, 'stroke-width': 3.4, 'stroke-linejoin': 'round' }));
    kids.push(el('circle', { cx: X, cy: Y, r: 8, fill: '#456a8a', stroke: INK }));
    path.slice(1).forEach(p => kids.push(el('circle', { cx: px(p), cy: py(p), r: 5, fill: '#fff', stroke: RED, 'stroke-width': 2.4 })));
    const to = next();
    if (inside(to)) kids.push(el('path', { d: `M${px(at)} ${py(at)} L${px(to)} ${py(to)}`, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
    // the horse: a head that looks where it will go
    const deg = -Math.atan2(dir[1], dir[0]) * 180 / Math.PI;
    kids.push(el('path', { transform: `translate(${px(at)} ${py(at)}) rotate(${deg})`, d: 'M-10 -7 L4 -7 L14 0 L4 7 L-10 7 Z', fill: '#7a5a43', stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
    kids.push(el('text', { x: 180, y: 290, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: INK }, homes.length ? homes.slice(-7).join(', ') : `${s[0]} · ${s[0]} + ${s[1]} · ${s[1]} = ${N}`));
    svg.replaceChildren(...kids);
  }
  const picks = steps.map(q => btn(`${q[0]} + ${q[1]}`, () => start(q), vi ? `Con ngựa đi thẳng ${q[0]}, trái ${q[1]}` : `The horse that goes ${q[0]} ahead and ${q[1]} to the left`));
  box.append(el('div', { class: 'row' }, ...picks), svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Bước' : 'Step', step), btn(vi ? 'Quay trái' : 'Turn left', () => turn([0, 1], vi ? 'Ngựa quay trái một góc vuông.' : 'A quarter turn to the left.')), btn(vi ? 'Quay phải' : 'Turn right', () => turn([0, -1], vi ? 'Ngựa quay phải một góc vuông.' : 'A quarter turn to the right.')), btn(vi ? 'Về giếng' : 'Back to the well', () => start(s))));
  start(steps[2]);
});
