// Two plays: the shadow of the egg, and the bridges between eight islands. The numbers are also in sums.py.
Tales.start('egg-shadow', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d';
  const JUGS = [33, 13, 43, 27], X = 50, U = 5.6, V = 4, Y = 292, WALL = X + 90 * U;
  const shade = d => 3 + 540 / d, right = jug => 540 / (jug - 3);
  let jug = 0, guess = 0, count, low, high, lit, won, egg;

  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': vi ? 'Ngọn nến, quả trứng, bức tường và chiếc bình' : 'The candle, the egg, the wall and the jug' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div', { class: 'row' });
  const line = (x1, y1, x2, y2, c, w, dash) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...(dash ? { 'stroke-dasharray': dash } : {}) });
  const words = (x, y, s, c, at) => el('text', { x, y, 'font-size': 16, 'text-anchor': at || 'middle', fill: c || INK, 'font-weight': 600 }, s);
  const button = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const slider = el('input', { type: 'range', name: 'egg', min: 10, max: 60, step: 0.1, value: 35, 'aria-label': vi ? 'Khoảng cách từ ngọn lửa đến quả trứng, tính bằng xentimét' : 'Distance from the flame to the egg in centimetres', oninput: move });
  const cm = x => `${num(x, 1)} cm`;

  function draw() {
    const h = JUGS[jug], x = X + egg * U, top = Y - 9 * V, s = shade(egg);
    const kids = [el('rect', { x: 0, y: 0, width: 640, height: 340, fill: lit ? '#fdf6e3' : '#d9d6cc' }),
      line(20, Y, 630, Y, INK, 3), line(WALL, 40, WALL, Y, INK, 4), words(WALL, 28, vi ? 'tường' : 'wall'),
      line(X + low * U, Y + 14, X + high * U, Y + 14, BLUE, 7), words(X + low * U, Y + 38, num(low, 1), BLUE), words(X + high * U + (high - low < 8 ? 46 : 0), Y + 38, num(high, 1), BLUE),
      el('rect', { x: X - 6, y: Y - 9, width: 12, height: 9, fill: '#fff', stroke: INK, 'stroke-width': 1.5 }),
      el('path', { d: `M595 ${Y}h-14q-8 0 -8 -10v${20 - h * V}q0 -10 6 -10h28q6 0 6 10v${h * V - 20}q0 10 -8 10z`, fill: '#cfe0f2', stroke: INK, 'stroke-width': 2 }),
      line(WALL - 14, Y - h * V, 612, Y - h * V, INK, 1.5, '4 4'), words(604, Y - h * V - 10, `${h} cm`)];
    if (lit) {
      kids.push(line(WALL - 5, Y - 3, WALL - 5, Y - s * V, '#55524a', 7), line(X, Y - 3 * V, WALL, Y - s * V, '#c9a227', 1.8, '7 5'),
        el('path', { d: `M${X} ${Y - 22}q7 9 0 13q-7 -4 0 -13z`, fill: ORANGE }), words(WALL - 18, Y - s * V + (s > 50 ? 22 : -8), `${num(s, 2)} cm`, INK, 'end'));
    }
    kids.push(el('path', { d: `M${x - 7} ${Y - 14}h14l-4 14h-6z`, fill: '#fff', stroke: INK, 'stroke-width': 1.5 }), el('ellipse', { cx: x, cy: top + 13, rx: 9, ry: 13, fill: '#f3dcc0', stroke: INK, 'stroke-width': 1.5 }));
    svg.replaceChildren(...kids);
  }
  function move() {
    egg = Number(slider.value); lit = false; draw();
    say.textContent = vi ? `Trứng cách ngọn lửa ${cm(egg)}. Bếp đang tối. Đã thắp nến ${count} lần. Chỗ cần tìm nằm giữa ${cm(low)} và ${cm(high)}.`
      : `The egg is ${cm(egg)} from the flame. The kitchen is dark. You have lit the candle ${count === 1 ? 'once' : count + ' times'}. The place is between ${cm(low)} and ${cm(high)}.`;
  }
  function light() {
    const goal = right(JUGS[jug]), s = num(shade(egg), 2), known = egg < low || egg > high || (egg === low || egg === high) && Math.abs(egg - goal) > 0.01;
    if (won) return;
    count += 1; lit = true;
    if (Math.abs(egg - goal) < 0.01) { low = high = egg; won = true; slider.disabled = true; end(); draw(); return; }
    const tall = egg < goal;
    if (!known) { if (tall) low = egg; else high = egg; }
    draw();
    const more = known ? (vi ? 'Điều này bạn đã biết từ trước rồi. ' : 'You knew this before. ') : '';
    say.textContent = vi ? `Lần ${count}: trứng ở ${cm(egg)}, bóng cao ${s} cm, bình cao ${JUGS[jug]} cm. ${tall ? 'Cao quá, đưa trứng ra xa.' : 'Thấp quá, đưa trứng lại gần.'} ${more}Chỗ cần tìm nằm giữa ${cm(low)} và ${cm(high)}.`
      : `Try ${count}: the egg is at ${cm(egg)}, the shadow is ${s} cm high, the jug ${JUGS[jug]} cm. ${tall ? 'Too high, move the egg away.' : 'Too low, move the egg nearer.'} ${more}The place is between ${cm(low)} and ${cm(high)}.`;
  }
  function end() {
    const g = guess === 9 ? (vi ? 'Bạn đoán 9 là đúng.' : 'Your guess of 9 was right.') : guess === 5 ? (vi ? 'Bạn đoán 5. Năm lần thì phải gặp may, hoặc phải biết công thức, mới đủ.' : 'You guessed 5. Five tries are enough only with luck, or with a formula.') : (vi ? 'Bạn đoán 50. Đủ thì có đủ, nhưng ít hơn nhiều cũng được.' : 'You guessed 50. That is enough, but it is far too many.');
    say.textContent = vi ? `Đúng rồi. Trứng ở ${cm(egg)}, bóng cao ${JUGS[jug]} cm, bằng chiếc bình. Bạn đã thắp nến ${count} lần. Thanh trượt có 501 vị trí, thế mà cứ thử chỗ chính giữa thì 9 lần lúc nào cũng đủ. ${g}`
      : `Found. The egg is at ${cm(egg)}, and the shadow is ${JUGS[jug]} cm high like the jug. You lit the candle ${count === 1 ? 'once' : count + ' times'}. The slider has 501 positions, and yet 9 tries are always enough if you try the middle each time. ${g}`;
  }
  function set(value) { if (won) return; slider.value = Math.min(60, Math.max(10, value)); move(); }
  function start() {
    count = 0; low = 10; high = 60; won = false;
    const again = button(vi ? 'Chiếc bình khác' : 'Another jug', () => { jug = (jug + 1) % JUGS.length; ask(); });
    rows.replaceChildren(el('label', {}, vi ? 'Quả trứng ' : 'Egg ', slider), button(vi ? 'Gần thêm 0,1' : 'Nearer by 0.1', () => set(Number(slider.value) - 0.1)), button(vi ? 'Xa thêm 0,1' : 'Away by 0.1', () => set(Number(slider.value) + 0.1)),
      button(vi ? 'Thắp nến' : 'Light the candle', light), again);
    move();
  }
  function ask() {
    count = 0; low = 10; high = 60; egg = 35; slider.value = 35; slider.disabled = false; lit = false; won = false; draw();
    say.textContent = vi ? `Bình cao ${JUGS[jug]} cm. Trứng đặt được từ 10,0 cm đến 60,0 cm, cứ cách 0,1 cm lại có một vị trí. Ở 10 cm bóng cao 57 cm, ở 60 cm bóng cao 12 cm. Đoán trước đã: thắp nến bao nhiêu lần thì chắc chắn tìm ra chỗ đúng?`
      : `The jug is ${JUGS[jug]} cm high. The egg can stand from 10.0 cm to 60.0 cm, in steps of 0.1 cm. At 10 cm the shadow is 57 cm high, at 60 cm it is 12 cm. Guess first: how often must you light the candle to be sure of the right place?`;
    rows.replaceChildren(...[5, 9, 50].map(n => button(vi ? `${n} lần` : `${n} times`, () => { guess = n; start(); })));
  }
  box.append(svg, say, rows); ask();
});

