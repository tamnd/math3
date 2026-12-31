// The play: four posts on the old meadow, and the doubt between the boards and the sheets.
Tales.start('post-bet', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', LAND = '#dbe7c6', EDGE = '#1f4e79', BOARD = '#e3a45c', RUST = '#a85000', SHEET = '#2f6fbf';
  const EQUAL = [20, 40, 60, 80], X0 = 50, SX = 5.4, Y0 = 290, SY = 2, deep = x => 20 + x * x / 100, at = (x, y) => [X0 + x * SX, Y0 - y * SY];
  let posts = [...EQUAL], task = 0, solved = false;
  const show = v => num(v, Math.abs(v - Math.round(v)) < .05 ? 0 : 1);
  const tasks = [
    { ask: vi ? 'Làm cho phần còn ngờ nhỏ hơn 2000 mét vuông.' : 'Make the doubt smaller than 2000 square metres.', ok: d => d < 1999.99,
      won: vi ? 'Tốt hơn các dải bằng nhau rồi. Những dải nào của bạn hẹp, và vì sao?' : 'This beats the equal strips. Which of your strips are narrow, and why?' },
    { ask: vi ? 'Làm cho phần còn ngờ nhỏ hơn 1850.' : 'Now make it smaller than 1850.', ok: d => d < 1850,
      won: vi ? 'Với bốn cọc ở mét chẵn, không ai xuống được dưới 1821,9. Sáu dải bằng nhau thì được khoảng 1667.' : 'With four posts at whole metres nobody gets below 1821.9. Six equal strips have about 1667.' },
    { ask: vi ? 'Tìm chỗ cắm thật tệ: phần còn ngờ lớn hơn 9000.' : 'Find very bad places: a doubt of more than 9000.', ok: d => d > 9000,
      won: vi ? 'Một dải duy nhất gánh gần hết chỗ chênh về chiều sâu. Có thêm nghìn cọc cạnh bốn cọc này cũng thế.' : 'One single strip carries almost the whole difference in depth. A thousand more posts beside these four would not help.' }
  ];
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': vi ? 'Cánh đồng với bốn cọc, ván ở trong và vải ở ngoài' : 'The meadow with four posts, the boards inside and the sheets outside' });
  const goal = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, fill = INK, bold = 400) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': bold, fill }, s);
  const shown = posts.map(() => el('b', {}));
  const sliders = posts.map((p, i) => el('input', { type: 'range', min: 1, max: 99, step: 1, value: p, 'aria-label': vi ? `Cọc ${i + 1}, số mét tính từ cổng` : `Post ${i + 1}, metres from the gate`, oninput: e => { posts[i] = +e.target.value; draw(); } }));
  const cell = i => { sliders[i].style.width = '100%'; sliders[i].style.minWidth = '0'; const l = el('label', {}, vi ? `Cọc ${i + 1}: ` : `Post ${i + 1}: `, shown[i], sliders[i]); l.style.flex = '1 1 9em'; l.style.minWidth = '0'; return l; };
  const next = el('button', { type: 'button', onclick: () => { task = (task + 1) % tasks.length; draw(); } });
  const back = el('button', { type: 'button', onclick: () => { posts = [...EQUAL]; posts.forEach((p, i) => { sliders[i].value = p; }); draw(); } }, vi ? 'Cắm lại đều nhau' : 'Back to equal strips');
  function draw() {
    const row = [0, ...[...posts].sort((a, b) => a - b), 100], kids = [], shore = [];
    for (let x = 0; x <= 100; x += 2) shore.push(at(x, deep(x)).join(','));
    kids.push(el('polygon', { points: [at(0, 0).join(','), ...shore, at(100, 0).join(',')].join(' '), fill: LAND }));
    let low = 0, high = 0;
    row.slice(1).forEach((b, i) => {
      const a = row[i], w = (b - a) * SX; if (b === a) return;
      low += deep(a) * (b - a); high += deep(b) * (b - a);
      const [x, y] = at(a, deep(b)), [, u] = at(a, deep(a));
      kids.push(el('rect', { x, y, width: w, height: Y0 - y, fill: SHEET, 'fill-opacity': .13, stroke: SHEET, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }),
        el('rect', { x, y: u, width: w, height: Y0 - u, fill: BOARD, 'fill-opacity': .55, stroke: RUST, 'stroke-width': 1.5 }));
    });
    kids.push(el('polyline', { points: shore.join(' '), fill: 'none', stroke: EDGE, 'stroke-width': 3 }), el('line', { x1: X0, y1: Y0, x2: X0 + 100 * SX, y2: Y0, stroke: INK, 'stroke-width': 4 }));
    for (const p of posts) kids.push(el('line', { x1: at(p, 0)[0], x2: at(p, 0)[0], y1: Y0 - 8, y2: Y0 + 12, stroke: RUST, 'stroke-width': 5 }));
    for (const p of [0, 50, 100]) kids.push(text(at(p, 0)[0], Y0 + 34, p));
    svg.replaceChildren(...kids);
    posts.forEach((p, i) => { shown[i].textContent = p; });
    const doubt = high - low; solved = tasks[task].ok(doubt);
    goal.textContent = (vi ? `Việc ${task + 1} trong ${tasks.length}. ` : `Task ${task + 1} of ${tasks.length}. `) + tasks[task].ask;
    say.textContent = (vi ? `Cọc ở ${row.slice(1, 5).join('; ')}. Ván ${show(low)} m², vải ${show(high)} m², còn ngờ ${show(doubt)} m². ` : `Posts at ${row.slice(1, 5).join(', ')}. Boards ${show(low)} m², sheets ${show(high)} m², doubt ${show(doubt)} m². `) + (solved ? tasks[task].won : '');
    next.textContent = solved ? (task === tasks.length - 1 ? (vi ? 'Làm lại từ việc đầu' : 'Start again') : (vi ? 'Việc tiếp theo' : 'Next task')) : (vi ? 'Bỏ qua việc này' : 'Skip this task');
  }
  box.append(goal, svg, say, el('div', { class: 'row' }, cell(0), cell(1)), el('div', { class: 'row' }, cell(2), cell(3)), el('div', { class: 'row' }, next, back));
  draw();
});
