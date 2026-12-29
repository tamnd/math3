Tales.start('locked-room', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 280, INK = '#3b3a36', GOLD = '#c98f1d';
  const m = n => String(n).replace('-', '−'), name = g => g.map(m).join(vi ? '; ' : ', ');
  const ROOMS = [
    [t('The locked room', 'Căn phòng khóa'), [[1, -1, 0], [0, 1, -1], [1, 0, -1], [2, -1, -1], [1, -2, 1]], 2, t('Two are enough, and it does not matter which two. Three dials, two noughts: one thing is left that can still turn. It is the shaft.', 'Hai cái là đủ, và lấy hai cái nào cũng được. Ba mặt số, hai số không: chỉ còn một thứ quay được. Đó là cái trục.')],
    [t('The room next door', 'Phòng bên cạnh'), [[1, -1, 0], [-2, 2, 0], [0, 0, 1], [1, -1, 1]], 2, t('Right. The third dial stands still, and the other two turn together. The gauges 1, −1, 0 and −2, 2, 0 say the same, so these two alone are not enough.', 'Đúng. Mặt thứ ba đứng yên, hai mặt kia quay cùng nhau. Đồng hồ 1; −1; 0 và −2; 2; 0 nói cùng một điều, nên chỉ hai cái ấy thì chưa đủ.')],
    [t('The still room', 'Phòng đứng im'), [[1, 1, 0], [0, 1, 1], [1, 0, -1], [1, 0, 1], [1, 1, 1]], 3, t('Now nothing can turn any more. Three dials need three noughts, and each one must say something new.', 'Giờ thì chẳng còn gì quay được nữa. Ba mặt số cần ba số không, và số không nào cũng phải nói một điều mới.')]];
  let j = 0, on = new Set(), yaw = 28; const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('A cube of dots. The dots that the chosen gauges allow are large.', 'Một khối các chấm. Những chấm mà các đồng hồ đã chọn cho phép thì to.') });
  const count = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), row = el('div', { class: 'row' });
  const tabs = ROOMS.map((q, i) => el('button', { type: 'button', onclick: () => open(i) }, q[0]));
  function rank(rows) {
    const M = rows.map(r => r.slice()); let r = 0;
    for (let c = 0; c < 3; c++) { const p = M.findIndex((x, i) => i >= r && x[c]); if (p < 0) continue; [M[r], M[p]] = [M[p], M[r]]; for (let i = r + 1; i < M.length; i++) { const u = M[i][c], v = M[r][c]; M[i] = M[i].map((x, k) => x * v - M[r][k] * u); } r++; }
    return r;
  }
  const chosen = () => [...on].map(i => ROOMS[j][1][i]);
  function toggle(i) {
    const was = rank(chosen()), add = !on.has(i); if (add) on.add(i); else on.delete(i);
    const r = rank(chosen()), need = ROOMS[j][2];
    if (r === need && on.size === need) { done[j] = true; say.textContent = ROOMS[j][3]; }
    else if (add && r === was) say.textContent = t('Nothing changes. The others together had said this already.', 'Chẳng có gì thay đổi. Mấy cái kia gộp lại đã nói điều ấy rồi.');
    else if (r === need) say.textContent = t('The room is described, but one gauge too many is listening. Which one can you leave out?', 'Căn phòng đã tả xong, nhưng vẫn thừa đồng hồ. Bỏ cái nào ra được?');
    else say.textContent = add ? t('This nought is new. It takes one direction from the room.', 'Số không này nói một điều mới. Nó bớt của căn phòng một chiều.') : t('One nought less, and the room may be larger again.', 'Bớt một số không thì căn phòng có thể lại rộng ra.');
    draw();
  }
  function open(i) { j = i; on = new Set(); row.replaceChildren(...ROOMS[j][1].map((g, k) => el('button', { type: 'button', onclick: () => toggle(k) }, name(g)))); say.textContent = i === 2 ? t('Here all five show nought too. Take as few as you can, so that all is said.', 'Ở đây cả năm cái cũng chỉ không. Hãy lấy thật ít mà vẫn nói đủ.') : t('All these gauges show nought. Take as few as you can, so that all is said.', 'Mấy đồng hồ này đều chỉ không. Hãy lấy thật ít mà vẫn nói đủ.'); draw(); }
  function draw() {
    const a = yaw * Math.PI / 180, b = 20 * Math.PI / 180, K = 39, at = p => { const u = p[0] * Math.cos(a) - p[1] * Math.sin(a), v = p[0] * Math.sin(a) + p[1] * Math.cos(a); return [230 + K * u, 146 - K * (p[2] * Math.cos(b) + v * Math.sin(b)), v]; };
    const G = chosen(), k = [el('rect', { width: W, height: H, fill: '#f6f1e3' })], P = [], r = rank(G);
    for (let x = -2; x < 3; x++) for (let y = -2; y < 3; y++) for (let z = -2; z < 3; z++) P.push([x, y, z]);
    [[2, 0, 0], [0, 2, 0], [0, 0, 2]].forEach((e, i) => { const o = at([0, 0, 0]), q = at(e), s = at(e.map(v => v * 1.2)); k.push(el('line', { x1: o[0], y1: o[1], x2: q[0], y2: q[1], stroke: '#6d7680', 'stroke-width': 2 }), el('text', { x: s[0], y: s[1] + 6, 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle', fill: INK }, i + 1)); });
    const ok = p => G.every(g => g[0] * p[0] + g[1] * p[1] + g[2] * p[2] === 0);
    if (r === 2) { const e = P.filter(p => ok(p) && p.some(Boolean)), f = e.reduce((x, y) => y.reduce((s, v) => s + v * v, 0) > x.reduce((s, v) => s + v * v, 0) ? y : x), u = at(f), w = at(f.map(v => -v)); k.push(el('line', { x1: u[0], y1: u[1], x2: w[0], y2: w[1], stroke: GOLD, 'stroke-width': 5 })); }
    P.map(p => [at(p), ok(p)]).sort((x, y) => y[0][2] - x[0][2]).forEach(([q, y]) => k.push(el('circle', y ? { cx: q[0], cy: q[1], r: r ? 6.5 : 4.5, fill: GOLD, stroke: INK, 'stroke-width': 1 } : { cx: q[0], cy: q[1], r: 2, fill: '#b9b4a6' })));
    svg.replaceChildren(...k);
    count.textContent = t(`Gauges chosen: ${on.size}. Directions left in the room: ${3 - r}.`, `Số đồng hồ đã chọn: ${on.size}. Số chiều còn lại của căn phòng: ${3 - r}.`);
    [...row.children].forEach((x, i) => x.setAttribute('aria-pressed', on.has(i)));
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = ROOMS[i][0] + (done[i] ? ' ✓' : ''); });
  }
  const spin = [[-15, '↺'], [15, '↻']].map(([d, s]) => el('button', { type: 'button', 'aria-label': t('Turn the cube', 'Xoay khối chấm') + ' ' + s, onclick: () => { yaw += d; draw(); } }, s));
  box.append(el('div', { class: 'row' }, ...tabs), svg, el('div', { class: 'row' }, el('span', {}, t('Turn the cube', 'Xoay khối chấm')), ...spin), row, count, say); open(0);
});
