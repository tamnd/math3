// Two plays: the age at which one changes a candle or a lamp, and a bet on two averages.
Tales.start('early-change', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#8a8a8a', PALE = '#e4dfd3', ORANGE = '#d9730d', BLUE = '#2a6fbb', WAX = '#f3dfa8';
  const PRICE = 1, DARK = 4, LONG = 100, NEVER = Infinity;
  const candle = {
    least: 1, most: 12, mark: 2, top: 12, colour: ORANGE, age: 10, seen: new Map(),
    life: () => 8 + 4 * Math.random(),
    // the share that goes out by itself, and the hours of light of one candle
    mean: a => { const c = Math.min(a, 12), g = Math.max(0, (c - 8) / 4); return [g, g * (8 + c) / 2 + (1 - g) * c]; }
  };
  const lamp = {
    least: 2, most: 30, mark: 5, top: 30, colour: BLUE, age: 10, seen: new Map(),
    life: () => -10 * Math.log(1 - Math.random()),
    mean: a => { const g = 1 - Math.exp(-a / 10); return [g, 10 * g]; }
  };
  const cost = (thing, a) => { const [gone, light] = thing.mean(a); return LONG * (PRICE + DARK * gone) / light; };
  let it = candle, row = [];
  for (const thing of [candle, lamp]) thing.seen.set(10, cost(thing, 10));
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', 'aria-label': vi ? 'Phía trên là một dãy nến hoặc đèn nối nhau. Phía dưới là biểu đồ số xu theo tuổi lúc thay.' : 'Above, a row of candles or lamps one after another. Below, a chart of the coins for each age of change.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at = 'middle', fill = INK, bold = 400) => el('text', { x, y, 'text-anchor': at, 'font-size': 17, 'font-weight': bold, fill }, s);
  const line = (x1, y1, x2, y2, stroke = PALE, w = 1.5) => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w });
  const unit = () => it === candle ? (vi ? 'giờ' : 'hours') : (vi ? 'tháng' : 'months');
  function draw() {
    const kids = [], X = v => 50 + 5.6 * v;
    kids.push(el('rect', { x: 50, y: 6, width: 18, height: 18, fill: WAX, stroke: INK }), text(75, 21, vi ? 'thay kịp' : 'changed in time', 'start'),
      el('rect', { x: 250, y: 6, width: 18, height: 18, fill: ORANGE, stroke: INK }), text(275, 21, vi ? 'tự tắt' : 'went out by itself', 'start'));
    if (!row.length) kids.push(el('rect', { x: X(0), y: 36, width: 560, height: 28, fill: 'none', stroke: GREY, 'stroke-dasharray': '6 5' }));
    row.forEach(([from, to, dark]) => kids.push(el('rect', { x: X(from) + 0.5, y: 36, width: Math.max(1.5, X(to) - X(from) - 1), height: 28, fill: dark ? ORANGE : WAX, stroke: INK })));
    for (let v = 0; v <= 100; v += 20) kids.push(text(X(v), 84, v));
    kids.push(text(X(90), 84, unit()));
    const wide = it === lamp ? 490 : 550, x = a => a === NEVER ? 590 : 60 + wide * a / it.top, y = c => 372 - 2.3 * c;
    for (let c = 0; c <= 100; c += 20) kids.push(line(60, y(c), 610, y(c)), text(52, y(c) + 6, c, 'end'));
    for (let a = 0; a <= it.top; a += it.mark) kids.push(text(x(a), 394, a));
    if (it === lamp) kids.push(text(590, 394, vi ? 'không' : 'never'));
    kids.push(line(60, y(0), 610, y(0), GREY, 2), line(60, y(0), 60, y(106), GREY, 2),
      text(14, 116, vi ? `xu cho 100 ${unit()}` : `coins for 100 ${unit()}`, 'start', INK, 700),
      text(610, 414, vi ? `tuổi lúc thay, tính bằng ${unit()}` : `age at the change, in ${unit()}`, 'end'));
    for (const [a, c] of it.seen) kids.push(el('circle', { cx: x(a), cy: y(c), r: a === it.age ? 8 : 5, fill: it.colour, stroke: '#fff', 'stroke-width': 1.5 }));
    svg.replaceChildren(...kids);
  }
  const named = a => a === NEVER ? (vi ? 'không thay sớm' : 'no early change') : (vi ? `thay khi đã cháy ${a} ${unit()}` : `change at ${a} ${a === 1 ? 'hour' : unit()}`);
  function tell() {
    const c = it.seen.get(it.age), best = [...it.seen].reduce((p, q) => q[1] < p[1] - 1e-9 ? q : p), many = it.seen.size > 3;
    if (!row.length) {
      say.textContent = c === undefined
        ? (vi ? `Quy tắc: ${named(it.age)}. Bấm nút thử để xem tốn bao nhiêu.` : `The rule: ${named(it.age)}. Press the button to see what it costs.`)
        : (vi ? `Quy tắc: ${named(it.age)}. Về lâu dài tốn trung bình ${num(c, 1)} xu cho 100 ${unit()}. Có tuổi nào rẻ hơn không?` : `The rule: ${named(it.age)}. In the long run it costs ${num(c, 1)} coins for 100 ${unit()} on average. Is there a cheaper age?`);
      return;
    }
    const dark = row.filter(r => r[2]).length, coins = PRICE * row.length + DARK * dark;
    let s = vi
      ? `Lần này dùng ${row.length} ${it === candle ? 'cây nến' : 'ngọn đèn'}, tự tắt ${dark}, tốn ${coins} xu. Về lâu dài, quy tắc này tốn trung bình ${num(c, 1)} xu cho 100 ${unit()}. `
      : `This time it took ${row.length} ${it === candle ? 'candles' : 'lamps'}, ${dark} went out by themselves, and it cost ${coins} coins. In the long run this rule costs ${num(c, 1)} coins for 100 ${unit()} on average. `;
    if (many && it === candle && it.age === 8) s += vi ? 'Với giá này, không tuổi nào khác rẻ hơn cho cây nến.' : 'With these prices no other age is cheaper for the candle.';
    else if (many && it === lamp && it.age === NEVER) s += vi ? 'Với ngọn đèn, thay sớm ở tuổi nào cũng tốn hơn thế này.' : 'For the lamp every early change costs more than this.';
    else s += vi ? `Rẻ nhất cho đến giờ: ${named(best[0])}, ${num(best[1], 1)} xu.` : `The cheapest so far: ${named(best[0])}, ${num(best[1], 1)} coins.`;
    say.textContent = s;
  }
  function tryIt() {
    row = [];
    for (let t = 0; t < LONG;) {
      const end = it.life(), next = t + Math.min(end, it.age);
      row.push([t, Math.min(next, LONG), end < it.age && next < LONG]);
      t = next;
    }
    it.seen.set(it.age, cost(it, it.age)); show();
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const out = el('span', {}), run = button('', '', tryIt);
  const range = el('input', { type: 'range', name: 'age', min: 1, max: 12, step: 1, value: 10, 'aria-label': vi ? 'Tuổi lúc thay' : 'Age at the change', oninput: e => { it.age = +e.target.value; row = []; show(); } });
  function show() {
    range.min = it.least; range.max = it.most;
    if (it.age !== NEVER) range.value = it.age;
    out.textContent = named(it.age);
    run.textContent = vi ? `Thử 100 ${unit()}` : `Try 100 ${unit()}`;
    run.setAttribute('aria-label', run.textContent);
    never.hidden = it === candle;
    draw(); tell();
  }
  const choose = thing => () => { it = thing; row = []; show(); };
  const never = button(vi ? 'Không thay sớm' : 'Never change early', vi ? 'Để đèn cháy cho đến khi tự tắt' : 'Let the lamp burn until it goes out by itself', () => { it.age = NEVER; row = []; show(); });
  box.append(svg, say,
    el('div', { class: 'row' }, button(vi ? 'Cây nến' : 'The candle', vi ? 'Chọn cây nến' : 'Choose the candle', choose(candle)), button(vi ? 'Ngọn đèn' : 'The lamp', vi ? 'Chọn ngọn đèn' : 'Choose the lamp', choose(lamp)), run),
    el('div', { class: 'row' }, el('label', {}, range, ' ', out), never));
  show();
});

