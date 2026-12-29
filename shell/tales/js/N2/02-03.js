Tales.start('keep-one-piece', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', CUT = '#a5533a', CUTS = 4, EARS = [100, 1000, 10000];
  // the three goats of sums.py: the place of sound k in a square from -1 to 1
  const blob = (k, x, y, r) => { const s = r * Math.sqrt(k * 0.7548777 % 1), a = 2 * Math.PI * (k * 0.5698403 % 1); return [x + s * Math.cos(a), y + s * Math.sin(a)]; };
  const GOATS = [
    { at: k => { if (k <= 60) return blob(k, .5, .5, .4); const j = (k - 60 + k % 2) / 2; return k % 2 ? [-.4 / j, -.53 / j] : [.67 - .27 / j, -.33 + .2 / j]; },
      end: ['Your crumb still gets holes. This goat crowds at two places, and both answers are right.', 'Mẩu của bạn vẫn có lỗ mới. Con dê này tụ ở hai nơi, và trả lời nơi nào cũng đúng.'] },
    { at: k => { if (k <= 60) return blob(k, .5, -.5, .4); if (k <= 600) return blob(k, -.75, .75, .2); const n = k - 600; return [-.36 + .3 / Math.sqrt(n) * Math.cos(n), .3 + .25 / Math.sqrt(n) * Math.sin(n)]; },
      end: ['Found. Sixty holes and then 540 holes meant nothing, because they were finished.', 'Tìm ra rồi. Sáu mươi lỗ, rồi 540 lỗ, đều chẳng nói lên điều gì, vì ở đó đã xong hẳn.'] },
    { at: k => [2 * (k * 0.7548777 % 1) - 1, 2 * (k * 0.5698403 % 1) - 1],
      end: ['This goat goes everywhere. Each piece goes on, so she crowds at each place of the cheese. That was the last goat.', 'Con dê này đi khắp nơi. Miếng nào cũng có lỗ mới, nên chỗ nào trên bánh cũng là chỗ tụ. Đó là con dê cuối cùng.'] }];
  let goat = 0, ear = 0, cut = 0, x = -1, y = -1, w = 2, done = false;
  const X = 104, Y = 10, W = 210;
  const svg = el('svg', { viewBox: '0 0 418 262', role: 'img', 'aria-label': t('A piece of cheese with holes, cut in four. Beside each quarter stands the number of its holes', 'Một miếng pho mát có lỗ, cắt làm tư. Bên mỗi phần có ghi số lỗ') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const word = (a, b, s, c, size) => el('text', { x: a, y: b, fill: c, 'font-size': size, 'text-anchor': 'middle', 'font-weight': 'bold' }, s);
  const NAMES = t(['Northwest', 'Northeast', 'Southwest', 'Southeast'], ['Tây bắc', 'Đông bắc', 'Tây nam', 'Đông nam']);
  const listen = button('', () => { ear += 1; say.textContent = t(`Now you have heard ${EARS[ear]} sounds. Compare the numbers with the ones before.`, `Bây giờ bạn đã nghe ${EARS[ear]} tiếng chuông. Hãy so các con số với lúc trước.`); draw(); });
  const keep = NAMES.map((n, q) => button(n, () => choose(q)));
  const next = button(t('Next goat', 'Con dê tiếp theo'), () => { goat += 1; begin(); });
  function holes(n) {
    const f = GOATS[goat].at, c = [0, 0, 0, 0], p = [];
    for (let k = 1; k <= n; k += 1) { const [a, b] = f(k); if (a < x || b < y || a >= x + w || b >= y + w) continue; c[(b < y + w / 2 ? 2 : 0) + (a >= x + w / 2 ? 1 : 0)] += 1; p.push([a, b]); }
    return { c, p };
  }
  function draw() {
    const { c, p } = holes(EARS[ear]), old = ear ? holes(EARS[ear - 1]).c : null;
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 418, height: 262, fill: '#fffdf8' }), el('rect', { x: X, y: Y, width: W, height: W, fill: '#f7dd8a', stroke: '#c98a2b', 'stroke-width': cut ? 1.5 : 5 }));
    // at most 1500 holes are drawn, the counts are for all of them
    const step = Math.ceil(p.length / 1500), r = p.length > 400 ? 1.5 : 2.6;
    p.forEach(([a, b], i) => { if (i % step === 0) svg.append(el('circle', { cx: X + (a - x) / w * W, cy: Y + W - (b - y) / w * W, r, fill: INK })); });
    if (!done) svg.append(el('line', { x1: X + W / 2, y1: Y, x2: X + W / 2, y2: Y + W, stroke: CUT, 'stroke-width': 2.5 }), el('line', { x1: X, y1: Y + W / 2, x2: X + W, y2: Y + W / 2, stroke: CUT, 'stroke-width': 2.5 }));
    if (!done) c.forEach((n, q) => { const a = q % 2 ? 366 : 52, b = q < 2 ? 66 : 172; svg.append(word(a, b, String(n), RED, 22)); if (old) svg.append(word(a, b + 20, t('before: ', 'trước: ') + old[q], '#77736a', 12)); });
    svg.append(word(209, 248, done ? t('your crumb', 'mẩu của bạn') : t(`${EARS[ear]} sounds, cut ${cut + 1} of ${CUTS}`, `${EARS[ear]} tiếng, nhát cắt ${cut + 1} trên ${CUTS}`), done ? GREEN : INK, 14));
    listen.textContent = ear < 2 ? t(`Listen until ${EARS[ear + 1]}`, `Nghe đến ${EARS[ear + 1]}`) : '';
    listen.style.display = ear < 2 && !done ? '' : 'none';
    keep.forEach(b => { b.style.display = done ? 'none' : ''; });
    next.style.display = done && goat < 2 ? '' : 'none';
  }
  // a piece goes on if it still gets a hole after the first 10000 sounds
  function goesOn(a, b, s) { const f = GOATS[goat].at; for (let k = 10001; k <= 20000; k += 1) { const [u, v] = f(k); if (u >= a && v >= b && u < a + s && v < b + s) return true; } return false; }
  function choose(q) {
    const h = w / 2, a = x + (q % 2 ? h : 0), b = y + (q < 2 ? h : 0);
    if (!goesOn(a, b, h)) { say.textContent = t(`${NAMES[q]}: there it is finished. After some sound she never rings there again. Choose another piece.`, `${NAMES[q]}: ở đó đã xong hẳn. Sau một tiếng nào đó nó không bao giờ rung ở đấy nữa. Hãy chọn miếng khác.`); return; }
    x = a; y = b; w = h; cut += 1; done = cut === CUTS;
    say.textContent = done ? t(...GOATS[goat].end) : t('Good, there it goes on. The other three are eaten. Cut again.', 'Tốt, ở đó vẫn còn lỗ mới. Ba miếng kia ăn hết rồi. Cắt tiếp.');
    draw();
  }
  function begin() { ear = 0; cut = 0; x = -1; y = -1; w = 2; done = false; say.textContent = t(`Goat ${goat + 1} of 3. Which piece never gets finished? Listen on, or choose.`, `Con dê ${goat + 1} trên 3. Miếng nào không bao giờ xong? Nghe tiếp, hoặc chọn luôn.`); draw(); }
  box.append(svg, say, el('div', { class: 'row' }, listen, ...keep, next, button(t('Start again', 'Chơi lại từ đầu'), () => { goat = 0; begin(); })));
  begin();
});
