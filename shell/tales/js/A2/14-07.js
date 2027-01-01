// The play of the workshop: six loads, an engine that keeps three digits, and a lift for 1200 kilograms.
Tales.start('load-order', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', SAND = '#efe3c8', BRASS = '#e3cf9c';
  const LOADS = [1170, 14, 14, 4, 4, 4], LIMIT = 1200;
  // three digits: below 1000 every whole number, from 1000 on only the tens, and a five goes up
  const fl = x => { let u = 1; while (x >= 1000 * u) u *= 10; return Math.floor(x / u + 0.5) * u; };
  let order = [], seen = [], tries = [];
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Sáu món hàng, sàn thang máy và ô kính của cỗ máy' : 'Six loads, the platform of the lift and the window of the engine' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), log = el('p', {});
  const text = (x, y, s, size = 18, fill = INK, bold = 400) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': bold, fill }, s);
  function load(i, x, floor) {
    const w = LOADS[i] > 100 ? 66 : LOADS[i] > 10 ? 48 : 38;
    const shape = LOADS[i] > 100
      ? el('circle', { cx: x, cy: floor - 33, r: 32, fill: '#d9dde2', stroke: INK, 'stroke-width': 3 })
      : el('rect', { x: x - w / 2, y: floor - w, width: w, height: w, rx: 3, fill: SAND, stroke: INK, 'stroke-width': 2 });
    return [shape, text(x, floor - w / 2 + 6, LOADS[i], 17, INK, 700)];
  }
  const buttons = LOADS.map((w, i) => el('button', { type: 'button', 'aria-label': vi ? `Cho món ${w} ki-lô-gam lên thang` : `Put the load of ${w} kilograms on the lift`, onclick: () => add(i) }, String(w)));
  function add(i) {
    if (order.includes(i)) return;
    order.push(i);
    seen.push(fl((seen.at(-1) || 0) + LOADS[i]));
    if (order.length === 6) tries.push(order.map(k => LOADS[k]).join(vi ? '; ' : ', ') + ' → ' + seen[5]);
    show();
  }
  function show() {
    const full = order.length === 6, shown = seen.at(-1) || 0, kids = [], place = [60, 134, 192, 244, 290, 336];
    kids.push(el('line', { x1: 15, x2: 370, y1: 110, y2: 110, stroke: INK, 'stroke-width': 2 }), text(190, 24, vi ? 'chờ bên ngoài' : 'waiting outside', 16));
    LOADS.forEach((_, i) => { if (!order.includes(i)) kids.push(...load(i, place[i], 110)); });
    kids.push(el('rect', { x: 15, y: 160, width: 355, height: 104, fill: 'none', stroke: INK, 'stroke-width': 2 }), el('line', { x1: 15, x2: 370, y1: 264, y2: 264, stroke: INK, 'stroke-width': 6 }), text(190, 290, vi ? 'trên sàn thang' : 'on the lift', 16));
    order.forEach(i => kids.push(...load(i, place[i], 261)));
    kids.push(
      el('rect', { x: 410, y: 40, width: 210, height: 220, rx: 10, fill: BRASS, stroke: INK, 'stroke-width': 2 }),
      text(515, 72, vi ? 'ô kính' : 'the window', 18),
      el('rect', { x: 435, y: 88, width: 160, height: 66, rx: 6, fill: '#fff', stroke: INK, 'stroke-width': 2 }),
      text(515, 133, shown, 36, INK, 700),
      text(515, 186, vi ? 'thang chở được 1200' : 'the lift carries 1200', 16));
    if (full) kids.push(text(515, 222, shown <= LIMIT ? (vi ? 'Kính coong!' : 'The bell rings') : (vi ? 'Chuông im' : 'No bell'), 20, shown <= LIMIT ? RED : GREEN, 700));
    svg.replaceChildren(...kids);
    buttons.forEach((b, i) => { b.disabled = order.includes(i); });
    if (!order.length) say.textContent = vi ? 'Hãy đoán trước, rồi bấm từng món theo thứ tự bạn chọn.' : 'Guess first. Then press the loads one after the other, in the order that you like.';
    else if (!full) say.textContent = vi ? `Đã lên thang: ${order.length} trên 6 món. Ô kính hiện ${shown}.` : `On the lift: ${order.length} of 6 loads. The window shows ${shown}.`;
    else say.textContent = shown <= LIMIT
      ? (vi ? `Ô kính hiện ${shown}, nên bác Gilmirk rung chuông. Thang không nhúc nhích. Có thứ tự nào làm máy nhận ra không?` : `The window shows ${shown}, so Gilmirk rings the bell. The lift does not move. Is there an order in which the engine notices it?`)
      : (vi ? `Ô kính hiện ${shown}, và lần này chuông im. Điều gì trong thứ tự này đã làm nên chuyện?` : `The window shows ${shown}, and this time there is no bell. What in this order has made the difference?`);
    log.textContent = tries.length ? (vi ? 'Đã thử: ' : 'Tried so far: ') + tries.slice(-4).join(' | ') : '';
  }
  box.append(svg, say, el('div', { class: 'row' }, ...buttons, el('button', { type: 'button', onclick: () => { order = []; seen = []; show(); } }, vi ? 'Dỡ hết xuống' : 'Unload')), log);
  show();
});
