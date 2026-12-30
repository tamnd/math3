// The bill of the gate: two piles of slips, and a total that the reader steers to 1.5.
Tales.start('ordered-bill', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#8a8a8a', ORANGE = '#d9730d', BLUE = '#2a6fbb', GREEN = '#2f7d4f';
  const GOAL = 1.5, NEAR = 0.02, NEED = 3;
  let path = [], ups = 0, downs = 0;
  const total = () => path.length ? path[path.length - 1].at : 0;
  const slip = up => up ? 1 / (2 * ups + 1) : -1 / (2 * downs + 2);
  const name = up => up ? (ups ? `+1/${2 * ups + 1}` : '+1') : `−1/${2 * downs + 2}`;
  const take = up => { const v = slip(up); path.push({ at: total() + v, up }); if (up) ups++; else downs++; };
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Đường đi của tổng riêng sau từng tờ phiếu. Vạch đứt nét nằm ở 1,5.' : 'The path of the total after each slip. The dashed line is at 1.5.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X0 = 60, X1 = 620, LOW = 285, HIGH = 25;
  const text = (x, y, s, at, fill = INK, size = 16) => el('text', { x, y, 'text-anchor': at, 'font-size': size, fill }, s);
  function draw() {
    // the window shows the last 40 slips, and its height follows the path
    const first = Math.max(0, path.length - 40), seen = path.slice(first), before = first ? path[first - 1].at : 0;
    const top = Math.max(2.2, before, ...seen.map(p => p.at)) + 0.1, low = Math.min(0, before, ...seen.map(p => p.at)) - (Math.min(0, before, ...seen.map(p => p.at)) < 0 ? 0.1 : 0);
    const y = v => LOW - (v - low) / (top - low) * (LOW - HIGH), x = k => X0 + k * (X1 - X0) / 40;
    const kids = [el('rect', { x: X0, y: y(GOAL + NEAR), width: X1 - X0, height: y(GOAL - NEAR) - y(GOAL + NEAR), fill: GREEN, opacity: 0.25 })];
    for (let v = Math.ceil(low); v <= top; v++) kids.push(el('line', { x1: X0, x2: X1, y1: y(v), y2: y(v), stroke: v ? '#dddddd' : INK, 'stroke-width': 1.5 }), text(X0 - 10, y(v) + 5, num(v, 0), 'end'));
    kids.push(el('line', { x1: X0, x2: X1, y1: y(GOAL), y2: y(GOAL), stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '7 5' }), text(X0 - 10, y(GOAL) + 5, num(GOAL, 1), 'end', INK));
    let a = [x(0), y(before)];
    seen.forEach((p, i) => {
      const b = [x(i + 1), y(p.at)], c = p.up ? ORANGE : BLUE;
      kids.push(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': 3 }), el('circle', { cx: b[0], cy: b[1], r: 3.5, fill: c }));
      a = b;
    });
    kids.push(el('circle', { cx: a[0], cy: a[1], r: 6, fill: INK }), text(X0, 314, vi ? `từ tờ thứ ${first + 1}` : `from slip ${first + 1}`, 'start', GREY), text(X1, 314, vi ? 'mỗi bước là một tờ phiếu' : 'each step is one slip', 'end', GREY));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const t = total(), far = Math.abs(t - GOAL), done = far < NEAR && downs >= NEED;
    let s = vi ? `Đã dùng ${path.length} tờ: ${ups} phiếu thu, ${downs} phiếu hoàn. Tổng riêng ${num(t, 3)}, cách đích ${num(far, 3)}. ` : `${path.length} slips used: ${ups} charges, ${downs} refunds. Total ${num(t, 3)}, distance to the goal ${num(far, 3)}. `;
    if (done && path.length === 20) s += vi ? 'Tới đích, sau 20 tờ. Hãy thử một lối khác: có lối nào ít tờ hơn không?' : 'You are there, after 20 slips. Try another way: is there one with fewer slips?';
    else if (done) s += vi ? 'Tới đích. Có làm được với ít tờ hơn không?' : 'You are there. Can it be done with fewer slips?';
    else if (far < NEAR) s += vi ? `Đủ gần rồi, nhưng phải có ít nhất ${NEED} phiếu hoàn.` : `Near enough, but you need at least ${NEED} refunds.`;
    else if (t > GOAL) s += vi ? 'Bạn đang ở trên vạch.' : 'You are above the line.';
    else s += vi ? 'Bạn đang ở dưới vạch.' : 'You are below the line.';
    say.textContent = s;
  }
  const button = (label, title, f) => el('button', { type: 'button', 'aria-label': title, onclick: () => { f(); show(); } }, label);
  const more = button('', '', () => take(true)), less = button('', '', () => take(false));
  function show() {
    more.textContent = (vi ? 'Phiếu thu ' : 'Charge ') + name(true);
    less.textContent = (vi ? 'Phiếu hoàn ' : 'Refund ') + name(false);
    more.setAttribute('aria-label', vi ? `Lấy phiếu thu ${name(true)}` : `Take the charge ${name(true)}`);
    less.setAttribute('aria-label', vi ? `Lấy phiếu hoàn ${name(false)}` : `Take the refund ${name(false)}`);
    draw(); tell();
  }
  box.append(svg, say, el('div', { class: 'row' }, more, less,
    button(vi ? '10 phiếu thu' : '10 charges', vi ? 'Lấy luôn mười phiếu thu' : 'Take ten charges at once', () => { for (let k = 0; k < 10; k++) take(true); }),
    button(vi ? 'Một tờ theo quy tắc' : 'One slip by the rule', vi ? 'Lấy một tờ theo quy tắc của Oliver' : 'Take one slip by the rule of Oliver', () => take(total() <= GOAL)),
    button(vi ? 'Làm lại' : 'Begin again', vi ? 'Trả hết phiếu về hai chồng' : 'Put all slips back on the two piles', () => { path = []; ups = downs = 0; })));
  take(true);
  show();
});