Tales.start('bridge-builder', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d';
  const SEATS = { A: [70, 70], B: [200, 50], C: [330, 150], D: [470, 60], E: [580, 170], F: [460, 270], G: [210, 250], H: [80, 230] };
  const PLACES = ['AB', 'AG', 'AH', 'BC', 'BG', 'CD', 'CF', 'CG', 'DE', 'DF', 'EF', 'GH'];
  let built;

  const svg = el('svg', { viewBox: '0 0 640 320', role: 'img', 'aria-label': vi ? 'Tám hòn đảo và mười hai chỗ xây được cầu' : 'Eight islands and twelve places for a bridge' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const pieces = list => {
    const left = new Set(Object.keys(SEATS)); let n = 0;
    while (left.size) {
      const todo = [[...left][0]]; left.delete(todo[0]); n += 1;
      while (todo.length) { const x = todo.pop(); for (const b of list) if (b.includes(x)) { const y = b.replace(x, ''); if (left.delete(y)) todo.push(y); } }
    }
    return n;
  };
  const weak = list => list.filter(b => pieces(list.filter(c => c !== b)) > pieces(list));
  const bridges = n => vi ? `${n} cây cầu` : n === 1 ? '1 bridge' : `${n} bridges`;
  const parts = n => vi ? `${n} mảnh` : n === 1 ? '1 piece' : `${n} pieces`;

  const keys = PLACES.map(b => button(b, vi ? `Cầu ${b}` : `Bridge ${b}`, () => toggle(b)));
  function draw() {
    const bad = weak(built), kids = [el('rect', { x: 0, y: 0, width: 640, height: 320, fill: '#e4eef7' })];
    for (const b of PLACES) {
      const [p, q] = [...b].map(c => SEATS[c]), on = built.includes(b), at = { x1: p[0], y1: p[1], x2: q[0], y2: q[1], 'stroke-linecap': 'round' };
      kids.push(el('line', { ...at, stroke: on ? (bad.includes(b) ? ORANGE : BLUE) : '#8a8a8a', 'stroke-width': on ? 8 : 2, ...(on ? {} : { 'stroke-dasharray': '2 8' }) }),
        el('line', { ...at, stroke: 'transparent', 'stroke-width': 26, style: 'cursor:pointer', onclick: () => toggle(b) }));
    }
    for (const [c, [x, y]] of Object.entries(SEATS)) {
      kids.push(el('circle', { cx: x, cy: y, r: 21, fill: '#f5e6c0', stroke: INK, 'stroke-width': 2 }), el('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600, fill: INK }, c));
    }
    svg.replaceChildren(...kids);
    keys.forEach((k, i) => k.setAttribute('aria-pressed', String(built.includes(PLACES[i]))));
  }
  function show(first) {
    const n = pieces(built), bad = weak(built); let s = first + ' ';
    s += vi ? `Đang có ${bridges(built.length)}, đất gồm ${parts(n)}. Cầu yếu: ${bad.join(', ') || 'không có'}. ` : `Now there ${built.length === 1 ? 'is' : 'are'} ${bridges(built.length)} and the land has ${parts(n)}. Weak bridges: ${bad.join(', ') || 'none'}. `;
    if (n === 1 && built.length === 7) s += vi ? 'Điều ước thứ nhất đã thành, không thể ít cầu hơn. Nhưng cây nào cũng yếu.' : 'The first wish is granted, and fewer bridges cannot do it. But each of them is weak.';
    else if (n === 1 && !bad.length) s += built.length === 9 ? (vi ? 'Điều ước thứ hai đã thành, và không thể ít cầu hơn.' : 'The second wish is granted, and fewer bridges cannot do it.') : (vi ? 'Điều ước thứ hai đã thành. Bớt cầu đi có được không?' : 'The second wish is granted. Can you do it with fewer bridges?');
    else if (n === 1) s += vi ? 'Đất đã liền một mảnh, nhưng bão vẫn cắt được.' : 'The land is in one piece, but a storm can still cut it.';
    say.textContent = s; draw();
  }
  function toggle(b) {
    const before = pieces(built), on = built.includes(b);
    built = on ? built.filter(c => c !== b) : [...built, b];
    const same = pieces(built) === before;
    show(vi ? (on ? `Đã bỏ cầu ${b}. ${same ? 'Đi vòng vẫn được.' : 'Có một mảnh bị tách làm hai.'}` : `Đã xây cầu ${b}. ${same ? 'Số mảnh vẫn thế, chỉ có thêm một lối đi vòng.' : 'Cầu này nối hai mảnh.'}`)
      : (on ? `You took away the bridge ${b}. ${same ? 'There is still a way round.' : 'A piece fell in two.'}` : `You built the bridge ${b}. ${same ? 'The number of pieces is the same, there is only a new way round.' : 'It joins two pieces.'}`));
  }
  function storm() {
    if (!built.length) { show(vi ? 'Bão đến mà chẳng có cây cầu nào để cuốn.' : 'The storm comes and finds no bridge.'); return; }
    const bad = weak(built), b = bad[0] || built[0];
    built = built.filter(c => c !== b);
    show(vi ? `Bão cuốn mất cầu ${b}. ${bad.length ? 'Có một mảnh bị tách làm hai.' : 'Mảnh nào vẫn liền mảnh ấy.'}` : `The storm takes the bridge ${b}. ${bad.length ? 'A piece falls in two.' : 'No piece falls in two.'}`);
  }
  function begin() { built = ['AB', 'BC', 'CD']; show(vi ? 'Tám hòn đảo, ba cây cầu đã xây.' : 'Eight islands, and three bridges are built.'); }
  box.append(svg, say, el('div', { class: 'row' }, ...keys),
    el('div', { class: 'row' }, button(vi ? 'Cho bão đến' : 'Send a storm', vi ? 'Cho bão đến' : 'Send a storm', storm), button(vi ? 'Xây lại từ đầu' : 'Begin again', vi ? 'Xây lại từ đầu' : 'Begin again', begin)));
  begin();
});
