// The cupboard with a hundred shut doors: the drop goes one floor or one door, the child says the number, and then the door opens.
Tales.start('falling-drop', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', DARK = '#8a6238', GOAL = 64, STARTS = [26, 89, 41, 70, 8];
  const THINGS = vi
    ? { 1: 'Trong ngăn có một chiếc giày.', 2: 'Trong ngăn có cái thìa.', 3: 'Trong ngăn có một cái răng lược.', 12: 'Trong ngăn có chiếc giày còn lại.', 16: 'Euclid đang ngủ trong này. Khẽ thôi!', 27: 'Miếng bọt biển lại cau mặt.', 36: 'Ngăn này vẫn còn ướt.', 46: 'Ngăn này vẫn còn ướt.', 56: 'Ngăn này vẫn còn ướt.', 63: 'Ngăn này kêu: ơ, nhầm rồi!', 100: 'Trong ngăn có một mảnh vải, có ba góc.' }
    : { 1: 'A shoe lies in it.', 2: 'A spoon lies in it.', 3: 'One tooth of a comb lies in it.', 12: 'The other shoe lies in it.', 16: 'Euclid sleeps in it. Hush!', 27: 'The sponge is not pleased again.', 36: 'It is still a little wet.', 46: 'It is still a little wet.', 56: 'It is still a little wet.', 63: 'It sighs, because you did not want it.', 100: 'A piece of cloth with three corners lies in it.' };
  let turn = 0, at = STARTS[0], shut = false, seen = new Set([at]);
  const svg = el('svg', { viewBox: '0 0 640 720', role: 'img', 'aria-label': vi ? 'Chiếc tủ có một trăm cánh cửa. Giọt nước ngồi ở một ngăn. Cái bút nằm trong ngăn 64.' : 'The cupboard with a hundred doors. The drop sits in one box. The pen lies in box 64.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, size, words) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: INK }, String(words));
  function pen(x, y, k) {
    const g = el('g', { transform: `translate(${x} ${y}) scale(${k}) rotate(-18)`, stroke: INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
    g.append(el('path', { d: 'M-12 -9 H34 Q41 -9 41 0 Q41 9 34 9 H-12 Z', fill: '#3f78b5' }), el('path', { d: 'M-12 -9 L-22 -6 V6 L-12 9 Z', fill: INK }), el('path', { d: 'M-22 -6 L-40 0 L-22 6 Z', fill: '#f2c230' }), el('path', { d: 'M2 -9 V9 M8 -9 V9', stroke: '#f2c230', 'stroke-width': 3 }));
    return g;
  }
  function draw() {
    const kids = [pen(285, 38, 1), text(372, 50, 40, GOAL), el('rect', { x: 13, y: 73, width: 614, height: 634, rx: 6, fill: '#b98f5e', stroke: DARK, 'stroke-width': 2.5 })];
    for (let n = 1; n <= 100; n++) {
      const x = 20 + 60 * ((n - 1) % 10), y = 80 + 62 * Math.floor((n - 1) / 10), here = n === at, open = seen.has(n) && !(here && shut);
      kids.push(el('rect', { x: x + 2, y: y + 2, width: 56, height: 58, rx: 4, fill: here ? '#fbdc86' : open ? '#f0dcb8' : '#fffaf0', stroke: here ? INK : DARK, 'stroke-width': here ? 3 : 1.2 }));
      if (here) {
        const g = el('g', { transform: `translate(${x + 30} ${y + 41}) scale(.78)` });
        g.append(el('path', { d: 'M0 -25 Q17 -3 15 7 A15 13 0 0 1 -15 7 Q-17 -3 0 -25 Z', fill: '#8cc4e0', stroke: '#2f6f95', 'stroke-width': 2.4 }), el('circle', { cx: -5, cy: 4, r: 2, fill: INK }), el('circle', { cx: 5, cy: 4, r: 2, fill: INK }));
        kids.push(g, text(x + 30, y + 21, 21, shut ? '?' : n));
      } else if (open && n === GOAL) kids.push(pen(x + 30, y + 41, .55), text(x + 30, y + 23, 21, n));
      else if (open) kids.push(text(x + 30, y + 40, n === 100 ? 24 : 27, n));
      else kids.push(el('circle', { cx: x + 48, cy: y + 32, r: 2.6, fill: DARK }));
    }
    svg.replaceChildren(...kids);
  }
  const MOVES = {
    down: { by: 10, sign: '↓', label: vi ? 'Xuống một tầng' : 'One floor down', told: vi ? 'Giọt nước rơi xuống một tầng.' : 'The drop has fallen one floor.', stop: vi ? 'Dưới này hết ngăn rồi. Chỉ còn cái xô của giáo sư.' : 'There is no box below. There is only the bucket of the professor.', can: () => at <= 90 },
    up: { by: -10, sign: '↑', label: vi ? 'Lên một tầng' : 'One floor up', told: vi ? 'Giọt nước leo lên một tầng.' : 'The drop has climbed one floor.', stop: vi ? 'Trên này hết ngăn rồi. Chỉ còn mái nhà.' : 'There is no box above. There is only the roof.', can: () => at > 10 },
    left: { by: -1, sign: '←', label: vi ? 'Lùi một ngăn' : 'One door back', told: vi ? 'Giọt nước lùi một ngăn.' : 'The drop has gone one door back.', stop: vi ? 'Đây là ngăn đầu tiên. Trước ngăn này không còn ngăn nào.' : 'This is the first box. There is none before it.', can: () => at > 1 },
    right: { by: 1, sign: '→', label: vi ? 'Tiến một ngăn' : 'One door on', told: vi ? 'Giọt nước tiến một ngăn.' : 'The drop has gone one door on.', stop: vi ? 'Đây là ngăn cuối cùng.' : 'This is the last box.', can: () => at < 100 },
  };
  function move(m) {
    if (shut) return;
    if (!m.can()) { say.textContent = m.stop; return; }
    const from = at, around = Math.abs(m.by) === 1 && Math.floor((from - 1) / 10) !== Math.floor((from + m.by - 1) / 10);
    at += m.by; shut = true; show();
    say.textContent = (around ? (vi ? 'Hết hàng rồi! Giọt nước sang hàng khác. ' : 'Here is the wall! So the drop goes to another row. ') : m.told + ' ')
      + (vi ? `Lúc nãy ở ngăn ${from}. Bây giờ là ngăn số mấy? Nói số rồi hãy mở cửa.` : `It was in box ${from}. Which box is this? Say the number, and then open the door.`);
  }
  function open() {
    if (!shut) return;
    shut = false; seen.add(at); show();
    say.textContent = (vi ? `Ngăn ${at}. ` : `Box ${at}. `) + (at === GOAL ? (vi ? 'Cái bút đây rồi! Quyển sổ lại viết được rồi.' : 'Here is the pen! Now the book can write again.') : THINGS[at] || (vi ? 'Ngăn này trống.' : 'It is empty.'));
  }
  const button = (words, f) => el('button', { type: 'button', onclick: f, style: 'flex:1 1 40%;min-height:56px;font-size:1.05rem' }, words);
  const moves = ['down', 'up', 'left', 'right'].map(k => button(`${MOVES[k].sign} ${MOVES[k].label}`, () => move(MOVES[k])));
  const door = button(vi ? 'Mở cửa' : 'Open the door', open);
  const begin = () => { at = STARTS[turn]; shut = false; seen = new Set([at]); show(); say.textContent = vi ? `Giọt nước ở ngăn ${at}. Em đưa giọt nước đến chỗ cái bút, ở ngăn 64 nhé.` : `The drop is in box ${at}. Bring it to the pen in box 64.`; };
  const again = button(vi ? 'Bắt đầu từ ngăn khác' : 'Start in another box', () => { turn = (turn + 1) % STARTS.length; begin(); });
  function show() {
    moves.forEach(b => { b.style.opacity = shut ? .45 : 1; b.setAttribute('aria-disabled', shut); });
    door.style.opacity = shut ? 1 : .45; door.setAttribute('aria-disabled', !shut);
    draw();
  }
  box.append(svg, say, el('div', { class: 'row' }, ...moves), el('div', { class: 'row' }, door, again));
  begin();
});
