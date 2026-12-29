Tales.start('worst-spoke', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, rad = Math.PI / 180, R = 11, L = 84;
  // m: the sheet of mistakes in pages, row by row. The door allows seven pages for each spoke.
  const machines = [
    { m: [4, 4, 4, 4], name: T('William\'s second machine', 'Máy thứ hai của bác William'), why: T('Its worst spoke is wrong by 8. All its mistakes are on one line, so this sheet is a flat gate.', 'Căm tệ nhất của nó lệch 8. Mọi chỗ lệch nằm trên một đường thẳng, nên tờ giấy này là một cổng dẹt.') },
    { m: [6, 0, 0, 6], name: T('William\'s first machine', 'Máy thứ nhất của bác William'), why: T('Each spoke is wrong by 6, and none by more.', 'Căm nào cũng lệch 6, không căm nào hơn.') },
    { m: [4, 4, -4, 4], name: T('A machine with one minus sign', 'Một máy có đúng một dấu trừ'), why: T('Only one sign is different from the first sheet, and now each spoke is wrong by 5.66 and none by more. The four numbers have the same sizes. So the sizes alone do not tell you the worst spoke.', 'So với tờ đầu tiên chỉ khác một dấu, vậy mà bây giờ căm nào cũng lệch 5,66 và không căm nào hơn. Bốn con số vẫn lớn như cũ. Vậy chỉ nhìn độ lớn của các số thì chưa biết được căm tệ nhất.') },
    { m: [3, 1, 6, 3], name: T('A machine from the junk shop', 'Một máy mua ở hàng đồ cũ'), why: T('To the right it is wrong by 6.71, and up by 3.16, and both would pass. But near 25 degrees there is a spoke that is wrong by 7.41.', 'Sang phải nó lệch 6,71, lên trên lệch 3,16, cả hai đều lọt. Nhưng ở gần 25 độ có một căm lệch đến 7,41.') }];
  let g = 0, a = 0, seen = new Map();
  const svg = el('svg', { viewBox: '0 0 460 226', role: 'img', 'aria-label': T('On the left the spoke, on the right its mistake and a circle of seven pages', 'Bên trái là chiếc căm, bên phải là chỗ lệch của nó và vòng tròn bảy trang') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('span'), sheet = el('span');
  const input = el('input', { type: 'range', name: 'spoke', min: 0, max: 360, step: 1, value: 0, 'aria-label': T('Direction of the spoke', 'Hướng của căm'), oninput: () => { move(+input.value); } });
  const off = f => { const m = machines[g].m, c = Math.cos(f * rad), s = Math.sin(f * rad); return [m[0] * c + m[1] * s, m[2] * c + m[3] * s]; };
  function move(to) {
    for (let f = Math.min(a, to); f <= Math.max(a, to); f++) seen.set(f % 360, off(f));
    a = to; input.value = a; draw();
  }
  function grid(x0, cx, k) {
    const r = [el('rect', { x: x0, y: 8, width: 210, height: 210, rx: 6, fill: '#f4f0e4', stroke: '#d8d2c2' })];
    for (let i = -Math.floor(104 / k); i <= 104 / k; i++) r.push(el('path', { d: `M${cx + k * i} 8 V218 M${x0} ${113 - k * i} H${x0 + 210}`, stroke: i ? '#e0d9c6' : '#b9b19c', 'stroke-width': 1 }));
    return r;
  }
  function draw() {
    const c = Math.cos(a * rad), s = Math.sin(a * rad), q = off(a), n = Math.hypot(...q);
    const parts = [el('rect', { width: 460, height: 226, fill: '#fffdf7' }), ...grid(8, 113, 28), ...grid(242, 347, R)];
    parts.push(el('circle', { cx: 113, cy: 113, r: L, fill: 'none', stroke: '#b9b19c', 'stroke-width': 1.4 }));
    for (const p of seen.values()) parts.push(el('circle', { cx: 347 + R * p[0], cy: 113 - R * p[1], r: 2.6, fill: Math.hypot(...p) > 7 ? '#c2410c' : '#c79a2b' }));
    parts.push(el('circle', { cx: 347, cy: 113, r: 7 * R, fill: 'none', stroke: '#3b3a36', 'stroke-width': 2, 'stroke-dasharray': '7 6' }));
    parts.push(arrow(113, 113, 113 + L * c, 113 - L * s, '#1d4ed8', 5));
    if (n > .3) parts.push(arrow(347, 113, 347 + R * q[0], 113 - R * q[1], '#c2410c', 5));
    for (const x of [113, 347]) parts.push(el('circle', { cx: x, cy: 113, r: 4, fill: '#c79a2b', stroke: '#3b3a36' }));
    svg.replaceChildren(...parts);
    out.textContent = T(`The spoke points at ${num(a % 360, 0)}°. It is wrong by ${num(n, 2)} pages.`, `Căm chỉ hướng ${num(a % 360, 0)}°. Nó lệch ${num(n, 2)} trang.`);
  }
  const worst = () => Math.max(...Array.from({ length: 360 }, (_, f) => Math.hypot(...off(f))));
  const half = () => seen.size >= 180 || [...seen.values()].some(p => Math.hypot(...p) > 7);
  function answer(fits) {
    const good = worst() <= 7, m = machines[g];
    if (!half()) say.textContent = T('You have not asked enough spokes yet. The door asks all of them. Turn on, at least half-way round.', 'Bạn chưa hỏi đủ số căm. Cánh cửa thì hỏi tất cả. Hãy xoay tiếp, ít nhất là nửa vòng.');
    else if (fits === good) say.textContent = `${good ? T('Right, the bolts open.', 'Đúng, hai then mở.') : T('Right, it does not fit.', 'Đúng, nó không lắp được.')} ${m.why}`;
    else say.textContent = good ? T('Look again. Is there any point outside the dashed circle?', 'Nhìn lại xem. Có điểm nào nằm ngoài vòng nét đứt không?') : T('The bolts stop a finger\'s breadth too early. Look for the points outside the dashed circle.', 'Hai then dừng lại khi còn thiếu một ngón tay. Hãy tìm những điểm nằm ngoài vòng nét đứt.');
  }
  const button = (t, f, o = {}) => el('button', { type: 'button', onclick: f, ...o }, t), nudge = d => () => move(Math.max(0, Math.min(360, a + d)));
  function begin() {
    const m = machines[g].m, w = x => num(x, 0);
    seen = new Map(); a = 0; move(0);
    sheet.textContent = T(`The sheet: ${w(m[0])} ${w(m[1])} over ${w(m[2])} ${w(m[3])}.`, `Tờ giấy: hàng trên ${w(m[0])} ${w(m[1])}, hàng dưới ${w(m[2])} ${w(m[3])}.`);
    say.textContent = `${machines[g].name}. ${T('Does it fit?', 'Có lắp được không?')}`;
  }
  box.append(svg, el('div', { class: 'row' }, sheet), el('div', { class: 'row' }, out), el('div', { class: 'row' }, button('−', nudge(-5), { 'aria-label': T('Turn back by five degrees', 'Xoay lại năm độ') }), input, button('+', nudge(5), { 'aria-label': T('Turn on by five degrees', 'Xoay thêm năm độ') })), say,
    el('div', { class: 'row' }, button(T('It fits', 'Lắp được'), () => answer(true)), button(T('It does not fit', 'Không lắp được'), () => answer(false)), button(T('Next machine', 'Máy khác'), () => { g = (g + 1) % machines.length; begin(); })));
  begin();
});
