Tales.start('streets', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 292, K = 24, X = 230, Y = 146, INK = '#3b3a36', GOLD = '#c79a2b', GREEN = '#4d7c5a', RED = '#c2410c';
  const n0 = x => num(x, 0), pair = p => `(${n0(p[0])}, ${n0(p[1])})`;
  const gates = [
    { name: vi ? 'Cổng cửa sổ' : 'Window gate', f: (x, y) => [x], goal: [3], need: 5, k: [0, 1], forgets: vi ? 'mọi thứ chỉ đi lên hay đi xuống' : 'everything that goes only up or down' },
    { name: vi ? 'Cổng cân' : 'Balance gate', f: (x, y) => [x + y], goal: [3], need: 5, k: [1, -1], forgets: vi ? 'mọi thứ có bên này bao nhiêu thì bên kia thiếu bấy nhiêu' : 'everything that has as much on one side as is missing on the other' },
    { name: vi ? 'Cổng cân đếm đôi' : 'Balance that counts twice', f: (x, y) => [x + 2 * y], goal: [3], need: 5, k: [2, -1], forgets: vi ? 'mọi bội của (2, −1)' : 'all multiples of (2, −1)' },
    { name: vi ? 'Cổng xô nghiêng' : 'Leaning gate', f: (x, y) => [x + y, y], goal: [3, 1], need: 1, k: null }
  ];
  let g = 0, zero = false, hits = [], miss = [], open = false, x = 0, y = 0;
  const target = () => zero ? gates[g].goal.map(() => 0) : gates[g].goal, show = v => v.length === 1 ? n0(v[0]) : pair(v), eq = (a, b) => a.every((q, i) => q === b[i]);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bảng ô vuông trước cánh cổng, từ −5 đến 5' : 'The board with squares before the gate, from −5 to 5' });
  svg.style.cursor = 'pointer';
  svg.addEventListener('click', e => { const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width, py = (e.clientY - r.top) * H / r.height, a = Math.round((px - X) / K), b = Math.round((Y - py) / K); if (Math.abs(a) <= 5 && Math.abs(b) <= 5) { x = a; y = b; sx.value = a; sy.value = b; send(); } });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slider = (name, label, set) => { const s = el('input', { type: 'range', name, min: -5, max: 5, step: 1, value: 0, 'aria-label': label, oninput: e => { set(+e.target.value); draw(); } }); s.style.flex = '1'; s.style.minWidth = '7em'; return s; };
  const sx = slider('right', vi ? 'Số ô sang phải' : 'Squares to the right', v => { x = v; }), sy = slider('up', vi ? 'Số ô lên trên' : 'Squares up', v => { y = v; });
  const go = el('button', { type: 'button', onclick: () => send() });
  const pick = gates.map((q, i) => el('button', { type: 'button', onclick: () => { g = i; reset(); } }, q.name));
  const zeros = el('button', { type: 'button', onclick: () => { zero = !zero; reset(); } }, vi ? 'Tìm những thứ ra thành 0' : 'Look for what comes out as 0');
  const none = el('button', { type: 'button', onclick: () => {
    if (gates[g].k) say.textContent = vi ? 'Vẫn còn nữa. Cổng này quên một cái gì đó, và cái ấy thì cộng thêm bao nhiêu cũng được.' : 'There are more. This gate forgets something, and one can add that as often as one likes.';
    else if (!hits.length) say.textContent = vi ? 'Ít nhất là có một. Hãy tìm nó đã.' : 'There is at least one. Find it first.';
    else { open = true; draw(); say.textContent = vi ? 'Đúng. Chỉ có một thứ duy nhất. Cổng này chỉ quên con số không, nên nó không lẫn hai thứ nào với nhau.' : 'Right. There is only this one. The gate forgets only the zero, so it never takes one thing for another.'; }
  } }, vi ? 'Không còn cái nào nữa' : 'There are no more');
  function reset() { hits = []; miss = []; open = false; pick.forEach((b, i) => b.setAttribute('aria-pressed', i === g)); zeros.setAttribute('aria-pressed', zero); draw(); say.textContent = vi ? `Đi ra là ${show(target())}. Cái gì đã đi vào? Hãy tìm ${gates[g].need > 1 ? 'năm thứ khác nhau' : 'tất cả'}.` : `${show(target())} came out. What went in? Find ${gates[g].need > 1 ? 'five different things' : 'everything that fits'}.`; }
  const at = p => [X + K * p[0], Y - K * p[1]];
  function street(p, k, c, o) { const t = []; for (let s = -12; s <= 12; s += .5) { const q = [p[0] + s * k[0], p[1] + s * k[1]]; if (Math.abs(q[0]) <= 5.01 && Math.abs(q[1]) <= 5.01) t.push(q); } const a = at(t[0]), b = at(t[t.length - 1]); return el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': 10, 'stroke-linecap': 'round', opacity: o }); }
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#fffdf7' }), el('rect', { x: X - 5.5 * K, y: Y - 5.5 * K, width: 11 * K, height: 11 * K, fill: '#f4f0e4' })], q = gates[g];
    for (let i = -5; i <= 5; i++) kids.push(el('line', { x1: X + K * i, x2: X + K * i, y1: Y - 5 * K, y2: Y + 5 * K, stroke: i ? '#d9d2bf' : '#8d877a' }), el('line', { x1: X - 5 * K, x2: X + 5 * K, y1: Y + K * i, y2: Y + K * i, stroke: i ? '#d9d2bf' : '#8d877a' }));
    if (open && q.k) { kids.push(street([0, 0], q.k, GOLD, .5)); if (!zero) kids.push(street(hits[0], q.k, GREEN, .35)); }
    for (const p of miss) { const a = at(p); kids.push(el('circle', { cx: a[0], cy: a[1], r: 5, fill: '#fff', stroke: RED, 'stroke-width': 2 })); }
    for (const p of hits) { const a = at(p); kids.push(el('circle', { cx: a[0], cy: a[1], r: 7, fill: GREEN, stroke: INK, 'stroke-width': 1.4 })); }
    const z = at([0, 0]), c = at([x, y]); kids.push(el('circle', { cx: z[0], cy: z[1], r: 4, fill: GOLD, stroke: INK }), Tales.arrow(...z, ...c, '#1d4ed8', 2.6), el('circle', { cx: c[0], cy: c[1], r: 11, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2 }));
    kids.push(el('text', { x: 52, y: 150, 'font-size': 17, 'text-anchor': 'middle', fill: '#1d4ed8' }, pair([x, y])), el('text', { x: 410, y: 138, 'font-size': 14, 'text-anchor': 'middle', fill: INK }, vi ? 'đi ra' : 'came out'), el('text', { x: 410, y: 164, 'font-size': 24, 'text-anchor': 'middle', fill: INK }, show(target())));
    svg.replaceChildren(...kids); go.textContent = vi ? `Gửi ${pair([x, y])}` : `Send ${pair([x, y])}`;
  }
  function send() {
    const q = gates[g], out = q.f(x, y), p = [x, y], known = l => l.some(h => eq(h, p));
    if (eq(out, target())) {
      if (known(hits)) { draw(); say.textContent = vi ? `${pair(p)} thì bạn có rồi.` : `You already have ${pair(p)}.`; return; }
      hits.push(p); const full = q.k && hits.length >= q.need; if (full) open = true; draw();
      if (full) say.textContent = vi ? `${hits.length} thứ khác nhau, và ở phía bên kia chẳng ai phân biệt nổi. Chúng nằm trên một con phố. Cổng này quên ${q.forgets}: đó là con phố màu vàng đi qua số không.` : `${hits.length} different things, and on the far side nobody can tell them apart. They lie on one street. This gate forgets ${q.forgets}: that is the golden street through the zero.`;
      else say.textContent = vi ? `${pair(p)} ra thành ${show(out)}. Đúng cái cần tìm. Đã có ${hits.length}.` : `${pair(p)} comes out as ${show(out)}. That fits. You have ${hits.length}.`;
    } else { if (!known(miss)) miss.push(p); draw(); say.textContent = vi ? `${pair(p)} ra thành ${show(out)}, chứ không phải ${show(target())}.` : `${pair(p)} comes out as ${show(out)} and not as ${show(target())}.`; }
  }
  box.append(svg, say, el('div', { class: 'row' }, sx, sy, go), el('div', { class: 'row' }, ...pick), el('div', { class: 'row' }, zeros, none)); reset();
});
