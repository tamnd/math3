// The play of the workshop: choose sides of the tea box, guess how many arrows are kept, then cross out the pairs.
Tales.start('twelve-rods', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#2b2b2b', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a', PAPER = '#f6f1e6';
  const SIDES = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, -1, 0], [0, 0, 1]], [[0, 0, 0], [1, 0, 0], [0, 0, 1]], [[1, 1, 0], [-1, 0, 0], [0, 0, 1]], [[1, 0, 1], [0, 1, 0], [-1, 0, 0]], [[0, 0, 0], [0, 1, 0], [1, 0, 0]]];
  const NAMES = vi ? ['trước', 'sau', 'trái', 'phải', 'trên', 'đáy'] : ['front', 'back', 'left', 'right', 'top', 'bottom'];
  const chosen = [true, false, false, true, false, false], found = new Set();
  let guess = 4, open = false;
  const add = (a, b) => a.map((p, i) => p + b[i]), ring = ([a, u, v]) => [a, add(a, u), add(add(a, u), v), add(a, v)];
  const walk = s => ring(s).map((p, k, c) => [p, c[(k + 1) % 4]]), key = (p, q) => p.join('') + '>' + q.join('');
  const A = 35 * Math.PI / 180, E = 26 * Math.PI / 180, U = 128;
  const at = ([x, y, z]) => { const right = y * Math.cos(A) - x * Math.sin(A), near = x * Math.cos(A) + y * Math.sin(A); return [200 + U * right, 192 - U * (z * Math.cos(E) - near * Math.sin(E))]; };
  const svg = el('svg', { viewBox: '0 0 640 320', role: 'img', 'aria-label': vi ? 'Cái hộp nhìn xuyên qua được. Những mặt có vẽ mũi tên thì tô màu.' : 'The box, drawn as if one could look through it. The sides that are walked round are coloured.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18, fill = INK, bold = 400) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill, 'font-weight': bold }, s);
  function show() {
    const arrows = SIDES.flatMap((s, i) => chosen[i] ? walk(s) : []), all = new Set(arrows.map(([p, q]) => key(p, q)));
    const kept = arrows.filter(([p, q]) => !all.has(key(q, p))), n = kept.length, drawn = arrows.length, kids = [];
    // the far sides first, then the near ones
    for (const i of [1, 2, 5, 0, 3, 4]) if (chosen[i]) kids.push(el('polygon', { points: ring(SIDES[i]).map(p => at(p).join(',')).join(' '), fill: BLUE, 'fill-opacity': .2 }));
    for (const s of SIDES) for (const [p, q] of walk(s)) if (key(p, q) < key(q, p)) {
      const [x1, y1] = at(p), [x2, y2] = at(q), far = [p, q].some(c => c.join('') === '000');
      kids.push(el('line', { x1, y1, x2, y2, stroke: far ? GREY : INK, 'stroke-width': far ? 1.3 : 2, 'stroke-dasharray': far ? '5 5' : 'none' }));
    }
    if (open) for (const [p, q] of kept) kids.push(arrow(...at(p), ...at(q), ORANGE, 5));
    kids.push(text(490, 70, vi ? `đã vẽ ${drawn} mũi tên` : `${drawn} arrows drawn`), text(490, 110, vi ? 'còn lại' : 'kept', 18, INK, 700));
    if (open) kids.push(text(490, 180, String(n), 60, ORANGE, 700));
    else kids.push(el('rect', { x: 430, y: 126, width: 120, height: 74, rx: 8, fill: PAPER, stroke: GREY }), text(490, 180, '?', 50, GREY, 700));
    if (open) found.add(n);
    if (found.size) kids.push(text(490, 250, (vi ? 'các số đã gặp: ' : 'numbers found so far: ') + [...found].sort((a, b) => a - b).join(vi ? '; ' : ', '), 16));
    svg.replaceChildren(...kids);
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(chosen[i])));
    range.value = guess; out.textContent = num(guess, 0); go.disabled = open;
    if (!open) say.textContent = vi ? 'Chọn những mặt có vẽ mũi tên. Bao nhiêu mũi tên sẽ còn lại? Đặt số bạn đoán rồi bấm "Gạch từng cặp".' : 'Choose the sides that are walked round. How many arrows will be kept? Set your guess, then press "Cross out the pairs".';
    else {
      const pairs = (drawn - n) / 2;
      say.textContent = (vi ? `Bạn đoán ${guess}. Có ${pairs} cạnh bị gạch, còn lại ${n} mũi tên. ` : `Your guess was ${guess}. The pairs on ${pairs} rods were crossed out, and ${n} arrows are kept. `)
        + (guess === n ? (vi ? 'Đúng rồi. ' : 'That was right. ') : '') + (vi ? 'Đổi một mặt rồi đoán lại.' : 'Change a side and guess again.');
    }
  }
  const buttons = NAMES.map((name, i) => el('button', { type: 'button', onclick: () => { chosen[i] = !chosen[i]; open = false; show(); } }, name));
  const go = el('button', { type: 'button', onclick: () => { open = true; show(); } }, vi ? 'Gạch từng cặp' : 'Cross out the pairs');
  const out = el('output', {}), range = el('input', { type: 'range', name: 'guess', min: 0, max: 12, step: 1, value: guess, 'aria-label': vi ? 'số mũi tên còn lại mà bạn đoán' : 'your guess of the arrows that are kept', oninput: e => { guess = +e.target.value; if (!open) show(); else { out.textContent = num(guess, 0); } } });
  box.append(svg, say, el('div', { class: 'row' }, ...buttons), el('div', { class: 'row' }, el('label', {}, vi ? 'tôi đoán ' : 'my guess ', range, ' ', out), go));
  show();
});
