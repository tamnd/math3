Tales.start('good-start', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1f6fb2', RED = '#c2410c', PALE = '#eae4d4';
  const STARTS = [.1, .3, .5, 1, 1.5, 1.8, 1.9, 2], BALL = 1.1341378457;
  const f = d => 3 * d * d - d ** 3 - 2.4, slope = d => 6 * d - 3 * d * d;
  // the picture shows the places from -1.2 to 4.5 and the heights from -3.4 to 2.6
  const X = x => 40 + (x + 1.2) * 98, Y = y => 176 - y * 48;
  let start = .3, places = [start], stuck = false; const tried = new Map();
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Đường cong, tiếp tuyến ở chỗ đang đứng và những chỗ đã đi qua.' : 'The curve, the tangent at the present place and the places so far.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 16, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const curve = el('path', { d: 'M' + Array.from({ length: 181 }, (_, k) => { const x = -1.2 + 4.5 * k / 180; return [x, f(x)]; }).filter(p => p[1] < 2.6 && p[1] > -3.4).map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 4, 'stroke-linejoin': 'round' });
  const short = x => num(x, 4).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '');
  const here = () => places[places.length - 1], still = () => places.length > 1 && Math.abs(here() - places[places.length - 2]) < 5e-5;
  function slide() {
    if (stuck || still()) return;
    if (Math.abs(slope(here())) < 1e-9) { stuck = true; tried.set(start, false); return; }
    places.push(here() - f(here()) / slope(here()));
    if (still()) tried.set(start, Math.abs(here() - BALL) < 1e-3);
  }
  const choose = STARTS.map(s => el('button', { type: 'button', onclick: () => { start = s; places = [s]; stuck = false; draw(); } }, short(s)));
  const one = el('button', { type: 'button', onclick: () => { slide(); draw(); } }, vi ? 'trượt một lần' : 'one slide');
  const all = el('button', { type: 'button', onclick: () => { for (let k = 0; k < 30; k++) slide(); draw(); } }, vi ? 'trượt đến cùng' : 'slide to the end');
  function draw() {
    const kids = [], at = here(), n = places.length - 1;
    for (let x = -1; x <= 4; x++) kids.push(line(X(x), Y(0) - 5, X(x), Y(0) + 5, INK, 1.5), text(X(x), Y(0) + 24, num(x, 0), INK, 15));
    kids.push(line(X(-1.2), Y(0), X(4.5), Y(0), INK, 1.8), curve, line(X(BALL), Y(0) - 46, X(BALL), Y(0) - 12, INK, 1.5, { 'stroke-dasharray': '4 4' }), text(X(BALL), Y(0) - 54, vi ? 'quả bóng' : 'the ball', INK, 16));
    if (n > 0) {
      // the tangent on which the last slide went; a place below the picture is left out, the line starts at the edge
      const p = places[n - 1], q = at, h = f(p), m = slope(p), low = Math.max(-3.4, Math.min(2.6, h)), from = q + low / m;
      kids.push(line(X(from), Y(low), X(q), Y(0), RED, 2.5));
      if (low === h) kids.push(el('circle', { cx: X(p), cy: Y(h), r: 6, fill: '#fff', stroke: RED, 'stroke-width': 2.5 }));
    } else if (Math.abs(slope(at)) < 1e-9) kids.push(line(X(.6), Y(f(at)), X(3.4), Y(f(at)), RED, 2.5));
    places.slice(0, -1).forEach(p => kids.push(el('circle', { cx: X(p), cy: Y(0), r: 4, fill: RED, opacity: .45 })));
    const h = f(at);
    if (h > -3.4 && h < 2.6) kids.push(line(X(at), Y(0), X(at), Y(h), RED, 1.5, { 'stroke-dasharray': '4 4' }), el('circle', { cx: X(at), cy: Y(h), r: 8, fill: RED, stroke: '#fff', 'stroke-width': 1.5 }));
    kids.push(el('circle', { cx: X(at), cy: Y(0), r: 6, fill: RED }), text(24, 22, (vi ? 'xuất phát: ' : 'start: ') + short(start), INK, 17, 'start'), text(24, 338, (vi ? 'đang ở: ' : 'now at: ') + num(at, 4), RED, 17, 'start'), text(616, 338, (vi ? 'số lần trượt: ' : 'slides: ') + n, INK, 17, 'end'));
    let words;
    if (stuck) words = vi ? 'Tiếp tuyến ở đây nằm ngang. Nó không bao giờ tới độ cao 0, nên không trượt được.' : 'The tangent here is level. It does not reach the height 0 at all, so there is no slide.';
    else if (!n) words = vi ? `Bạn xuất phát ở ${short(start)}. Bạn đoán xem, có trượt đến được quả bóng ở 1,1341 không?` : `You start at ${short(start)}. What do you think, does the slide come to the ball at 1.1341?`;
    else if (still()) words = Math.abs(at - BALL) < 1e-3 ? (vi ? `Sau ${n} lần trượt thì đứng yên ở ${num(at, 4)}. Đây là quả bóng.` : `After ${n} slides it stands still at ${num(at, 4)}. This is the ball.`) : (vi ? `Sau ${n} lần trượt thì đứng yên ở ${num(at, 4)}. Đường cong cũng bằng 0 ở đây, nhưng không phải quả bóng.` : `After ${n} slides it stands still at ${num(at, 4)}. The curve is 0 here too, but this is not the ball.`);
    else words = vi ? `Lần trượt thứ ${n} dẫn từ ${num(places[n - 1], 4)} đến ${num(at, 4)}. Ở đó độ cao là ${num(f(at), 4)}.` : `Slide ${n} leads from ${num(places[n - 1], 4)} to ${num(at, 4)}. The height there is ${num(f(at), 4)}.`;
    if (tried.size) { const list = ok => STARTS.filter(s => tried.get(s) === ok).map(short).join(vi ? '; ' : ', '); const good = list(true), bad = list(false); words += (good ? (vi ? ` Đến được: ${good}.` : ` Come to the ball: ${good}.`) : '') + (bad ? (vi ? ` Không đến được: ${bad}.` : ` Do not come: ${bad}.`) : ''); }
    if (tried.size === STARTS.length) words += vi ? ' Đã thử hết. Trong những chỗ không đến được, 1,9 gần quả bóng nhất, mà 0,3 ở xa hơn lại đến được.' : ' All are tried. Of those that miss, 1.9 is the nearest to the ball, and 0.3, which is farther away, comes to it.';
    svg.replaceChildren(...kids); say.textContent = words;
    choose.forEach((b, i) => b.setAttribute('aria-pressed', String(STARTS[i] === start)));
    one.disabled = all.disabled = stuck || still();
  }
  box.append(svg, say, el('div', { class: 'row' }, ...choose), el('div', { class: 'row' }, one, all)); draw();
});
