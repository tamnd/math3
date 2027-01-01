Tales.start('spare-gauge', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#8d8a86', ORANGE = '#d9730d', BLUE = '#2f6fbf', GREEN = '#398d76';
  const PAIRS = [[[1, 2], [1, 1]], [[1, 2], [2, 0]], [[1, 2], [2, 4]]], NAMES = 'ABC';
  let pair = 0, a = 1, b = 0, turns = 0;
  const X = x => 90 + 62 * x, Y = y => 318 - 62 * y, read = ([x, y]) => a * x + b * y;
  const svg = el('svg', { viewBox: '0 0 640 400', role: 'img', 'aria-label': vi ? 'Hai thanh nối vẽ bằng mũi tên và chồng đường song song của đồng hồ. Bên phải là số chỉ với từng thanh.' : 'Two rods drawn as arrows and the stack of parallel lines of the gauge. On the right stand its readings for both rods.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  const text = (x, y, s, c = INK, size = 16, at = 'middle', bold = false) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': at, 'font-weight': bold ? 600 : 400 }, s);
  // the part of the line a x + b y = k inside the square from -1 to 4.5
  function level(k) {
    const lo = -1, hi = 4.5, found = [];
    for (const s of [lo, hi]) {
      if (b) { const y = (k - a * s) / b; if (y >= lo && y <= hi) found.push([s, y]); }
      if (a) { const x = (k - b * s) / a; if (x >= lo && x <= hi) found.push([x, s]); }
    }
    found.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const p = found[0], q = found[found.length - 1];
    return p && Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.01 ? [p, q] : null;
  }
  const button = (label, go) => el('button', { type: 'button', onclick: () => { go(); draw(); } }, label);
  const picks = PAIRS.map((_, i) => button((vi ? 'Cặp ' : 'Pair ') + NAMES[i], () => { pair = i; a = 1; b = 0; turns = 0; }));
  const turn = (which, d) => () => { turns++; if (which === 'a') a = Math.max(-2, Math.min(2, a + d)); else b = Math.max(-2, Math.min(2, b + d)); };
  const screws = [['a', -.5], ['a', .5], ['b', -.5], ['b', .5]].map(([w, d]) => button(w + (d < 0 ? ' − ' : ' + ') + (vi ? '0,5' : '0.5'), turn(w, d)));
  const short = v => num(v, Number.isInteger(v) ? 0 : 1);
  function draw() {
    const rods = PAIRS[pair], got = rods.map(read), kids = [];
    for (let k = -1; k <= 4; k++) kids.push(line(X(k), Y(-1), X(k), Y(4.5), '#eee9dd', 1), line(X(-1), Y(k), X(4.5), Y(k), '#eee9dd', 1));
    if (a || b) for (let k = -18; k <= 18; k++) {
      const ends = level(k); if (!ends) continue;
      const [p, q] = ends, main = k === 0 || k === 1;
      kids.push(line(X(p[0]), Y(p[1]), X(q[0]), Y(q[1]), main ? GREEN : '#b9d6cc', main ? 3 : 1.5));
      if (main) kids.push(el('circle', { cx: X(q[0]), cy: Y(q[1]), r: 11, fill: '#fff', stroke: GREEN, 'stroke-width': 1.5 }), text(X(q[0]), Y(q[1]) + 5, String(k), GREEN, 15, 'middle', true));
    }
    rods.forEach((r, i) => { kids.push(arrow(X(0), Y(0), X(r[0]), Y(r[1]), i ? BLUE : ORANGE, i ? 4 : 5)); });
    kids.push(el('circle', { cx: X(0), cy: Y(0), r: 4, fill: INK }));
    kids.push(text(515, 60, vi ? 'đồng hồ' : 'gauge', GREEN, 16), text(515, 90, `${short(a)} · x + ${b < 0 ? '(' + short(b) + ')' : short(b)} · y`, INK, 20, 'middle', true));
    rods.forEach((r, i) => {
      const y = 160 + 110 * i, c = i ? BLUE : ORANGE, want = i ? 0 : 1, good = got[i] === want;
      kids.push(text(515, y, `${vi ? 'thanh' : 'rod'} ${i + 1}: (${r[0]}${vi ? ';' : ','} ${r[1]})`, c, 17, 'middle', true), text(515, y + 42, short(got[i]), good ? GREEN : INK, 34, 'middle', true), text(515, y + 66, (vi ? 'cần ' : 'wanted ') + want, GREY, 15));
    });
    svg.replaceChildren(...kids);
    picks.forEach((p, i) => p.setAttribute('aria-pressed', String(i === pair)));
    const now = vi ? `Đồng hồ chỉ ${short(got[0])} với thanh 1 và ${short(got[1])} với thanh 2.` : `The gauge shows ${short(got[0])} for rod 1 and ${short(got[1])} for rod 2.`;
    let more = vi ? ' Ta cần 1 và 0.' : ' We want 1 and 0.';
    if (got[0] === 1 && got[1] === 0) more = vi ? ' Xong: từ giờ nó đếm số lần kéo thanh 1 và không thấy thanh 2.' : ' Done: from now on it counts the pulls of rod 1 and is blind to rod 2.';
    else if (pair === 2 && turns >= 5) more = vi ? ' Bạn có để ý không: vặn thế nào, số thứ hai cũng gấp đôi số thứ nhất.' : ' Have you noticed? However you turn the screws, the second number is twice the first.';
    else if (!a && !b) more = vi ? ' Kim đã bị đóng đinh ở số 0, nên không còn đường nào.' : ' Its hand is nailed at 0 now, so there are no lines.';
    say.textContent = now + more;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, ...screws)); draw();
});
