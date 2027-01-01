Tales.start('crossed-hands', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2b6cb0', RED = '#c2410c', GREEN = '#4d7c5a', PALE = '#d9d3c3';
  let angle = 0, mirror = true; const found = { true: false, false: false };
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Hai chiếc hộp, mỗi hộp hai mặt số. Kim cuối cùng quay được. Bên dưới là số mà cây thước chỉ.' : 'Two boxes with two dials each. The last hand can be turned. Below is the number that the ruler shows.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, c = INK, size = 17, weight = 400) => el('text', { x, y, fill: c, 'font-size': size, 'font-weight': weight, 'text-anchor': 'middle' }, s);
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w });
  const wrap = a => (a + 360) % 360, part = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
  // a dial of radius r; the hand is unit long for a number of size 1
  const dial = (x, y, r, [a, b], c, unit) => [el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: INK, 'stroke-width': 2 }), line(x - r, y, x + r, y, PALE, 1.5), line(x, y - r, x, y + r, PALE, 1.5), arrow(x, y, x + unit * a, y - unit * b, c, 4), el('circle', { cx: x, cy: y, r: 4, fill: INK })];
  const frame = x => el('rect', { x, y: 34, width: 272, height: 146, rx: 9, fill: '#f6f1e6', stroke: INK, 'stroke-width': 2 });
  const complex = (a, b) => {
    const re = Math.abs(a) < 0.005, im = Math.abs(b) < 0.005, size = Math.abs(b), i = Math.abs(size - 1) < 0.005 ? 'i' : `${num(size, 2)}i`;
    if (im) return re ? '0' : num(a, Number.isInteger(+a.toFixed(6)) ? 0 : 2);
    if (re) return (b < 0 ? '−' : '') + i;
    return `${num(a, Number.isInteger(+a.toFixed(6)) ? 0 : 2)} ${b < 0 ? '−' : '+'} ${i}`;
  };
  const slide = el('input', { type: 'range', min: 0, max: 345, step: 15, value: 0, 'aria-label': vi ? 'Góc của kim quay được, tính bằng độ' : 'Angle of the free hand in degrees', oninput: () => { angle = +slide.value; draw(); } });
  const turn = (d, s) => el('button', { type: 'button', onclick: () => { angle = wrap(angle + d); slide.value = angle; draw(); } }, s);
  const glass = el('button', { type: 'button', onclick: () => { mirror = !mirror; draw(); } });
  function draw() {
    // the left box holds 1 and i; the mirror makes -i of the i
    const [c, s] = part(angle), a = mirror ? 1 + s : 1 - s, b = mirror ? -c : c, zero = Math.hypot(a, b) < 1e-6;
    if (zero) found[mirror] = true;
    svg.replaceChildren(
      frame(24), ...dial(94, 107, 56, [1, 0], BLUE, 46), ...dial(226, 107, 56, [0, 1], BLUE, 46),
      frame(344), ...dial(414, 107, 56, [1, 0], RED, 46), ...dial(546, 107, 56, [c, s], RED, 46),
      text(160, 24, vi ? 'hộp này để yên' : 'this box stays'), text(480, 24, vi ? 'kim cuối quay được' : 'the last hand turns'),
      text(94, 204, '1'), text(226, 204, 'i'), text(414, 204, '1'), text(546, 204, complex(c, s)),
      el('rect', { x: 170, y: 232, width: 300, height: 92, rx: 9, fill: zero ? '#e3efe4' : '#fff', stroke: zero ? GREEN : INK, 'stroke-width': zero ? 4 : 2 }),
      text(320, 258, mirror ? (vi ? 'cây thước có gương' : 'the ruler with the mirror') : (vi ? 'quy tắc cũ, không gương' : 'the old rule, no mirror'), INK, 16),
      text(320, 302, complex(a, b), zero ? GREEN : INK, 34, 600));
    glass.textContent = mirror ? (vi ? 'Cất gương đi' : 'Take away the mirror') : (vi ? 'Đặt gương lại' : 'Put the mirror back');
    const now = vi ? `Kim đứng ở ${angle}°. ${mirror ? 'Cây thước' : 'Quy tắc cũ'} chỉ ${complex(a, b)}.` : `The hand stands at ${angle}°. The ${mirror ? 'ruler' : 'old rule'} shows ${complex(a, b)}.`;
    const same = angle === 90, hit = mirror ? (vi ? ' Hai hộp vuông góc với nhau.' : ' The two boxes stand at a right angle.') : (vi ? ' Nhưng hai hộp giống hệt nhau: theo quy tắc cũ, mũi tên vuông góc với chính mình.' : ' But the two boxes are equal: for the old rule this arrow stands at a right angle to itself.');
    const equal = same && mirror ? (vi ? ' Hai hộp giống hệt nhau, và đây là bình phương độ dài của chúng.' : ' The two boxes are equal, and this is the square of their length.') : '';
    const next = zero && !(found.true && found.false) ? (vi ? (mirror ? ' Bây giờ hãy cất gương đi và tìm số 0 lần nữa.' : ' Bây giờ hãy đặt gương lại và tìm số 0 lần nữa.') : (mirror ? ' Now take away the mirror and look for 0 again.' : ' Now put the mirror back and look for 0 again.')) : '';
    say.textContent = now + (zero ? hit : equal) + next;
  }
  box.append(svg, say, el('div', { class: 'row' }, turn(-15, vi ? 'Lùi 15°' : 'Back 15°'), slide, turn(15, vi ? 'Quay 15°' : 'Turn 15°')), el('div', { class: 'row' }, glass)); draw();
});
