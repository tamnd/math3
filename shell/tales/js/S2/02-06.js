// The snail hides on the white line from 0 to 1000. Walk to a number with the buttons and ask: the line answers greater or less.
Tales.start('snail-line', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GOLD = '#f2c230', DARK = '#5d5043', WALL = '#7f6f5d', CREAM = '#fffaf0', LEAF = '#4f8a4b';
  const LEFT = 36, WIDE = 568, TOP = 138, LOW = 318;
  let snail = 712, at = 500, low = -1, high = 1001, asked = [], found = false;      // the first snail is the one of the table in the text
  const svg = el('svg', { viewBox: '0 0 640 400', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p', {});
  const text = (x, y, word, fill = '#fff', size = 26) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill }, String(word));
  const mark = (x, y, h, w) => el('line', { x1: x, y1: y - h, x2: x, y2: y + h, stroke: '#fff', 'stroke-width': w });
  const creature = (x, y) => el('g', { transform: `translate(${x} ${y})`, stroke: '#8a6238', 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' },
    el('path', { d: 'M-36 0 Q-20 -10 0 -9 L22 -11 Q24 -28 33 -28 Q43 -27 41 -14 Q39 0 26 0 Z', fill: '#e6cfa2' }), el('path', { d: 'M33 -27 L29 -42 M37 -27 L42 -41', fill: 'none' }),
    el('circle', { cx: 0, cy: -23, r: 21, fill: '#d98a4a' }), el('path', { d: 'M0 -23 q5 -5 7 1 q1 8 -8 8 q-10 -1 -9 -11 q2 -11 13 -10 q12 2 12 14', fill: 'none' }));

  // one piece of the wall with the line from a to b; the parts where the snail cannot be are under leaves
  function wall(y, a, b) {
    const x = n => LEFT + WIDE * (n - a) / (b - a), kids = [el('rect', { x: 0, y: y - 36, width: 640, height: 84, fill: WALL }), el('rect', { x: 0, y: y - 44, width: 640, height: 12, fill: '#a89782', stroke: DARK, 'stroke-width': 1.5 })];
    kids.push(el('line', { x1: a > 0 ? 0 : x(a), y1: y, x2: b < 1000 ? 640 : x(b), y2: y, stroke: '#fff', 'stroke-width': 5 }));
    for (let i = 0; i <= 100; i++) {
      const n = a + (b - a) * i / 100;
      kids.push(i % 10 === 0 ? mark(x(n), y, b - a === 1000 || n % 100 === 0 ? 20 : 13, n % 500 === 0 || n % 100 === 0 ? 6 : 3.4) : mark(x(n), y, 6, 1.6));
    }
    const cover = (from, to) => { if (to > from) kids.push(el('rect', { x: from, y: y - 30, width: to - from, height: 46, fill: LEAF, opacity: .82 })); };
    const clip = v => Math.max(0, Math.min(640, v)), half = .5 * WIDE / (b - a);
    if (low >= a) cover(a > 0 ? 0 : x(a) - 8, clip(x(Math.min(low, b)) + half));
    if (high <= b) cover(clip(x(Math.max(high, a)) - half), b < 1000 ? 640 : x(b) + 8);
    for (const n of [a, (a + b) / 2, b]) kids.push(text(Math.min(604, Math.max(30, x(n))), y + 42, n));
    return { kids, x };
  }
  function pointer(x, y) {
    return el('polygon', { points: `${x},${y} ${x - 12},${y - 20} ${x + 12},${y - 20}`, fill: GOLD, stroke: INK, 'stroke-width': 2 });
  }
  function draw() {
    const base = Math.min(900, Math.floor(at / 100) * 100), big = wall(TOP, 0, 1000), near = wall(LOW, base, base + 100), x = big.x(at), z = near.x(at), cx = Math.min(584, Math.max(56, x));
    const kids = [el('rect', { width: 640, height: 400, fill: '#dff0f4' }), ...big.kids,
      el('path', { d: `M${big.x(base)} ${TOP + 50} L${LEFT} ${LOW - 46} H${LEFT + WIDE} L${big.x(base + 100)} ${TOP + 50} Z`, fill: CREAM, opacity: .8 }), ...near.kids];
    if (found) kids.push(creature(z, LOW - 42));
    else kids.push(pointer(z, LOW - 22));
    kids.push(pointer(x, TOP - 24), el('rect', { x: cx - 48, y: 30, width: 96, height: 50, rx: 8, fill: '#fff', stroke: INK, 'stroke-width': 2.5 }), text(cx, 67, at, INK, 36));
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', vi ? `Đường sơn trắng từ 0 tới 1000, mũi tên ở số ${at}. Hình dưới phóng to đoạn từ ${base} tới ${base + 100}.` : `The white line from 0 to 1000 with an arrow at ${at}. Below it the part from ${base} to ${base + 100} is drawn larger.`);
  }
  const room = () => low < 0 && high > 1000 ? (vi ? 'Ốc sên ở đâu đó từ 0 tới 1000.' : 'The snail is somewhere from 0 to 1000.')
    : low < 0 ? (vi ? `Số của ốc sên bé hơn ${high}.` : `The number of the snail is less than ${high}.`)
      : high > 1000 ? (vi ? `Số của ốc sên lớn hơn ${low}.` : `The number of the snail is greater than ${low}.`)
        : (vi ? `Số của ốc sên lớn hơn ${low} và bé hơn ${high}.` : `The number of the snail is greater than ${low} and less than ${high}.`);
  function tell() {
    const n = asked.length;
    if (found) say.textContent = vi ? `Ốc sên ở đây, số ${at}. Em đã hỏi ${n} lần. Bấm “Ốc sên khác” để tìm tiếp.` : `Here it is, at ${at}. You asked ${n} ${n === 1 ? 'time' : 'times'}. Press “New snail” to look for another one.`;
    else say.textContent = (asked.includes(at) ? (vi ? `Đường sơn đáp: ${at < snail ? 'lớn hơn' : 'bé hơn'} ${at}. ` : `The line says: ${at < snail ? 'greater' : 'less'} than ${at}. `) : '') + room() + (vi ? ` Em đang ở số ${at}. ` : ` You are at ${at}. `) + (asked.includes(at) ? (vi ? 'Em đi tới một số khác nhé.' : 'Go to another number.') : (vi ? 'Muốn hỏi số này thì bấm “Hỏi”.' : 'Press “Ask” to ask for this number.'));
    list.textContent = n ? (vi ? 'Các số em đã hỏi: ' : 'You asked for: ') + asked.join(', ') + '.' : '';
  }
  const button = (word, label, f) => el('button', { type: 'button', 'aria-label': label, onclick: f }, word);
  const STEPS = [-100, -10, -1, 1, 10, 100];
  const steps = STEPS.map(d => button(`${d < 0 ? '−' : '+'}${Math.abs(d)}`, vi ? `${d < 0 ? 'Lùi' : 'Tiến'} ${Math.abs(d)}` : `${Math.abs(d)} ${d < 0 ? 'back' : 'forward'}`, () => { if (!found && at + d >= 0 && at + d <= 1000) { at += d; show(); } }));
  const ask = button(vi ? 'Hỏi' : 'Ask', vi ? 'Hỏi đường sơn về số này' : 'Ask the line for this number', () => {
    if (found || asked.includes(at)) return;
    asked = [...asked, at];
    if (at === snail) found = true;
    else if (at < snail) low = Math.max(low, at);
    else high = Math.min(high, at);
    show();
  });
  const fresh = button(vi ? 'Ốc sên khác' : 'New snail', vi ? 'Giấu một con ốc sên khác' : 'Hide a new snail', () => {
    snail = Math.floor(Math.random() * 1001); at = 500; low = -1; high = 1001; asked = []; found = false; show();
  });
  function show() {
    steps.forEach((b, i) => { b.disabled = found || at + STEPS[i] < 0 || at + STEPS[i] > 1000; });
    ask.disabled = found || asked.includes(at);
    draw(); tell();
  }
  box.append(svg, say, el('div', { class: 'row' }, ...steps.slice(3)), el('div', { class: 'row' }, ...steps.slice(0, 3).reverse()), el('div', { class: 'row' }, ask, fresh), list);
  show();
});
