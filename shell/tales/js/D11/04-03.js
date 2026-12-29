Tales.start('pie-throwers', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', GREEN = '#4d7c5a', RED = '#c2410c';
  const START = [[70, 70], [152, 100], [250, 62], [330, 104], [214, 176], [80, 214], [322, 232]], WHO = 'FESCMPH';       // as in sums.py
  const NAMES = { F: ['the fat man', 'ông béo'], E: ['the elder son', 'cậu con lớn'], S: ['the small son', 'cậu con nhỏ'], C: ['the man with the chips', 'ông khoai rán'], M: ['the sailor', 'anh thủy thủ'], P: ['the woman with the plaits', 'cô tết bím'], H: ['the woman with the feather hat', 'bà đội mũ'] };
  // one of the seven: radius of the head, colour of the coat, and shapes [path, fill, stroke, width]
  const FOLK = {
    F: [20, '#5f8f6b', ['M0 8 C-5 4 -11 7 -14 12 C-8 14 -3 13 0 10 C3 13 8 14 14 12 C11 7 5 4 0 8 Z', '#5a4632'], ['M-20 -4 C-18 -9 -16 -12 -14 -14 M20 -4 C18 -9 16 -12 14 -14', 'none', '#5a4632', 4]],
    E: [16, '#b0543a', ['M-16 -2 C-18 -22 14 -24 16 -3 C8 -8 0 -9 -5 -10 C-8 -6 -12 -3 -16 -2 Z', '#8a4a2b']],
    S: [13, '#c2410c', ['M-13 -4 A13 13 0 0 1 13 -4 H21', '#c2410c', INK, 1.6]],
    C: [16, '#8b9096', ['M-17 -6 C-16 -20 14 -20 17 -6 Z M-19 -5 H21', '#5a5f66', INK, 2], ['M10 27 L13 43 H25 L28 27 Z', '#fffdf4', INK, 1.4], ['M14 27 V20 M19 27 V18 M24 27 V21', 'none', '#c79a2b', 3.4]],
    M: [16, '#35506e', ['M-15 -7 H15 L17 -15 C8 -20 -8 -20 -17 -15 Z', '#fff', INK, 1.4], ['M-13 5 C-10 17 10 17 13 5 C6 9 -6 9 -13 5 Z', '#a9873a']],
    P: [15, '#8c5a78', ['M-12 -6 C-22 2 -17 14 -20 26 M12 -6 C22 2 17 14 20 26', 'none', '#7a5230', 6], ['M-15 0 C-16 -20 16 -20 15 0 C10 -7 4 -10 0 -12 C-4 -10 -10 -7 -15 0 Z', '#7a5230']],
    H: [15, '#c79a2b', ['M-9 -9 C-9 -19 9 -19 9 -9 Z M-22 -8 H22', '#7a2f52', '#7a2f52', 4], ['M8 -12 C14 -34 34 -34 36 -22 C28 -26 18 -18 8 -12 Z', '#4f9bb0', INK, 1.1]],
  };
  function face(w, x, y, scale) {
    const [r, c, ...shapes] = FOLK[w], p = (d, fill, stroke = 'none', width = 1) => el('path', { d, fill, stroke, 'stroke-width': width, 'stroke-linecap': 'round' });
    return el('g', { transform: `translate(${x} ${y}) scale(${scale})` }, p(`M${-r - 7} ${r + 22} V${r + 14} C${-r - 7} ${r - 1} ${r + 7} ${r - 1} ${r + 7} ${r + 14} V${r + 22} Z`, c, INK, 1.6), el('circle', { r, fill: '#f0cba8', stroke: INK, 'stroke-width': 1.4 }), ...shapes.map(s => p(...s)),
      el('circle', { cx: -5, cy: 1, r: 1.8, fill: INK }), el('circle', { cx: 5, cy: 1, r: 1.8, fill: INK }), 'FM'.includes(w) ? '' : p(`M-4 ${r / 2} q4 3 8 0`, 'none', INK, 1.5));
  }
  const name = i => NAMES[WHO[i]][vi ? 1 : 0], big = s => s[0].toUpperCase() + s.slice(1), W = 418, H = 300;
  let at = START.map(p => [...p]), n = 7, held = -1, most = { 6: 0, 7: 0 }, least = { 6: 9, 7: 9 };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', tabindex: 0, style: 'cursor:pointer;touch-action:manipulation', 'aria-label': t('People who throw pies, seen from above. Choose somebody, and move with the arrow keys.', 'Những người ném bánh, nhìn từ trên xuống. Chọn một người, rồi dời bằng các phím mũi tên.') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), record = el('p', { class: 'say' });
  const far = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  function aims() {
    return at.slice(0, n).map((p, i) => { let best = -1; for (let j = 0; j < n; j++) if (j !== i && (best < 0 || far(p, at[j]) < far(p, at[best]))) best = j; return best; });
  }
  function twins() {       // two people for one thrower at the same distance
    for (let i = 0; i < n; i++) { const d = at.slice(0, n).map((q, j) => j === i ? Infinity : far(at[i], q)).sort((a, b) => a - b); if (d[0] === d[1]) return true; }
    return false;
  }
  function throwing(p, q, side) {
    const d = Math.sqrt(far(p, q)), u = (q[0] - p[0]) / d, v = (q[1] - p[1]) / d, r0 = 24 + 16 * Math.max(0, v), r1 = 24 + 16 * Math.max(0, -v);
    const a = p[0] + u * r0 - v * side, b = p[1] + v * r0 + u * side, e = q[0] - u * r1 - v * side, f = q[1] - v * r1 + u * side, long = d > r0 + r1 + 12, f1 = x => x.toFixed(1);
    return el('g', { 'pointer-events': 'none' }, long ? el('path', { d: `M${f1(a)} ${f1(b)} L${f1(e - u * 7)} ${f1(f - v * 7)}`, stroke: RED, 'stroke-width': 3.4, 'stroke-linecap': 'round' }) : '',
      el('path', { d: `M${f1(e)} ${f1(f)} L${f1(e - u * 13 - v * 7)} ${f1(f - v * 13 + u * 7)} L${f1(e - u * 13 + v * 7)} ${f1(f - v * 13 - u * 7)} Z`, fill: RED }));
  }
  function draw(message = '') {
    const goal = aims(), clean = at.slice(0, n).map((_, i) => i).filter(i => !goal.includes(i));
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: W - 8, height: H - 8, rx: 8, fill: '#ecdcb8', stroke: '#8a5a2b', 'stroke-width': 3 }));
    const order = [...Array(n).keys()].sort((a, b) => at[a][1] - at[b][1]);
    for (const i of order) {
      const [x, y] = at[i], ring = i === held ? INK : clean.includes(i) ? GREEN : '';
      const g = el('g', { role: 'button', tabindex: 0, 'data-w': WHO[i], 'aria-label': big(name(i)) + (clean.includes(i) ? t(', stays clean', ', vẫn sạch') : '') }, ring ? el('circle', { cx: x, cy: y + 6, r: 33, fill: 'none', stroke: ring, 'stroke-width': 4, 'stroke-dasharray': i === held ? '3 6' : '' }) : '', face(WHO[i], x, y, .8), el('circle', { cx: x, cy: y + 6, r: 28, fill: 'transparent' }));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); take(i); box.querySelector(`[data-w="${WHO[i]}"]`)?.focus(); } });
      svg.append(g);
    }
    goal.forEach((j, i) => svg.append(throwing(at[i], at[j], goal[j] === i ? 6 : 0)));
    const same = twins(), k = clean.length;
    if (!same) { most[n] = Math.max(most[n], k); least[n] = Math.min(least[n], k); }
    const count = same ? t('Two people are at the same distance. Move somebody a little.', 'Có hai người ở cùng một khoảng cách. Hãy dời ai đó một chút.')
      : k === 0 ? t(`All ${n} are hit. They stand in pairs.`, `Cả ${n} người đều dính bánh. Họ đứng thành từng đôi.`)
      : k === 1 ? t(`One of ${n} stays clean: ${name(clean[0])}.`, `Trong ${n} người còn một người sạch: ${name(clean[0])}.`) : t(`${k} of ${n} stay clean.`, `Trong ${n} người còn ${k} người sạch.`);
    say.textContent = message ? message + ' ' + count : count;
    record.textContent = t(`With ${n} people. Fewest clean: ${least[n]}. Most clean: ${most[n]}.`, `Với ${n} người. Ít người sạch nhất: ${least[n]}. Nhiều người sạch nhất: ${most[n]}.`) + (n === 7 && most[7] === 5 ? t(' More than five is impossible.', ' Không thể nhiều hơn năm.') : '');
  }
  function take(i) { held = held === i ? -1 : i; draw(held < 0 ? '' : t(`Where shall ${name(i)} stand?`, `${big(name(i))} sẽ đứng ở đâu?`)); }
  function put(x, y) {
    const p = [Math.round(Math.min(W - 34, Math.max(34, x))), Math.round(Math.min(H - 42, Math.max(32, y)))];
    if (at.slice(0, n).some((q, j) => j !== held && far(p, q) < 44 ** 2)) { draw(t('That is too close. Nobody could lift an arm there.', 'Gần quá. Đứng đấy thì không ai giơ tay lên được.')); return false; }
    at[held] = p; return true;
  }
  svg.addEventListener('click', e => {
    const m = svg.getScreenCTM(), x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d;
    let hit = -1; for (let i = 0; i < n; i++) if (far([x, y - 6], at[i]) < 26 ** 2 && (hit < 0 || far([x, y - 6], at[i]) < far([x, y - 6], at[hit]))) hit = i;
    if (hit >= 0) take(hit); else if (held >= 0) { if (put(x, y)) { held = -1; draw(); } } else draw(t('Touch somebody first.', 'Hãy chạm vào một người trước.'));
  });
  svg.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-9, 0], ArrowRight: [9, 0], ArrowUp: [0, -9], ArrowDown: [0, 9] }[e.key]; if (!step || held < 0) return;
    e.preventDefault(); const w = WHO[held]; if (put(at[held][0] + step[0], at[held][1] + step[1])) draw(); box.querySelector(`[data-w="${w}"]`)?.focus();
  });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const change = el('button', { type: 'button', onclick: () => { n = 13 - n; held = -1; label(); draw(); } });
  function label() { change.textContent = n === 7 ? t('Six people', 'Sáu người') : t('Seven people', 'Bảy người'); }
  box.append(svg, say, record, el('div', { class: 'row' }, change, button(t('Back to the start', 'Về lúc đầu'), () => { at = START.map(p => [...p]); held = -1; draw(); })));
  label(); draw();
});
