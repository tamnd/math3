// One play: three buttons, nine places for arrows, and the four questions of the town hall.
Tales.start('three-buttons', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a';
  const N = [0, 1, 2], P = [[80, 235], [185, 95], [290, 235]], SIDE = [200, 90, -20];
  let on = [[1, 1, 0], [0, 1, 1], [0, 0, 1]];
  const no = (en, tv) => (vi ? 'không, ' + tv : 'no, ' + en);
  // each question gives '' for yes, or the place that says no
  function answers() {
    const out = ['', '', '', ''];
    N.forEach(a => {
      if (!out[0] && !on[a][a]) out[0] = no(`there is no loop at ${a + 1}`, `${a + 1} không có vòng`);
      N.forEach(b => {
        if (!out[1] && on[a][b] && !on[b][a]) out[1] = no(`there is ${a + 1} → ${b + 1} but not ${b + 1} → ${a + 1}`, `có ${a + 1} → ${b + 1} mà không có ${b + 1} → ${a + 1}`);
        if (!out[2] && a < b && on[a][b] && on[b][a]) out[2] = no(`there are arrows both ways between ${a + 1} and ${b + 1}`, `giữa ${a + 1} và ${b + 1} có mũi tên cả đi lẫn về`);
        N.forEach(c => {
          if (!out[3] && on[a][b] && on[b][c] && !on[a][c]) out[3] = no(`there are ${a + 1} → ${b + 1} and ${b + 1} → ${c + 1} but not ${a + 1} → ${c + 1}`, `có ${a + 1} → ${b + 1} và ${b + 1} → ${c + 1} mà không có ${a + 1} → ${c + 1}`);
        });
      });
    });
    return out;
  }
  const svg = el('svg', { viewBox: '0 0 640 320', role: 'img', 'aria-label': vi ? 'Ba chiếc cúc đánh số với các mũi tên, bên cạnh là bảng ba hàng ba cột.' : 'Three numbered buttons with their arrows, and beside them a table with three rows and three columns.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('ol', {});
  const text = (x, y, s, size = 18, fill = INK, weight = 400) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': weight, fill }, s);
  function link(a, b) {
    const [x1, y1] = P[a], [x2, y2] = P[b], n = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / n, uy = (y2 - y1) / n, side = on[b][a] ? 9 : 0;
    return Tales.arrow(x1 + 28 * ux - side * uy, y1 + 28 * uy + side * ux, x2 - 28 * ux - side * uy, y2 - 28 * uy + side * ux, ORANGE, 3);
  }
  function loop(a) {
    const [x, y] = P[a], at = (r, d) => { const t = (SIDE[a] + d) * Math.PI / 180; return [x + r * Math.cos(t), y - r * Math.sin(t)]; };
    const [p, q, u, v] = [at(26, 32), at(26, -32), at(72, 32), at(72, -32)], l = Math.hypot(v[0] - q[0], v[1] - q[1]);
    const back = [q[0] + (v[0] - q[0]) / l * 14, q[1] + (v[1] - q[1]) / l * 14];
    return [el('path', { d: `M${p} C${u} ${v} ${back}`, fill: 'none', stroke: BLUE, 'stroke-width': 3 }), Tales.arrow(back[0], back[1], q[0], q[1], BLUE, 3)];
  }
  function draw() {
    const kids = [], X = 420, Y = 80, K = 62;
    N.forEach(a => N.forEach(b => { if (on[a][b]) kids.push(...(a === b ? loop(a) : [link(a, b)])); }));
    N.forEach(a => kids.push(el('circle', { cx: P[a][0], cy: P[a][1], r: 24, fill: '#f3ecd9', stroke: INK, 'stroke-width': 2 }), text(P[a][0], P[a][1] + 7, a + 1, 20, INK, 700)));
    kids.push(text(X + 1.5 * K, 28, vi ? 'cột' : 'column', 16, GREY), text(X - 58, Y + 1.5 * K + 5, vi ? 'hàng' : 'row', 16, GREY));
    N.forEach(a => {
      kids.push(text(X + K * (a + 0.5), Y - 12, a + 1, 18, INK, 700), text(X - 20, Y + K * (a + 0.5) + 6, a + 1, 18, INK, 700));
      N.forEach(b => kids.push(
        el('rect', { x: X + K * b, y: Y + K * a, width: K, height: K, fill: on[a][b] ? (a === b ? '#a9c8ec' : '#f3c79a') : '#fff', stroke: INK, 'stroke-width': 1.6, style: 'cursor:pointer', onclick: () => flip(a, b) }),
        el('text', { x: X + K * (b + 0.5), y: Y + K * (a + 0.5) + 7, 'text-anchor': 'middle', 'font-size': 20, fill: on[a][b] ? INK : GREY, style: 'pointer-events:none' }, on[a][b])));
    });
    svg.replaceChildren(...kids);
  }
  function verdict(w) {
    const yes = w.map(x => !x), count = on.flat().reduce((s, x) => s + x, 0);
    const least = N.some(a => N.every(b => on[a][b]));
    if (yes.every(Boolean)) return vi ? 'Đây là điều ước thứ tư: bốn lần có. Mỗi chiếc cúc là một lớp.' : 'This is the fourth wish: four times yes. Each button is a class of its own.';
    if (yes[0] && yes[1] && yes[3]) return count === 5 ? (vi ? 'Đây là điều ước thứ nhất: quan hệ tương đương có hai lớp.' : 'This is the first wish: an equivalence relation with two classes.') : (vi ? 'Đây là quan hệ tương đương, nhưng chỉ có một lớp.' : 'This is an equivalence relation, but it has only one class.');
    if (yes[1] && yes[3]) return vi ? 'Đây là điều ước thứ hai: đối xứng và bắc cầu mà không phản xạ.' : 'This is the second wish: symmetric and transitive, but not reflexive.';
    if (yes[0] && yes[2] && yes[3]) {
      if (count === 6) return vi ? 'Đây là thứ tự toàn phần: cả ba xếp thành một hàng.' : 'This is a total order: all three stand in a row.';
      if (count === 5 && least) return vi ? 'Đây là điều ước thứ ba: một thứ tự bộ phận, một chiếc đi trước hai chiếc không so sánh được với nhau.' : 'This is the third wish: a partial order, with one button before two that cannot be compared.';
      return vi ? 'Đây là thứ tự bộ phận, nhưng chưa phải điều ước thứ ba.' : 'This is a partial order, but not yet the third wish.';
    }
    if (yes[2] && yes[3]) return vi ? 'Gần thành một thứ tự bộ phận rồi, chỉ còn thiếu vòng.' : 'This is nearly a partial order. Only loops are missing.';
    return vi ? 'Không phân loại được, cũng không xếp thứ tự được. Hãy đổi một mũi tên.' : 'One can neither sort by this nor put in order by it. Change an arrow.';
  }
  const NAME = vi ? ['Phản xạ', 'Đối xứng', 'Phản đối xứng', 'Bắc cầu'] : ['Reflexive', 'Symmetric', 'Antisymmetric', 'Transitive'];
  function tell() {
    const w = answers();
    list.replaceChildren(...w.map((x, i) => el('li', {}, `${NAME[i]}: ${x || (vi ? 'có' : 'yes')}.`)));
    say.textContent = verdict(w);
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const keys = N.map(a => N.map(b => button(`${a + 1} → ${b + 1}`, vi ? `Thêm hoặc bỏ mũi tên từ ${a + 1} sang ${b + 1}` : `Add or remove the arrow from ${a + 1} to ${b + 1}`, () => flip(a, b))));
  function show() {
    N.forEach(a => N.forEach(b => keys[a][b].setAttribute('aria-pressed', on[a][b] ? 'true' : 'false')));
    draw(); tell();
  }
  const set = v => () => { on = v(); show(); };
  function flip(a, b) { on[a][b] = 1 - on[a][b]; show(); }
  box.append(svg, say, list,
    el('p', {}, vi ? 'Bấm vào một ô của bảng, hoặc vào một nút dưới đây, để thêm hay bỏ một mũi tên:' : 'Press a field of the table, or one of these buttons, to add or remove an arrow:'),
    el('div', { class: 'row' }, ...keys.flat()),
    el('div', { class: 'row' },
      button(vi ? 'Bỏ hết' : 'Clear', vi ? 'Bỏ hết mũi tên' : 'Remove all arrows', set(() => N.map(() => [0, 0, 0]))),
      button(vi ? 'Đủ ba vòng' : 'Three loops', vi ? 'Chỉ vẽ ba cái vòng' : 'Draw only the three loops', set(() => N.map(a => N.map(b => (a === b ? 1 : 0))))),
      button(vi ? 'Gieo hú họa' : 'By chance', vi ? 'Vẽ mũi tên hú họa' : 'Draw arrows by chance', set(() => N.map(() => N.map(() => (Math.random() < 0.5 ? 1 : 0)))))));
  show();
});
