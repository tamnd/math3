Tales.start('cross-turner', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, rad = Math.PI / 180;
  const gates = [
    { m: [3, 4, 0, 5], name: T('The last gate', 'Cánh cổng cuối cùng'), why: T('The two spokes lie on the axes of the egg, and so on the two lines of the door.', 'Hai căm nằm đúng trên hai trục của quả trứng, tức là trên hai đường khắc của cánh cổng.') },
    { m: [1, 1, 0, 1], name: T('The slide', 'Cổng trượt'), why: T('It is too narrow at the start by just as much as it is too wide at the end, and still the square place is not in the middle.', 'Lúc đầu thiếu bao nhiêu thì lúc cuối thừa bấy nhiêu, thế mà chỗ vuông vẫn không nằm ở chính giữa.') },
    { m: [0, -2, 2, 0], name: T('A gate with a round egg', 'Cổng có quả trứng tròn'), why: T('And here is the surprise: each place is right. This gate turns and makes larger, its egg is a circle, and a circle has no longest way.', 'Bất ngờ là ở đây: chỗ nào cũng đúng. Cổng này xoay và phóng to, quả trứng của nó là hình tròn, mà hình tròn thì không có chiều nào dài nhất.') },
    { m: [1, 2, 3, 1], name: T('A gate that turns the plate over', 'Cổng lật úp cái đĩa'), why: T('The plate has been turned over: red and blue have changed places. Two square spokes are there all the same.', 'Cái đĩa bị lật úp: đỏ và xanh đổi bên cho nhau. Vậy mà hai căm vuông vẫn có.') }];
  let g = 0, turn = 0;
  const go = p => { const [a, b, c, d] = gates[g].m; return [a * p[0] + b * p[1], c * p[0] + d * p[1]]; };
  const spokes = () => { const t = turn * rad; return [[Math.cos(t), Math.sin(t)], [-Math.sin(t), Math.cos(t)]]; };
  const angle = () => { const [u, v] = spokes().map(go); return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) / rad; };
  const svg = el('svg', { viewBox: '0 0 440 250', role: 'img', 'aria-label': T('A round plate with a cross that can be turned, and the egg with the two rods that come out of the gate', 'Cái đĩa tròn với một chữ thập xoay được, và quả trứng với hai thanh từ cổng đi ra') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slider = el('input', { type: 'range', name: 'turn', min: 0, max: 90, step: 1, value: 0, 'aria-label': T('Turn of the cross in degrees', 'Góc xoay của chữ thập, tính bằng độ'), oninput: () => { turn = +slider.value; draw(); tell(); } });
  function draw() {
    const [a, b, c, d] = gates[g].m, most = Math.sqrt((a * a + b * b + c * c + d * d + Math.sqrt(Math.max(0, (a * a + b * b + c * c + d * d) ** 2 - 4 * (a * d - b * c) ** 2))) / 2);
    const k = Math.min(112 / most, 46), L = p => [90 + 62 * p[0], 125 - 62 * p[1]], R = p => [312 + k * p[0], 125 - k * p[1]];
    const out = [el('rect', { width: 440, height: 250, fill: '#fffdf7' }), el('rect', { x: 8, y: 40, width: 164, height: 170, rx: 6, fill: '#f4f0e4', stroke: '#d8d2c2' }), el('rect', { x: 188, y: 5, width: 247, height: 240, rx: 6, fill: '#f4f0e4', stroke: '#d8d2c2' })];
    const ring = Array.from({ length: 72 }, (_, i) => [Math.cos(i * 5 * rad), Math.sin(i * 5 * rad)]);
    for (const [at, f, id] of [[L, p => p, 0], [R, go, 1]]) {
      out.push(el('polygon', { points: ring.map(p => at(f(p)).map(x => x.toFixed(1)).join(',')).join(' '), fill: '#e9d3b4', stroke: '#3b3a36', 'stroke-width': 1.6 }));
      spokes().forEach((p, i) => { const q = f(p), col = ['#1d4ed8', '#c2410c'][i], w = [5, 3][i], [x, y] = at([0, 0]);
        out.push(el('line', { x1: x, y1: y, x2: at([-q[0], -q[1]])[0], y2: at([-q[0], -q[1]])[1], stroke: col, 'stroke-width': w * .5, opacity: .45 }), arrow(x, y, ...at(q), col, w)); });
      out.push(el('circle', { cx: at([0, 0])[0], cy: at([0, 0])[1], r: 4.5, fill: '#c79a2b', stroke: '#3b3a36' }));
    }
    svg.replaceChildren(...out);
  }
  const deg = x => `${num(x, 1)}°`;
  function tell() { say.textContent = `${gates[g].name}. ${T(`The cross is turned by ${turn}°. The corner that comes out has ${deg(angle())}.`, `Chữ thập đã xoay ${turn}°. Góc đi ra rộng ${deg(angle())}.`)}`; }
  function test() {
    const a = angle(), off = a - 90;
    if (Math.abs(off) < 1.5) { say.textContent = `${T('Square.', 'Vuông rồi.')} ${gates[g].why}`; return; }
    say.textContent = off < 0 ? T(`Not yet. ${deg(a)} is too narrow by ${deg(-off)}. Where was it too wide?`, `Chưa. ${deg(a)} thì hẹp mất ${deg(-off)}. Chỗ nào thì nó rộng quá?`) : T(`Not yet. ${deg(a)} is too wide by ${deg(off)}. Where was it too narrow?`, `Chưa. ${deg(a)} thì rộng quá ${deg(off)}. Chỗ nào thì nó hẹp quá?`);
  }
  const move = d => () => { turn = Math.max(0, Math.min(90, turn + d)); slider.value = turn; draw(); tell(); };
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  box.append(svg, say, el('div', { class: 'row' }, button(T('1° less', 'Bớt 1°'), move(-1)), slider, button(T('1° more', 'Thêm 1°'), move(1))),
    el('div', { class: 'row' }, button(T('It is square now', 'Bây giờ vuông rồi'), test), button(T('Next gate', 'Cổng khác'), () => { g = (g + 1) % gates.length; turn = 0; slider.value = 0; draw(); tell(); })));
  draw(); tell();
});
