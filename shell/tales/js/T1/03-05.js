Tales.start('two-halls', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', gates = [15, 37, 2, 4, 6, 25];
  let d = 15, r = 0, c = 0, found = new Set(), over = false, wrong = 0;
  const svg = el('svg', { viewBox: '0 0 360 240', role: 'img', 'aria-label': vi ? 'Bảng 7 hàng và 11 cột' : 'The table with 7 rows and 11 columns' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const put = (x, y, s, size, col) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: col || '#3b3a36' }, s);
  const at = (i, j) => { let x = i; while (x % 11 !== j) x += 7; return x; };
  const calls = () => [...Array(76).keys()].map(k => k + 1).filter(x => (x * x - d) % 77 === 0);
  function draw() {
    const kids = [];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 11; j++) {
      const x = at(i, j), hit = found.has(x), here = i === r && j === c && r && c;
      kids.push(el('rect', { x: 26 + j * 30, y: 24 + i * 30, width: 30, height: 30, fill: hit ? '#c79a2b' : here ? '#c9c2b4' : i === r && r ? '#f7dccd' : j === c && c ? '#dde6fb' : '#fffdf6', stroke: '#3b3a36', 'stroke-width': here ? 2.4 : .7 }), put(41 + j * 30, 45 + i * 30, String(x), 17));
    }
    for (let i = 0; i < 7; i++) kids.push(put(13, 45 + i * 30, String(i), 17, '#c2410c'));
    for (let j = 0; j < 11; j++) kids.push(put(41 + j * 30, 18, String(j), 17, '#1d4ed8'));
    svg.replaceChildren(...kids);
    rows.forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === r)); cols.forEach((b, j) => b.setAttribute('aria-pressed', j + 1 === c));
  }
  function gate(k) {
    d = k; r = c = wrong = 0; found = new Set(); over = false;
    picks.forEach((b, i) => b.setAttribute('aria-pressed', gates[i] === d));
    draw();
    say.textContent = vi ? `Cổng ${d}. Trong gian 7 nó là cổng ${d % 7}, trong gian 11 nó là cổng ${d % 11}. Chọn một số cho mỗi gian.` : `Gate ${d}. In the hall of 7 it is gate ${d % 7}, and in the hall of 11 it is gate ${d % 11}. Choose a number for each hall.`;
  }
  function look() {
    draw();
    if (over) return;
    if (!r || !c) { say.textContent = r ? (vi ? `Trong gian 7 bạn gọi ${r}. Giờ chọn số cho gian 11.` : `In the hall of 7 you call ${r}. Now choose a number for the hall of 11.`) : (vi ? `Trong gian 11 bạn gọi ${c}. Giờ chọn số cho gian 7.` : `In the hall of 11 you call ${c}. Now choose a number for the hall of 7.`); return; }
    const x = at(r, c), a = r * r % 7, b = c * c % 11, okA = a === d % 7, okB = b === d % 11, all = calls().length;
    if (okA && okB) {
      found.add(x); draw();
      if (found.size === all) over = true;
      say.textContent = (vi ? `Gọi ${x}: đúng ở cả hai gian, cổng ${d} mở. ` : `The call ${x} is right in both halls, and gate ${d} opens. `) + (over ? (vi ? 'Bạn đã tìm đủ bốn tiếng gọi. Hãy nhìn hình chữ nhật của chúng.' : 'You have all four calls. Look at their rectangle.') : (vi ? `Bạn đã có ${found.size}. Còn số nào nữa không?` : `You have ${found.size} now. Are there more?`));
    } else {
      wrong++;
      say.textContent = vi ? `Gọi ${x}: gian 7 vọng ra ${a}, ${okA ? 'đúng' : `mà cần ${d % 7}`}. Gian 11 vọng ra ${b}, ${okB ? 'đúng' : `mà cần ${d % 11}`}. Cổng vẫn đóng.` : `The call ${x}: the hall of 7 answers ${a}, ${okA ? 'and that is right' : `but it needs ${d % 7}`}. The hall of 11 answers ${b}, ${okB ? 'and that is right' : `but it needs ${d % 11}`}. The gate stays shut.`;
    }
  }
  function none() {
    if (over) { say.textContent = vi ? 'Cổng này xong rồi. Chọn cổng khác nhé.' : 'This gate is done. Choose another one.'; return; }
    const seven = [1, 2, 3].some(k => k * k % 7 === d % 7), eleven = [1, 2, 3, 4, 5].some(k => k * k % 11 === d % 11);
    if (seven && eleven) { say.textContent = found.size ? (vi ? 'Vẫn còn đấy. Hãy thử số soi gương trong một gian thôi.' : 'There are more. Try the mirror in only one of the halls.') : (vi ? 'Có đấy. Tìm trong từng gian một.' : 'There is one. Look in each hall by itself.'); return; }
    over = true;
    say.textContent = vi ? `Đúng rồi, cổng ${d} không bao giờ mở. ${seven ? 'Ở gian 7 thì được, nhưng ở gian 11 không có số nào.' : eleven ? 'Ở gian 11 thì được, nhưng ở gian 7 không có số nào.' : 'Cả hai gian đều không có số nào.'}` : `Right, gate ${d} never opens. ${seven ? 'The hall of 7 would open, but in the hall of 11 there is no number for it.' : eleven ? 'The hall of 11 would open, but in the hall of 7 there is no number for it.' : 'Neither of the halls has a number for it.'}`;
  }
  const picks = gates.map(k => btn(String(k), () => gate(k), vi ? `Cổng ${k}` : `Gate ${k}`));
  const rows = [1, 2, 3, 4, 5, 6].map(k => btn(String(k), () => { r = k; look(); }, vi ? `Gian 7 gọi ${k}` : `Hall of 7: ${k}`));
  const cols = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => btn(String(k), () => { c = k; look(); }, vi ? `Gian 11 gọi ${k}` : `Hall of 11: ${k}`));
  const tag = (s, col) => el('span', { style: `align-self:center;font-weight:700;color:${col}` }, s);
  box.append(el('div', { class: 'row' }, tag(vi ? 'Cổng' : 'Gate', '#3b3a36'), ...picks), svg, say, el('div', { class: 'row' }, tag('7:', '#c2410c'), ...rows), el('div', { class: 'row' }, tag('11:', '#1d4ed8'), ...cols), el('div', { class: 'row' }, btn(vi ? 'Không còn số nào' : 'There is none', none)));
  gate(15);
});
