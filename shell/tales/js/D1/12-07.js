Tales.start('pairs-guards', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d';
  // two lists of people and jobs, and a ring of five people
  const lists = [{ A: '24', B: '123', C: '24', D: '345', E: '4' }, { A: '24', B: '13', C: '4', D: '25', E: '35' }];
  const sheets = lists.map(l => {
    const at = {}; [...'ABCDE'].forEach((p, i) => { at[p] = [170, 40 + 68 * i]; at[i + 1] = [470, 40 + 68 * i]; });
    return { at, lines: Object.entries(l).flatMap(([p, js]) => [...js].map(j => [p, j])) };
  });
  const ring = {}; [...'ABCDE'].forEach((p, i) => { const a = -Math.PI / 2 + 2 * Math.PI * i / 5; ring[p] = [320 + 135 * Math.cos(a), 186 + 135 * Math.sin(a)]; });
  sheets.push({ at: ring, lines: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'A']] });
  sheets.forEach(s => { s.pairs = []; s.guards = new Set(); });
  let now = 0, guarding = false, held = null, focus = null, note = '';
  const svg = el('svg', { viewBox: '0 0 640 352', role: 'group', 'aria-label': vi ? 'Các chấm và những đường nối. Bấm vào chấm để buộc cặp hoặc đặt lính gác.' : 'Dots and the lines between them. Press the dots to tie pairs or to set guards.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const same = (e, a, b) => e.includes(a) && e.includes(b);
  function press(v) {
    const s = sheets[now]; note = ''; focus = v;
    if (guarding) { s.guards.has(v) ? s.guards.delete(v) : s.guards.add(v); return draw(); }
    if (held === null) held = v;
    else if (held === v) held = null;
    else if (!s.lines.some(e => same(e, held, v))) { note = vi ? `${held} và ${v} không có đường nối. ` : `There is no line between ${held} and ${v}. `; held = null; }
    else {
      const there = s.pairs.some(e => same(e, held, v));
      s.pairs = s.pairs.filter(e => there ? !same(e, held, v) : !e.includes(held) && !e.includes(v));
      if (!there) s.pairs.push([held, v]);
      held = null;
    }
    draw();
  }
  const button = (label, f) => el('button', { type: 'button', onclick: () => { note = ''; held = null; focus = null; f(); draw(); } }, label);
  const picks = sheets.map((s, i) => button((vi ? 'Hình ' : 'Drawing ') + (i + 1), () => { now = i; }));
  const modes = [button(vi ? 'Buộc cặp' : 'Tie pairs', () => { guarding = false; }), button(vi ? 'Đặt lính gác' : 'Set guards', () => { guarding = true; })];
  const clear = button(vi ? 'Làm lại' : 'Start again', () => { sheets[now].pairs = []; sheets[now].guards.clear(); });
  function draw() {
    const s = sheets[now], kids = [], open = s.lines.filter(e => !e.some(v => s.guards.has(v)));
    for (const [a, b] of s.lines) {
      const pair = s.pairs.some(e => same(e, a, b)), seen = !open.some(e => same(e, a, b));
      const [x1, y1] = s.at[a], [x2, y2] = s.at[b];
      if (pair) kids.push(el('line', { x1, y1, x2, y2, stroke: BLUE, 'stroke-width': 11, 'stroke-linecap': 'round', opacity: .55 }));
      kids.push(el('line', { x1, y1, x2, y2, stroke: seen ? ORANGE : INK, 'stroke-width': seen ? 1.8 : 2.6, 'stroke-dasharray': seen ? '3 6' : 'none' }));
    }
    let again = null;
    for (const [v, [x, y]] of Object.entries(s.at)) {
      const guard = s.guards.has(v), g = el('g', { role: 'button', tabindex: 0, 'aria-label': v, 'aria-pressed': String(guarding ? guard : held === v), style: 'cursor:pointer', onclick: () => press(v), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(v); } } });
      g.append(el('circle', { cx: x, cy: y, r: 30, fill: 'transparent' }));
      if (guard) g.append(el('path', { d: `M${x - 24} ${y - 22}H${x + 24}V${y + 4}C${x + 24} ${y + 18} ${x + 8} ${y + 24} ${x} ${y + 29}C${x - 8} ${y + 24} ${x - 24} ${y + 18} ${x - 24} ${y + 4}Z`, fill: ORANGE }));
      g.append(el('circle', { cx: x, cy: y, r: 17, fill: held === v ? BLUE : '#fff', stroke: INK, 'stroke-width': 2.4 }), el('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: held === v ? '#fff' : INK }, v));
      if (v === focus) again = g;
      kids.push(g);
    }
    svg.replaceChildren(...kids);
    if (again) again.focus({ preventScroll: true });
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(i === now)));
    modes.forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === guarding)));
    const p = s.pairs.length, g = s.guards.size, n = open.length;
    const tied = p ? ' (' + s.pairs.map(e => [...e].sort((a, b) => /\d/.test(a) - /\d/.test(b) || (a < b ? -1 : 1)).join('')).join(', ') + ')' : '';
    const task = guarding ? (vi ? 'Bấm một chấm để đặt hoặc bỏ lính gác.' : 'Press a dot to set or remove a guard.')
      : held !== null ? (vi ? `Bạn đang cầm ${held}. Bấm chấm muốn ghép với ${held}.` : `You are holding ${held}. Press its partner.`) : (vi ? 'Bấm hai chấm có đường nối để buộc hoặc gỡ một cặp.' : 'Press two dots with a line between them to tie or untie a pair.');
    const state = vi ? `Số cặp: ${p}${tied}. Số lính gác: ${g}. Số đường chưa ai canh: ${n}. ` : `Pairs: ${p}${tied}. Guards: ${g}. Lines that nobody watches: ${n}. `;
    say.textContent = note + state + (n === 0 && p === g ? (vi ? 'Hai số bằng nhau. Cả hai đều tốt nhất, và đây chính là chứng minh.' : 'The two numbers are equal. Both are the best possible, and this is the proof.') : task);
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, ...modes, clear)); draw();
});
