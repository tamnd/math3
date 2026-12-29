Tales.start('year-wheel', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', BRASS = '#d9b45a';
  const fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  let q = 10, p = 2; const tried = new Map();
  const svg = el('svg', { viewBox: '0 0 360 230', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), best = el('p');
  const miss = (a, b) => 10000 * a - 2422 * b;                        // zero for no difference, whole numbers only
  const years = (a, b) => Math.floor(10000 * b / Math.abs(miss(a, b)));
  const slide = el('input', { type: 'range', style: 'width:100%', min: 1, max: 160, value: q, 'aria-label': vi ? 'Số răng' : 'Number of teeth', oninput: e => { q = +e.target.value; p = Math.min(p, q); show(); } });
  const btn = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: () => { f(); show(); } }, label);
  const teeth = d => () => { q = Math.max(1, Math.min(160, q + d)); p = Math.min(p, q); };
  const long = d => () => { p = Math.max(0, Math.min(q, p + d)); };
  const nT = el('strong'), nL = el('strong');
  function show() {
    slide.value = q; nT.textContent = q; nL.textContent = p;
    const cx = 180, cy = 115, r = 84, kids = [el('circle', { cx, cy, r, fill: BRASS, stroke: INK, 'stroke-width': 2 }), el('circle', { cx, cy, r: 58, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.6 })];
    const set = new Set(); for (let k = 0; k < p; k++) set.add(Math.floor(k * q / p));
    const w = Math.min(9, 2 * Math.PI * r / q * .5);
    for (let k = 0; k < q; k++) {
      const a = 2 * Math.PI * k / q - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), R = set.has(k) ? r + 20 : r + 7;
      kids.push(el('line', { x1: cx + r * c, y1: cy + r * s, x2: cx + R * c, y2: cy + R * s, stroke: set.has(k) ? RED : INK, 'stroke-width': w }));
    }
    kids.push(el('text', { x: cx, y: cy + 1, 'text-anchor': 'middle', 'font-size': 38, 'font-weight': 700, fill: RED }, String(p)), el('line', { x1: cx - 32, y1: cy + 10, x2: cx + 32, y2: cy + 10, stroke: INK, 'stroke-width': 2.4 }), el('text', { x: cx, y: cy + 45, 'text-anchor': 'middle', 'font-size': 38, 'font-weight': 700, fill: INK }, String(q)));
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', vi ? `Bánh ${q} răng, trong đó ${p} răng dài` : `A wheel with ${q} teeth, ${p} of them long`);
    const y = years(p, q), many = miss(p, q) > 0;
    say.textContent = vi ? `Sau ${fmt(y)} năm, lịch này ${many ? 'thừa' : 'thiếu'} mất một ngày.` : `After ${fmt(y)} years this calendar has one day too ${many ? 'many' : 'few'}.`;
    tried.set(`${p}/${q}`, y);
    const top = [...tried].sort((a, b) => b[1] - a[1] || +a[0].split('/')[1] - +b[0].split('/')[1]).slice(0, 4);
    best.textContent = (vi ? 'Tốt nhất đến giờ: ' : 'Your best so far: ') + top.map(([n, v]) => `${n} (${fmt(v)} ${vi ? 'năm' : v === 1 ? 'year' : 'years'})`).join(', ');
  }
  const near = () => { p = Math.round(q * 2422 / 10000); };
  box.append(svg, say, slide,
    el('div', { class: 'row' }, btn('−', vi ? 'Bớt một răng' : 'One tooth less', teeth(-1)), el('span', {}, vi ? 'Răng: ' : 'Teeth: ', nT), btn('+', vi ? 'Thêm một răng' : 'One tooth more', teeth(1))),
    el('div', { class: 'row' }, btn('−', vi ? 'Bớt một răng dài' : 'One long tooth less', long(-1)), el('span', {}, vi ? 'Răng dài: ' : 'Long teeth: ', nL), btn('+', vi ? 'Thêm một răng dài' : 'One long tooth more', long(1))),
    el('div', { class: 'row' }, btn(vi ? 'Số răng dài vừa nhất' : 'Best number of long teeth', vi ? 'Số răng dài vừa nhất' : 'Best number of long teeth', near)), best);
  show();
});
