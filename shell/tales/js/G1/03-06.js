// A letter walks on a board of five by five squares. The sides of the board are glued, and the reader chooses how, or finds out.
Tales.start('walking-letter', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a';
  const WORLDS = [
    { name: vi ? 'mặt trụ' : 'cylinder', flip: false, wall: true },
    { name: vi ? 'dải Möbius' : 'Möbius strip', flip: true, wall: true },
    { name: vi ? 'mặt xuyến' : 'torus', flip: false, wall: false },
    { name: vi ? 'chai Klein' : 'Klein bottle', flip: true, wall: false }];
  const N = 5, S = 50, X0 = 195, Y0 = 28;
  let world = 0, secret = false, solved = false, row = 3, col = 3, mirror = false, moves = 0, way = [], news = '';
  const svg = el('svg', { viewBox: '0 0 640 316', role: 'img', 'aria-label': vi ? 'Bàn cờ năm nhân năm ô vuông có chữ R. Các cạnh được dán vào nhau.' : 'A board of five by five squares with the letter R. Its sides are glued.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const x = c => X0 + S * (c - 0.5), y = r => Y0 + S * (r - 0.5);

  function side(x1, y1, x2, y2, color, heads, at = 0.5) {
    const g = el('g'), L = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / L, dy = (y2 - y1) / L;
    g.append(el('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': 5 }));
    for (let k = 0; k < heads; k++) {
      const mx = x1 + (x2 - x1) * at + dx * (12 - 15 * k), my = y1 + (y2 - y1) * at + dy * (12 - 15 * k);
      g.append(el('polygon', { points: `${mx},${my} ${mx - 19 * dx - 11 * dy},${my - 19 * dy + 11 * dx} ${mx - 19 * dx + 11 * dy},${my - 19 * dy - 11 * dx}`, fill: color }));
    }
    return g;
  }

  function draw() {
    const kids = [], w = WORLDS[world], hidden = secret && !solved, X1 = X0 + N * S, Y1 = Y0 + N * S;
    for (let r = 1; r <= N; r++) for (let c = 1; c <= N; c++) {
      const home = r === 3 && c === 3;
      kids.push(el('rect', { x: X0 + S * (c - 1), y: Y0 + S * (r - 1), width: S, height: S, fill: home ? '#f1ead6' : '#fff', stroke: '#cfcbc0' }));
    }
    way.forEach(([r, c]) => kids.push(el('circle', { cx: x(c), cy: y(r), r: 5, fill: '#c5d6ea' })));
    if (hidden) {
      kids.push(el('rect', { x: X0, y: Y0, width: N * S, height: N * S, fill: 'none', stroke: GREY, 'stroke-width': 4, 'stroke-dasharray': '8 6' }));
      for (const [a, b] of [[X0 - 26, Y0 + 132], [X1 + 26, Y0 + 132]]) kids.push(el('text', { x: a, y: b, 'text-anchor': 'middle', 'font-size': 26, fill: GREY }, '?'));
    } else {
      kids.push(side(X0, Y1, X0, Y0, ORANGE, 1, 0.6), w.flip ? side(X1, Y0, X1, Y1, ORANGE, 1, 0.4) : side(X1, Y1, X1, Y0, ORANGE, 1, 0.6));
      for (const b of [Y0, Y1]) kids.push(w.wall ? el('line', { x1: X0, x2: X1, y1: b, y2: b, stroke: INK, 'stroke-width': 5 }) : side(X0, b, X1, b, BLUE, 2));
    }
    for (let r = 1; r <= N; r++) kids.push(el('text', { x: X0 - 52, y: y(r) + 6, 'text-anchor': 'middle', 'font-size': 17, fill: GREY }, String(r)));
    for (let c = 1; c <= N; c++) kids.push(el('text', { x: x(c), y: Y1 + 26, 'text-anchor': 'middle', 'font-size': 17, fill: GREY }, String(c)));
    const letter = el('text', { x: 0, y: 14, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: mirror ? ORANGE : BLUE }, 'R');
    kids.push(el('g', { transform: `translate(${x(col)} ${y(row)}) scale(1 ${mirror ? -1 : 1})` }, letter));
    svg.replaceChildren(...kids);
  }

  function tell() {
    const home = row === 3 && col === 3, hidden = secret && !solved;
    let s = vi ? `Thế giới: ${hidden ? 'bí mật' : WORLDS[world].name}. Số bước: ${moves}. Hàng ${row}, cột ${col}, ` : `World: ${hidden ? 'secret' : WORLDS[world].name}. Moves: ${moves}. Row ${row}, column ${col}, `;
    s += mirror ? (vi ? 'chữ R soi gương. ' : 'R in the mirror. ') : (vi ? 'chữ R thường. ' : 'an ordinary R. ');
    if (news) s += news;
    else if (hidden && !moves) s += vi ? 'Hãy đi để tìm hiểu, rồi bấm tên thế giới mà bạn đoán.' : 'Walk to find out, then press the name of the world that you guess.';
    else if (home && moves) s += mirror ? (vi ? 'Về đến nhà, nhưng thành ảnh trong gương của chính mình!' : 'It is home, but as its own mirror image!') : (vi ? 'Về đến nhà, y như lúc đi.' : 'It is home, just as it left.');
    say.textContent = s;
  }

  const show = () => { draw(); tell(); };
  const reset = () => { row = 3; col = 3; mirror = false; moves = 0; way = []; news = ''; };

  function go(dr, dc) {
    const w = WORLDS[world], old = [row, col];
    news = ''; moves++;
    let r = row + dr, c = col + dc;
    if (r < 1 || r > N) {
      if (w.wall) { news = vi ? 'Có tường, không qua được.' : 'There is a wall. The letter stays.'; show(); return; }
      r = r < 1 ? N : 1;
      news = vi ? 'Ra ở cạnh này, vào ở cạnh đối diện.' : 'Out on one side, in on the opposite side.';
    }
    if (c < 1 || c > N) {
      c = c < 1 ? N : 1;
      if (w.flip) { r = N + 1 - r; mirror = !mirror; }
      news = w.flip ? (vi ? 'Qua cạnh dán, và trên đã thành dưới.' : 'Across the glued side, and up has become down.') : (vi ? 'Ra ở cạnh này, vào ở cạnh đối diện.' : 'Out on one side, in on the opposite side.');
    }
    way = [...way, old].slice(-30); row = r; col = c;
    show();
  }

  function choose(k) {
    if (secret && !solved) {
      if (k === world) { solved = true; news = vi ? `Đúng rồi! Bạn cần ${moves} bước. Sáu bước là luôn đủ.` : `Right! You needed ${moves} moves. Six are always enough.`; if (moves < 6) news = vi ? `Đúng rồi, sau ${moves} bước! Bạn có chắc chắn không, hay là gặp may?` : `Right, after ${moves} moves! Were you certain, or lucky?`; }
      else news = vi ? `Không phải ${WORLDS[k].name}. Hãy đi tiếp.` : `It is not the ${WORLDS[k].name}. Walk on.`;
      show(); return;
    }
    secret = solved = false; world = k; reset(); show();
  }

  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const walks = vi
    ? [['←', 'Sang trái', 0, -1], ['→', 'Sang phải', 0, 1], ['↑', 'Lên trên', -1, 0], ['↓', 'Xuống dưới', 1, 0]]
    : [['←', 'Go left', 0, -1], ['→', 'Go right', 0, 1], ['↑', 'Go up', -1, 0], ['↓', 'Go down', 1, 0]];
  box.append(svg, say,
    el('div', { class: 'row' }, ...walks.map(([a, name, dr, dc]) => button(a, name, () => go(dr, dc))),
      button(vi ? 'Về ô giữa' : 'To the middle', vi ? 'Đặt chữ R về ô giữa' : 'Put the R back in the middle', () => { const s = solved; reset(); solved = s; show(); })),
    el('p', {}, vi ? 'Chọn thế giới, hoặc để máy giấu một thế giới rồi bạn đoán:' : 'Choose a world, or let the machine hide one and guess it:'),
    el('div', { class: 'row' }, ...WORLDS.map((w, k) => button(w.name, vi ? `Thế giới: ${w.name}` : `World: ${w.name}`, () => choose(k))),
      button(vi ? 'thế giới bí mật' : 'a secret one', vi ? 'Giấu một thế giới' : 'Hide a world', () => { secret = true; solved = false; world = Math.floor(Math.random() * 4); reset(); show(); })));
  show();
});
