Tales.start('garland', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 260, X = 210, Y = 130, U = 17, D = 80;
  const jobs = [
    { name: vi ? 'Vòm' : 'Arch', p: [4, 0, -1, 0] },
    { name: vi ? 'Vòm đi sang phải' : 'Walking arch', p: [3, 2, -1, 0] },
    { name: vi ? 'Cái bát' : 'Bowl', p: [-3, 0, 1, 0] },
    { name: vi ? 'Dốc' : 'Slope', p: [2, -1, 0, 0] },
    { name: vi ? 'Sóng của cô Eleanor' : "Eleanor's wave", p: [0, -4, 0, 1] }];
  const names = [['1', 'x', 'x²', 'x³'], ['1', '1 + x', '1 + x + x²', 'x³']];
  let k = 0, red = 0, four = false, h = [0, 0, 0, 0], tries = 0;
  const poly = () => red ? [h[0] + h[1] + h[2], h[1] + h[2], h[2], h[3]] : h.slice();
  const at = (p, x) => p.reduce((s, c, i) => s + c * x ** i, 0);
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Chín ngọn đèn treo trên dây và chín cái vòng phải tới' : 'Nine lamps on strings and nine rings that they must reach' });
  const rule = el('p', { class: 'say' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const tabs = jobs.map((j, i) => button(j.name, () => { k = i; four = false; reset(); }));
  const boards = [vi ? 'Bảng nâu' : 'Brown board', vi ? 'Bảng đỏ' : 'Red board'].map((t, i) => button(t, () => { red = i; h = [0, 0, 0, 0]; draw(); say.textContent = i ? (vi ? 'Bây giờ là ba viên gạch đỏ của Alice. Làm lại đúng đường ấy đi.' : "These are Alice's three red bricks. Make the same curve again.") : (vi ? 'Ba viên gạch của Oliver.' : "Oliver's three bricks."); }));
  const labels = h.map(() => el('span')), slides = h.map((_, i) => el('input', { type: 'range', min: -6, max: 6, step: 1, value: 0, 'aria-label': `${vi ? 'Tay vặn' : 'Handle'} ${i + 1}`, oninput: e => { h[i] = +e.target.value; tries++; draw(); check(); } }));
  const rows = h.map((_, i) => el('div', { class: 'row' }, labels[i], slides[i]));
  const more = button(vi ? 'Thanh thứ tư' : 'A fourth rod', () => { four = true; draw(); say.textContent = vi ? 'Trên thanh thứ tư, bánh xe to bằng khoảng cách nhân với chính nó rồi nhân lần nữa.' : 'On the fourth rod the wheels are distance times distance times distance.'; });
  function draw() {
    const p = poly(), goal = jobs[k].p, y = v => Math.max(10, Math.min(H - 6, Y - U * v)), c = red ? '#b8452e' : '#9a6b3f';
    const kids = [el('rect', { width: W, height: H, fill: '#eef4f6' }), el('line', { x1: 0, x2: W, y1: Y, y2: Y, stroke: '#7a7468', 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }), el('rect', { width: W, height: 8, fill: c })];
    for (let i = -2; i <= 2; i++) kids.push(el('text', { x: X + D * i, y: H - 6, 'text-anchor': 'middle', 'font-size': 13, fill: '#7a7468' }, num(i)));
    for (let i = -4; i <= 4; i++) { const x = X + D * i / 2; kids.push(el('circle', { cx: x, cy: y(at(goal, i / 2)), r: 13, fill: 'none', stroke: '#c2410c', 'stroke-width': 3, 'stroke-dasharray': '5 3' })); }
    for (let i = -4; i <= 4; i++) { const x = X + D * i / 2, z = y(at(p, i / 2)); kids.push(el('line', { x1: x, x2: x, y1: 8, y2: z, stroke: '#9aa3ab', 'stroke-width': 1.2 }), el('circle', { cx: x, cy: z, r: 8.5, fill: '#ffcf5a', stroke: '#26211f', 'stroke-width': 1.6 })); }
    svg.replaceChildren(...kids);
    h.forEach((v, i) => { slides[i].value = v; labels[i].textContent = `${num(v)} · (${names[red][i]})`; rows[i].style.display = i < 3 || four ? '' : 'none'; });
    more.style.display = k === 4 && !four ? '' : 'none';
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); boards.forEach((b, i) => b.setAttribute('aria-pressed', i === red));
    const term = (v, s, first) => !v ? '' : (v < 0 ? (first ? '−' : ' − ') : first ? '' : ' + ') + (Math.abs(v) === 1 && s ? s : num(Math.abs(v)) + s);
    rule.textContent = (vi ? 'Đường cong: ' : 'The curve: ') + (p.reduce((t, v, i) => t + term(v, ['', 'x', 'x²', 'x³'][i], !t), '') || '0');
  }
  function check() {
    const p = poly(), goal = jobs[k].p;
    if (p.every((v, i) => v === goal[i])) say.textContent = k === 4 ? (vi ? 'Đấy là sóng. Nó cần bốn viên gạch.' : 'That is the wave. It needs four bricks.') : red ? (vi ? 'Đúng! Cũng đường ấy, bằng những viên gạch khác.' : 'Right! The same curve from other bricks.') : (vi ? 'Đúng! Bây giờ sang bảng đỏ làm lại xem.' : 'Right! Now try it on the red board.');
    else if (k === 4 && !four) say.textContent = tries > 5 ? (vi ? 'Đường của ba tay vặn cắt một đường nằm ngang nhiều nhất là hai lần. Sóng này cắt nét đứt ba lần. Ba tay vặn không làm được đâu.' : 'A curve from three handles meets a level line twice at most. This wave meets the dashed line three times. Three handles cannot do it.') : (vi ? 'Thử thêm chút nữa. Nhìn cả hai nửa.' : 'Go on trying. Watch both halves.');
    else { const n = [-2, -1, 0, 1, 2].filter(x => Math.abs(at(p, x) - at(goal, x)) < 1e-9).length; say.textContent = vi ? `Ở năm vạch phấn, ${n} ngọn đèn đã nằm trong vòng.` : `At the five marks, ${n} of the lamps ${n === 1 ? 'is' : 'are'} in the rings.`; }
  }
  function reset() { h = [0, 0, 0, 0]; tries = 0; draw(); say.textContent = vi ? 'Vặn các tay vặn cho đến khi đèn nằm trong vòng.' : 'Turn the handles until the lamps sit in the rings.'; }
  box.append(el('div', { class: 'row' }, ...tabs), el('div', { class: 'row' }, ...boards), svg, ...rows, rule, say, el('div', { class: 'row' }, button(vi ? 'Về số không' : 'Back to nought', reset), more));
  reset();
});
