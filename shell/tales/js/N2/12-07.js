Tales.start('wind-walk', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1f6fb2', ORANGE = '#d9730d', PALE = '#eae4d4';
  const STEP = { E: [1, 0], N: [0, 1], W: [-1, 0], S: [0, -1] }, MAX = [3, 2];
  const WINDS = { hill: (x, y) => [y, x], ring: (x, y) => [-y, x] };
  let page = 'ring', walk = '', guess = null;
  const X = x => 125 + 130 * x, Y = y => 308 - 112 * y;
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Mười hai chong chóng, mũi tên gió ở mỗi chỗ, và đường bạn đã đi.' : 'Twelve vanes with the arrows of the wind, and the way that you have walked.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const pair = (a, b) => `(${a}${vi ? ';' : ','} ${b})`.replaceAll('-', '−');
  const signed = v => (v > 0 ? '+' : '') + num(v, 0);
  // on a step of length 1 along an axis the part of the wind along it stays the same
  function run() {
    let x = 0, y = 0; const points = [[0, 0]], gains = [];
    for (const c of walk) {
      const [dx, dy] = STEP[c], [u, v] = WINDS[page](x, y);
      gains.push(u * dx + v * dy); x += dx; y += dy; points.push([x, y]);
    }
    return { x, y, points, gains, sum: gains.reduce((a, b) => a + b, 0) };
  }
  const button = (text, onclick) => el('button', { type: 'button', onclick }, text);
  const go = c => () => { walk += c; guess = null; draw(); };
  const pages = { ring: button(vi ? 'gió (−y; x)' : 'wind (−y, x)', () => { page = 'ring'; guess = null; draw(); }), hill: button(vi ? 'gió (y; x)' : 'wind (y, x)', () => { page = 'hill'; guess = null; draw(); }) };
  const ways = { W: button(vi ? '← tây' : '← west', go('W')), E: button(vi ? 'đông →' : 'east →', go('E')), N: button(vi ? '↑ bắc' : '↑ north', go('N')), S: button(vi ? '↓ nam' : '↓ south', go('S')) };
  const back = button(vi ? 'Bỏ bước cuối' : 'Undo a step', () => { walk = walk.slice(0, -1); guess = null; draw(); });
  const again = button(vi ? 'Về lại cột' : 'Back to the pole', () => { walk = ''; guess = null; draw(); });
  const guesses = [[1, vi ? 'được cộng' : 'plus'], [0, vi ? 'bằng 0' : 'nothing'], [-1, vi ? 'bị trừ' : 'minus']].map(([g, s]) => [g, button(s, () => { guess = g; draw(); })]);
  function draw() {
    const { x, y, points, gains, sum } = run(), kids = [];
    for (let i = 0; i <= MAX[0]; i++) kids.push(el('line', { x1: X(i), y1: Y(0), x2: X(i), y2: Y(MAX[1]), stroke: PALE, 'stroke-width': 1.5 }));
    for (let k = 0; k <= MAX[1]; k++) kids.push(el('line', { x1: X(0), y1: Y(k), x2: X(MAX[0]), y2: Y(k), stroke: PALE, 'stroke-width': 1.5 }));
    kids.push(el('polyline', { points: points.map(([a, b]) => `${X(a)},${Y(b)}`).join(' '), fill: 'none', stroke: ORANGE, 'stroke-width': 9, 'stroke-opacity': .55, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    for (let i = 0; i <= MAX[0]; i++) for (let k = 0; k <= MAX[1]; k++) {
      const [u, v] = WINDS[page](i, k);
      kids.push(el('circle', { cx: X(i), cy: Y(k), r: 4, fill: '#8a8577' }));
      if (u || v) kids.push(arrow(X(i), Y(k), X(i) + 22 * u, Y(k) - 22 * v, BLUE, 3));
    }
    kids.push(el('circle', { cx: X(0), cy: Y(0), r: 8, fill: INK }), el('circle', { cx: X(x), cy: Y(y), r: 11, fill: ORANGE, stroke: '#fff', 'stroke-width': 2 }));
    kids.push(el('text', { x: X(0), y: Y(0) + 34, 'text-anchor': 'middle', 'font-size': 17, fill: INK }, vi ? 'cột (0; 0)' : 'pole (0, 0)'), el('text', { x: X(3), y: Y(0) + 34, 'text-anchor': 'middle', 'font-size': 17, fill: INK }, pair(3, 0)));
    svg.replaceChildren(...kids);
    for (const [k, b] of Object.entries(pages)) b.setAttribute('aria-pressed', String(k === page));
    for (const [c, b] of Object.entries(ways)) { const a = x + STEP[c][0], d = y + STEP[c][1]; b.disabled = a < 0 || d < 0 || a > MAX[0] || d > MAX[1] || walk.length >= 20; }
    for (const [g, b] of guesses) { b.disabled = !walk || guess !== null; b.setAttribute('aria-pressed', String(g === guess)); }
    back.disabled = again.disabled = !walk;
    if (!walk) say.textContent = vi ? 'Bạn đứng ở cây cột. Hãy đi vài bước.' : 'You stand at the pole. Walk a few steps.';
    else if (guess === null) say.textContent = (vi ? `Bạn đã đi ${walk.length} bước, đến chỗ ${pair(x, y)}.` : `You have walked ${walk.length} ${walk.length === 1 ? 'step' : 'steps'}, to ${pair(x, y)}.`) + (vi ? ' Cuốn sổ còn đóng. Bạn đoán tổng thế nào?' : ' The ledger is closed. What do you guess for the sum?');
    else {
      const right = Math.sign(sum) === guess, list = gains.map(signed).join(vi ? '; ' : ', ');
      say.textContent = (right ? (vi ? 'Bạn đoán đúng. ' : 'Your guess is right. ') : (vi ? 'Cuốn sổ nói khác. ' : 'The ledger says something else. ')) + (vi ? `Từng bước: ${list}. Tổng: ${signed(sum)}.` : `Step by step: ${list}. Sum: ${signed(sum)}.`);
    }
  }
  box.append(svg, say, el('div', { class: 'row' }, pages.ring, pages.hill), el('div', { class: 'row' }, ways.W, ways.E, ways.N, ways.S), el('div', { class: 'row' }, el('span', {}, vi ? 'Tôi đoán:' : 'My guess:'), ...guesses.map(g => g[1])), el('div', { class: 'row' }, back, again));
  draw();
});
