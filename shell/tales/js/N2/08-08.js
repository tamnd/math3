// One play: lead the two numbers by hand, and Alice follows on the moor without a jump.
Tales.start('follow-me', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a';
  const STEP = 0.25, EDGE = 2, sep = vi ? '; ' : ', ';
  let u, v, place, walk, trail, lost, solved = false;
  const reset = () => { u = 0.75; v = 1; place = [1, 0.5]; walk = [[u, v]]; trail = [place]; lost = false; };
  // the two places with the numbers a, b lie opposite each other
  const back = (a, b) => { const r = Math.hypot(a, b), x = Math.sqrt((r + a) / 2), y = Math.sqrt(Math.max(r - a, 0) / 2) * (b < 0 ? -1 : 1); return [x, y]; };
  const near = (a, b) => { const q = back(a, b), d = s => Math.hypot(s * q[0] - place[0], s * q[1] - place[1]); return d(1) <= d(-1) ? q : [-q[0], -q[1]]; };
  const L = p => [160 + 78 * p[0], 166 - 78 * p[1]], R = p => [482 + 66 * p[0], 166 - 66 * p[1]];
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Bên trái: bãi đá với Alice, tảng đá có mũ và con ốc sên. Bên phải: hai số, vẽ thành một điểm.' : 'On the left the moor with Alice, the hat rock and the snail. On the right the two numbers as a point.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, fill = INK, at = 'middle', bold = 400) => el('text', { x, y, 'text-anchor': at, 'font-size': 17, 'font-weight': bold, fill }, s);
  const dot = (q, r, fill, stroke = 'none') => el('circle', { cx: q[0], cy: q[1], r, fill, stroke, 'stroke-width': 2.5 });
  const line = (a, b, stroke, w = 1.2) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke, 'stroke-width': w });
  const path = (pts, f, stroke) => el('polyline', { points: pts.map(p => f(p).map(z => z.toFixed(1)).join(',')).join(' '), fill: 'none', stroke, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  function draw() {
    const kids = [el('rect', { x: 16, y: 32, width: 288, height: 268, fill: '#fff', stroke: INK, 'stroke-width': 2 }), el('rect', { x: 342, y: 26, width: 280, height: 280, fill: '#fff', stroke: INK, 'stroke-width': 2 })];
    for (let k = -2; k <= 2; k++) kids.push(line(R([k, -2]), R([k, 2]), '#dddddd'), line(R([-2, k]), R([2, k]), '#dddddd'));
    kids.push(line(R([-2, 0]), R([2, 0]), GREY), line(R([0, -2]), R([0, 2]), GREY), line(L([-1.7, 0]), L([1.7, 0]), GREY), line(L([0, -1.6]), L([0, 1.6]), GREY));
    kids.push(text(160, 20, vi ? 'bãi đá' : 'the moor', INK, 'middle', 700), text(482, 18, vi ? 'hai số' : 'the two numbers', INK, 'middle', 700));
    kids.push(dot(L([0, 0]), 5, INK), text(L([0, 0])[0] + 8, L([0, 0])[1] + 20, vi ? 'cọc' : 'pole', INK, 'start'), dot(R([0, 0]), 4, INK), text(R([0, 0])[0] + 8, R([0, 0])[1] + 19, '0', INK, 'start'));
    const hat = L([1, 0.5]), snail = L([-1, -0.5]), aim = R([0.75, 1]);
    kids.push(dot(hat, 11, '#fff', ORANGE), text(hat[0], hat[1] + 30, vi ? 'mũ' : 'hat', ORANGE), dot(snail, 11, '#fff', ORANGE), text(snail[0], snail[1] + 30, vi ? 'ốc sên' : 'snail', ORANGE), dot(aim, 11, '#fff', ORANGE));
    kids.push(path(walk, R, '#9dbce0'), path(trail, L, '#9dbce0'), dot(R([u, v]), 6.5, BLUE));
    if (!lost) kids.push(dot(L(place), 6.5, BLUE), text(L(place)[0], L(place)[1] - 14, 'Alice', BLUE, 'middle', 700));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const home = u === 0.75 && v === 1, far = walk.length > 1;
    let s = vi ? `Hai số: ${num(u, 2)}${sep}${num(v, 2)}. ` : `The numbers: ${num(u, 2)}${sep}${num(v, 2)}. `;
    if (lost) s += vi ? 'Alice đang ở chân cọc. Từ đây hai đường về xa bằng nhau, không ai biết đường nào là của cô. Hãy đi lại từ đầu.' : 'Alice is at the pole. From here both ways back are equally near, and nobody knows which one is hers. Begin again.';
    else {
      s += vi ? `Alice ở (${num(place[0], 2)}${sep}${num(place[1], 2)}). ` : `Alice is at (${num(place[0], 2)}${sep}${num(place[1], 2)}). `;
      if (home && place[0] < 0) { solved = true; s += vi ? 'Các con số đã về nhà, còn Alice thì ngồi cạnh con ốc sên. Cô chưa nhảy bước nào. Giờ hãy đi thêm một vòng như thế nữa.' : 'The numbers are home, and Alice sits beside the snail. She never jumped. Now lead them on one more round of this kind.'; }
      else if (home && far) s += solved ? (vi ? 'Cả hai cùng về nhà. Vòng này khác vòng trước ở chỗ nào?' : 'Both are home again. What was different in this round?') : (vi ? 'Các con số đã về nhà, và Alice cũng thế. Hãy thử một vòng khác.' : 'The numbers are home, and so is Alice. Try another round.');
      else if (!far) s += vi ? 'Hãy dắt các con số đi một vòng.' : 'Lead the numbers on a round.';
    }
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const go = (a, b) => () => {
    if (lost || Math.abs(u + a) > EDGE || Math.abs(v + b) > EDGE) return;
    u += a; v += b;
    lost = u === 0 && v === 0;
    place = lost ? [0, 0] : near(u, v);
    walk.push([u, v]); trail.push(place); show();
  };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  box.append(svg, say,
    el('div', { class: 'row' },
      button('←', vi ? 'Số thứ nhất giảm một phần tư' : 'First number down by one quarter', go(-STEP, 0)),
      button('→', vi ? 'Số thứ nhất tăng một phần tư' : 'First number up by one quarter', go(STEP, 0)),
      button('↑', vi ? 'Số thứ hai tăng một phần tư' : 'Second number up by one quarter', go(0, STEP)),
      button('↓', vi ? 'Số thứ hai giảm một phần tư' : 'Second number down by one quarter', go(0, -STEP)),
      button(vi ? 'Đi lại từ đầu' : 'Begin again', vi ? 'Đưa các con số và Alice về tảng đá có mũ' : 'Bring the numbers and Alice back to the hat rock', () => { reset(); show(); })));
  reset(); show();
});
