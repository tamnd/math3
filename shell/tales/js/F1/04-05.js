Tales.start('bead-shelf', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', X0 = 30, W = 372, FLOOR = 196;
  // The bead lies m hundredths of the picture from the wall, and the picture is 10^z times enlarged. The last box is checked in sums.py.
  let m = 60, z = 0, wall = false, best = 0;
  const num = n => n.toLocaleString(vi ? 'vi-VN' : 'en-US'), dist = () => (m / 10 ** (z + 2)).toFixed(z + 2).replace('.', vi ? ',' : '.');
  const last = () => Math.ceil(10 ** (z + 2) / m - 1e-9) - 1;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Cái kệ, bức tường và những chiếc hộp lồng vào nhau' : 'The shelf, the wall and the boxes one inside the other' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), tools = el('div', { class: 'row' });
  const btn = (name, f, off) => el('button', { type: 'button', onclick: f, ...(off ? { disabled: '' } : {}) }, name);
  const T = (x, y, s, size = 14, fill = INK) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill }, s);
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#efe3cb' }), el('rect', { width: X0, height: 236, fill: '#a5795a' }), el('path', { d: `M${X0} 0 V236`, stroke: INK, 'stroke-width': 2.4 })];
    const cols = ['#d9c08f', '#c9d3b0', '#b9cfd6', '#dcb9a4', '#c8bcd8', '#e6d27a'], x = X0 + W * m / 100;
    [1, 2, 3, 4, 6, 10].forEach((n, i) => {
      const w = W / n, top = 34 + i * 25, k = n * 10 ** z, on = wall || m < 100 / n;
      kids.push(el('rect', { x: X0, y: top, width: w, height: FLOOR - top, fill: cols[i], stroke: on ? '#c2410c' : INK, 'stroke-width': on ? 3 : 1.4 }));
      if (i < 5) kids.push(T(X0 + w - (z > 3 ? 27 : z > 1 ? 22 : 14), top + 17, num(k), z > 3 ? 11 : 14));
    });
    kids.push(el('rect', { x: X0, y: FLOOR, width: W + 6, height: 10, fill: '#8a5a33', stroke: INK, 'stroke-width': 1.4 }), el('text', { x: X0 + W + 6, y: 226, 'font-size': 14, 'text-anchor': 'end', fill: INK }, z ? `1/${num(10 ** z)}` : '1'), T(X0 + 6, 226, '0'));
    if (wall) kids.push(el('path', { d: 'M0 0 L46 -10 M0 0 L48 2 M0 0 L44 14', transform: `translate(${X0} 180)`, stroke: INK, 'stroke-width': 2.4, fill: 'none' }), el('circle', { cx: X0 + 5, cy: 182, r: 5, fill: '#d98c8c', stroke: INK }));
    else kids.push(el('circle', { cx: x, cy: FLOOR - 7, r: 7, fill: '#2f7d4f', stroke: '#fff', 'stroke-width': 1.6 }), el('path', { d: `M${x} 20 V${FLOOR - 16}`, stroke: '#2f7d4f', 'stroke-width': 1.8, 'stroke-dasharray': '4 4' }));
    svg.replaceChildren(...kids);
    tools.replaceChildren(btn('←', () => move(-1), m <= 1 && !wall), btn('→', () => move(1), m >= 99), btn(vi ? 'Gần tường hơn mười lần' : 'Ten times closer', () => { wall = false; z++; tell(); }, z >= 5), ...(z ? [btn(vi ? 'Xa lại mười lần' : 'Back', () => { wall = false; z--; tell(); })] : []), ...(best >= 100 ? [btn(vi ? 'Chạm tường' : 'Touch the wall', () => { wall = true; tell(); })] : []), btn(vi ? 'Làm lại' : 'Again', start));
  }
  function move(d) { if (!wall) m = Math.min(99, Math.max(1, m + d)); wall = false; tell(); }
  function tell() {
    if (wall) { draw(); say.textContent = vi ? 'Khoảng cách là 0, và 0 nhỏ hơn 1/n với mọi n. Chỗ này ở trong mọi chiếc hộp. Nhưng ở đây chỉ có mũi của Euclid, không có hạt cườm nào.' : 'The distance is 0, and 0 is less than 1/n for every n. This place is in every box. But only the nose of Euclid is here, and no bead.'; return; }
    const n = last(); best = Math.max(best, n); draw();
    const goal = best < 10 ? 10 : best < 1000 ? 1000 : 0;
    say.textContent = (vi ? `Hạt cườm cách tường ${dist()} bước. Hộp cuối cùng chứa nó là hộp ${num(n)}. Nó không ở trong hộp ${num(n + 1)}.` : `The bead is ${dist()} of a pace from the wall. The last box that it is in is box ${num(n)}. It is not in box ${num(n + 1)}.`)
      + (goal ? (vi ? ` Bạn có đưa được nó vào hộp ${num(goal)} không?` : ` Can you get it into box ${num(goal)}?`) : (vi ? ' Có chỗ nào ở trong mọi chiếc hộp không?' : ' Is there a place that is in every box?'));
  }
  svg.style.cursor = 'pointer';
  svg.addEventListener('click', e => { const r = svg.getBoundingClientRect(); if (!r.width || !e.clientX) return; m = Math.min(99, Math.max(1, Math.round(((e.clientX - r.left) * 420 / r.width - X0) / W * 100))); wall = false; tell(); });
  function start() { m = 60; z = 0; wall = false; best = 0; tell(); }
  box.append(svg, say, tools);
  start();
});
