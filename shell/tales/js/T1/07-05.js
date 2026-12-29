Tales.start('pin-drum', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', BRASS = '#d9b45a', DARK = '#b98a35';
  let N = 61, slips = [], turned = false;
  const svg = el('svg', { viewBox: '0 0 360 190', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), line = el('div', { class: 'row' });
  const root = () => { let r = 0; while ((r + 1) * (r + 1) <= N) r++; return r; };
  const square = () => root() * root() === N;
  const slip = (m, d) => ({ m, d, a: Math.floor((root() + m) / d) });
  const next = s => { const m = s.a * s.d - s.m; return slip(m, (N - m * m) / s.d); };
  const back = () => { const n = next(slips[slips.length - 1]); return slips.findIndex(s => s.m === n.m && s.d === n.d); };
  const start = () => { slips = [slip(0, 1)]; turned = false; };
  const closed = () => !square() && slips.length > 1 && back() === 1;
  const slide = el('input', { type: 'range', style: 'width:100%', min: 2, max: 99, value: N, 'aria-label': vi ? 'Số dưới dấu căn' : 'Number under the root', oninput: e => { N = +e.target.value; start(); show(); } });
  const step = d => () => { N = Math.max(2, Math.min(99, N + d)); start(); show(); };
  const nN = el('strong');
  const hang = el('button', { type: 'button', onclick: () => { slips.push(next(slips[slips.length - 1])); show(); } }, vi ? 'Kẹp mẩu giấy tiếp theo' : 'Hang up the next slip');
  const all = el('button', { type: 'button', onclick: () => { while (!closed()) slips.push(next(slips[slips.length - 1])); show(); } }, vi ? 'Kẹp cả vòng' : 'Hang up the whole round');
  const turn = el('button', { type: 'button', onclick: () => { turned = !turned; show(); } }, vi ? 'Quay ngược cái trống' : 'Turn the drum round');
  function show() {
    slide.value = N; nN.textContent = N;
    const done = closed(), sq = square();
    hang.disabled = all.disabled = done || sq; turn.disabled = !done;
    let pins = slips.slice(1).map(s => s.a);
    if (turned) pins = [...pins.slice(0, -1).reverse(), pins[pins.length - 1]];
    const n = Math.max(pins.length, 6), w = 324 / n, kids = [el('rect', { x: 2, y: 88, width: 356, height: 12, fill: DARK, stroke: INK, 'stroke-width': 1.6 }), el('rect', { x: 14, y: 8, width: 332, height: 150, rx: 8, fill: BRASS, stroke: INK, 'stroke-width': 2 })];
    pins.forEach((a, k) => {
      const x = 18 + w * (k + .5), h = Math.min(9, 138 / a);
      for (let j = 0; j < a; j++) kids.push(el('circle', { cx: x, cy: 150 - j * h, r: Math.min(3.6, h * .42), fill: INK }));
      kids.push(el('text', { x, y: 178, 'text-anchor': 'middle', 'font-size': w < 21 ? 15 : 20, 'font-weight': 700, fill: RED }, String(a)));
    });
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', (vi ? 'Trống có ghim: ' : 'Drum with pins: ') + (pins.join(', ') || (vi ? 'còn trống' : 'still empty')));
    const r = root(), last = slips[slips.length - 1];
    line.textContent = sq ? '' : (vi ? `Mẩu số ${slips.length}: cộng ${last.m}, chia ${last.d}, tầng ${last.a}.` : `Slip ${slips.length}: plus ${last.m}, by ${last.d}, floor ${last.a}.`);
    say.textContent = sq ? (vi ? `Căn bậc hai của ${N} đúng bằng ${r}. Tháp chỉ có một tầng, trống không cần ghim.` : `The root of ${N} is exactly ${r}. Its tower has only one floor, and the drum needs no pins.`)
      : done ? (turned ? (vi ? 'Đã quay ngược. Trống vẫn kêu y như trước!' : 'Turned round. It sounds just as before!') : (vi ? `Mẩu số 2 quay lại! Mỗi vòng có ${pins.length} tầng.` : `Slip 2 comes back! One round has ${pins.length} ${pins.length === 1 ? 'floor' : 'floors'}.`))
        : (vi ? 'Chưa có mẩu nào quay lại.' : 'No slip has come back yet.');
  }
  box.append(svg, say, line, slide,
    el('div', { class: 'row' }, el('button', { type: 'button', 'aria-label': vi ? 'Số nhỏ hơn' : 'Smaller number', onclick: step(-1) }, '−'), el('span', {}, vi ? 'Căn bậc hai của ' : 'Root of ', nN), el('button', { type: 'button', 'aria-label': vi ? 'Số lớn hơn' : 'Larger number', onclick: step(1) }, '+')),
    el('div', { class: 'row' }, hang, all, turn));
  start(); show();
});
