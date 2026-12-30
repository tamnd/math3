// One play: find the best leap wheel for the moon with at most 60 teeth.
Tales.start('moon-wheel', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#c25e00', GREY = '#8a8a8a';
  const YEAR = 365.2422, MOON = 29.53059, MOST = 6, FREE = [1, 2, 3];
  const wheel = q => { const p = Math.round(q * (YEAR / MOON - 12)); return { q, p, e: q * YEAR - (12 * q + p) * MOON }; };
  const signed = e => (e > 0 ? '+' : '') + num(e, 2);
  let q = 30, tried = FREE.map(wheel), last = null;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Bên trái là chiếc bánh răng đang chọn với các chốt. Bên phải là sai số của những chiếc đã thử.' : 'On the left the chosen wheel with its pins. On the right the errors of the wheels that were tried.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at = 'middle', fill = INK, size = 17) => el('text', { x, y, 'text-anchor': at, 'font-size': size, fill }, s);
  const best = () => tried.reduce((a, b) => Math.abs(b.e) < Math.abs(a.e) - 1e-9 ? b : a);
  const used = () => tried.length - FREE.length;
  function gear() {
    const now = tried.find(w => w.q === q), CX = 112, CY = 160, R = 78, kids = [], tooth = [];
    for (let i = 0; i < 4 * q; i++) {
      const a = 2 * Math.PI * (i - 0.5) / (4 * q) - Math.PI / 2, r = i % 4 < 2 ? R + 12 : R;
      tooth.push(`${(CX + r * Math.cos(a)).toFixed(1)},${(CY + r * Math.sin(a)).toFixed(1)}`);
    }
    // up to three teeth would not look like a wheel, so a disc lies under them
    kids.push(el('circle', { cx: CX, cy: CY, r: R, fill: '#ecd9b0', stroke: INK, 'stroke-width': 2 }), el('polygon', { points: tooth.join(' '), fill: '#ecd9b0', stroke: INK, 'stroke-width': 2 }), el('circle', { cx: CX, cy: CY, r: R - 8, fill: '#ecd9b0' }));
    if (now) for (let i = 0; i < now.p; i++) {
      const a = 2 * Math.PI * Math.floor(i * q / now.p) / q - Math.PI / 2;
      kids.push(el('circle', { cx: CX + 64 * Math.cos(a), cy: CY + 64 * Math.sin(a), r: 5, fill: ORANGE }));
    }
    kids.push(text(CX, CY - 2, q, 'middle', INK, 34), text(CX, CY + 22, vi ? 'răng' : q === 1 ? 'tooth' : 'teeth'));
    kids.push(text(CX, 284, now ? (vi ? `${now.p} chốt` : `${now.p} ${now.p === 1 ? 'pin' : 'pins'}`) : (vi ? 'chưa thử' : 'not tried yet'), 'middle', now ? ORANGE : GREY, 19));
    return kids;
  }
  function draw() {
    const X0 = 262, KX = 6, Y0 = 158, KY = 8, kids = gear(), top = best();
    kids.push(el('rect', { x: X0, y: Y0 - 120, width: 60 * KX + 8, height: 120, fill: '#e6eff8' }), el('rect', { x: X0, y: Y0, width: 60 * KX + 8, height: 120, fill: '#fbecd9' }));
    for (const v of [-10, -5, 0, 5, 10]) kids.push(el('line', { x1: X0, x2: X0 + 60 * KX + 8, y1: Y0 - v * KY, y2: Y0 - v * KY, stroke: v ? '#ffffff' : INK, 'stroke-width': 2 }), text(X0 - 8, Y0 - v * KY + 6, v > 0 ? '+' + v : num(v, 0), 'end', INK, 16));
    for (const v of [10, 20, 30, 40, 50, 60]) kids.push(text(X0 + v * KX, Y0 + 140, v, 'middle', INK, 16));
    kids.push(text(X0 + 30 * KX, Y0 + 162, vi ? 'số răng' : 'teeth'), text(X0, 26, vi ? 'sai số sau một vòng (ngày)' : 'error after one turn, in days', 'start'));
    kids.push(text(X0 + 60 * KX, 58, vi ? 'còn thiếu' : 'too little', 'end', BLUE), text(X0 + 60 * KX, 270, vi ? 'quá tay' : 'too much', 'end', ORANGE));
    kids.push(el('line', { x1: X0 + q * KX, x2: X0 + q * KX, y1: Y0 - 120, y2: Y0 + 120, stroke: GREY, 'stroke-width': 1.5, 'stroke-dasharray': '4 5' }));
    for (const w of tried) {
      const x = X0 + w.q * KX, y = Y0 - w.e * KY;
      if (w === top) kids.push(el('circle', { cx: x, cy: y, r: 11, fill: 'none', stroke: INK, 'stroke-width': 2.5 }));
      kids.push(el('circle', { cx: x, cy: y, r: 6, fill: w.e > 0 ? BLUE : ORANGE }));
    }
    svg.replaceChildren(...kids);
  }
  function tell() {
    const top = best(), left = MOST - used(), won = top.q === 19;
    let s = '';
    if (last) {
      const side = last.e > 0 ? (vi ? 'bù còn thiếu' : 'too little') : (vi ? 'bù quá tay' : 'too much');
      s += vi ? `Bánh ${last.q} răng, ${last.p} chốt: ${signed(last.e)} ngày, ${side}. ` : `${last.q} teeth and ${last.p} ${last.p === 1 ? 'pin' : 'pins'}: ${signed(last.e)} days, ${side}. `;
    } else s += vi ? 'Bánh 1, 2 và 3 răng đã thử sẵn. ' : 'The wheels with 1, 2 and 3 teeth are tried already. ';
    if (won) s += vi ? 'Đây rồi! Mười chín năm chỉ sai hai giờ. Phải tới 334 răng mới có chiếc tốt hơn.' : 'That is the one! It is two hours wrong in nineteen years. The next wheel that does better has 334 teeth.';
    else {
      s += vi ? `Tốt nhất tới giờ là bánh ${top.q} răng. ` : `The best one so far has ${top.q} teeth. `;
      if (left > 0) s += vi ? `Còn ${left} lần thử.` : left === 1 ? 'One try is left.' : `${left} tries are left.`;
      else s += vi ? 'Hết lượt. Hãy chơi lại, bắt đầu từ những bánh nhỏ: lấy số răng của một bánh còn thiếu cộng với số răng của một bánh quá tay.' : 'No tries are left. Start again with small wheels, and add the teeth of one that gives too little to the teeth of one that gives too much.';
    }
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const out = el('span', {}, ''), slider = el('input', { type: 'range', name: 'teeth', min: 1, max: 60, step: 1, value: q, 'aria-label': vi ? 'Số răng của bánh' : 'The number of teeth', oninput: e => pick(+e.target.value) });
  const turn = button(vi ? 'Quay một vòng' : 'One full turn', vi ? 'Cho chiếc bánh đang chọn quay một vòng' : 'Let the chosen wheel go round once', () => {
    if (used() >= MOST || best().q === 19 || tried.some(w => w.q === q)) return;
    last = wheel(q); tried.push(last); show();
  });
  function show() {
    slider.value = q; out.textContent = q;
    turn.disabled = used() >= MOST || best().q === 19 || tried.some(w => w.q === q);
    draw(); tell();
  }
  const pick = v => { q = Math.max(1, Math.min(60, v)); slider.value = q; out.textContent = q; turn.disabled = used() >= MOST || best().q === 19 || tried.some(w => w.q === q); draw(); };
  box.append(svg, say,
    el('div', { class: 'row' }, el('label', {}, vi ? 'số răng ' : 'teeth ', slider, ' ', out),
      button('−1', vi ? 'Bớt một răng' : 'One tooth less', () => pick(q - 1)), button('+1', vi ? 'Thêm một răng' : 'One tooth more', () => pick(q + 1))),
    el('div', { class: 'row' }, turn, button(vi ? 'Chơi lại' : 'Start again', vi ? 'Xóa các lần thử và chơi lại' : 'Forget the tries and start again', () => { q = 30; tried = FREE.map(wheel); last = null; show(); })));
  show();
});
