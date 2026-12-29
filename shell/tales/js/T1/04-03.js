Tales.start('fair-ditch', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', fields = [[5, 3], [6, 3], [6, 5], [9, 3]], done = new Set();
  let [m, n] = fields[0];
  const svg = el('svg', { viewBox: '0 0 360 230', role: 'img', 'aria-label': vi ? 'Vườn cây và con mương' : 'The orchard and the ditch' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const turn = el('input', { type: 'range', min: 4, max: 86, step: .5, value: 32.5, 'aria-label': vi ? 'Xoay con mương' : 'Turn the ditch', style: 'width:100%;min-height:44px' });
  const btn = (label, f, name) => { const b = el('button', { type: 'button', onclick: f }, label); if (name) b.setAttribute('aria-label', name); return b; };
  const name = () => vi ? `${m} nhân ${n}` : `${m} by ${n}`, count = () => vi ? `Xong ${done.size} trên ${fields.length} thửa.` : `${done.size} of ${fields.length} fields done.`;
  const sorted = () => {
    const a = turn.value * Math.PI / 180, s = [0, 0, 0];
    const trees = []; for (let x = 1; x <= m; x++) for (let y = 1; y <= n; y++) { const d = y * Math.cos(a) - x * Math.sin(a), k = Math.abs(d) < .045 ? 1 : d < 0 ? 0 : 2; s[k]++; trees.push([x, y, k]); }
    return { trees, s, a };
  };
  function draw() {
    const { trees, s, a } = sorted(), u = Math.min(300 / (m + .6), 180 / (n + .6)), X = 34, Y = 212, kids = [];
    const w = (m + .6) * u, h = (n + .6) * u, t = Math.min(w / Math.cos(a), h / Math.sin(a));
    kids.push(el('rect', { x: X, y: Y - h, width: w, height: h, fill: '#dfe6cf', stroke: '#3b3a36', 'stroke-width': 1.6 }));
    kids.push(el('line', { x1: X, y1: Y, x2: (X + t * Math.cos(a)).toFixed(1), y2: (Y - t * Math.sin(a)).toFixed(1), stroke: '#6fa3b8', 'stroke-width': 4 }));
    for (const [x, y, k] of trees) kids.push(el('circle', { cx: (X + x * u).toFixed(1), cy: (Y - y * u).toFixed(1), r: Math.min(12, u * .27).toFixed(1), fill: ['#5c7f4a', '#c8553d', '#e0b53f'][k], stroke: '#3b3a36', 'stroke-width': 1.4, 'fill-opacity': .7 }), el('circle', { cx: (X + x * u).toFixed(1), cy: (Y - y * u).toFixed(1), r: 2.6, fill: '#3b3a36' }));
    const put = (x, v, c) => el('text', { x, y: 22, 'font-size': 20, 'font-weight': 700, fill: c, 'text-anchor': 'middle' }, String(v));
    kids.push(el('circle', { cx: 262, cy: 15, r: 8, fill: '#5c7f4a' }), put(284, s[0], '#3d5a2f'), el('circle', { cx: 316, cy: 15, r: 8, fill: '#e0b53f' }), put(338, s[2], '#7a5a00'));
    svg.replaceChildren(...kids); return s;
  }
  function move() {
    const s = draw();
    if (s[1]) say.textContent = vi ? `Có ${s[1]} cây đứng dưới nước. Xoay thêm một chút.` : `${s[1] === 1 ? 'One tree is' : `${s[1]} trees are`} standing in the water. Turn a little further.`;
    else if (s[0] === s[2]) { done.add(name()); say.textContent = (vi ? `Mỗi bên ${s[0]} cây. Công bằng! ` : `${s[0]} on each side. Fair! `) + count(); }
    else say.textContent = vi ? `Lê ${s[0]}, mộc qua ${s[2]}.` : `Pears ${s[0]}, quinces ${s[2]}.`;
  }
  function never() {
    const t = m * n;
    if (t % 2) { done.add(name()); say.textContent = (vi ? `Đúng. ${t} cây là số lẻ, nên một bên luôn lẻ, một bên luôn chẵn. ` : `Right. ${t} trees are odd, so one side is always odd and the other one even. `) + count(); }
    else say.textContent = vi ? `Bạn bỏ cuộc sớm quá. Có ${t} cây, và mương thẳng cũng chia được. Xoay tiếp đi.` : `You have given up too early. There are ${t} trees, and a straight ditch can do it. Go on turning.`;
  }
  function field(f) {
    [m, n] = f; turn.value = 32.5; if (m === 6 && n === 5) turn.value = 25;
    picks.forEach((b, i) => b.setAttribute('aria-pressed', fields[i] === f)); draw();
    say.textContent = vi ? `Thửa ${name()}. Xoay con mương sao cho hai bên bằng nhau.` : `The field has ${name()} trees. Turn the ditch until both sides are equal.`;
  }
  const picks = fields.map(f => btn(`${f[0]} · ${f[1]}`, () => field(f), vi ? `Thửa ${f[0]} nhân ${f[1]}` : `The field ${f[0]} by ${f[1]}`));
  turn.addEventListener('input', move);
  box.append(el('div', { class: 'row' }, el('span', {}, vi ? 'Thửa ruộng:' : 'Field:'), ...picks), svg, turn, say, el('div', { class: 'row' }, btn(vi ? 'Không thể chia đều' : 'It cannot be done', never)));
  field(fields[0]);
});
