Tales.start('rooms', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, tints = ['#f3d9a4', '#cfe0ee', '#f4c9b6', '#d3e3c4', '#e2d3ea', '#f0e3b8'];
  // each word of links is row, column and number
  const jobs = [
    { name: vi ? 'Bốn chữ cái' : 'Four letters', n: 4, links: 'AA1 BB3 CC1 DD1 AC2 CA1 BD1 DB2' },
    { name: vi ? 'Sáu chữ cái' : 'Six letters', n: 6, links: 'AA2 BB1 EE3 DD2 AE1 EA1 BD4 CF-2 FC1' },
    { name: vi ? 'Phòng to, phòng nhỏ' : 'Large and small', n: 6, links: 'AA1 BB2 CC7 DD1 EE1 FF3 AD2 DF1 FA5 BE1 EB1' },
    { name: vi ? 'Hai ngôi làng' : 'Two villages', n: 6, links: 'AA1 BB4 CC2 DD1 EE1 FF1 AC3 CE1 EA2 BD1 DF6' },
    { name: vi ? 'Một chuỗi dài' : 'A long chain', n: 6, links: 'AA1 BB1 CC1 DD1 EE1 FF1 AD2 DB1 BF3 FC1 CE5' }];
  let j = 0, order = [], pick = -1, moves = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} 250`, role: 'img', 'aria-label': vi ? 'Một bảng số. Các số khác không có màu xanh, và phòng nào nhìn ra được thì được tô màu' : 'A table of numbers. The numbers that are not zero are blue, and the rooms that can be seen have a colour' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), names = el('div', { class: 'row' });
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  const never = el('button', { type: 'button', onclick: refuse }, vi ? 'Bảng này không có phòng' : 'This one has no rooms');
  const at = (a, b) => { const w = jobs[j].links.split(' ').find(s => s[0] === a && s[1] === b); return w ? +w.slice(2) : 0; };
  const rooms = o => { const cut = [0]; for (let k = 1; k <= o.length; k++) if (k === o.length || !o.some((a, r) => o.some((b, c) => r < k && c >= k && (at(a, b) || at(b, a))))) cut.push(k); return cut.slice(1).map((c, k) => c - cut[k]); };
  function smallest() {
    const free = new Set(order); let count = 0;
    while (free.size) { const todo = [[...free][0]]; count++; while (todo.length) { const a = todo.pop(); if (!free.delete(a)) continue; for (const b of order) if (at(a, b) || at(b, a)) todo.push(b); } }
    return count;
  }
  const cost = r => r.reduce((s, k) => s + k * k, 0), done = () => rooms(order).length === smallest();
  function reset() { order = [...'ABCDEF'.slice(0, jobs[j].n)]; pick = -1; moves = 0; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); draw(); tell(); }
  function press(i) {
    if (pick < 0) pick = i;
    else { if (pick !== i) { [order[pick], order[i]] = [order[i], order[pick]]; moves++; } pick = -1; }
    draw(); tell();
  }
  function tell() {
    const r = rooms(order), all = order.length ** 2, m = cost(r);
    if (pick >= 0) { say.textContent = vi ? `Chữ ${order[pick]} đang đứng lên. Bấm vào chữ mà nó sẽ đổi chỗ cùng.` : `${order[pick]} is standing up. Click the letter that it will change places with.`; return; }
    if (r.length > 1 && done()) say.textContent = vi ? `Mọi phòng đều đã hiện ra, sau ${moves} lần đổi chỗ. Một mũi tên bây giờ tốn ${m} phép nhân thay vì ${all}.` : `You can see all the rooms, after ${moves} ${moves === 1 ? 'swap' : 'swaps'}. One arrow now costs ${m} multiplications in place of ${all}.`;
    else if (r.length > 1) say.textContent = vi ? `Đã thấy ${r.length} phòng, và một mũi tên tốn ${m} phép nhân thay vì ${all}. Vẫn còn phòng chia nhỏ được nữa.` : `You can see ${r.length} rooms, and one arrow costs ${m} multiplications in place of ${all}. One of the rooms can still be divided.`;
    else say.textContent = vi ? `Chưa thấy phòng nào. Một mũi tên tốn ${m} phép nhân.` : `No rooms can be seen yet. One arrow costs ${m} multiplications.`;
  }
  function refuse() {
    if (smallest() === 1) say.textContent = vi ? 'Đúng thế. A chơi với D, D với B, B với F, F với C, C với E. Đi từ người này sang người kia là gặp đủ cả sáu, nên cả sáu ở chung một phòng.' : 'You are right. A has to do with D, D with B, B with F, F with C, and C with E. From one to the next you meet all six of them, so they all live in one room.';
    else say.textContent = done() ? (vi ? 'Nhưng bạn vừa tìm ra các phòng rồi mà.' : 'But you have just found the rooms.') : (vi ? 'Có phòng đấy. Bắt đầu từ chữ A: ai có số chung với A? Rồi ai có số chung với những người ấy?' : 'There are rooms. Start with A. Who shares a number with A? And who shares a number with them?');
  }
  function draw() {
    const n = order.length, s = n === 4 ? 46 : 35, ox = (W - n * s) / 2 + 8, oy = 30, r = rooms(order), t = (x, y, v, size, c, w = 400) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c, 'font-weight': w }, String(v).replace('-', '−'));
    const kids = [el('rect', { width: W, height: 250, fill: '#fff' }), el('rect', { x: ox, y: oy, width: n * s, height: n * s, fill: '#fff', stroke: '#3b3a36', 'stroke-width': 1.8 })];
    let k = 0; if (r.length > 1) r.forEach((w, i) => { kids.push(el('rect', { x: ox + k * s, y: oy + k * s, width: w * s, height: w * s, fill: tints[i], stroke: '#3b3a36', 'stroke-width': 1.8 })); k += w; });
    order.forEach((a, i) => {
      const c = i === pick ? '#c2410c' : '#3b3a36', w = i === pick ? 700 : 400;
      kids.push(t(ox + s * (i + 0.5), oy - 9, a, 18, c, w), t(ox - 15, oy + s * (i + 0.5) + 6, a, 18, c, w));
      order.forEach((b, q) => {
        const v = at(a, b);
        if (v && r.length === 1) kids.push(el('rect', { x: ox + s * q + 3, y: oy + s * i + 3, width: s - 6, height: s - 6, rx: 5, fill: '#cfe0f7' }));
        kids.push(t(ox + s * (q + 0.5), oy + s * (i + 0.5) + 6, v, v ? 19 : 15, v ? '#1d4ed8' : '#b9b3a6'));
      });
    });
    svg.replaceChildren(...kids);
    names.replaceChildren(...order.map((a, i) => el('button', { type: 'button', 'aria-pressed': i === pick, 'aria-label': vi ? `Chữ ${a}` : `Letter ${a}`, onclick: () => press(i) }, a)));
  }
  box.append(svg, say, names, el('div', { class: 'row' }, never), el('div', { class: 'row' }, ...modes)); reset();
});
