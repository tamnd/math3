// The lamp with handles: three labels that the reader turns, and a hill that the light must follow from mark -1 to mark 1.
Tales.start('lamp-handles', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#8a8a8a', ORANGE = '#d9730d', BLUE = '#2a6fbb', GREEN = '#2f7d4f';
  const hill = x => 1 / (1 + x * x), light = x => c[0] + c[1] * x + c[2] * x * x, SMALL = 1e-9;
  let c = [1, 0, 0];
  // the largest distance on the marks from -end to end, and the mark where it is
  const worst = end => { let far = 0, at = 0; for (let k = -100; k <= 100; k++) { const x = end * k / 100, d = Math.abs(light(x) - hill(x)); if (d > far + SMALL) { far = d; at = x; } } return { far, at }; };
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': vi ? 'Ngọn đồi vẽ nét đứt và ánh sáng của đèn, từ vạch −1 đến vạch 1' : 'The hill as a dashed line and the light of the lamp, from mark −1 to mark 1' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = x => 330 + 270 * x, Y = y => 250 - 140 * y;
  const text = (x, y, s, at = 'middle', fill = INK) => el('text', { x, y, 'text-anchor': at, 'font-size': 16, fill }, s);
  const path = f => Array.from({ length: 101 }, (_, k) => { const x = k / 50 - 1; return `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Math.max(6, Math.min(312, Y(f(x)))).toFixed(1)}`; }).join('');
  const names = vi ? ['Tay quay số 0', 'Tay quay số 1', 'Tay quay số 2'] : ['Handle 0', 'Handle 1', 'Handle 2'];
  const shown = names.map(() => el('b', {}));
  const sliders = names.map((name, i) => el('input', { type: 'range', min: -30, max: 30, step: 1, value: Math.round(c[i] * 20), 'aria-label': name, oninput: e => { c[i] = +e.target.value / 20; show(); } }));
  const cell = i => { const s = sliders[i].style, l = el('label', {}, `${names[i]}: `, shown[i], sliders[i]); s.width = '100%'; s.minWidth = '0'; l.style.flex = '1 1 9em'; l.style.minWidth = '0'; return l; };
  function draw(w) {
    const kids = [];
    for (const v of [0, .5, 1, 1.5]) kids.push(el('line', { x1: X(-1), x2: X(1), y1: Y(v), y2: Y(v), stroke: v ? '#dddddd' : INK, 'stroke-width': 1.5 }), text(X(-1) - 12, Y(v) + 5, num(v, v % 1 ? 1 : 0), 'end'));
    for (const v of [-1, -.5, 0, .5, 1]) kids.push(text(X(v), 334, num(v, v % 1 ? 1 : 0)));
    const marks = Array.from({ length: 101 }, (_, k) => k / 50 - 1), band = [...marks.map(x => [x, hill(x) + .1]), ...marks.reverse().map(x => [x, hill(x) - .1])];
    kids.push(el('polygon', { points: band.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' '), fill: GREEN, opacity: .15 }));
    kids.push(el('path', { d: path(hill), fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-dasharray': '9 6' }), el('path', { d: path(light), fill: 'none', stroke: ORANGE, 'stroke-width': 3.5 }));
    const low = Math.max(6, Math.min(312, Y(light(w.at))));
    kids.push(el('line', { x1: X(w.at), x2: X(w.at), y1: Y(hill(w.at)), y2: low, stroke: BLUE, 'stroke-width': 4 }), el('circle', { cx: X(w.at), cy: low, r: 5, fill: BLUE }));
    kids.push(text(X(-1), 20, vi ? 'nét đứt: ngọn đồi, vùng xanh: cách 1/10 gang' : 'dashed: the hill, green: 1/10 of a span around it', 'start', GREY));
    svg.replaceChildren(...kids);
  }
  function show() {
    const w = worst(1), near = worst(.3);
    c.forEach((v, i) => { shown[i].textContent = num(v, 2); sliders[i].value = Math.round(v * 20); sliders[i].setAttribute('aria-valuetext', num(v, 2)); });
    let s = vi ? `Lệch nhiều nhất ${num(w.far, 3)} gang, ở vạch ${num(w.at, 2)}. ` : `Largest distance ${num(w.far, 3)} spans, at mark ${num(w.at, 2)}. `;
    s += vi ? `Từ −0,3 đến 0,3 lệch nhiều nhất ${num(near.far, 3)}. ` : `From −0.3 to 0.3 it is at most ${num(near.far, 3)}. `;
    if (w.far <= .05 + SMALL) s += vi ? 'Đến 1/20 gang rồi! Với các nấc này thì không thể gần hơn. Giờ thử bấm "Nhãn của ngọn đồi" và so hai con số.' : 'That is 1/20! With these steps nobody comes nearer. Now press "Labels of the hill" and compare both numbers.';
    else if (w.far <= .1 + SMALL) s += vi ? 'Tới đích. Có đến gần được 1/20 không?' : 'You have reached the goal. Can you come as near as 1/20?';
    else if (c[0] === 1 && c[1] === 0 && c[2] === -1) s += vi ? 'Đây là các nhãn thật của ngọn đồi: rất khớp ở giữa, nhưng lệch ở hai đầu.' : 'These are the true labels of the hill: very good in the middle, but not at the ends.';
    else s += vi ? 'Chưa tới 1/10. Hãy nhìn vạch màu xanh dương: chỗ đó lệch nhiều nhất.' : 'Not yet within 1/10. Look at the blue line: there it is worst.';
    say.textContent = s; draw(w);
  }
  const button = (label, title, labels) => el('button', { type: 'button', 'aria-label': title, onclick: () => { c = [...labels]; show(); } }, label);
  box.append(svg, say, el('div', { class: 'row' }, cell(0), cell(1), cell(2)), el('div', { class: 'row' },
    button(vi ? 'Nhãn của ngọn đồi' : 'Labels of the hill', vi ? 'Đặt các nhãn 1, 0, −1' : 'Set the labels 1, 0, −1', [1, 0, -1]),
    button(vi ? 'Làm lại' : 'Begin again', vi ? 'Đặt lại các nhãn 1, 0, 0' : 'Set the labels 1, 0, 0', [1, 0, 0])));
  show();
});
