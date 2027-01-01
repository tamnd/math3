Tales.start('silent-crank', (box, lang) => {
  const { el, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2b6cb0', RED = '#c2410c', GREEN = '#4d7c5a', GREY = '#8b887f';
  const T = (en, v) => vi ? v : en, CX = 190, CY = 176, R = 132;
  let hours = 12, wheel = 10, way = [0], bet = null, right = 0, played = 0; const tried = new Map();
  const at = (h, r) => { const a = 2 * Math.PI * h / hours; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; };
  const last = () => way[way.length - 1], over = () => way.length > 1 && (last() === 0 || last() === 1);
  const text = (x, y, s, c = INK, size = 17, anchor = 'middle', weight = 'normal') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': anchor, 'font-weight': weight }, s);
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': T('A lock with a clock face. The hand moves by the number of the wheel at each turn.', 'Ổ khóa có mặt đồng hồ. Mỗi lượt quay, kim nhích thêm số giờ ghi trên bánh răng.') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const reset = () => { way = [0]; bet = null; };
  const slider = (label, min, get, set) => { const out = el('output'), input = el('input', { type: 'range', min, step: 1, 'aria-label': label, oninput: () => { set(+input.value); reset(); draw(); } }); return { show(max) { input.max = max; input.value = get(); out.textContent = ' ' + get(); }, node: el('label', {}, label + ' ', input, out) }; };
  const sHours = slider(T('Hours of the lock', 'Số giờ của ổ khóa'), 5, () => hours, v => { hours = v; wheel = Math.min(wheel, v - 1); tried.clear(); });
  const sWheel = slider(T('Wheel', 'Bánh răng'), 1, () => wheel, v => { wheel = v; });
  const button = (s, f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, s);
  const yes = button(T('I bet it opens', 'Tôi cược là mở'), () => { bet = true; }), no = button(T('I bet it never opens', 'Tôi cược là không bao giờ mở'), () => { bet = false; });
  const crank = button('', () => {
    if (over()) { reset(); return; }
    way.push((last() + wheel) % hours);
    if (over()) { const open = last() === 1; played++; if (open === bet) right++; tried.set(wheel, open); }
  });
  function draw() {
    const kids = [el('circle', { cx: CX, cy: CY, r: R + 24, fill: '#fffdf6', stroke: INK, 'stroke-width': 3 })], open = over() && last() === 1;
    way.slice(1).forEach((h, i) => { const [x1, y1] = at(way[i], R - 26), [x2, y2] = at(h, R - 26); kids.push(el('line', { x1, y1, x2, y2, stroke: '#d9c79a', 'stroke-width': 3, 'stroke-linecap': 'round' })); });
    for (let h = 0; h < hours; h++) { const [x, y] = at(h, R), seen = way.includes(h); kids.push(el('circle', { cx: x, cy: y, r: 16, fill: h === 1 ? RED : seen ? BLUE : '#fff', stroke: h === 1 ? RED : BLUE, 'stroke-width': 1.5 }), text(x, y + 6, String(h), h === 1 || seen ? '#fff' : INK, 17, 'middle', 'bold')); }
    const [hx, hy] = at(last(), R - 24);
    kids.push(arrow(CX, CY, hx, hy, INK, 4), el('circle', { cx: CX, cy: CY, r: 7, fill: INK }));
    // the bolt: it is drawn back when the hand stands at 1
    kids.push(el('rect', { x: 372, y: 40, width: 96, height: 54, rx: 8, fill: '#ead9b5', stroke: INK, 'stroke-width': 2 }), el('rect', { x: open ? 384 : 440, y: 56, width: 72, height: 22, rx: 4, fill: open ? GREEN : GREY, stroke: INK, 'stroke-width': 1.5 }));
    kids.push(el('rect', { x: 528, y: 28, width: 16, height: 78, fill: '#6b4a2c' }), text(456, 134, open ? T('open', 'mở') : T('locked', 'khóa'), open ? GREEN : INK, 18, 'middle', 'bold'));
    kids.push(text(372, 180, T('Wheels tried on this lock', 'Bánh răng đã thử với khóa này'), INK, 17, 'start'));
    for (let w = 1; w < hours; w++) { const x = 388 + 40 * ((w - 1) % 6), y = 212 + 46 * Math.floor((w - 1) / 6), t = tried.get(w); kids.push(el('circle', { cx: x, cy: y, r: 16, fill: t === undefined ? '#fff' : t ? GREEN : GREY, stroke: w === wheel ? RED : INK, 'stroke-width': w === wheel ? 4 : 1.2 }), text(x, y + 6, String(w), t === undefined ? INK : '#fff', 16)); }
    kids.push(text(372, 304, T('green: opens, grey: never opens', 'xanh lá: mở, xám: không mở'), INK, 16, 'start'));
    svg.replaceChildren(...kids);
    sHours.show(12); sWheel.show(hours - 1);
    yes.setAttribute('aria-pressed', String(bet === true)); no.setAttribute('aria-pressed', String(bet === false));
    yes.disabled = no.disabled = way.length > 1; crank.disabled = bet === null;
    crank.textContent = over() ? T('Back to 0', 'Đưa kim về 0') : T('Turn the crank once', 'Quay một lượt');
    const n = way.length - 1, road = way.join(', ');
    let s;
    if (bet === null) s = T(`The lock has ${hours} hours, and each turn moves the hand by ${wheel}. Place your bet first.`, `Ổ khóa có ${hours} giờ, mỗi lượt quay kim nhích ${wheel} giờ. Hãy đặt cược trước đã.`);
    else if (!n) s = T('The bet stands. Now turn.', 'Đã đặt cược. Bây giờ thì quay.');
    else if (!over()) s = T(`Turns: ${n}. The hand was at ${road}.`, `Số lượt quay: ${n}. Kim đã qua ${road}.`);
    else {
      s = open ? T(`The hand was at ${road}. It stands at 1, and the lock opens. Turns: ${n}.`, `Kim đã qua ${road}. Kim chỉ số 1 và khóa mở. Số lượt quay: ${n}.`) : T(`The hand was at ${road}. It is back at 0 and will make the same round for ever. Turns: ${n}.`, `Kim đã qua ${road}. Kim về lại 0 và sẽ đi mãi vòng ấy. Số lượt quay: ${n}.`);
      s += (open === bet ? T(' You were right.', ' Bạn đoán đúng.') : T(' You lost this bet.', ' Lần này bạn đoán sai.')) + T(` Bets won so far: ${right} of ${played}.`, ` Tới giờ bạn đoán đúng ${right} trên ${played} lần.`);
    }
    say.textContent = s;
  }
  box.append(svg, say, el('div', { class: 'row' }, sHours.node, sWheel.node), el('div', { class: 'row' }, yes, no, crank)); draw();
});
