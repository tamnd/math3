Tales.start('third-tune', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1d4ed8', RED = '#c2410c', GOLD = '#c79a2b', SOFT = '#d8d2c2';
  const W = [1, 1, -1, -1], M = [1, -1, 1, -1], minus = s => String(s).replace('-', '−');
  let t = [1, -2, 0, 1], corner = false, won = [false, false];
  const dot = (u, v) => u.reduce((s, a, i) => s + (corner && !i ? 2 : 1) * a * v[i], 0);
  const angle = (u, v) => Math.acos(Math.max(-1, Math.min(1, dot(u, v) / Math.sqrt(dot(u, u) * dot(v, v))))) * 180 / Math.PI;
  const svg = el('svg', { viewBox: '0 0 640 390', role: 'img', 'aria-label': vi ? 'Các cột của Sóng, của Hành Khúc và của bài thứ ba, cùng góc giữa chúng' : 'The bars of the Wave, of the March and of the third tune, and the angles between them' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const label = (x, y, s, size = 20, fill = INK) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill }, s);
  function row(y, v, u, c) {
    const out = [el('line', { x1: 84, x2: 428, y1: y, y2: y, stroke: SOFT, 'stroke-width': 2 })];
    v.forEach((a, i) => { const wide = corner && !i ? 64 : 40;
      if (a) out.push(el('rect', { x: 130 + 84 * i - wide / 2, y: a > 0 ? y - u * a : y, width: wide, height: u * Math.abs(a), fill: c, stroke: INK, 'stroke-width': 1.5 })); });
    return out;
  }
  // a small fan: the blue or red arrow lies flat, and the golden arrow stands at the angle that was found
  function fan(y, v, c, s) {
    const out = [arrow(500, y, 596, y, c, 4), label(612, y + 7, s, 20, c)];
    if (dot(t, t)) { const a = angle(t, v), r = a * Math.PI / 180, right = Math.abs(a - 90) < 1e-6;
      out.push(arrow(500, y, 500 + 74 * Math.cos(r), y - 74 * Math.sin(r), GOLD, 4), label(560, y + 28, num(a, right ? 0 : 1) + '°', 18));
      if (right) out.push(el('path', { d: `M500 ${y - 16} h16 v16`, fill: 'none', stroke: INK, 'stroke-width': 2 })); }
    return out;
  }
  function draw() {
    svg.replaceChildren(...row(60, W, 26, BLUE), label(52, 69, 'W', 26, BLUE), ...row(146, M, 26, RED), label(52, 155, 'M', 26, RED),
      el('line', { x1: 30, x2: 446, y1: 196, y2: 196, stroke: INK, 'stroke-width': 2 }), ...row(284, t, 30, GOLD), label(52, 293, '?', 30), ...t.map((a, i) => label(130 + 84 * i, 376, minus(a))),
      ...fan(130, W, BLUE, 'W'), ...fan(310, M, RED, 'M'));
    const w = dot(t, W), m = dot(t, M), loud = dot(t, t) > 0, ok = loud && !w && !m, first = ok && !won[+corner];
    if (ok) won[+corner] = true;
    let s = (corner ? (vi ? 'Trong góc, phách đầu tính gấp đôi. ' : 'In the corner the first beat counts double. ') : (vi ? 'Đàn đứng ở chỗ thoáng. ' : 'The piano stands in the open. '))
      + (vi ? `Với Sóng: ${minus(w)}. Với Hành Khúc: ${minus(m)}. ` : `With the Wave: ${minus(w)}. With the March: ${minus(m)}. `);
    if (!loud) s += vi ? 'Bài này im lặng. Cái gì cũng vuông góc với im lặng, nên không tính.' : 'This tune is silent. Everything stands at a right angle to silence, so it does not count.';
    else if (ok && won[0] && won[1]) s += vi ? 'Đúng! Bạn đã tìm được một bài cho mỗi chỗ đứng. Hai luật nhân, hai góc vuông khác nhau.' : 'Yes! You have found a tune for each place. Two rules, and two different right angles.';
    else if (ok) s += corner ? (vi ? 'Đúng! Cả hai đều bằng không. Giờ hãy đẩy đàn ra chỗ thoáng.' : 'Yes! Both are nought. Now push the piano into the open.') : (vi ? 'Đúng! Cả hai đều bằng không. Giờ hãy đẩy đàn vào góc mà xem.' : 'Yes! Both are nought. Now push the piano into the corner and look.');
    else if (won[+!corner] && !won[+corner]) s += vi ? 'Ở chỗ kia thì vuông, ở đây thì chưa. Hãy sửa bài cho hợp chỗ mới.' : 'What was right in the other place is not right here. Mend the tune.';
    else if (!w || !m) s += vi ? 'Một góc đã vuông. Còn một góc nữa.' : 'One angle is right. One more to go.';
    else s += vi ? 'Bài này còn kể chuyện về cả hai bài kia.' : 'This tune still gives away something about both of the others.';
    say.textContent = s; if (first) box.dataset.won = won.filter(Boolean).length;
    move.textContent = corner ? (vi ? 'Kéo đàn ra chỗ thoáng' : 'Pull the piano into the open') : (vi ? 'Đẩy đàn vào góc' : 'Push the piano into the corner');
  }
  const button = (s, name, act) => el('button', { type: 'button', 'aria-label': name, onclick: act }, s);
  const step = (i, d) => button(`${i + 1} ${d > 0 ? '▲' : '▼'}`, vi ? `Phách ${i + 1} ${d > 0 ? 'to hơn' : 'nhỏ hơn'}` : `Beat ${i + 1} ${d > 0 ? 'louder' : 'softer'}`, () => { t[i] = Math.max(-2, Math.min(2, t[i] + d)); draw(); });
  const move = button('', '', () => { corner = !corner; draw(); }); move.removeAttribute('aria-label');
  box.append(svg, say, el('div', { class: 'row' }, ...[0, 1, 2, 3].map(i => step(i, 1))), el('div', { class: 'row' }, ...[0, 1, 2, 3].map(i => step(i, -1))), el('div', { class: 'row' }, move)); draw();
});
