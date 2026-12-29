Tales.start('rooms', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 230, S = '#26211f';
  const chains = [[1, 0, 1], [0, 1, 1]], chairs = [[1, 2], [2, 4]];
  const jobs = [
    { name: vi ? 'Tay vặn nóng' : 'The hot handle', m: chains, start: [1, 0, 2], hot: 2, text: vi ? 'Đưa tay vặn thứ ba về 0 mà đèn không nháy lần nào.' : 'Bring the third handle to 0, and the light must never flicker.' },
    { name: vi ? 'Ánh sáng (5, 1)'.replace(', ', '; ') : 'The light (5, 1)', m: chains, start: [0, 0, 0], goal: [5, 1], text: vi ? 'Làm chuỗi trái sáng 5 và chuỗi phải sáng 1.' : 'Make 5 on the left and 1 on the right.' },
    { name: vi ? 'Hai chiếc ghế' : 'The two chairs', m: chairs, start: [1, 1], hot: 1, text: vi ? 'Bảng của hai chiếc ghế. Đưa tay vặn thứ hai về 0 mà đèn không nháy.' : 'The board of the chairs. Bring the second handle to 0 without a flicker.' },
    { name: vi ? 'Điều ước của ông thư ký' : 'The wish of the clerk', m: chairs, start: [0, 0], goal: [3, 3], text: vi ? 'Làm cả hai chiếc ghế cùng sáng 3.' : 'Make 3 for both chairs.' }];
  let k = 0, x = [], step = [], tries = 0, bad = 0;
  const light = v => jobs[k].m.map(r => r.reduce((s, a, i) => s + a * v[i], 0));
  const button = (t, f, a = {}) => el('button', { type: 'button', onclick: f, ...a }, t);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Các tay vặn, hai ngọn đèn, và bản đồ những ánh sáng làm được' : 'The handles, the two lamps, and a map of the lights that can be made' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div'), tabs = jobs.map((j, i) => button(j.name, () => { k = i; reset(); }));
  function draw() {
    const j = jobs[k], b = light(x), n = x.length, U = 13, X = 292, Y = 150, kids = [el('rect', { width: W, height: H, fill: '#fffdf7' })];
    const put = (t, a, s) => kids.push(el(t, a, ...(s === undefined ? [] : [s]))), dot = (cx, cy, r, fill, a = {}) => put('circle', { cx, cy, r, fill, stroke: S, 'stroke-width': 2, ...a });
    const word = (tx, ty, s, size, fill = S) => put('text', { x: tx, y: ty, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill }, s);
    put('rect', { x: 10, y: 24, width: 220, height: 70, rx: 10, fill: '#9a6b3f', stroke: S, 'stroke-width': 2 });
    x.forEach((v, i) => { const cx = 10 + 220 * (i + .5) / n; dot(cx, 59, 24, '#fffdf7'); word(cx, 67, num(v), 22); if (j.hot === i && v) put('path', { d: `M${cx - 6} 20 q-7 -7 0 -14 M${cx + 6} 20 q-7 -7 0 -14`, fill: 'none', stroke: '#c2410c', 'stroke-width': 3, 'stroke-linecap': 'round' }); });
    b.forEach((v, i) => { const cx = 74 + 92 * i; dot(cx, 160, 34, '#222c42'); if (v > 0) dot(cx, 160, 34 * (.42 + .055 * Math.min(10, v)), '#ffcf5a', { stroke: 'none' }); word(cx, 168, num(v), 22, v > 0 ? S : '#fffdf7'); });
    put('rect', { x: X - 4 * U, y: Y - 10 * U, width: 13 * U, height: 14 * U, fill: '#fbf6e8', stroke: '#b8ad94' });
    if (j.m === chains) put('rect', { x: X - 4 * U, y: Y - 10 * U, width: 13 * U, height: 14 * U, fill: '#4d7c5a', opacity: .25 }); else put('line', { x1: X - 2 * U, y1: Y + 4 * U, x2: X + 5 * U, y2: Y - 10 * U, stroke: '#4d7c5a', 'stroke-width': 8, opacity: .5 });
    put('line', { x1: X - 4 * U, x2: X + 9 * U, y1: Y, y2: Y, stroke: S, 'stroke-width': 1.5 }); put('line', { x1: X, x2: X, y1: Y - 10 * U, y2: Y + 4 * U, stroke: S, 'stroke-width': 1.5 });
    if (j.goal) put('circle', { cx: X + U * j.goal[0], cy: Y - U * j.goal[1], r: 11, fill: 'none', stroke: '#c2410c', 'stroke-width': 3, 'stroke-dasharray': '4 3' });
    dot(X + U * Math.max(-4, Math.min(9, b[0])), Y - U * Math.max(-4, Math.min(10, b[1])), 6.5, '#ffcf5a');
    svg.replaceChildren(...kids);
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === k));
    rows.replaceChildren(...step.map((d, i) => el('div', { class: 'row' }, el('span', {}, `${vi ? 'Tay vặn' : 'Handle'} ${i + 1}: `), ...[-2, -1, 0, 1, 2].map(s => button(s > 0 ? '+' + s : num(s), () => { step[i] = s; draw(); }, { 'aria-pressed': d === s, 'aria-label': `${vi ? 'Tay vặn' : 'Handle'} ${i + 1}: ${s}` })))));
  }
  function turn() {
    const j = jobs[k], was = light(x), next = x.map((v, i) => v + step[i]);
    if (step.every(d => !d)) { say.textContent = vi ? 'Chọn bước cho ít nhất một tay vặn đã.' : 'First choose a step for at least one handle.'; return; }
    if (next.some(v => Math.abs(v) > 12)) { say.textContent = vi ? 'Tay vặn không quay xa hơn thế được.' : 'A handle does not go further than that.'; return; }
    x = next; tries++; const b = light(x), same = b.every((v, i) => v === was[i]); draw();
    if (j.goal) {
      if (b.every((v, i) => v === j.goal[i])) say.textContent = vi ? 'Đúng ánh sáng ấy rồi! Bây giờ hãy tìm thêm một cách khác cho cùng ánh sáng này.' : 'That is the light! Now find another way to the same light.';
      else if (k === 3 && tries > 3) say.textContent = vi ? 'Không được đâu. Mỗi tay vặn đều cho ông trưởng làng gấp đôi ông thư ký, nên mọi ánh sáng nằm trên một đường thẳng. Hai người chỉ bằng nhau khi tất cả tối.' : 'It cannot be done. Each handle gives the mayor twice as much as the clerk, so all lights lie on one line. The two are equal only when it is dark.';
      else say.textContent = same ? (vi ? 'Đèn không đổi chút nào. Bạn vừa đi trong căn phòng thứ hai.' : 'The light has not changed at all. You have walked in the second room.') : (vi ? 'Đèn đổi rồi. Nhìn điểm vàng trên bản đồ.' : 'The light has changed. Watch the yellow point on the map.');
      return;
    }
    if (!same) { bad++; say.textContent = vi ? 'Nháy đèn! Cô Eleanor ngẩng đầu lên.' : "A flicker! Eleanor's head comes up."; }
    else if (x[j.hot] === 0) { say.textContent = bad ? (vi ? 'Tay vặn đã nguội, nhưng có người đã thấy đèn nháy. Làm lại từ đầu xem.' : 'The handle is cool, but somebody has seen a flicker. Try it from the start.') : (vi ? 'Tay vặn đã nguội, và không ai thấy gì hết. Con mèo gật đầu.' : 'The handle is cool, and nobody has seen anything. The cat nods.'); }
    else say.textContent = vi ? 'Không ai thấy gì cả. Tiếp đi.' : 'Nobody has seen anything. Go on.';
  }
  function reset() { x = jobs[k].start.slice(); step = x.map(() => 0); tries = bad = 0; draw(); say.textContent = jobs[k].text; }
  box.append(el('div', { class: 'row' }, ...tabs), svg, rows, say, el('div', { class: 'row' }, button(vi ? 'Vặn tất cả cùng lúc' : 'Turn all together', turn), button(vi ? 'Từ đầu' : 'From the start', reset)));
  reset();
});
