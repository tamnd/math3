Tales.start('basket-rules', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', IRON = '#3d4147', REED = '#c79a3a', PALE = '#e5dfcd', MOST = 5, ROWS = 32;
  const T = vi ? {
    label: 'Những chỗ một buổi tối có thể dừng, theo số giỏ đã xếp và điểm.', n: 'số giỏ đã xếp', score: 'điểm', iron: 'đai sắt +3', reed: 'giỏ mây -3',
    rules: ['xếp đủ năm giỏ', 'dừng sau giỏ đai sắt đầu tiên', 'dừng khi điểm trên 0', 'dừng khi điểm dưới 0'], peek: 'Xem trước đồng xu: thấy giỏ mây thì dừng', count: 'Đếm cả 32 dãy',
    place: (n, s, on) => `số giỏ ${n}, điểm ${s}: ${on ? 'dừng' : 'đi tiếp'}`, ask: k => `Số chỗ dừng: ${k}. Bấm vào một vòng tròn để đổi. Điểm trung bình sẽ trên 0, dưới 0 hay bằng 0? Nói to đi đã, rồi hãy đếm.`,
    peeking: ' Trước mỗi giỏ, hai bạn xem đồng xu trước.', out: (n, up, m) => `Số giỏ trung bình: ${n}. ${up} trong 32 dãy có điểm trên 0. Điểm trung bình là ${m}.`, tried: k => ` Bạn đã đếm ${k} quy tắc không xem trước, quy tắc nào cũng ra 0.`,
  } : {
    label: 'The places at which an evening can stop, by the number of baskets filled and the score.', n: 'baskets filled', score: 'score', iron: 'iron +3', reed: 'wicker -3',
    rules: ['take all five', 'stop after the first iron one', 'stop when above 0', 'stop when below 0'], peek: 'Look at the coin first: stop before wicker', count: 'Count all 32 rows',
    place: (n, s, on) => `baskets ${n}, score ${s}: ${on ? 'stop' : 'go on'}`, ask: k => `Places for a stop: ${k}. Press a circle to change it. Will the mean score be above 0, below 0, or 0? Say it aloud, and then count.`,
    peeking: ' Before each basket they look at the coin first.', out: (n, up, m) => `Baskets on average: ${n}. ${up} of the 32 rows have a score above 0. The mean score is ${m}.`, tried: k => ` You have counted ${k} rules that do not peek, and each gave 0.`,
  };
  const round = x => num(x, Number.isInteger(x) ? 0 : 2);
  const score = (n, i) => 6 * i - 3 * n, key = (n, i) => `${n}-${i}`, show = s => s > 0 ? `+${s}` : num(s, 0);
  const PRESET = [() => false, (n, i) => i > 0, (n, i) => score(n, i) > 0, (n, i) => score(n, i) < 0];
  let stops = new Set(), peek = false, counted = false; const tried = new Set();
  const set = rule => { stops = new Set(); for (let n = 0; n < MOST; n++) for (let i = 0; i <= n; i++) if (rule(n, i)) stops.add(key(n, i)); };
  // the 32 rows are followed one by one, and each ends at some place
  function count() {
    const ends = new Map(); let n = 0, sum = 0, up = 0;
    for (let row = 0; row < ROWS; row++) {
      let k = 0, i = 0;
      while (k < MOST && !stops.has(key(k, i))) { const iron = row >> k & 1; if (peek && !iron) break; i += iron; k++; }
      ends.set(key(k, i), (ends.get(key(k, i)) || 0) + 1); n += k; sum += score(k, i); up += score(k, i) > 0;
    }
    return { ends, n: n / ROWS, mean: sum / ROWS, up };
  }
  const svg = el('svg', { viewBox: '0 0 640 360', role: 'group', 'aria-label': T.label }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = n => 84 + 100 * n, Y = s => 172 - 8.8 * s;
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w });
  const text = (x, y, s, c = INK, size = 15, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a, 'pointer-events': 'none' }, String(s));
  const turn = k => { stops.has(k) ? stops.delete(k) : stops.add(k); counted = false; draw(k); };
  const rules = T.rules.map((s, k) => el('button', { type: 'button', onclick: () => { set(PRESET[k]); counted = false; draw(); } }, s));
  const look = el('button', { type: 'button', onclick: () => { peek = !peek; counted = false; draw(); } }, T.peek);
  const go = el('button', { type: 'button', onclick: () => { counted = true; if (!peek) tried.add([...count().ends.keys()].sort().join()); draw(); } }, T.count);
  function draw(focus) {
    const kids = [text(10, 16, T.score, INK, 15, 'start'), line(X(0), Y(0), X(MOST) + 30, Y(0), PALE, 3)], res = counted ? count() : null; let back = null;
    for (let s = -15; s <= 15; s += 3) kids.push(text(48, Y(s) + 5, show(s), INK, 14, 'end'));
    for (let n = 0; n < MOST; n++) for (let i = 0; i <= n; i++) kids.push(line(X(n), Y(score(n, i)), X(n + 1), Y(score(n, i) + 3), IRON, 2.4), line(X(n), Y(score(n, i)), X(n + 1), Y(score(n, i) - 3), REED, 2.4));
    for (let n = 0; n <= MOST; n++) {
      kids.push(text(X(n), 337, n));
      for (let i = 0; i <= n; i++) {
        const k = key(n, i), on = stops.has(k), x = X(n), y = Y(score(n, i)), more = n === MOST ? { fill: '#fffdf5', stroke: '#8b8778' } : { fill: on ? RED : '#fffdf5', stroke: INK, tabindex: 0, role: 'button', 'aria-pressed': String(on), 'aria-label': T.place(n, show(score(n, i)), on), style: 'cursor:pointer', onclick: () => turn(k), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(k); } } };
        const c = el('circle', { cx: x, cy: y, r: 14, 'stroke-width': 2, ...more });
        if (k === focus) back = c;
        kids.push(c);
        const e = res && res.ends.get(k); if (e) kids.push(text(x, y + 5, e, on ? '#fff' : INK, 15));
      }
    }
    kids.push(text(X(2.5), 356, T.n), line(74, 30, 104, 30, IRON, 3), text(112, 35, T.iron, INK, 15, 'start'), line(74, 54, 104, 54, REED, 3), text(112, 59, T.reed, INK, 15, 'start'));
    svg.replaceChildren(...kids); if (back) back.focus();
    look.setAttribute('aria-pressed', String(peek));
    rules.forEach((b, r) => { let same = true; for (let n = 0; n < MOST; n++) for (let i = 0; i <= n; i++) if (PRESET[r](n, i) !== stops.has(key(n, i))) same = false; b.setAttribute('aria-pressed', String(same)); });
    say.textContent = res ? T.out(round(res.n), res.up, round(res.mean)) + (!peek && tried.size > 2 ? T.tried(tried.size) : '') : T.ask(stops.size) + (peek ? T.peeking : '');
  }
  box.append(svg, say, el('div', { class: 'row' }, ...rules), el('div', { class: 'row' }, look, go)); set(PRESET[1]); draw();
});
