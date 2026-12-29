Tales.start('oat-walks', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, INK = '#3b3a36', BLUE = '#1d4ed8', RED = '#c2410c', GREEN = '#3f7a4f', N = 'ABCD';
  const at = [[52, 112], [210, 40], [210, 184], [368, 112]];
  const place = vi ? ['quảng trường', 'khu rừng', 'cối xay', 'lâu đài'] : ['square', 'wood', 'mill', 'castle'];
  const where = ['on the square', 'in the wood', 'at the mill', 'at the castle'];
  const all = ['AB', 'AC', 'BC', 'BD', 'CD'], fallen = ['AB', 'AC', 'BD', 'CD'];
  // n bags, the last place, the roads; the number of walks is counted by the rule of the tale
  const jobs = [
    { name: vi ? 'Ba túi' : 'Three bags', n: 3, to: 3, roads: all },
    { name: vi ? 'Về nhà' : 'Home again', n: 3, to: 0, roads: all },
    { name: vi ? 'Cây đổ' : 'A fallen tree', n: 3, to: 3, roads: fallen },
    { name: vi ? 'Bốn túi' : 'Four bags', n: 4, to: 3, roads: all }];
  let j = 0, path = [0], found = [], solved = false, note = '';
  const svg = el('svg', { viewBox: `0 0 ${W} 300`, role: 'img', 'aria-label': vi ? 'Bản đồ bốn địa điểm A, B, C, D và các con đường. Bên dưới là số cách đi đến từng nơi khi chỉ còn một túi' : 'A map with the four places A, B, C and D and the roads. Below it are the numbers of ways to each place when one bag is left' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p', {});
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  const go = [...N].map((c, i) => el('button', { type: 'button', 'aria-label': `${c}, ${place[i]}`, onclick: () => step(i) }, c));
  const again = el('button', { type: 'button', onclick: () => { path = [0]; note = ''; show(); } }, vi ? 'Về lại quảng trường' : 'Back to the start');
  const never = el('button', { type: 'button', onclick: finish }, vi ? 'Hết đường rồi' : 'There are no more ways');
  const road = (a, b) => jobs[j].roads.includes(a < b ? N[a] + N[b] : N[b] + N[a]);
  const over = () => path.length === jobs[j].n + 1;
  const here = () => (over() ? 0 : path[path.length - 1]);
  // Alice's question: each place gets the sum of the numbers of its neighbours
  function row(n) {
    let v = [1, 0, 0, 0];
    for (let k = 0; k < n; k++) v = v.map((_, c) => v.reduce((s, x, i) => s + (road(i, c) ? x : 0), 0));
    return v;
  }
  function reset() { path = [0]; found = []; solved = false; note = ''; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); show(); }
  function step(i) {
    if (solved) return;
    const from = here();
    if (!road(from, i)) { note = vi ? `Từ ${N[from]} không có đường sang ${N[i]}.` : `There is no road from ${N[from]} to ${N[i]}.`; if (over()) path = [0]; show(); return; }
    path = over() ? [0, i] : [...path, i];
    note = '';
    if (over()) {
      const w = path.map(k => N[k]).join(''), q = jobs[j];
      if (i !== q.to) note = vi ? `${w}: hết túi rồi, mà bạn đang ở ${place[i]}. Con ngựa không đi nữa. Hãy bắt đầu lại từ A.` : `${w}: the bags are empty, and you are ${where[i]}. The horse does not go on. Begin again at A.`;
      else if (found.includes(w)) note = vi ? `${w}: lối này bạn đi rồi. Jonas không đi lại lối cũ.` : `${w}: you have had this way already. Jonas does not drive it again.`;
      else { found.push(w); note = vi ? `${w}: một cách mới. Đi tiếp từ A, hoặc bấm nút nếu bạn cho là đã hết.` : `${w}: this is a new way. Begin again at A, or use the button if you think that there are no more.`; }
    }
    show();
  }
  function finish() {
    const q = jobs[j], total = row(q.n)[q.to], before = row(q.n - 1);
    const last = [0, 1, 2, 3].filter(i => road(i, q.to)), sum = last.map(i => before[i]).join(' + ');
    if (found.length === total) {
      solved = true;
      if (!total) note = vi ? `Đúng thế, không có cách nào. Trước ${place[q.to]} phải là B hoặc C, và ở đó là ${sum} = 0. Không có đường nối B với C thì ba túi luôn đưa bạn đến B hoặc C.` : `You are right, there is no way. Before the ${place[q.to]} comes B or C, and the numbers there are ${sum} = 0. Without the road from B to C, three bags always bring you to B or to C.`;
      else note = vi ? `Đúng, hết rồi. Nơi cuối cùng trước ${place[q.to]} là ${last.map(i => N[i]).join(' hoặc ')}, và ${sum} = ${total}.` : `That is all of them. The last place before the ${place[q.to]} is ${last.map(i => N[i]).join(' or ')}, and ${sum} = ${total}.`;
    } else note = vi ? `Vẫn còn cách khác. Khi chỉ còn một túi thì bạn có thể đang ở đâu? Hãy cộng các con số ở những nơi đó.` : `There is another way. Where can you be when one bag is left? Add the numbers of these places.`;
    show();
  }
  function show() {
    const q = jobs[j], left = over() ? 0 : q.n + 1 - path.length, i = here();
    go.forEach((b, k) => { b.disabled = solved || !road(i, k); });
    again.disabled = solved || path.length === 1;
    say.textContent = note || (vi ? `Bạn đang ở ${place[i]}, còn ${left} túi. Khi hết túi, bạn phải ở ${place[q.to]}.` : `You are ${where[i]}, and you have ${left} ${left === 1 ? 'bag' : 'bags'}. When the bags are empty, you must be ${where[q.to]}.`);
    list.textContent = (vi ? 'Đã tìm được: ' : 'Found: ') + (found.length ? found.join(', ') : '0');
    draw(left);
  }
  function draw(left) {
    const q = jobs[j], t = (x, y, s, size, c) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c }, s);
    const kids = [el('rect', { width: W, height: 300, fill: '#fff' })];
    all.forEach(r => {
      const [a, b] = [...r].map(c => at[N.indexOf(c)]), open = q.roads.includes(r);
      kids.push(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: open ? '#cbbf9f' : '#e6e0d2', 'stroke-width': 9, 'stroke-dasharray': open ? 'none' : '6 8' }));
    });
    const seen = {};
    path.slice(1).forEach((b, k) => {
      const a = path[k], key = Math.min(a, b) * 4 + Math.max(a, b), n = seen[key] = (seen[key] || 0) + 1;
      const [x1, y1] = at[a], [x2, y2] = at[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, s = n === 3 ? 17 : 7;
      kids.push(Tales.arrow(x1 + 30 * ux + s * uy, y1 + 30 * uy - s * ux, x2 - 30 * ux + s * uy, y2 - 30 * uy - s * ux, k === q.n - 1 ? RED : BLUE, 4));
    });
    at.forEach(([x, y], k) => {
      const you = k === path[path.length - 1];
      kids.push(el('circle', { cx: x, cy: y, r: 26, fill: you ? '#f6dc9a' : '#fff', stroke: k === q.to ? RED : INK, 'stroke-width': k === q.to ? 4 : 2, style: 'cursor:pointer', onclick: () => step(k) }), el('text', { x, y: y + 9, 'font-size': 26, 'text-anchor': 'middle', fill: INK, 'pointer-events': 'none' }, N[k]));
    });
    const sack = (x, y) => el('path', { d: `M${x - 9} ${y} q-4 -12 4 -18 l-2 -6 h14 l-2 6 q8 6 4 18 Z`, fill: '#d9c08c', stroke: INK, 'stroke-width': 1.6 });
    for (let k = 0; k < left; k++) kids.push(sack(26 + 26 * k, 30));
    kids.push(el('line', { x1: 10, y1: 232, x2: 410, y2: 232, stroke: '#ddd8cb', 'stroke-width': 2 }));
    row(q.n - 1).forEach((v, k) => {
      const x = 90 + 88 * k, on = road(k, q.to);
      kids.push(el('rect', { x: x - 34, y: 244, width: 68, height: 42, rx: 6, fill: on ? '#e3efe4' : '#f4f1ea', stroke: on ? GREEN : '#d5cfc0', 'stroke-width': 2 }), t(x - 13, 273, N[k], 20, '#7c766a'), t(x + 14, 274, v, 24, on ? GREEN : INK));
    });
    kids.push(sack(27, 278));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, list, el('div', { class: 'row' }, ...go, again), el('div', { class: 'row' }, never), el('div', { class: 'row' }, ...modes)); reset();
});
