Tales.start('flat-but-not-level', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', BLUE = '#2f6690', GREEN = '#3f7d4f', W = 480, H = 280, X0 = 40, Y0 = 240, SX = 400, SY = 110;
  const sieves = [2, 4, 8, 16, 32];
  let s = 1, j = 0;
  const sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const lg = u => u / Math.LN10;                         // from the natural logarithm to the power of ten
  function show(e) {                                     // e: the power of ten of a number not above 1
    if (e > -2.5) return String(Math.round(1000 * 10 ** e) / 1000).replace('.', vi ? ',' : '.');
    return '10' + sup(Math.round(e));
  }
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Đường cong phẳng màu đỏ và lỗ rây màu xanh' : 'The red flat curve and the blue holes of the sieve' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const path = (pts, c, w) => el('path', { d: 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L'), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  function draw() {
    const n = sieves[s], w = 2 ** -j, red = [], blue = [];
    // everything is measured by the hole at the right edge, which is always drawn with the same height
    const over = t => t === 0 ? 0 : Math.exp(Math.min(50, -1 / (w * t) ** 2 - n * Math.log(w)));
    for (let i = 0; i <= 160; i++) {
      const t = i / 160, y = over(t);
      blue.push([X0 + SX * t, Y0 - SY * t ** n]);
      if (y < 2.05) red.push([X0 + SX * t, Y0 - SY * y]); else if (red[red.length - 1][1] > 12) red.push([X0 + SX * t, 12]);
    }
    const place = j ? `1/${2 ** j}` : '1', edge = over(1), curve = -lg(1 / w ** 2), hole = -n * j * Math.log10(2);
    svg.replaceChildren(el('rect', { x: 1, y: 1, width: W - 2, height: H - 2, fill: '#fffdf6', stroke: INK }), el('path', { d: `M${X0} ${Y0} H${X0 + SX + 16} M${X0 + SX} ${Y0} v7`, stroke: INK, 'stroke-width': 2, fill: 'none' }),
      path(blue, BLUE, 3.4), path(red, RED, 4.2), el('text', { x: X0, y: Y0 + 26, 'text-anchor': 'middle', 'font-size': 18, fill: INK }, '0'), el('text', { x: X0 + SX, y: Y0 + 28, 'text-anchor': 'middle', 'font-size': 18, fill: INK }, place),
      el('text', { x: 58, y: 36, 'font-size': 18, fill: RED }, (vi ? 'cái ao: ' : 'the pond: ') + show(curve)), el('text', { x: 58, y: 62, 'font-size': 18, fill: BLUE }, `x${sup(n)}: ` + show(hole)));
    ask.textContent = vi ? `Lỗ rây rộng x${sup(n)}. Bạn đang đứng cách chỗ trũng ${place} dây.` : `The holes are x${sup(n)} wide. You are ${place} of a rope from the hollow.`;
    if (edge > 1) { say.style.color = RED; say.textContent = vi ? 'Cái rây này còn giữ được đường cong ở đây. Lại gần nữa xem.' : 'Here this sieve still holds the curve. Go nearer.'; }
    else if (edge > 0.01) { say.style.color = INK; say.textContent = vi ? 'Đường cong đã nằm dưới mép lỗ, nhưng vẫn còn trông thấy.' : 'The curve is below the edge of the hole, but one can still see it.'; }
    else { say.style.color = GREEN; say.textContent = vi ? `Lọt rồi. Trông như số không, thế mà nó vẫn cao khoảng ${show(curve)} mét. Thử một cái rây mau hơn đi.` : `It has fallen through. It looks like nought, and still it is about ${show(curve)} metres high. Try a finer sieve.`; }
  }
  const sieve = d => { s = Math.max(0, Math.min(sieves.length - 1, s + d)); draw(); }, walk = d => { j = Math.max(0, Math.min(6, j + d)); draw(); };
  box.append(ask, svg, el('div', { class: 'row' }, button(vi ? 'Lại gần một nửa' : 'Half as far', () => walk(1)), button(vi ? 'Lùi lại' : 'Back', () => walk(-1))),
    el('div', { class: 'row' }, button(vi ? 'Rây mau hơn' : 'Finer sieve', () => sieve(1)), button(vi ? 'Rây thưa hơn' : 'Coarser sieve', () => sieve(-1))), say,
    el('p', {}, el('small', {}, vi ? 'Hình được phóng to theo lỗ rây: lỗ ở mép phải lúc nào cũng vẽ cao như nhau.' : 'The picture is enlarged with the sieve: the hole at the right edge is always drawn with the same height.')));
  draw();
});
