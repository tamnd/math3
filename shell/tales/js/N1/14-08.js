Tales.start('late-place', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1f6fb2', RED = '#c2410c', PALE = '#eae4d4', GREEN = '#dcead9';
  // each board: name, height on day n, plan, ends, the place where Alice looks on day n, and the days that are good
  const BOARDS = [
    { name: vi ? 'vách đá' : 'cliff', f: (n, x) => x ** n, plan: x => x < 1 ? 0 : 1, a: 0, b: 1, late: n => .5 ** (1 / n), good: () => false },
    { name: vi ? 'hẻm núi' : 'gorge', f: (n, x) => Math.sqrt(x * x + 1 / n ** 2), plan: Math.abs, a: -1, b: 1, late: () => 0, good: n => n > 10 },
    { name: vi ? 'chuột chũi' : 'mole', f: (n, x) => n * x / (1 + n * n * x * x), plan: () => 0, a: 0, b: 1, late: n => 1 / n, good: () => false },
    { name: vi ? 'ván ngắn' : 'short board', f: (n, x) => x ** n, plan: () => 0, a: 0, b: .9, late: () => .9, good: n => n > 21 },
  ];
  const DAYS = [1, 10, 100, 1000], TOP = 1.5, big = n => n === 1000 && !vi ? '1,000' : String(n);
  const short = (x, d) => { const s = num(x, d); return /[.,]/.test(s) ? s.replace(/0+$/, '').replace(/[.,]$/, '') : s; };
  let board = 0, day = 10, looked = false; const tried = BOARDS.map(() => new Set());
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Một tấm ván: bản vẽ, dải trải 0,1 mét về mỗi phía của bản vẽ, và mô hình của ngày đã chọn.' : 'One board: the plan, a strip that reaches 0.1 metre up and down from the plan, and the model of the chosen day.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 16, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const path = (pts, c, w, more = {}) => el('path', { d: 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L'), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...more });
  const press = act => () => { act(); draw(); };
  const boards = BOARDS.map((b, i) => el('button', { type: 'button', onclick: press(() => { board = i; looked = false; }) }, b.name));
  const days = DAYS.map(n => el('button', { type: 'button', onclick: press(() => { day = n; looked = false; }) }, (vi ? 'ngày ' : 'day ') + big(n)));
  const look = el('button', { type: 'button', onclick: press(() => { looked = true; tried[board].add(day); }) }, vi ? 'Cho Alice đi tìm' : 'Let Alice look');
  function draw() {
    const s = BOARDS[board], kids = [], X = x => 60 + 420 * (x - s.a) / (s.b - s.a), Y = y => 300 - 240 * (y + .1) / (TOP + .1);
    // more points near the places where something happens
    const xs = []; for (let k = 0; k <= 400; k++) { const t = k / 400; xs.push(s.a + (s.b - s.a) * t); if (board === 0) xs.push(1 - (1 - t) ** 4); if (board === 2) xs.push(t ** 4); if (board === 1) xs.push((2 * t - 1) ** 3); }
    xs.sort((p, q) => p - q);
    const inner = xs.filter(x => board !== 0 || x < 1), strip = [...inner.map(x => [X(x), Y(s.plan(x) + .1)]), ...inner.slice().reverse().map(x => [X(x), Y(s.plan(x) - .1)])];
    kids.push(path(strip, 'none', 0, { fill: GREEN }));
    for (const v of [0, .5, 1, 1.5]) kids.push(line(60, Y(v), 480, Y(v), PALE, 1.4), text(48, Y(v) + 5, num(v, v % 1 ? 1 : 0), INK, 15, 'end'));
    for (const v of [s.a, (s.a + s.b) / 2, s.b]) kids.push(text(X(v), 326, short(v, 2), INK, 15));
    kids.push(text(270, 345, vi ? 'vị trí x (m)' : 'place x (m)', INK, 15), text(12, 22, vi ? 'độ cao (m)' : 'height (m)', INK, 16, 'start'));
    kids.push(path(inner.map(x => [X(x), Y(s.plan(x))]), INK, 2.5, { 'stroke-dasharray': '7 6' }));
    if (board === 0) kids.push(el('circle', { cx: X(1), cy: Y(1), r: 6, fill: INK }), el('circle', { cx: X(1), cy: Y(0), r: 6, fill: '#fff', stroke: INK, 'stroke-width': 2.5 }));
    kids.push(path(xs.map(x => [X(x), Y(s.f(day, x))]), BLUE, 4));
    [[BLUE, vi ? 'mô hình' : 'the model', ''], [INK, vi ? 'bản vẽ' : 'the plan', '7 6']].forEach(([c, w, dash], i) => kids.push(line(500, 90 + 26 * i, 526, 90 + 26 * i, c, 3.5, dash ? { 'stroke-dasharray': dash } : {}), text(534, 95 + 26 * i, w, INK, 15, 'start')));
    kids.push(el('rect', { x: 500, y: 134, width: 26, height: 16, fill: GREEN }), text(534, 147, vi ? 'dưới 0,1 m' : 'below 0.1 m', INK, 15, 'start'));
    const name = `${s.name[0].toUpperCase()}${s.name.slice(1)}`;
    let words = vi ? `${name}, ngày ${big(day)}. Bạn đoán xem: từ ngày này trở đi, khe hở có dưới 0,1 mét ở mọi chỗ không?` : `${name}, day ${big(day)}. What do you think: is the gap below 0.1 metre everywhere from this day on?`;
    if (looked) {
      const x = s.late(day), h = s.f(day, x), g = Math.abs(h - s.plan(x)), ok = s.good(day);
      kids.push(line(X(x), Y(s.plan(x)), X(x), Y(h), RED, 4), el('circle', { cx: X(x), cy: Y(h), r: 8, fill: RED, stroke: '#fff', 'stroke-width': 1.5 }));
      const where = short(x, 5), size = g < .00001 ? (vi ? 'gần như 0' : 'almost 0') : (vi ? short(g, g < .001 ? 5 : 3) + ' mét' : short(g, g < .001 ? 5 : 3) + ' metre');
      words = vi ? `Alice nhìn vào chỗ x = ${where}. Khe hở ở đó: ${size}. ` : `Alice looks at the place x = ${where}. The gap there is ${size}. `;
      if (ok) words += vi ? 'Không chỗ nào tệ hơn, và về sau khe hở chỉ hẹp lại. Ngày này được.' : 'No place is worse, and later the gap only shrinks. This day is good.';
      else if (day < 1000) words += (board === 1 && day === 10 ? (vi ? 'Đúng bằng 0,1, mà cần phải dưới 0,1. ' : 'That is exactly 0.1, and less than 0.1 was asked for. ') : '') + (vi ? 'Ngày này bị loại. Thử ngày muộn hơn nhé?' : 'This day is lost. Try a later one?');
      else words += vi ? 'Ngày 1000 cũng bị loại. Ngày có muộn hơn nữa thì Alice chỉ việc đổi chỗ.' : 'Even day 1,000 is lost. If you name a later one, Alice only has to change her place.';
      if (BOARDS.every((b, i) => b.good(1000) ? [...tried[i]].some(b.good) : tried[i].has(1000))) words += vi ? ' Bốn tấm ván đã xong: hẻm núi và ván ngắn có ngày chung, hai tấm kia thì không.' : ' All four boards are done: the gorge and the short board have a common day, the other two have none.';
    }
    svg.replaceChildren(...kids); say.textContent = words;
    boards.forEach((b, i) => b.setAttribute('aria-pressed', String(i === board)));
    days.forEach((b, i) => b.setAttribute('aria-pressed', String(DAYS[i] === day)));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...boards), el('div', { class: 'row' }, ...days), el('div', { class: 'row' }, look)); draw();
});
