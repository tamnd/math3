Tales.start('two-bills', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 250, S = '#26211f', BL = '#2f5d8a', RD = '#b3402e', cloth = [[5, 3, 5], [2, 0, 2], [5, 3, 5]];
  const jobs = [
    { name: vi ? 'Khăn trải bàn' : 'The tablecloth', goal: cloth, text: vi ? 'Làm ra tấm khăn trải bàn: mỗi đèn phải bằng con số đỏ bên cạnh.' : 'Make the tablecloth. Each lamp must show the red number beside it.' },
    { name: vi ? 'Ngõ cuối khóa' : 'The last alley is shut', goal: cloth, shut: true, text: vi ? 'Vẫn tấm khăn ấy, nhưng ngõ cuối luôn đứng ở 0.' : 'The same tablecloth, but the last alley stays at 0.' },
    { name: vi ? 'Một ngọn đèn' : 'One lamp alone', goal: [[0, 0, 0], [0, 1, 0], [0, 0, 0]], text: vi ? 'Chỉ thắp ngọn đèn ở giữa, còn lại tối hết.' : 'Light only the lamp in the middle, and leave the others dark.' }];
  let k = 0, r, c, turns, found;
  const button = (t, f, a = {}) => el('button', { type: 'button', onclick: f, ...a }, t);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Chín ngọn đèn ở chỗ ba phố cắt ba ngõ' : 'Nine lamps where three streets cross three alleys' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), bill = el('p'), rows = el('div'), tabs = jobs.map((j, i) => button(j.name, () => { k = i; reset(); }));
  const sum = a => a.reduce((s, v) => s + v, 0);
  function draw() {
    const j = jobs[k], kids = [el('rect', { width: W, height: H, fill: '#fffdf7' })], X = 160, Y = 78, D = 62;
    const word = (x, y, s, size, fill) => kids.push(el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill }, s));
    const knob = (x, y, v, col) => { kids.push(el('circle', { cx: x, cy: y, r: 18, fill: '#fffdf7', stroke: col, 'stroke-width': 4 })); word(x, y + 6, num(v), 17, col); };
    r.forEach((v, i) => { kids.push(el('line', { x1: X - 76, x2: X + 2 * D, y1: Y + D * i, y2: Y + D * i, stroke: BL, 'stroke-width': 3 })); knob(X - 80, Y + D * i, v, BL); });
    c.forEach((v, i) => { kids.push(el('line', { x1: X + D * i, x2: X + D * i, y1: 30, y2: Y + 2 * D, stroke: RD, 'stroke-width': 3, 'stroke-dasharray': '6 4' })); knob(X + D * i, 26, v, RD); });
    if (j.shut) kids.push(el('rect', { x: X + 2 * D + 26, y: 20, width: 24, height: 18, rx: 3, fill: '#d9a521', stroke: S, 'stroke-width': 2 }), el('path', { d: `M${X + 2 * D + 32} 20 v-5 a6 6 0 0 1 12 0 v5`, fill: 'none', stroke: S, 'stroke-width': 3 }));
    r.forEach((a, i) => c.forEach((b, m) => {
      const v = a + b, x = X + D * m, y = Y + D * i;
      kids.push(el('circle', { cx: x, cy: y, r: 21, fill: '#222c42', stroke: S, 'stroke-width': 2 }));
      if (v > 0) kids.push(el('circle', { cx: x, cy: y, r: 21 * (.45 + .05 * Math.min(10, v)), fill: '#ffcf5a' }));
      word(x, y + 6, num(v), 17, v > 0 ? S : '#fffdf7'); word(x + 29, y - 14, num(j.goal[i][m]), 14, RD);
    }));
    svg.replaceChildren(...kids);
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === k));
    bill.textContent = (vi ? 'Hóa đơn cho ba phố: ' : 'Bill for the three streets: ') + num(sum(r)) + (vi ? '. Cho ba ngõ: ' : '. For the three alleys: ') + num(sum(c)) + '.';
  }
  function turn(a, i, d) {
    if (Math.abs(a[i] + d) > 9) { say.textContent = vi ? 'Tay vặn không quay xa hơn thế được.' : 'A handle does not go further than that.'; return; }
    a[i] += d; turns++; draw(); const j = jobs[k], done = r.every((p, x) => c.every((q, y) => p + q === j.goal[x][y])), way = r.join() + '|' + c.join();
    if (done) {
      if (j.shut) { say.textContent = vi ? 'Đúng rồi, và đây là cách duy nhất. Cột cuối chỉ có ánh sáng của các phố, nên ở đó đọc được cả ba con số.' : 'That is it, and it is the only way. The last column has its light from the streets alone, so one can read their three numbers there.'; return; }
      if (!found.includes(way)) found.push(way);
      say.textContent = found.length < 2 ? (vi ? 'Đúng tấm khăn rồi! Xem hóa đơn đi. Bây giờ hãy tìm một cách khác cho cùng tấm khăn ấy.' : 'That is the tablecloth! Look at the bill. Now find another way to the same one.') : (vi ? `Cách thứ ${found.length}. Đèn y như cũ, hóa đơn thì khác.` : `Way number ${found.length}. The lamps are the same, and the bill is not.`);
    } else if (k === 2 && turns > 5) say.textContent = vi ? 'Không được đâu. Lấy bốn ngọn ở bốn góc của một hình chữ nhật: cộng chéo kiểu này hay kiểu kia đều phải bằng nhau. Một ngọn đèn lẻ loi thì cho 1 và 0.' : 'It cannot be done. Take four lamps at the corners of a rectangle. The sums across the corners are always equal, and a single lamp would give 1 and 0.';
    else say.textContent = j.text;
  }
  function shift(d) {
    if (jobs[k].shut) { say.textContent = vi ? 'Ngõ cuối đã khóa, nên không chuyển được nấc nào cả.' : 'The last alley is shut, so there is no notch that one can shift.'; return; }
    if (r.some(v => Math.abs(v + d) > 9) || c.some(v => Math.abs(v - d) > 9)) { say.textContent = vi ? 'Tay vặn không quay xa hơn thế được.' : 'A handle does not go further than that.'; return; }
    r = r.map(v => v + d); c = c.map(v => v - d); r[0] -= d; turn(r, 0, d);
    if (found.length === 0) say.textContent = vi ? 'Các tay vặn đều đổi, và không ngọn đèn nào đổi.' : 'All the handles have moved, and not one lamp has changed.';
  }
  function reset() {
    r = [0, 0, 0]; c = [0, 0, 0]; turns = 0; found = [];
    const row = (name, a, i) => el('div', { class: 'row' }, el('span', {}, `${name} ${i + 1}: `), button('−1', () => turn(a(), i, -1), { 'aria-label': `${name} ${i + 1}: −1` }), button('+1', () => turn(a(), i, 1), { 'aria-label': `${name} ${i + 1}: +1` }));
    rows.replaceChildren(...[0, 1, 2].map(i => row(vi ? 'Phố' : 'Street', () => r, i)), ...(jobs[k].shut ? [0, 1] : [0, 1, 2]).map(i => row(vi ? 'Ngõ' : 'Alley', () => c, i)));
    draw(); say.textContent = jobs[k].text;
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, bill, say, rows, el('div', { class: 'row' }, button(vi ? 'Chuyển một nấc từ ngõ sang phố' : 'Shift a notch from the alleys to the streets', () => shift(1)), button(vi ? 'Từ đầu' : 'From the start', reset)));
  reset();
});
