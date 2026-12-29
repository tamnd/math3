Tales.start('fold-line', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c23f0e', BLUE = '#2f6f9f', U = 44, X = 320, Y = 270;
  const THUMB = [[.05, .01], [-.04, -.03], [.02, .05], [-.05, .02], [.03, -.04], [0, .03]];
  let close = false, back = false, turn = 80, folds = [], count = 0, won = 0;
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', 'aria-label': vi ? 'Giấy kẻ ô với mũi tên, nếp gấp và ảnh của mũi tên trong gương' : 'Squared paper with the arrow, the crease and the image of the arrow' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const seg = (p, q, stroke, w, more = {}) => el('line', { x1: X + U * p[0], y1: Y - U * p[1], x2: X + U * q[0], y2: Y - U * q[1], stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  function arrow([x, y], c, w) {
    const n = Math.hypot(x, y), a = x / n, b = y / n, s = .42, t = .17;
    const at = (p, q) => `${(X + U * (x - p * a - q * b)).toFixed(1)},${(Y - U * (y - p * b + q * a)).toFixed(1)}`;
    return [seg([0, 0], [x - .3 * a, y - .3 * b], c, w, { 'stroke-linecap': 'butt' }), el('polygon', { points: `${at(0, 0)} ${at(s, t)} ${at(s, -t)}`, fill: c })];
  }
  const ring = (x, on) => el('circle', { cx: X + U * x, cy: Y, r: 14, fill: 'none', stroke: RED, 'stroke-width': on ? 5 : 2.5, ...(on ? {} : { 'stroke-dasharray': '4 5' }) });
  const image = ([x, y], deg) => { const t = 2 * deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return [c * x + s * y, s * x - c * y]; };
  const crease = (deg, w, o) => { const t = deg * Math.PI / 180, c = 6.4 * Math.cos(t), s = 6.4 * Math.sin(t); return seg([-c, -s], [c, s], INK, w, { 'stroke-dasharray': '14 9', opacity: o }); };
  function draw() {
    const g = [], from = close ? [5, .2] : [3, 4];
    for (let k = -7; k <= 7; k++) g.push(seg([k, -4], [k, 7], '#e3dccb', 1), seg([-8, k], [8, k], '#e3dccb', 1));
    g.push(ring(5, !close || !back), ring(-5, !close || back));
    if (close) {
      folds.slice(-4).forEach((d, i, a) => g.push(crease(d, i === a.length - 1 ? 4 : 2.5, i === a.length - 1 ? 1 : .4)));
      g.push(...arrow(from, BLUE, 6));
      if (!folds.length) say.textContent = vi ? `Mũi tên ${back ? 'phải sang bên kia' : 'phải nằm ngang'}. Bấm nút gấp, chấm chồng lên chấm. Ngón tay cái chỉ lệch một phần tư milimét.` : `The arrow has to go ${back ? 'to the other side' : 'level'}. Press the fold button and lay dot on dot. The thumb misses by a quarter of a millimetre only.`;
      else {
        const d = folds[folds.length - 1], q = image(from, d), off = Math.abs(Math.atan2(q[1], Math.abs(q[0])) * 180 / Math.PI);
        g.push(...arrow(q, RED, 6));
        if (back) { won |= 2; say.textContent = vi ? `Nếp gấp thứ ${folds.length}. Âm thanh lệch ${num(off, 1)} độ. Gấp lại mấy lần cũng gần như một nếp. Bức tường sẽ gửi nó trở lại phía trước.` : `Fold number ${folds.length}. The sound is ${num(off, 1)} degrees off. Fold as often as you like, it is nearly the same crease. The wall will send it forward again.`; }
        else say.textContent = vi ? `Nếp gấp thứ ${folds.length}. Âm thanh lệch ${num(off, 1)} độ. ${folds.length < 3 ? 'Gấp lại lần nữa xem.' : 'Lần nào cũng ra một tấm gương khác. Thử chấm dấu ở phía bên kia.'}` : `Fold number ${folds.length}. The sound is ${num(off, 1)} degrees off. ${folds.length < 3 ? 'Fold it once more.' : 'Each time it is another mirror. Try the mark on the other side.'}`;
      }
    } else {
      const q = image(from, turn), right = Math.hypot(q[0] - 5, q[1]) < .1, left = Math.hypot(q[0] + 5, q[1]) < .1;
      g.push(crease(turn, 4, 1), ...arrow(from, BLUE, 7), ...arrow(q, RED, 7), seg(from, q, INK, 2, { 'stroke-dasharray': '3 7' }));
      if (right) { won |= 1; say.textContent = vi ? 'Hàng ghế cuối nghe thấy rồi! Nếp gấp đi qua (4, 2): cứ hai ô ngang thì lên một ô.' : 'The last row hears it! The crease goes through (4, 2): two forward and one up.'; }
      else if (left) say.textContent = vi ? 'Cũng nằm ngang, nhưng quay về phía bức tường. Tấm gương này vuông góc với tấm kia.' : 'It is level too, but it goes to the wall. This mirror is square to the other one.';
      else say.textContent = vi ? `Âm thanh đi về (${num(q[0], 1)}; ${num(q[1], 1)}). ${q[1] > 0 ? 'Nó bay lên trần nhà.' : 'Nó chui xuống sàn.'}` : `The sound goes to (${num(q[0], 1)}, ${num(q[1], 1)}). ${q[1] > 0 ? 'It goes to the ceiling.' : 'It goes into the floor.'}`;
    }
    g.push(el('circle', { cx: X, cy: Y, r: 7, fill: INK }));
    svg.replaceChildren(...g);
    if (won === 3) box.dataset.won = 1;
    tilt.style.display = close ? 'none' : ''; thumb.style.display = close ? '' : 'none';
    swap.textContent = close ? (vi ? 'Về lại dây trầm' : 'Back to the deep strings') : (vi ? 'Gần quá' : 'Too close');
    side.textContent = back ? (vi ? 'Chấm dấu ở phía trước' : 'Mark in front') : (vi ? 'Chấm dấu ở bên kia' : 'Mark on the other side');
  }
  function fold() {
    const [a, b] = THUMB[count++ % THUMB.length], n = Math.hypot(5, .2), v = [5 - (back ? -n : n) + a, .2 + b];
    let d = Math.atan2(v[1], v[0]) * 180 / Math.PI + 90;
    if (d >= 180) d -= 180;
    folds.push(d); draw();
  }
  const s = el('input', { type: 'range', name: 'crease', min: 0, max: 180, step: .5, value: turn, oninput: () => { turn = +s.value; draw(); } });
  const button = (text, onclick) => el('button', { type: 'button', onclick }, text);
  const tilt = el('label', { class: 'row' }, vi ? 'Xoay nếp gấp' : 'Turn the crease', s);
  const side = button('', () => { back = !back; folds = []; draw(); }), thumb = el('div', { class: 'row' }, button(vi ? 'Gấp rồi miết' : 'Fold and press', fold), side);
  const swap = button('', () => { close = !close; back = false; folds = []; draw(); });
  box.append(svg, say, tilt, thumb, el('div', { class: 'row' }, swap)); draw();
});