Tales.start('steep-average', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#8a8a8a', PALE = '#e4dfd3', ORANGE = '#d9730d', BLUE = '#2a6fbb';
  const DROPS = [1, 10, 100, 1000], won = [[], []];
  let last = -1;
  const svg = el('svg', { viewBox: '0 0 640 290', role: 'img', 'aria-label': vi ? 'Hai biểu đồ: số ván thắng trong 100, theo số giọt. Bên trái cho sai số dọc, bên phải cho độ dốc.' : 'Two charts of the bets won of 100, for each number of drops. On the left the errors forwards, on the right the steepness.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at = 'middle', fill = INK, bold = 400) => el('text', { x, y, 'text-anchor': at, 'font-size': 17, 'font-weight': bold, fill }, s);
  function draw() {
    const kids = [], y = v => 236 - 1.7 * v;
    [[46, vi ? 'sai số dọc' : 'errors forwards', BLUE], [366, vi ? 'độ dốc' : 'steepness', ORANGE]].forEach(([left, name, colour], side) => {
      kids.push(text(left + 130, 24, name, 'middle', colour, 700));
      for (const v of [0, 50, 90]) kids.push(el('line', { x1: left, x2: left + 262, y1: y(v), y2: y(v), stroke: v === 90 ? INK : PALE, 'stroke-width': 1.5, 'stroke-dasharray': v === 90 ? '6 5' : 'none' }), text(left - 7, y(v) + 6, v, 'end'));
      DROPS.forEach((n, k) => {
        const X = left + 10 + 63 * k, w = won[side][k];
        kids.push(el('rect', { x: X, y: y(100), width: 50, height: 170, fill: 'none', stroke: GREY }), text(X + 25, 256, n));
        if (w === undefined) kids.push(text(X + 25, 160, '?', 'middle', colour, 700));
        else kids.push(el('rect', { x: X, y: y(w), width: 50, height: 1.7 * w, fill: colour }), text(X + 25, w > 14 ? y(w) + 20 : y(w) - 6, w, 'middle', w > 14 ? '#fff' : INK, 700));
      });
      kids.push(text(left + 262, 280, vi ? 'số giọt' : 'drops', 'end'));
    });
    svg.replaceChildren(...kids);
  }
  function tell() {
    if (last < 0) { say.textContent = vi ? 'Đoán trước đã: tám cột sẽ cao bao nhiêu? Rồi chọn số giọt.' : 'Guess first how high the eight bars will be. Then choose a number of drops.'; return; }
    const n = DROPS[last], a = won[0][last], b = won[1][last];
    let s = vi ? `Mỗi ván ${n} giọt, chơi 100 ván. Với sai số dọc thắng ${a} ván, với độ dốc thắng ${b} ván. ` : `${n === 1 ? 'One drop' : n + ' drops'} for each bet, 100 bets. With the errors forwards you won ${a}, with the steepness ${b}. `;
    if (DROPS.every((_, k) => won[0][k] !== undefined)) s += vi ? 'Bạn đã thử cả bốn số. Với độ dốc, nhiều giọt hơn cũng không giúp gì: lần nào cũng chừng một nửa.' : 'You have tried all four numbers. For the steepness more drops do not help: it is about one half each time.';
    else s += vi ? 'Hãy thử số khác.' : 'Try another number.';
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const mean = (n, f) => { let s = 0; for (let k = 0; k < n; k++) s += f(); return s / n; };
  const error = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.sin(2 * Math.PI * Math.random()), steep = () => Math.tan(Math.PI * (Math.random() - 0.5));
  const play = k => () => {
    [error, steep].forEach((f, side) => { let w = 0; for (let j = 0; j < 100; j++) if (Math.abs(mean(DROPS[k], f)) < 1) w++; won[side][k] = w; });
    last = k; show();
  };
  box.append(svg, say, el('div', { class: 'row' }, ...DROPS.map((n, k) => el('button', { type: 'button', 'aria-label': vi ? `Chơi 100 ván, mỗi ván ${n} giọt` : `Play 100 bets with ${n} drops each`, onclick: play(k) }, vi ? `${n} giọt` : n === 1 ? '1 drop' : `${n} drops`))));
  show();
});
