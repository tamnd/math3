Tales.start('five-neighbours', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', GOLD = '#c79a1b';
  const TABLES = [[-3, 1, 1, 2, 1], [-2, 2, -1, 2, 0], [-1, 1, 0, 0, 0]];      // the table of the tale, a longer one, and one with nothing together
  const NAMES = t(['the fat man', 'his son', 'the woman with the feather', 'the sailor', 'the man with the chips'], ['ông béo', 'cậu con trai', 'bà đội mũ cắm lông chim', 'anh thủy thủ', 'ông cầm túi khoai rán']);
  let x, no = 0, calls, last;
  const m = v => v < 0 ? `−${-v}` : String(v), up = s => s[0].toUpperCase() + s.slice(1), star = () => x.map((_, i) => (x[(i + 1) % 5] - x[(i + 4) % 5]) ** 2), tiles = () => star().reduce((a, b) => a + b, 0), all = () => x.reduce((a, b) => a + b, 0);
  const svg = el('svg', { viewBox: '0 0 418 352', role: 'group', 'aria-label': t('Five people at a round table, with the star of strings', 'Năm người quanh bàn tròn, với ngôi sao bằng dây') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s), at = i => [209 + 142 * Math.sin(2 * Math.PI * i / 5), 190 - 142 * Math.cos(2 * Math.PI * i / 5)];
  function draw() {
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 344, rx: 8, fill: '#f7f0df', stroke: '#6b4526', 'stroke-width': 3 }), el('text', { x: 24, y: 40, 'font-size': 30, fill: BLUE }, String(tiles())));
    const ends = i => [at((i + 4) % 5), at((i + 1) % 5)], col = i => i === last ? GOLD : BLUE, sq = star();
    x.forEach((_, i) => { const [[a, b], [c, d]] = ends(i); svg.append(el('line', { x1: a, y1: b, x2: c, y2: d, stroke: col(i), 'stroke-width': 4 })); });
    x.forEach((_, i) => { const [[a, b], [c, d]] = ends(i), u = (a + c) / 2, v = (b + d) / 2; svg.append(el('rect', { x: u - 19, y: v - 15, width: 38, height: 30, rx: 5, fill: '#fff8ea', stroke: col(i), 'stroke-width': 2.4 }), el('text', { x: u, y: v + 8, 'text-anchor': 'middle', 'font-size': 24, fill: INK }, String(sq[i]))); });
    x.forEach((v, i) => {
      const [a, b] = at(i), owes = v < 0, g = el('g', { 'data-n': i, role: 'button', tabindex: owes ? 0 : -1, 'aria-disabled': !owes, style: owes ? 'cursor:pointer' : '', 'aria-label': `${NAMES[i]}: ${m(v)}` },
        el('circle', { cx: a, cy: b, r: 25, fill: owes ? RED : '#fff', stroke: INK, 'stroke-width': 2 }), el('text', { x: a, y: b + 9, 'text-anchor': 'middle', 'font-size': 26, fill: owes ? '#fff' : INK }, m(v)));
      g.addEventListener('click', () => call(i));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); call(i); (box.querySelector('[data-n][tabindex="0"]') || box.querySelector('button')).focus(); } });
      svg.append(g);
    });
  }
  function call(i) {
    const y = x[i], old = tiles();
    if (y >= 0) { say.textContent = t(`${up(NAMES[i])} owes nothing and may not call.`, `${up(NAMES[i])} không nợ gì nên không được gọi.`); return; }
    x[i] = -y; x[(i + 1) % 5] += y; x[(i + 4) % 5] += y; calls += 1; last = i;
    let s = t(`${up(NAMES[i])} calls, and both neighbours pay ${-y}. Tiles: from ${old} to ${tiles()}.`, `${up(NAMES[i])} gọi, và hai người ngồi cạnh mỗi người trả ${-y}. Số viên gạch: từ ${old} đến ${tiles()}.`);
    if (x.every(v => v >= 0)) s += t(` Over, after ${calls} calls. Can another order make it longer or shorter?`, ` Xong, sau ${calls} lần gọi. Gọi theo thứ tự khác thì có lâu hơn hay nhanh hơn không?`);
    else if (all() === 0 && calls >= 5) s += t(` That was call ${calls}. Together they have nothing, and the star stands still.`, ` Đó là lần gọi thứ ${calls}. Cộng cả bàn thì không có gì, và ngôi sao đứng yên.`);
    say.textContent = s; draw();
  }
  function begin(n) {
    no = n; x = [...TABLES[no]]; calls = 0; last = -1;
    say.textContent = t(`Table ${no + 1}. The red ones owe something. Touch one of them. The five together have ${all()}.`, `Bàn ${no + 1}. Những người màu đỏ đang nợ. Hãy chạm vào một người. Cả năm người cộng lại có ${all()}.`);
    draw();
  }
  box.append(svg, say, el('div', { class: 'row' }, button(t('Start again', 'Chơi lại từ đầu'), () => begin(no)), button(t('Another table', 'Bàn khác'), () => begin((no + 1) % TABLES.length))));
  begin(0);
});
