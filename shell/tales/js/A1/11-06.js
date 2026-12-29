Tales.start('two-threads', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, GOLD = '#c99a2e', BLUE = '#8fb4ff', STAR = '#f4e3b0', LIGHT = [9.7, 10.3];
  let thumb = false, wrong = 0, saturday = false;
  const X = x => 48 + 13 * x, Y = y => 300 - 13 * y;
  const svg = el('svg', { viewBox: '0 0 360 336', role: 'img', 'aria-label': T('The sky over the Fence with two lines that cross, and the small window of the telescope', 'Khoảng trời trên Hàng Rào với hai đường cắt nhau, và cái cửa sổ nhỏ của kính thiên văn') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), head = el('span', {});
  const slider = el('input', { type: 'range', min: -5, max: 5, step: 1, value: 0, style: 'width:100%', 'aria-label': T('How wrong the second witness is', 'Nhân chứng thứ hai sai bao nhiêu'), oninput: e => { wrong = +e.target.value; draw(); } });
  const pick = [T('The second thread', 'Sợi chỉ thứ hai'), T("Frederick's thumb", 'Ngón cái ông Frederick')].map((n, i) => el('button', { type: 'button', onclick: () => { thumb = i === 1; wrong = 0; draw(); } }, n));
  const night = el('button', { type: 'button', onclick: () => { saturday = !saturday; draw(); } });
  // the thread: a hundredth on Wednesday is 0.002 in the mean, and so two fingers of height. The thumb: steps of a fifth of a finger
  const height = k => thumb ? 11 + k / 5 : 10 + 2 * k;
  function draw() {
    const y = height(wrong), x = 20 - y, moved = Math.SQRT2 * Math.abs(y - height(0)), off = Math.hypot(x - LIGHT[0], y - LIGHT[1]), hit = off <= 1.5;
    const line = (a, b, c, w, extra) => el('line', { x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]), stroke: c, 'stroke-width': w, ...extra });
    const second = thumb ? line([-2, y], [22, y], BLUE, 3) : line([20.4, -0.4], [-0.4, 20.4], BLUE, 2, { 'stroke-dasharray': '7 7' });
    const kids = [el('rect', { x: 0, y: 0, width: 360, height: 336, rx: 8, fill: '#22304a' }), ...[0, 1, 2, 3, 4, 5, 6].map(k => el('circle', { cx: X(20 * k / 6), cy: Y(0), r: 4, fill: STAR })), line([20.8, -0.8], [-0.8, 20.8], GOLD, 5), second];
    if (saturday) kids.push(el('circle', { cx: X(LIGHT[0]), cy: Y(LIGHT[1]), r: 9, fill: STAR, opacity: 0.35 }), el('circle', { cx: X(LIGHT[0]), cy: Y(LIGHT[1]), r: 5, fill: STAR }));
    kids.push(el('circle', { cx: X(x), cy: Y(y), r: 19.5, fill: 'none', stroke: '#fff', 'stroke-width': 3 }), el('text', { x: X(x) + 28, y: Y(y) - 8, 'font-size': 18, fill: '#fff' }, `${num(x, 1)}${vi ? ';' : ','} ${num(y, 1)}`));
    svg.replaceChildren(...kids);
    slider.value = wrong;
    head.textContent = thumb ? `${T('Height by the thumb on Saturday', 'Độ cao theo ngón cái, thứ Bảy')}: ${num(y, 1)} ` : `${T('Second thread on Wednesday', 'Sợi thứ hai, đêm thứ Tư')}: ${num(5.01 + wrong / 100, 2)} `;
    pick.forEach((b, i) => b.setAttribute('aria-pressed', String(thumb === (i === 1))));
    night.textContent = saturday ? T('Back to Friday', 'Trở lại thứ Sáu') : T('Saturday night', 'Tối thứ Bảy');
    const size = thumb ? num(Math.abs(wrong) / 5, 1) : num(Math.abs(wrong) / 100, 2);
    const far = wrong ? T(`A change of ${size} moved the place by ${num(moved, 1)} fingers.`, `Đổi ${size} ngón thì chỗ ấy chạy ${num(moved, 1)} ngón.`) : T('Move the slider by one step.', 'Hãy kéo thanh trượt một nấc.');
    const end = !saturday ? '' : hit ? T(` The light is in the window, ${num(off, 1)} from the middle.`, ` Ngôi sao nằm trong cửa sổ, cách tâm ${num(off, 1)} ngón.`)
      : off < 3 ? T(` The light is just outside the window, ${num(off, 1)} from the middle.`, ` Ngôi sao ở ngay ngoài cửa sổ, cách tâm ${num(off, 1)} ngón.`)
        : T(` The window is empty. The light is ${num(off, 1)} fingers away.`, ` Cửa sổ trống trơn. Ngôi sao cách đó ${num(off, 1)} ngón.`);
    say.textContent = far + end;
  }
  box.append(svg, say, el('label', { style: 'display:block' }, head, slider), el('div', { class: 'row' }, ...pick, night)); draw();
});
