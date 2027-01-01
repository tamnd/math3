// The play of the workshop: turn an arrow, guess where the cloth stretches most, then pull the bar.
Tales.start('old-shirt', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a', PALE = '#e4dfd2';
  const SLIDES = [0.5, 1, 2], U = 62, CY = 150, LEFT = 120, RIGHT = 425;
  let slide = 2, angle = 30, guess = null, top = false, low = false;
  const rad = a => a * Math.PI / 180, at = a => [Math.cos(rad(a)), Math.sin(rad(a))], pull = ([x, y]) => [x + slide * y, y];
  const length = a => Math.hypot(...pull(at(a)));
  const best = () => Math.atan((slide + Math.sqrt(slide * slide + 4)) / 2) * 180 / Math.PI;
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Bên trái: hình tròn trên vải với một mũi tên dài 1. Bên phải: tấm vải sau khi kéo.' : 'On the left a circle on the cloth with an arrow of length 1, on the right the cloth after the pull.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18, fill = INK, bold = 400) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill, 'font-weight': bold }, s);
  const round = (cx, rule) => 'M' + Array.from({ length: 90 }, (_, i) => rule(at(4 * i))).map(([x, y]) => `${(cx + U * x).toFixed(1)} ${(CY - U * y).toFixed(1)}`).join(' L') + ' Z';
  const cloth = (cx, lean) => el('polygon', { points: [[-1.3 - lean * 1.3, 1], [1.3 - lean * 1.3, 1], [1.3 + lean * 1.3, -1], [-1.3 + lean * 1.3, -1]].map(([x, s]) => `${cx + (lean ? 40 : 75) * x},${CY + 81 * s}`).join(' '), fill: '#fff', stroke: GREY, 'stroke-width': 1.5 });
  function show() {
    const [x, y] = at(angle), [a, b] = pull([x, y]), d = length(angle), g = length(best()), kids = [];
    kids.push(cloth(LEFT, 0), el('path', { d: round(LEFT, p => p), fill: 'none', stroke: ORANGE, 'stroke-width': 3 }),
      el('line', { x1: LEFT - 90, y1: CY, x2: LEFT + 90, y2: CY, stroke: PALE, 'stroke-width': 1.5 }), arrow(LEFT, CY, LEFT + U * x, CY - U * y, INK, 3.5),
      text(LEFT, 36, vi ? 'trước' : 'before', 18, INK, 700), text(RIGHT, 36, vi ? 'sau' : 'after', 18, INK, 700), text(LEFT, 278, `${num(angle, 1)}°`));
    if (guess === null) kids.push(el('rect', { x: RIGHT - 200, y: CY - 81, width: 400, height: 162, rx: 8, fill: '#f6f1e6', stroke: GREY }), text(RIGHT, CY + 20, '?', 56, GREY, 700));
    else {
      kids.push(el('path', { d: round(RIGHT, pull), fill: '#fbeede', stroke: ORANGE, 'stroke-width': 3 }), el('line', { x1: RIGHT - 190, y1: CY, x2: RIGHT + 190, y2: CY, stroke: PALE, 'stroke-width': 1.5 }),
        arrow(RIGHT, CY, RIGHT + U * a, CY - U * b, INK, 3.5), text(RIGHT, 278, (vi ? 'độ dài ' : 'length ') + num(d, 3), 18, INK, 700));
      if (Math.abs(d - g) < 0.0006) top = true;
      if (Math.abs(d - 1 / g) < 0.0006) low = true;
    }
    svg.replaceChildren(...kids);
    bars.forEach((btn, i) => btn.setAttribute('aria-pressed', String(SLIDES[i] === slide)));
    out.textContent = `${num(angle, 1)}°`; range.value = angle; go.disabled = guess !== null;
    let s;
    if (guess === null) s = vi ? 'Xoay mũi tên tới hướng mà bạn đoán là giãn nhiều nhất, rồi bấm "Kéo".' : 'Turn the arrow to the direction that you think stretches most. Then press "Pull".';
    else {
      s = vi ? `Bạn đoán ${num(guess, 1)}°, ở đó mũi tên dài ${num(length(guess), 3)}. ` : `Your guess was ${num(guess, 1)}°, and there the arrow is ${num(length(guess), 3)} long. `;
      if (!top) s += vi ? 'Xoay tiếp: có hướng nào dài hơn không?' : 'Go on turning: is there a longer one?';
      else s += vi ? `Đã tìm thấy mũi tên dài nhất, khoảng ${num(best(), 1)}°. ` : `You have found the longest one, near ${num(best(), 1)}°. `;
      if (top && !low) s += vi ? 'Bây giờ tìm mũi tên ngắn nhất.' : 'Now find the shortest one.';
      if (top && low) s += vi ? `Mũi tên ngắn nhất ở gần ${num(best() + 90, 1)}°. Hai hướng ấy cách nhau bao nhiêu độ? Thử thêm một cỡ trượt khác.` : `The shortest one is near ${num(best() + 90, 1)}°. How many degrees lie between the two? Try another slide.`;
    }
    say.textContent = s;
  }
  const bars = SLIDES.map(v => el('button', { type: 'button', onclick: () => { slide = v; guess = null; top = low = false; show(); } }, `${vi ? 'trượt' : 'slide'} ${num(v, v === 0.5 ? 1 : 0)}`));
  const go = el('button', { type: 'button', onclick: () => { guess = angle; show(); } }, vi ? 'Kéo' : 'Pull');
  const out = el('output', {}), range = el('input', { type: 'range', name: 'angle', min: 0, max: 180, step: 0.5, value: angle, 'aria-label': vi ? 'hướng của mũi tên, tính bằng độ từ hướng đông' : 'direction of the arrow, in degrees from the east', oninput: e => { angle = +e.target.value; show(); } });
  box.append(svg, say, el('div', { class: 'row' }, ...bars), el('div', { class: 'row' }, el('label', {}, vi ? 'hướng ' : 'direction ', range, ' ', out), go));
  show();
});
