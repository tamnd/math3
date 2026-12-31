Tales.start('one-fault', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BRASS = '#b58b45', WARM = '#c2560c';
  const NAMES = ['A', 'B', 'C', 'D'], COLOURS = ['#c9604f', '#7da58a', '#7d9cc4', '#cdb48f'];
  let coats = 3, hooks = 3, place = [0, 0, 2, 1], moves = 0;
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Một thanh treo với những cái móc có số và những chiếc áo mang chữ cái' : 'A rail with numbered hooks and coats with letters' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, c = INK, size = 18) => el('text', { x, y, fill: c, 'font-size': size, 'font-weight': 'bold', 'text-anchor': 'middle' }, s);
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  // each coat has a button, and the button moves it to the next hook
  const pick = NAMES.map((name, i) => el('button', { type: 'button', onclick: () => { place[i] = (place[i] + 1) % hooks; moves += 1; draw(); } }));
  const hook = el('button', { type: 'button', onclick: () => { hooks = 7 - hooks; place = place.map(p => Math.min(p, hooks - 1)); draw(); } });
  const coat = el('button', { type: 'button', onclick: () => { coats = 7 - coats; draw(); } });
  function garment(x, y, i) {
    const shape = [[-6, 0], [-24, 9], [-33, 56], [-22, 59], [-17, 28], [-20, 84], [20, 84], [17, 28], [22, 59], [33, 56], [24, 9], [6, 0], [0, 7]];
    return el('g', {}, el('polygon', { points: shape.map(([a, b]) => `${x + 1.2 * a},${y + 1.2 * b}`).join(' '), fill: COLOURS[i], stroke: INK, 'stroke-width': 1.6 }),
      el('rect', { x: x - 15, y: y + 36, width: 30, height: 28, rx: 4, fill: '#fff', stroke: INK }), text(x, y + 57, NAMES[i]));
  }
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (vi ? ' và ' : ' and ') + a[a.length - 1];
  function draw() {
    const kids = [line(40, 66, 600, 66, BRASS, 8)], shared = [], empty = [];
    for (let h = 0; h < hooks; h++) {
      const x = 40 + 560 * (h + .5) / hooks, here = NAMES.map((_, i) => i).slice(0, coats).filter(i => place[i] === h);
      const bad = here.length !== 1, word = here.length > 1 ? (vi ? 'móc chung' : 'shared') : (vi ? 'móc trống' : 'empty');
      if (here.length > 1) shared.push(h + 1);
      if (!here.length) empty.push(h + 1);
      kids.push(el('path', { d: `M${x} 66v14a7 7 0 1 0 8 8`, fill: 'none', stroke: '#9a9a96', 'stroke-width': 3.5 }), text(x, 44, String(h + 1), INK, 20));
      const step = here.length === 4 ? 17 : here.length === 3 ? 24 : 34;
      here.forEach((i, k) => kids.push(garment(x + step * (k - (here.length - 1) / 2), 88 + 30 * k, i)));
      if (bad) kids.push(text(x, 322, word, WARM, 17));
    }
    svg.replaceChildren(...kids);
    pick.forEach((b, i) => { b.hidden = i >= coats; b.textContent = vi ? `Chuyển áo ${NAMES[i]}` : `Move coat ${NAMES[i]}`; });
    hook.textContent = hooks === 3 ? (vi ? 'Thêm móc thứ tư' : 'Add a fourth hook') : (vi ? 'Bỏ móc thứ tư' : 'Take the fourth hook away');
    coat.textContent = coats === 3 ? (vi ? 'Thêm áo thứ tư' : 'Add a fourth coat') : (vi ? 'Bỏ áo thứ tư' : 'Take the fourth coat away');
    const s = shared.length > 0, e = empty.length > 0;
    let words = vi ? `Móc chung: ${s ? list(shared) : 'không có'}. Móc trống: ${e ? list(empty) : 'không có'}. ` : `Shared hooks: ${s ? list(shared) : 'none'}. Empty hooks: ${e ? list(empty) : 'none'}. `;
    if (s && e) words += vi ? 'Cả hai lỗi cùng có mặt.' : 'Both faults are there.';
    else if (!s && !e) words += vi ? 'Không có lỗi nào.' : 'There is no fault at all.';
    else words += vi ? 'Đúng một lỗi! Số áo và số móc bây giờ không bằng nhau.' : 'Exactly one fault! The numbers of coats and hooks are different now.';
    if (coats === 3 && hooks === 3 && moves >= 8) words += vi ? ' Bạn đã thử nhiều lần. Hãy thêm một cái móc hoặc một chiếc áo.' : ' You have tried many times. Add a hook or a coat.';
    say.textContent = words;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...pick), el('div', { class: 'row' }, hook, coat)); draw();
});
