Tales.start('roads', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 300;
  const L = [0, 0, 45], R = [10, 0, 45], A = [1, 10, -2], sign = x => num(x, 0).replace('-', '−');
  const at = (p, d, t) => p.map((u, i) => u + t * d[i]), pt = p => `(${p.map(sign).join(vi ? '; ' : ', ')})`;
  let j = 0, t = 4, s = 3, eye = 90, dz = 1, done = false;
  const O = () => [1, 20, dz], a = () => at(L, A, t), o = () => at(R, O(), s);
  const jobs = [
    { name: vi ? 'Trên bản đồ' : 'On the map', ask: vi ? 'Bạn nhìn thẳng từ trên xuống. Đẩy hai ngọn đèn dọc theo hai con đường, cho đến khi ngọn này nằm trên ngọn kia.' : 'You look straight down. Push the two lamps along their roads until one of them lies on the other.' },
    { name: vi ? 'Từ bên cạnh' : 'From the side', ask: vi ? 'Hai ngọn đèn nằm ở dấu chéo. Bây giờ hạ mắt xuống từ từ, cho đến khi bạn nhìn từ bên cạnh.' : 'The lamps are on the cross. Now let your eye go down slowly until you look from the side.' },
    { name: vi ? 'Quay ống đồng' : 'Turn the tube', ask: vi ? 'Quay ống của Oliver lên hay xuống, cho đến khi hai con đường gặp nhau thật. Hạ mắt xuống để kiểm tra.' : 'Turn Oliver\'s tube up or down until the two roads really meet. Lower your eye to check it.' }];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Hai con đường thẳng đi ra từ hai ô cửa sổ, và mỗi con đường có một ngọn đèn' : 'Two straight roads that start at two windows, with a lamp on each of them' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slide = (name, label, min, max, get, set) => {
    const input = el('input', { type: 'range', name, min, max, step: 1, 'aria-label': label, oninput: e => { set(+e.target.value); draw(); tell(); } });
    input.style.flex = '1';
    return { row: el('div', { class: 'row' }, el('span', {}, label), input), show(on) { this.row.style.display = on ? '' : 'none'; input.value = get(); } };
  };
  const st = slide('left', vi ? 'Đèn trên đường của Alice' : 'Lamp on Alice\'s road', 0, 26, () => t, x => { t = x; });
  const ss = slide('right', vi ? 'Đèn trên đường của Oliver' : 'Lamp on Oliver\'s road', 0, 13, () => s, x => { s = x; });
  const sd = slide('tube', vi ? 'Ống của Oliver: xuống hay lên' : 'Oliver\'s tube: down or up', -7, 3, () => dz, x => { dz = x; });
  const se = slide('eye', vi ? 'Mắt: từ bên cạnh hay từ trên' : 'Your eye: from the side or from above', 0, 90, () => eye, x => { eye = x; });
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  const gap = () => o()[2] - a()[2];
  function reset() {
    [t, s, eye, dz] = [[4, 3, 90, 1], [20, 10, 90, 1], [20, 10, 50, 1]][j]; done = false;
    st.show(j === 0); ss.show(j === 0); sd.show(j === 2); se.show(j > 0);
    modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); draw(); say.textContent = jobs[j].ask;
  }
  function tell() {
    const p = a(), q = o(), here = vi ? `Alice: ${pt(p)}. Oliver: ${pt(q)}. ` : `Alice: ${pt(p)}. Oliver: ${pt(q)}. `;
    if (j === 0) {
      done = t === 20 && s === 10;
      say.textContent = here + (done ? (vi ? 'Hai số đầu giống hệt nhau, nên trên bản đồ đây là một chỗ duy nhất. Alice cần 20 bước, Oliver cần 10. Còn số thứ ba thì sao?' : 'The first two numbers are the same, so on the map this is one place. Alice needs 20 steps and Oliver needs 10. But what about the third number?') : '');
    } else if (j === 1) {
      done = eye <= 8;
      say.textContent = done ? (vi ? `${here}Một ngọn đèn ở độ cao 5 mét, ngọn kia ở 55 mét. Từ bên cạnh, hai con đường chỉ gặp nhau ở cửa sổ, mà hai cửa sổ thì cách nhau 10 mét.` : `${here}One lamp is 5 metres up and the other is 55. From the side the roads only meet at the windows, and the windows are 10 metres apart.`) : (vi ? 'Hai con đường đang rời nhau ra. Hạ mắt xuống nữa đi.' : 'The roads are coming apart. Go on down.');
    } else {
      done = gap() === 0;
      say.textContent = done ? (vi ? 'Cả ba số đều giống nhau. Bây giờ nhìn từ đâu thì hai con đường cũng gặp nhau. Bạn cứ thử đi.' : 'All three numbers are the same. Now the roads meet from wherever you look. Try it.') : here + (vi ? `Đường của Oliver ${gap() > 0 ? 'cao hơn' : 'thấp hơn'} ${sign(Math.abs(gap()))} mét.` : `Oliver's road is ${sign(Math.abs(gap()))} metres too ${gap() > 0 ? 'high' : 'low'}.`);
    }
  }
  function draw() {
    const e = Math.sin(eye * Math.PI / 180), c = Math.cos(eye * Math.PI / 180);
    const v = p => [26 + 1.62 * p[1], 60 * e + 200 * c + 6 * p[0] * e - 3.2 * p[2] * c];
    const ln = (p, q, col, w, dash) => el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', ...(dash ? { 'stroke-dasharray': dash } : {}) });
    const kids = [el('rect', { width: W, height: H, fill: '#f3f5f8' })];
    kids.push(el('rect', { x: 26 + 1.62 * 90, y: 14 * e + 200 * c, width: 1.62 * 170, height: 272 * e + 2, fill: '#fffef9', stroke: '#cfc8b6' }));
    const roads = [[L, A, 26, '#c79a2b', a()], [R, O(), 13, '#1d4ed8', o()]];
    for (const [p, d, n, col] of roads) {
      kids.push(ln(v(p), v(at(p, d, n)), col, 3.4));
      for (let i = 1; i < n; i++) { const [x, y] = v(at(p, d, i)); kids.push(el('circle', { cx: x, cy: y, r: 2.4, fill: col })); }
      kids.push(el('circle', { cx: v(p)[0], cy: v(p)[1], r: 6, fill: col, stroke: '#3b3a36', 'stroke-width': 1.4 }));
    }
    if (j > 0) kids.push(ln(v(a()), v(o()), '#c2410c', 2, '5 5'));
    for (const [, , , col, p] of roads) { const [x, y] = v(p); kids.push(el('circle', { cx: x, cy: y, r: 15, fill: col, opacity: .3 }), el('circle', { cx: x, cy: y, r: 6, fill: '#fff8dc', stroke: col, 'stroke-width': 2.4 })); }
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, st.row, ss.row, sd.row, se.row, el('div', { class: 'row' }, ...modes)); reset();
});
