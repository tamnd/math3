// The play: the reader writes the passenger book, and Alice's box avoids each line.
Tales.start('unlisted-passenger', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', KEEP = '#e3a45c', GREEN = '#4d7c5a', GREY = '#b9b3a5', FULL = 7;
  let page = [0.2], place = 0.5, added = 0;
  const X1 = 128, X2 = 560, W = (X2 - X1) / 3, SIDE = vi ? ['trái', 'giữa', 'phải'] : ['left', 'middle', 'right'];
  const show = x => num(x, [0, 1, 2].find(d => Math.abs(10 ** d * x - Math.round(10 ** d * x)) < 1e-9) ?? 3);
  // for each line: the box before it, the third in which the place lies (-1: outside the box), and the third that Alice keeps
  function read() {
    let a = 0, b = 1; const rows = [];
    for (const x of page) {
      const h = (b - a) / 3, lies = [0, 1, 2].filter(k => x >= a + k * h && x <= a + (k + 1) * h), keep = [0, 1, 2].find(k => !lies.includes(k));
      rows.push({ x, a, b, lies: lies.length ? lies[0] : -1, keep });
      [a, b] = [a + keep * h, a + (keep + 1) * h];
    }
    return { rows, a, b, name: (a + b) / 2 };
  }
  const svg = el('svg', { viewBox: '0 0 640 372', role: 'img', 'aria-label': vi ? 'Mỗi dòng trong sổ là một hàng chia ba. Phần Alice giữ được tô màu, và hàng sau là phần ấy vẽ phóng to.' : 'Each line of the book is a row cut into thirds. The third that Alice keeps is coloured, and the next row is this third drawn larger.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at = 'middle', fill = INK, bold = 400) => el('text', { x, y, 'text-anchor': at, 'font-size': 16, 'font-weight': bold, fill }, s);
  const line = (x1, y1, x2, y2, c, w, dash = '') => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-dasharray': dash });
  function draw() {
    const { rows, a, b, name } = read(), kids = [], Y = i => 30 + 44 * i;
    rows.forEach(({ x, a: p, b: q, lies, keep }, i) => {
      const y = Y(i), k1 = X1 + keep * W, k2 = k1 + W;
      kids.push(line(k1, y + 9, X1, Y(i + 1) - 9, KEEP, 1.5, '5 4'), line(k2, y + 9, X2, Y(i + 1) - 9, KEEP, 1.5, '5 4'),
        el('rect', { x: k1, y: y - 8, width: W, height: 16, fill: KEEP }), line(X1, y, X2, y, INK, 2.5));
      for (let j = 0; j < 4; j++) kids.push(line(X1 + j * W, y - 10, X1 + j * W, y + 10, INK, 2));
      kids.push(text(112, y + 6, `${i + 1}:  ${show(x)}`, 'end', INK, 700));
      if (lies >= 0) kids.push(el('circle', { cx: X1 + (x - p) / (q - p) * (X2 - X1), cy: y, r: 7, fill: INK, stroke: '#fff', 'stroke-width': 1.5 }));
      else kids.push(text(X2 + 10, y + 5, vi ? 'ở ngoài' : 'outside', 'start', '#6d675a'));
    });
    const y = Y(rows.length), m = (X1 + X2) / 2;
    kids.push(el('rect', { x: X1, y: y - 8, width: X2 - X1, height: 16, fill: rows.length ? KEEP : '#fff', stroke: INK, 'stroke-width': 1.5 }),
      line(X1, y - 10, X1, y + 10, INK, 2), line(X2, y - 10, X2, y + 10, INK, 2),
      text(112, y + 6, vi ? 'hộp' : 'box', 'end', GREEN, 700),
      el('circle', { cx: m, cy: y, r: 8, fill: GREEN, stroke: '#fff', 'stroke-width': 1.5 }), text(m, y + 29, show(name), 'middle', GREEN, 700),
      text(X1, y + 29, num(a, 3), 'middle', '#6d675a'), text(X2, y + 29, num(b, 3), 'middle', '#6d675a'));
    if (rows.length > 5) svg.setAttribute('viewBox', `0 0 640 ${y + 40}`); else svg.setAttribute('viewBox', '0 0 640 290');
    svg.replaceChildren(...kids);
    const full = page.length >= FULL, n = page.length, last = rows[n - 1];
    write.disabled = full; put.disabled = full || !n;
    write.textContent = vi ? `Ghi ${show(place)} vào sổ` : `Write ${show(place)} in the book`;
    put.textContent = vi ? `Ghi ${show(name)} vào dòng 1` : `Put ${show(name)} on line 1`;
    if (!n) { say.textContent = vi ? 'Sổ còn trắng. Alice có cả khúc từ 0 đến 1. Hãy ghi dòng đầu tiên.' : 'The book is empty. Alice has the whole piece from 0 to 1. Write the first line.'; return; }
    let s = '';
    if (added && moved) s = vi ? `Đã ghi thêm vào dòng 1, lần thứ ${added}. ` : `You have now put ${added === 1 ? 'one named passenger' : added + ' named passengers'} on line 1. `;
    else s = last.lies < 0 ? (vi ? `Dòng ${n} là ${show(last.x)}, ở ngoài hộp, nên Alice giữ phần ${SIDE[last.keep]}. ` : `Line ${n} is ${show(last.x)}. It is outside the box, so Alice keeps the ${SIDE[last.keep]} third. `)
      : (vi ? `Dòng ${n} là ${show(last.x)}, nằm trong phần ${SIDE[last.lies]}, nên Alice giữ phần ${SIDE[last.keep]}. ` : `Line ${n} is ${show(last.x)}. It lies in the ${SIDE[last.lies]} third, so Alice keeps the ${SIDE[last.keep]} one. `);
    s += vi ? `Cô gọi tên người khách ở ${show(name)}, không có trong ${n} dòng này. ` : `She names the passenger at ${show(name)}, who is on none of the ${n} line${n > 1 ? 's' : ''}. `;
    const held = rows.every(r => r.keep === 1);
    if (held && n >= 4) s += vi ? 'Bạn đã giữ được cô ở 0,5! Bây giờ hãy ghi 0,5 vào dòng 1.' : 'You have held her at 0.5! Now put 0.5 on line 1.';
    else if (full) s += vi ? 'Trang này đầy rồi, mà vẫn thiếu một người.' : 'This page is full, and still somebody is missing.';
    else if (added && moved) s += vi ? 'Vẫn thiếu một người.' : 'Still somebody is missing.';
    else if (!held && !added) s += vi ? 'Cô đã rời khỏi 0,5.' : 'She has left 0.5.';
    say.textContent = s;
  }
  let moved = false;
  const button = f => el('button', { type: 'button', onclick: () => { f(); draw(); } });
  const write = button(() => { if (page.length < FULL) { page.push(place); moved = false; } });
  const put = button(() => { if (page.length && page.length < FULL) { page.unshift(read().name); added++; moved = true; } });
  const back = button(() => { page = [0.2]; added = 0; moved = false; }), clean = button(() => { page = []; added = 0; moved = false; });
  back.textContent = vi ? 'Bắt đầu lại với 0,2' : 'Begin again with 0.2'; clean.textContent = vi ? 'Sổ trắng' : 'Empty book';
  const slide = el('input', { type: 'range', min: 0, max: 100, step: 1, value: 50, 'aria-label': vi ? 'Điểm của dòng tiếp theo, từ 0 đến 1' : 'The place for the next line, from 0 to 1', oninput: e => { place = +e.target.value / 100; draw(); } });
  box.append(svg, say, el('div', { class: 'row' }, el('label', {}, vi ? 'Dòng tiếp theo ' : 'Next line ', slide), write), el('div', { class: 'row' }, put, back, clean));
  draw();
});
