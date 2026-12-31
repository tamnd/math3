Tales.start('table-plan', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2362b', BLUE = '#2a6fbb', GREY = '#a9a49a', NAMES = 'ABCDEFG';
  const word = vi ? { '': 'chưa có màu', r: 'đỏ', b: 'xanh' } : { '': 'no colour yet', r: 'red', b: 'blue' };
  let n = 5, lines = [], colour = {}, now = 0; const best = {};
  const svg = el('svg', { viewBox: '0 0 640 400', role: 'group', 'aria-label': vi ? 'Các vị khách là những chấm trên một vòng tròn, hai chấm bất kỳ có một nét nối. Bạn chọn màu cho từng nét.' : 'The guests are dots on a circle, and each two of them have one line. You choose the colour of each line.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const at = i => [320 + 168 * Math.sin(2 * Math.PI * i / n), 200 - 168 * Math.cos(2 * Math.PI * i / n)];
  const name = ([a, b]) => NAMES[a] + NAMES[b], key = (a, b) => NAMES[a] + NAMES[b];
  function begin(m) {
    n = m; lines = []; colour = {}; now = 0;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) lines.push([a, b]);
    draw();
  }
  function trios() {
    const some = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) {
      const k = colour[key(a, b)];
      if (k && k === colour[key(b, c)] && k === colour[key(a, c)]) some.push([[a, b, c], k]);
    }
    return some;
  }
  // give the chosen line a colour and go to the next line that has none
  function paint(c) {
    colour[name(lines[now])] = c;
    for (let i = 1; c && i <= lines.length; i++) { const j = (now + i) % lines.length; if (!colour[name(lines[j])]) { now = j; break; } }
    draw();
  }
  function tap(i) { const k = name(lines[i]), c = colour[k] || ''; now = i; colour[k] = c === '' ? 'r' : c === 'r' ? 'b' : ''; draw(); }
  const button = (words, onclick) => el('button', { type: 'button', onclick }, words);
  const sizes = [5, 6, 7].map(m => button(vi ? `${m} vị khách` : `${m} guests`, () => begin(m)));
  const chosen = el('span', { style: 'min-width: 7.5em; display: inline-block; text-align: center' });
  const pick = el('div', { class: 'row' }, button(vi ? 'nét trước' : 'line before', () => { now = (now + lines.length - 1) % lines.length; draw(); }), chosen, button(vi ? 'nét sau' : 'next line', () => { now = (now + 1) % lines.length; draw(); }));
  const paints = el('div', { class: 'row' }, button(word.r, () => paint('r')), button(word.b, () => paint('b')), button(vi ? 'xóa màu' : 'no colour', () => paint('')), button(vi ? 'làm lại từ đầu' : 'begin again', () => begin(n)));
  function draw() {
    const kids = [], some = trios(), done = lines.filter(l => colour[name(l)]).length;
    for (const [t, k] of some) kids.push(el('polygon', { points: t.map(i => at(i).map(x => x.toFixed(1)).join()).join(' '), fill: k === 'r' ? RED : BLUE, 'fill-opacity': .14 }));
    lines.forEach((l, i) => {
      const [x1, y1] = at(l[0]), [x2, y2] = at(l[1]), c = colour[name(l)] || '', place = { x1, y1, x2, y2 };
      if (i === now) kids.push(el('line', { ...place, stroke: '#f2d36b', 'stroke-width': 12, 'stroke-linecap': 'round' }));
      kids.push(el('line', { ...place, stroke: c === 'r' ? RED : c === 'b' ? BLUE : GREY, 'stroke-width': c ? 4 : 2, ...(c === 'b' ? { 'stroke-dasharray': '9 7' } : {}) }));
    });
    // a wide line that nobody sees catches the finger
    lines.forEach((l, i) => { const [x1, y1] = at(l[0]), [x2, y2] = at(l[1]); kids.push(el('line', { x1, y1, x2, y2, stroke: '#000', 'stroke-opacity': 0, 'stroke-width': 18, style: 'cursor: pointer', onclick: () => tap(i) })); });
    for (let i = 0; i < n; i++) { const [x, y] = at(i); kids.push(el('circle', { cx: x, cy: y, r: 17, fill: INK }), el('text', { x, y: y + 6, fill: '#fff', 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle' }, NAMES[i])); }
    svg.replaceChildren(...kids);
    sizes.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 5 === n)));
    const l = name(lines[now]); chosen.textContent = `${l}: ${word[colour[l] || '']}`;
    const list = some.slice(0, 6).map(([t, k]) => `${t.map(i => NAMES[i]).join('')} (${word[k]})`).join(', ') + (some.length > 6 ? (vi ? ' và nhiều bộ ba khác' : ' and more') : '');
    const count = vi ? `Bộ ba cùng màu: ${some.length}${some.length ? ', là ' + list : ''}.` : `Trios: ${some.length}${some.length ? ', namely ' + list : ''}.`;
    if (done < lines.length) { say.textContent = (vi ? `Đã tô ${done} trong ${lines.length} nét. ` : `${done} of ${lines.length} lines have a colour. `) + count; return; }
    best[n] = Math.min(best[n] ?? 99, some.length);
    say.textContent = (vi ? `Đã tô hết ${lines.length} nét. ` : `All ${lines.length} lines have a colour. `) + count + (some.length === 0
      ? (vi ? ' Tối nay bà chủ nhà ngủ ngon.' : ' The hostess will sleep well tonight.')
      : (vi ? ` Sơ đồ tốt nhất của bạn với ${n} vị khách đến giờ có ${best[n]} bộ ba. Có thể ít hơn không?` : ` Your best plan for ${n} guests so far has ${best[n]}. Can there be fewer?`));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...sizes), pick, paints); begin(5);
});
