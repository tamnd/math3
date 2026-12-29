Tales.start('long-and-short', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', DARK = '#33302b';
  const ORDERS = [13, 45, 100, 200, 3233];
  const value = d => d.reduce((n, x) => 2 * n + x, 0), places = n => n.toString(2).length;
  const EXTRA = {
    13: T('Whoever begins at the wrong end reads 11.', 'Ai đọc từ đầu sai thì được 11.'),
    45: T('This one is the same from both ends. Here one may stand where one likes.', 'Số này đọc từ đầu nào cũng như nhau. Lần này đứng đâu cũng được.'),
    100: T('Remember this row. The next number is twice as big.', 'Hãy nhớ hàng này. Số tiếp theo lớn gấp đôi.'),
    200: T('It is the row for 100, with one short notch more at the gate. One notch more, and everything has doubled.', 'Đó là hàng của số 100, thêm một vạch ngắn sát cổng. Thêm một vạch, và mọi thứ gấp đôi.'),
    3233: T('That is the row on the old wall. All five numbers are cut, and the chisel is blunt.', 'Đó chính là hàng vạch trên tường cũ. Cả năm số đã khắc xong, và cái đục cũng cùn rồi.'),
  };
  let at = 0, d, cur, wrong = 0, solved = false, worth = false, note = '';
  const svg = el('svg', { viewBox: '0 0 420 260', role: 'group', tabindex: '0' }), tools = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (name, f) => el('button', { type: 'button', onclick: f }, name);
  const txt = (x, y, s, size, fill = INK) => { const e = el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill }); e.textContent = s; return e; };
  function start() { d = Array(places(ORDERS[at])).fill(0); cur = d.length - 1; wrong = 0; solved = false; note = ''; draw(); }
  function draw() {
    const m = d.length, w = Math.min(64, 346 / m), x0 = 356 - m * w, parts = [];
    parts.push(el('rect', { x: 0, y: 0, width: 420, height: 260, fill: '#c9c4b7' }), el('path', { d: 'M0 62 H420 M0 212 H420', stroke: '#aaa497', 'stroke-width': 2 }));
    parts.push(el('rect', { x: 364, y: 14, width: 46, height: 246, rx: 3, fill: '#a9a498', stroke: INK, 'stroke-width': 2 }), txt(180, 46, ORDERS[at], 32, RED));
    d.forEach((x, k) => {
      const c = x0 + (k + .5) * w, p = m - 1 - k;
      if (k === cur && !solved) parts.push(el('rect', { x: c - w / 2 + 1, y: 72, width: w - 2, height: 132, rx: 5, fill: '#ddd8cb' }));
      parts.push(el('path', { d: `M${c} 84 V${x ? 188 : 116}`, stroke: DARK, 'stroke-width': Math.min(12, w * .34), 'stroke-linecap': 'round' }));
      if (worth) parts.push(txt(c, 240, 2 ** p, m > 9 ? 12.5 : 16, x ? INK : '#6f6a5d'));
      else if (p < 4) for (let i = 0; i < 2 ** p; i++) parts.push(el('circle', { cx: c + (i % 4 - (Math.min(2 ** p, 4) - 1) / 2) * 6.4, cy: 226 + (i >> 2) * 8, r: 2.4, fill: DARK }));
      parts.push(el('rect', { x: c - w / 2, y: 66, width: w, height: 190, fill: 'transparent', style: solved ? '' : 'cursor:pointer', onclick: () => flip(k) }));
    });
    svg.replaceChildren(...parts);
    const row = d.map(x => x ? T('long', 'dài') : T('short', 'ngắn')).join(', ');
    const here = T(`Number ${at + 1} of ${ORDERS.length}: ${ORDERS[at]}. The gate is on the right.`, `Số thứ ${at + 1} trên ${ORDERS.length}: ${ORDERS[at]}. Cổng ở bên phải.`);
    svg.setAttribute('aria-label', `${here} ${T('The row', 'Hàng vạch')}: ${row}. ${T('You are at the place worth', 'Bạn đang ở chỗ có giá trị')} ${2 ** (d.length - 1 - cur)}.`);
    say.textContent = note ? `${note} ${solved ? '' : here}`.trim() : here;
    if (solved && at === ORDERS.length - 1) tools.replaceChildren(btn(T('Begin again', 'Chơi lại'), () => { at = 0; worth = false; start(); }));
    else if (solved) tools.replaceChildren(btn(T('Next number', 'Số sau'), () => { at++; start(); }));
    else tools.replaceChildren(btn(T('Read the row', 'Đọc hàng vạch'), check), btn(worth ? T('Only the dots', 'Chỉ để dấu chấm') : T('What is each place worth?', 'Mỗi chỗ đáng giá mấy?'), () => { worth = !worth; draw(); }), btn(T('All short', 'Ngắn hết'), start));
  }
  function flip(k) { if (solved) return; cur = k; d[k] = 1 - d[k]; note = ''; draw(); }
  function check() {
    if (solved) return;
    const n = ORDERS[at], v = value(d), back = value([...d].reverse());
    if (v === n) { solved = true; note = `${d.map((x, k) => x ? 2 ** (d.length - 1 - k) : 0).filter(Boolean).join(' + ')} = ${n}. ${EXTRA[n]}`; }
    else if (back === n) note = T(`From the left end one would read ${n}. But the dots are at the gate, and from there it is ${v}. You are standing at the wrong end.`, `Đọc từ đầu bên trái thì được ${n}. Nhưng dấu chấm ở phía cổng, và đọc từ đó thì được ${v}. Bạn đang đứng nhầm đầu.`);
    else {
      wrong++;
      note = v < n ? T(`The row says ${v}. That is ${n - v} too few.`, `Hàng vạch này là ${v}. Còn thiếu ${n - v}.`) : T(`The row says ${v}. That is ${v - n} too many.`, `Hàng vạch này là ${v}. Thừa ${v - n}.`);
      if (wrong > 1) note += n % 2 ? T(` Begin at the gate: ${n} divided by 2 leaves one, so the last notch is long. Go on with ${(n - 1) / 2}.`, ` Hãy bắt đầu từ cổng: ${n} chia 2 dư một, nên vạch cuối là dài. Làm tiếp với ${(n - 1) / 2}.`) : T(` Begin at the gate: ${n} divided by 2 leaves nothing, so the last notch is short. Go on with ${n / 2}.`, ` Hãy bắt đầu từ cổng: ${n} chia 2 không dư, nên vạch cuối là ngắn. Làm tiếp với ${n / 2}.`);
    }
    draw();
  }
  svg.addEventListener('keydown', e => {
    if (solved) return;
    const f = { ArrowLeft: () => { cur = Math.max(0, cur - 1); draw(); }, ArrowRight: () => { cur = Math.min(d.length - 1, cur + 1); draw(); }, ' ': () => flip(cur), Enter: check }[e.key];
    if (!f) return;
    f(); e.preventDefault();
  });
  box.append(svg, say, tools);
  start();
});
