Tales.start('key-table', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 280, N = 5, X = 158, Y = 58, C = 42;
  // Five doors above, five keys at the side. The table of the town is the one of figure 3.
  const doors = [4, 5, 7, 8, 12], keys = ['234', '312', '514', '231', '432'], town = ['11100', '00010', '01001', '00100', '00000'].map(r => [...r].map(c => c === '1'));
  const each = t => doors.every((_, c) => t.some(r => r[c])), one = t => t.some(r => r.every(Boolean));
  const tasks = [[true, false], [false, false], [true, true], [false, true]], order = [2, 4, 0, 3, 1];
  let mode = 0, table = town, door = -1, picked = -1, asked = 0, tried = new Set(), task = 0, tries = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), head = el('p', {}), tools = el('div', { class: 'row' });
  const btn = (name, f, on) => { const b = el('button', { type: 'button', onclick: f }, name); if (on !== undefined) b.setAttribute('aria-pressed', on); return b; };
  const names = vi ? ['1. Cửa trước', '2. Chìa trước', '3. Bảng của bạn'] : ['1. Door first', '2. Key first', '3. Your table'];
  const menu = el('div', { class: 'row' }), yes = b => b ? (vi ? 'sáng' : 'on') : (vi ? 'tắt' : 'off');
  const S = vi ? ['Cho mọi cửa, có một chìa', 'Có một chìa cho mọi cửa'] : ['For every door there is a key', 'There is a key for every door'];
  function start(m) {
    mode = m; picked = -1; asked = 0; tried = new Set(); door = m === 0 ? order[0] : -1; task = 0; tries = 0; table = m === 2 ? town.map(r => r.map(() => false)) : town;
    draw(); say.textContent = m === 0 ? call() : m === 1 ? (vi ? 'Bạn đặt một chiếc chìa xuống trước. Rồi trang gọi cửa.' : 'Put down a key first. Then the page names a door.') : ask();
  }
  const call = () => vi ? `Trang gọi cửa số ${doors[door]}. Chìa nào mở được nó?` : `The page names door ${doors[door]}. Which key opens it?`;
  const ask = () => { const [a, b] = tasks[task]; return vi ? `Bài ${task + 1}/4: đèn 1 ${yes(a)}, đèn 2 ${yes(b)}. Bấm vào các ô.` : `Task ${task + 1} of 4: lamp 1 ${yes(a)}, lamp 2 ${yes(b)}. Tap the squares.`; };
  function pick(r) {
    if (mode === 2) return;
    if (mode === 0) {
      if (asked >= N) return;
      picked = r;
      if (!table[r][door]) { draw(); say.textContent = vi ? `Chìa ${keys[r]} không mở cửa số ${doors[door]}. Bạn cứ tìm tiếp, bạn biết cửa rồi mà.` : `Key ${keys[r]} does not open door ${doors[door]}. Go on looking, you know the door.`; return; }
      asked++;
      if (asked === N) { draw(); say.textContent = vi ? 'Năm cửa, năm lần thắng. Người đi sau được nhìn trước khi chọn.' : 'Five doors, and you have won five times. The one who comes second may look before choosing.'; return; }
      const was = doors[door]; door = order[asked]; picked = -1; draw(); say.textContent = (vi ? `Mở. Chìa ${keys[r]} hợp với cửa số ${was}. ` : `Opens. Key ${keys[r]} fits door ${was}. `) + call(); return;
    }
    picked = r; door = table[r].lastIndexOf(false); tried.add(r); draw();
    say.textContent = (vi ? `Bạn đặt chìa ${keys[r]}. Trang gọi cửa số ${doors[door]}, và nó không mở. ` : `You put down key ${keys[r]}. The page names door ${doors[door]}, and it does not open. `) + (tried.size === N ? (vi ? 'Cả năm chìa đều đã thua. Chìa nào cũng có một cửa từ chối nó.' : 'All five keys have lost. For every key there is a door that refuses it.') : (vi ? `Còn ${N - tried.size} chiếc chưa thử.` : `${N - tried.size} still to try.`));
  }
  function flip(r, c) {
    if (mode !== 2) { pick(r); return; }
    if (task >= 4) return;
    table[r][c] = !table[r][c]; tries++; draw(); const [a, b] = tasks[task];
    if (each(table) === a && one(table) === b) { task++; tries = 0; draw(); say.textContent = (vi ? 'Đúng rồi. ' : 'That is it. ') + ask(); }
    else say.textContent = task === 3 && one(table) ? (vi ? 'Đèn 2 sáng, nhưng đèn 1 cũng sáng theo. Hãy nhìn hàng đầy.' : 'Lamp 2 is on, but lamp 1 came on with it. Look at the full row.') : ask();
  }
  function never() {
    if (task === 3) { task = 4; draw(); say.textContent = vi ? 'Đúng, bài này không làm được. Một hàng đầy đặt vào mỗi cột một chấm. Đèn 2 sáng thì đèn 1 phải sáng.' : 'Right, this one cannot be done. A full row puts a dot into each column. When lamp 2 is on, lamp 1 must be on.'; }
    else say.textContent = (vi ? 'Bài này làm được đấy. ' : 'This one can be done. ') + ask();
  }
  const lamp = (x, on, s) => [el('circle', { cx: x, cy: 25, r: 11, fill: on ? '#ffd36b' : '#8d8a82', stroke: '#3b3a36', 'stroke-width': 1.6 }), el('text', { x: x + 16, y: 31, 'font-size': 16, fill: '#3b3a36' }, s)];
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#e9e2d0' })];
    if (mode === 2) kids.push(...lamp(16, each(table), '1'), ...lamp(62, one(table), '2'));
    doors.forEach((d, c) => kids.push(el('rect', { x: X + c * C + 8, y: 12, width: 26, height: 42, fill: c === door ? '#ffd36b' : '#35557a', stroke: '#3b3a36' }), el('text', { x: X + c * C + 21, y: 37, 'font-size': 15, 'text-anchor': 'middle', fill: c === door ? '#3b3a36' : '#fffdf7' }, String(d))));
    keys.forEach((k, r) => {
      const y = Y + r * C, g = el('g', { onclick: () => pick(r) }); g.style.cursor = 'pointer';
      g.append(el('rect', { x: 8, y: y + 2, width: X - 14, height: C - 4, rx: 5, fill: r === picked ? '#f3d58a' : '#fffdf7', stroke: '#3b3a36' }), el('circle', { cx: 28, cy: y + 16, r: 8, fill: 'none', stroke: '#a87d1e', 'stroke-width': 4 }), el('rect', { x: 37, y: y + 13, width: 62, height: 6, fill: '#a87d1e' }),
        ...[...k].map((h, i) => el('rect', { x: 62 + i * 13, y: y + 18, width: 9, height: 1 + h * 3.4, fill: '#a87d1e' })), el('text', { x: 124, y: y + 27, 'font-size': 16, 'text-anchor': 'middle', fill: '#3b3a36' }, k));
      kids.push(g);
      doors.forEach((_, c) => {
        const s = el('g', { onclick: () => flip(r, c) }), x = X + c * C, full = table[r].every(Boolean); s.style.cursor = 'pointer';
        s.append(el('rect', { x, y, width: C, height: C, fill: full || (r === picked && c === door) ? '#f3d58a' : c === door ? '#fbeecb' : '#fff', stroke: '#3b3a36' }), table[r][c] ? el('circle', { cx: x + C / 2, cy: y + C / 2, r: 10, fill: '#4d7c5a', stroke: '#3b3a36' }) : r === picked && c === door ? el('path', { d: `M${x + 12} ${y + 12} l18 18 M${x + 30} ${y + 12} l-18 18`, stroke: '#c2410c', 'stroke-width': 5 }) : el('g'));
        kids.push(s);
      });
    });
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', (vi ? 'Bảng năm cửa và năm chìa. ' : 'A table of five doors and five keys. ') + table.map((r, i) => `${keys[i]}: ${doors.filter((_, c) => r[c]).join(', ') || '0'}`).join('; '));
    menu.replaceChildren(...names.map((n, i) => btn(n, () => start(i), i === mode)));
    head.textContent = mode === 2 ? `${vi ? 'Đèn' : 'Lamp'} 1: ${S[0]}. ${vi ? 'Đèn' : 'Lamp'} 2: ${S[1]}.` : `${S[mode]}.`;
    const again = btn(vi ? 'Chơi lại' : 'Again', () => start(mode));
    if (mode < 2) tools.replaceChildren(...keys.map((k, r) => btn(k, () => pick(r), r === picked)), again);
    else tools.replaceChildren(...keys.map((k, r) => btn((vi ? 'Lấp hàng ' : 'Fill row ') + k, () => { if (task >= 4) return; const full = table[r].every(Boolean); for (let c = 1; c < N; c++) table[r][c] = !full; table[r][0] = full; flip(r, 0); })), btn(vi ? 'Không làm được' : 'It cannot be done', never), again);
  }
  box.append(menu, head, svg, say, tools);
  start(0);
});
