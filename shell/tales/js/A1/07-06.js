Tales.start('goose-gates', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 300, T = (e, v) => vi ? v : e, ONE = [[1, 0], [0, 1]];
  const gates = [[[2, 0], [0, 3]], [[1, 1], [0, 2]], [[1, 1], [0, 1]], [[0, 1], [1, 0]], [[1 / 2, 0], [0, 1]], [[1, 0], [0, 1 / 3]], [[1, 1], [1, 1]]];
  const names = [T('twice as wide, three times as high', 'rộng gấp đôi, cao gấp ba'), T('lean and twice as high', 'nghiêng và cao gấp đôi'), T('slide', 'xô nghiêng'), T('exchange east and north', 'đổi đông với bắc'), T('half as wide', 'rộng một nửa'), T('a third as high', 'cao một phần ba'), T('the gate with the chain', 'cổng có xích')];
  const tasks = [
    [T('Twelve pots', 'Mười hai hộp'), (M, d) => near(d, 12)], [T('Six pots, looking the other way', 'Sáu hộp, quay mặt ngược lại'), (M, d) => near(d, -6)],
    [T('One sixth of a pot', 'Một phần sáu hộp'), (M, d) => near(d, 1 / 6)], [T('There and back', 'Đi rồi về'), M => way.some(g => g !== 2) && M.every((r, i) => r.every((v, j) => near(v, ONE[i][j])))]];
  const near = (a, b) => Math.abs(a - b) < 1e-9, det = m => m[0][0] * m[1][1] - m[0][1] * m[1][0], mul = (p, q) => p.map(r => [0, 1].map(j => r[0] * q[0][j] + r[1] * q[1][j]));
  const nice = v => near(v, 0) ? '0' : (v < 0 ? '−' : '') + (() => { const a = Math.abs(v); for (const q of [1, 2, 3, 4, 6, 8, 9, 12, 16, 18, 27, 36, 54, 81]) if (near(a * q, Math.round(a * q))) return q === 1 ? String(Math.round(a)) : `${Math.round(a * q)}/${q}`; return num(a); })();
  let way = [], shown = false, guess = null, task = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T('The painted goose board before and after the gates', 'Tấm bảng vẽ con ngỗng, trước và sau khi qua các cổng') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const top = el('div', { class: 'row' }), stock = el('div', { class: 'row' }), row = el('div', { class: 'row' }), foot = el('div', { class: 'row' });
  const field = el('input', { type: 'text', inputmode: 'text', size: 6, 'aria-label': T('Your guess in pots', 'Số hộp sơn bạn đoán'), placeholder: T('pots?', 'mấy hộp?') });
  function goose(ox, oy, k, m) {
    const at = (x, y) => `${ox + k * (m[0][0] * x + m[0][1] * y)},${oy - k * (m[1][0] * x + m[1][1] * y)}`;
    return [el('polygon', { points: [at(0, 0), at(1, 0), at(1, 1), at(0, 1)].join(' '), fill: '#9cc3d1', stroke: '#1f2430', 'stroke-width': 2, 'stroke-linejoin': 'round' }),
      el('g', { transform: `matrix(${k * m[0][0]} ${-k * m[1][0]} ${k * m[0][1]} ${-k * m[1][1]} ${ox} ${oy})` },
        el('path', { d: 'M.4 .3 V.12 H.36 V.08 H.48 V.12 H.44 V.3 Z M.54 .3 V.12 H.5 V.08 H.62 V.12 H.58 V.3 Z M.75 .85 L.93 .78 L.75 .74 Z', fill: '#d9843b' }),
        el('ellipse', { cx: .45, cy: .4, rx: .28, ry: .17, fill: '#fffdf7' }), el('circle', { cx: .68, cy: .8, r: .09, fill: '#fffdf7' }), el('circle', { cx: .7, cy: .82, r: .018, fill: '#1f2430' }), el('path', { d: 'M.24 .5 L.06 .62 L.2 .34 Z M.56 .4 L.61 .8 L.75 .8 L.73 .4 Z', fill: '#fffdf7' }))];
  }
  function plate(x, y, t) { const w = 26 + String(t).length * 9; return [el('rect', { x: x - w / 2, y: y - 14, width: w, height: 28, rx: 5, fill: '#c9a13b', stroke: '#1f2430' }), el('text', { x, y: y + 7, 'font-size': 19, 'text-anchor': 'middle', fill: '#1f2430' }, String(t))]; }
  const total = () => way.reduce((m, i) => mul(gates[i], m), ONE);
  function draw() {
    const g = [el('rect', { width: W, height: H, fill: '#f1ead9' })], M = total(), n = way.length;
    g.push(...goose(12, 288, 42, ONE), ...plate(33, 228, 1));
    way.forEach((i, s) => {
      const x = 92 + s * 40;
      g.push(el('path', { d: `M${x - 14} 288 V250 a14 13 0 0 1 28 0 V288`, fill: 'none', stroke: '#8a5a34', 'stroke-width': 6 }), ...plate(x, 218, shown ? nice(det(gates[i])) : '?'));
      if (i === 6) g.push(el('path', { d: `M${x - 13} 258 q13 12 26 0`, fill: 'none', stroke: '#6d6a66', 'stroke-width': 3 }));
    });
    if (shown && n) {
      const w = Math.max(M[0][0] + M[0][1], 1), h = Math.max(M[1][0] + M[1][1], 1), k = Math.min(46, 190 / w, 230 / h);
      g.push(el('line', { x1: 254, y1: 288, x2: 452, y2: 288, stroke: '#b9ae97', 'stroke-width': 1.5 }), ...(near(det(M), 0) ? [el('line', { x1: 258, y1: 288, x2: 258 + k * (M[0][0] + M[0][1]), y2: 288 - k * (M[1][0] + M[1][1]), stroke: '#1f2430', 'stroke-width': 5, 'stroke-linecap': 'round' })] : goose(258, 288, k, M)), ...plate(300, 26, nice(det(M))));
    } else g.push(el('text', { x: 350, y: 180, 'font-size': 60, 'text-anchor': 'middle', fill: '#b9ae97' }, '?'));
    svg.replaceChildren(...g);
    top.replaceChildren(...tasks.map(([t], i) => el('button', { type: 'button', 'aria-pressed': String(i === task), onclick: () => { task = i; clear(); } }, t)));
    stock.replaceChildren(...names.map((t, i) => el('button', { type: 'button', onclick: () => add(i) }, t)));
    row.replaceChildren(field, el('button', { type: 'button', onclick: open }, T('Open the gates', 'Mở cổng')), el('button', { type: 'button', onclick: back }, T('Take the last gate away', 'Bỏ cổng cuối')), el('button', { type: 'button', onclick: clear }, T('Start again', 'Làm lại')));
    foot.replaceChildren(el('span', {}, n ? way.map((i, s) => `${s + 1}. ${names[i]}`).join(' · ') : T('No gate yet.', 'Chưa có cổng nào.')));
  }
  function add(i) {
    if (way.length === 4) { say.textContent = T('There is room for four gates only.', 'Chỉ đủ chỗ cho bốn cổng thôi.'); return; }
    way.push(i); shown = false; draw(); say.textContent = T('How many pots of paint will the goose need? Write it in the box, for example 6 or 1/6. If she looks the other way, write a minus in front.', 'Con ngỗng sẽ cần mấy hộp sơn? Hãy viết vào ô, ví dụ 6 hay 1/6. Nếu nó quay mặt ngược lại thì viết thêm dấu trừ ở trước.');
  }
  function back() { way.pop(); shown = false; draw(); say.textContent = T('One gate less.', 'Bớt đi một cổng.'); }
  function clear() { way = []; shown = false; field.value = ''; draw(); say.textContent = T(`Task: ${tasks[task][0]}. Put up the gates.`, `Nhiệm vụ: ${tasks[task][0]}. Hãy dựng cổng lên.`); }
  function read() { const t = field.value.trim().replace('−', '-').replace(',', '.'); if (!t) return null; const [a, b = '1'] = t.split('/'), v = Number(a) / Number(b); return Number.isFinite(v) ? v : null; }
  function open() {
    if (!way.length) { say.textContent = T('Put up a gate first.', 'Hãy dựng một cổng trước đã.'); return; }
    guess = read(); shown = true; draw();
    const M = total(), d = det(M), each = way.map(i => det(gates[i])), sum = each.reduce((a, b) => a + b, 0), one = each.map(v => v < 0 ? `(${nice(v)})` : nice(v));
    let s = way.length > 1 ? `${one.join(' · ')} = ${nice(d)}. ` : `${nice(d)}. `;
    if (guess === null) s += T('Next time, guess before you open the gates. ', 'Lần sau hãy đoán trước khi mở cổng nhé. ');
    else if (near(guess, d)) s += T('You guessed it. ', 'Bạn đoán đúng rồi. ');
    else if (way.length > 1 && near(guess, sum)) s += T('You have added the numbers, like Alice. ', 'Bạn đã cộng các số lại, giống Alice. ');
    else if (near(Math.abs(guess), Math.abs(d))) s += T('The paint is right. Look which way the goose turns her head. ', 'Số sơn thì đúng. Hãy nhìn xem con ngỗng quay đầu về phía nào. ');
    else s += T(`You said ${nice(guess)}. `, `Bạn đoán ${nice(guess)}. `);
    if (tasks[task][1](M, d)) s += T('And the task is done!', 'Và nhiệm vụ đã xong!');
    else if (near(d, 0)) s += T('The goose is flat. No gate behind this one can bring her back.', 'Con ngỗng đã bẹp dí. Không cổng nào phía sau cứu được nó nữa.');
    else s += T('The task is not done yet. Add a gate, or take one away.', 'Nhiệm vụ chưa xong. Hãy thêm một cổng, hoặc bỏ bớt một cổng.');
    say.textContent = s;
  }
  box.append(top, svg, stock, row, foot, say); clear();
});
