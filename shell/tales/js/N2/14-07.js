// The play of the workshop: turn a window frame in the wind and guess where half of the wind goes through.
Tales.start('frame-wind', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREEN = '#3f7d4e', GREY = '#8a8a8a';
  const CX = 210, CY = 150, L = 130;
  let angle = 20, guess = null, half = false, none = false, back = false;
  const rad = a => a * Math.PI / 180, flow = a => 2 * Math.cos(rad(a));
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Khung cửa sổ nhìn từ trên xuống trong gió thổi từ trái sang phải, cây sào đứng vuông góc với khung.' : 'The window frame from above, in a wind from the left to the right, with the pole square to it.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18, fill = INK, bold = 400, at = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': at, fill, 'font-weight': bold }, s);
  function show() {
    const c = Math.cos(rad(angle)), s = Math.sin(rad(angle)), v = flow(angle), kids = [], wide = Math.abs(c) * L / 2;
    if (guess !== null && wide > 1) kids.push(el('rect', { x: 20, y: CY - wide, width: 400, height: 2 * wide, fill: '#dbe7f6' }));
    for (let y = 60; y <= 240; y += 30) kids.push(arrow(24, y, 92, y, BLUE, 2.5));
    kids.push(text(58, 38, vi ? 'gió' : 'wind', 18, BLUE, 700));
    kids.push(el('line', { x1: CX - s * L / 2, y1: CY - c * L / 2, x2: CX + s * L / 2, y2: CY + c * L / 2, stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round' }));
    kids.push(el('line', { x1: CX, y1: CY, x2: CX + 110, y2: CY, stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '6 5' }),
      el('path', { d: `M ${CX + 50} ${CY} A 50 50 0 0 0 ${CX + 50 * c} ${CY - 50 * s}`, fill: 'none', stroke: GREEN, 'stroke-width': 2 }));
    kids.push(arrow(CX, CY, CX + 80 * c, CY - 80 * s, GREEN, 4.5), text(CX, 286, (vi ? 'góc ' : 'angle ') + `${num(angle, 0)}°`, 18, GREEN, 700));
    if (guess === null) kids.push(el('rect', { x: 440, y: 70, width: 180, height: 160, rx: 8, fill: '#f6f1e6', stroke: GREY }), text(530, 168, '?', 56, GREY, 700));
    else {
      const h = 50 * v;
      kids.push(el('line', { x1: 470, y1: CY, x2: 590, y2: CY, stroke: INK, 'stroke-width': 1.5 }), el('line', { x1: 470, y1: CY - 50, x2: 590, y2: CY - 50, stroke: GREY, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }),
        text(600, CY - 44, '1', 16, GREY, 400, 'start'), text(600, CY + 6, '0', 16, GREY, 400, 'start'),
        el('rect', { x: 500, y: Math.min(CY, CY - h), width: 60, height: Math.abs(h), fill: v < 0 ? ORANGE : BLUE, 'fill-opacity': .7 }),
        text(530, 286, `${num(v, 2)} m³/s`, 18, INK, 700));
      if (Math.abs(v - 1) < .004) half = true;
      if (Math.abs(v) < .004) none = true;
      if (Math.abs(v + 1) < .004) back = true;
    }
    svg.replaceChildren(...kids);
    out.textContent = `${num(angle, 0)}°`; range.value = angle; go.disabled = guess !== null;
    let t;
    if (guess === null) t = vi ? 'Xoay khung tới góc mà bạn đoán chỉ còn một nửa gió đi qua, tức 1 mét khối mỗi giây, rồi bấm "Mở gió".' : 'Turn the frame to the angle at which you think only half of the wind goes through, 1 cubic metre per second. Then press "Let it blow".';
    else {
      t = vi ? `Bạn đoán ${num(guess, 0)}°, ở đó có ${num(flow(guess), 2)} mét khối mỗi giây. ` : `Your guess was ${num(guess, 0)}°, and there ${num(flow(guess), 2)} cubic metres per second go through. `;
      if (!half) t += vi ? 'Xoay tiếp cho tới khi được đúng 1.' : 'Turn on until it is exactly 1.';
      else if (!none) t += vi ? 'Đã tìm được một nửa: 60°. Giờ tìm góc mà không có gì đi qua.' : 'You have found the half: 60°. Now find the angle at which nothing goes through.';
      else if (!back) t += vi ? 'Ở 90° khung nằm dọc theo gió. Giờ tìm góc cho số −1. Cây sào khi ấy chỉ về đâu?' : 'At 90° the frame lies along the wind. Now find the angle that gives −1. Where does the pole point then?';
      else t += vi ? 'Ở 120° cũng có một nửa gió, nhưng đi ngược cây sào. Hãy so đoạn từ 0° tới 30° với đoạn từ 60° tới 90°: xoay ở đâu thì mất nhiều gió hơn?' : 'At 120° it is half of the wind too, but against the pole. Compare 0° to 30° with 60° to 90°: where does a turn cost more wind?';
    }
    say.textContent = t;
  }
  const go = el('button', { type: 'button', onclick: () => { guess = angle; show(); } }, vi ? 'Mở gió' : 'Let it blow');
  const again = el('button', { type: 'button', onclick: () => { guess = null; half = none = back = false; angle = 20; show(); } }, vi ? 'Đoán lại' : 'New guess');
  const out = el('output', {}), range = el('input', { type: 'range', name: 'angle', min: 0, max: 180, step: 1, value: angle, 'aria-label': vi ? 'góc giữa cây sào và gió, tính bằng độ' : 'angle between the pole and the wind, in degrees', oninput: e => { angle = +e.target.value; show(); } });
  box.append(svg, say, el('div', { class: 'row' }, el('label', {}, vi ? 'góc ' : 'angle ', range, ' ', out), go, again));
  show();
});
