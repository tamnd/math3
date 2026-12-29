Tales.start('next-plate', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', RED = '#c2410c', GREEN = '#4d7c5a', INK = '#3b3a36', CLAY = '#d2a57c', GREY = '#a59d8c';
  // each plate: tenths left along its strongest road, tenths left across, and the road in degrees
  const PLATES = [[9, 7, 45], [9.5, 7.5, 20], [9, 8, 125]], RAD = Math.PI / 180;
  let n = 0, turn = 0, beside = false, made = null, tries = 0, note = '';
  const svg = el('svg', { viewBox: '0 0 640 400', role: 'img', 'aria-label': vi ? 'Cái đĩa dài nằm trên viên gạch có 24 vạch, và một cái thước đặt từ tâm ra mép.' : 'A long plate on a tile with 24 marks, and a ruler from the middle to the rim.' });
  const task = el('p', { style: 'font-weight:bold' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (u, v, s, c = INK, size = 19) => el('text', { x: u, y: v, fill: c, 'font-size': size }, s);
  const line = (a, b, c, w, more = {}) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const put = (k, cx, cy) => ([x, y]) => [cx + k * x, cy - k * y];
  // squeeze by p along the road d and by q across it
  const squeeze = ([x, y], p, q, d) => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD), a = p * (x * c + y * s), b = q * (y * c - x * s); return [a * c - b * s, a * s + b * c]; };
  const ray = (t, r = 10) => [r * Math.cos(t * RAD), r * Math.sin(t * RAD)];
  const fire = v => { const [lo, sh, d] = PLATES[n]; return squeeze(v, lo / 10, sh / 10, d); };
  const along = () => { const [lo, sh, d] = PLATES[n]; return (lo + sh) / 2 + (lo - sh) / 2 * Math.cos(2 * (turn - d) * RAD); };
  const slide = () => { const [lo, sh, d] = PLATES[n]; return (lo - sh) / 2 * Math.sin(2 * (d - turn) * RAD); };
  const shape = (f, at) => Array.from({ length: 120 }, (_, i) => at(f(ray(3 * i))).map(z => z.toFixed(1)).join(',')).join(' ');
  const next = v => { const [lo, sh] = PLATES[n]; return fire(squeeze(v, sh / 10, lo / 10, made)); };
  function sides() { const L = Array.from({ length: 1800 }, (_, i) => Math.hypot(...next(ray(i / 10)))); return [Math.max(...L), Math.min(...L)]; }
  const right = () => made !== null && (made - PLATES[n][2]) % 180 === 0;
  function draw() {
    const at = put(16.2, 196, 200), kids = [el('rect', { x: 8, y: 12, width: 376, height: 376, rx: 6, fill: '#e6dcc6', stroke: INK, 'stroke-width': 2 }), el('polygon', { points: shape(fire, at), fill: CLAY, stroke: INK, 'stroke-width': 2.4 })];
    for (let t = 0; t < 360; t += 15) kids.push(line(at(ray(t, 9.8)), at(ray(t, 10.4)), INK, 2.6), line(at(fire(ray(t, 9.3))), at(fire(ray(t))), RED, 2.6));
    kids.push(el('g', { transform: `rotate(${-turn} 196 200)` }, el('rect', { x: 196, y: 200, width: 168, height: 20, fill: '#f7e7b0', stroke: INK, 'stroke-width': 1.5 }), ...Array.from({ length: 10 }, (_, i) => line([196 + 16.2 * (i + 1), 200], [196 + 16.2 * (i + 1), 207], INK, 1.4))));
    const foot = at(ray(turn, along())), mark = at(fire(ray(turn)));
    if (beside) kids.push(line(foot, mark, RED, 5), el('circle', { cx: mark[0], cy: mark[1], r: 6, fill: Math.abs(slide()) < 1e-6 ? GREEN : RED }));
    kids.push(text(404, 40, vi ? 'Theo thước' : 'Along the ruler'), text(404, 70, num(Math.round(along() * 10) / 10, 1), INK, 28));
    if (beside) {
      const s = slide(), none = Math.abs(s) < 1e-6;
      kids.push(text(404, 108, vi ? 'Lệch ngang' : 'Beside the ruler'), text(404, 138, none ? (vi ? 'không' : 'nothing') : `${num(Math.abs(s), 2)} ${s > 0 ? (vi ? 'về bên trái' : 'to the left') : vi ? 'về bên phải' : 'to the right'}`, none ? GREEN : RED, 24));
    }
    if (made !== null) {
      const to = put(14, 510, 270), [a, b] = sides();
      kids.push(el('polygon', { points: shape(next, to), fill: CLAY, stroke: right() ? GREEN : INK, 'stroke-width': right() ? 4 : 2.4 }), el('circle', { cx: 510, cy: 270, r: 14 * Math.sqrt(a * b), fill: 'none', stroke: GREY, 'stroke-width': 2, 'stroke-dasharray': '6 6' }));
      kids.push(text(404, 392, vi ? `Đĩa mới: dài ${num(a, 1)}, ngắn ${num(b, 1)}` : `New plate: long ${num(a, 1)}, short ${num(b, 1)}`, right() ? GREEN : INK, 16));
    }
    svg.replaceChildren(...kids);
    task.textContent = vi ? `Đĩa ${n + 1} trên 3. Tìm phương mạnh nhất, rồi nặn cái đĩa sau sao cho ra lò thì tròn. Đã nặn: ${tries}.` : `Plate ${n + 1} of 3. Find the strongest direction, and press the next plate so that it comes out round. Pressed so far: ${tries}.`;
    say.textContent = note || (vi ? 'Thước đang chỉ vạch thứ nhất, bên phải.' : 'The ruler lies on the first mark, on the right.');
    more.style.display = right() ? '' : 'none'; more.textContent = n === 2 ? (vi ? 'Chơi lại' : 'Play again') : vi ? 'Đĩa tiếp theo' : 'Next plate';
    look.disabled = beside; press.disabled = right(); turns.forEach(b => { b.disabled = right(); });
  }
  const button = (label, act) => el('button', { type: 'button', onclick: act }, label);
  const spin = d => () => { turn = (turn + d + 360) % 360; made = null; note = vi ? `Thước xoay đến ${turn} độ và chỉ ${num(Math.round(along() * 10) / 10, 1)} đốt.` : `The ruler lies at ${turn} degrees and shows ${num(Math.round(along() * 10) / 10, 1)} fingers.`; draw(); };
  const turns = [[15, vi ? 'Trái 15°' : 'Left 15°'], [5, vi ? 'Trái 5°' : 'Left 5°'], [-5, vi ? 'Phải 5°' : 'Right 5°'], [-15, vi ? 'Phải 15°' : 'Right 15°']].map(([d, s]) => button(s, spin(d)));
  const look = button(vi ? 'Nhìn sang bên thước' : 'Look beside the ruler', () => { beside = true; note = vi ? 'Vạch đỏ đậm cho thấy dấu trên đĩa đã trượt sang bên thước bao nhiêu.' : 'The thick red line shows how far the mark on the plate has slid beside the ruler.'; draw(); });
  const press = button(vi ? 'Nặn đĩa mới theo thước' : 'Press the next plate here', () => {
    made = turn; tries++;
    const [a, b] = sides(), same = Math.round(along() * 10) === Math.round(PLATES[n][0] * 10);
    if (right()) note = vi ? `Tròn! Hướng nào cũng ${num(a, 1)} đốt. Trên con đường này không có gì trượt sang bên.` : `It is round! It is ${num(a, 1)} fingers in every direction. On this road nothing slides sideways.`;
    else if (same) note = vi ? `Thước chỉ ${num(PLATES[n][0], 1)}, không số nào lớn hơn nữa, mà cái đĩa vẫn không tròn. Số thì đúng rồi, nhưng đường thì chưa. Hãy nhìn sang bên thước.` : `The ruler shows ${num(PLATES[n][0], 1)}, and there is no larger number, but the plate is still not round. You have the number, but not yet the road. Look beside the ruler.`;
    else note = vi ? 'Ra lò vẫn là một quả trứng. Hãy xoay thước đến chỗ có số lớn hơn.' : 'It has come out as an egg again. Turn the ruler to where the number is larger.';
    draw();
  });
  const more = button('', () => { n = (n + 1) % 3; turn = 0; beside = false; made = null; note = ''; if (n === 0) tries = 0; draw(); });
  box.append(task, svg, say, el('div', { class: 'row' }, ...turns), el('div', { class: 'row' }, look, press, more));
  draw();
});
