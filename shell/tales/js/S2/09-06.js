// The ruler without a beginning: the thing lies still, and the ruler goes step by step under it.
Tales.start('broken-ruler', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RUST = '#c2410c', STEP = 37, LEFT = 133, LAST = 12, TOP = 190;
  const THINGS = [
    { long: 7, colour: '#5f8f3e', en: 'pencil', vi: 'bút chì', name: 'Bút chì' },
    { long: 5, colour: '#d9a41c', en: 'key', vi: 'chìa khóa', name: 'Chìa khóa' },
    { long: 9, colour: '#c8321e', en: 'string', vi: 'sợi dây', name: 'Sợi dây' },
    { long: 8, colour: '#cfd8dc', en: 'spoon', vi: 'cái thìa', name: 'Cái thìa' },
  ];
  let which = 0, broken = true, place = 2, guess = 8, counted = false;
  const thing = () => THINGS[which], first = () => broken ? 3 : 0;
  const from = () => first() - 1 + place, to = () => from() + thing().long;
  const reaches = () => from() >= first() && to() <= LAST;
  const at = n => LEFT + (n - from()) * STEP;
  const svg = el('svg', { viewBox: '0 46 640 236', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const mine = el('strong', {});

  function drawThing(a, b) {
    const y = 138, line = { stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }, { colour } = thing();
    if (which === 0) return [el('path', { d: `M${a} ${y - 15} H${b - 32} L${b} ${y} L${b - 32} ${y + 15} H${a} Z`, fill: '#f1d3a0', ...line }), el('path', { d: `M${a} ${y - 15} H${b - 32} V${y + 15} H${a} Z`, fill: colour, ...line }), el('path', { d: `M${b - 10} ${y - 5} L${b} ${y} L${b - 10} ${y + 5} Z`, fill: INK })];
    if (which === 1) return [el('path', { d: `M${a + 50} ${y - 6} H${b} V${y + 20} H${b - 12} V${y + 8} H${b - 24} V${y + 16} H${b - 36} V${y + 6} H${a + 50} Z`, fill: colour, ...line }), el('circle', { cx: a + 28, cy: y, r: 20, fill: 'none', stroke: INK, 'stroke-width': 17 }), el('circle', { cx: a + 28, cy: y, r: 20, fill: 'none', stroke: colour, 'stroke-width': 11 })];
    if (which === 2) return [el('path', { d: `M${a} ${y} H${b}`, fill: 'none', stroke: '#7d1c10', 'stroke-width': 13 }), el('path', { d: `M${a + 2} ${y} H${b - 2}`, fill: 'none', stroke: colour, 'stroke-width': 8 })];
    return [el('path', { d: `M${a} ${y - 7} L${b - 62} ${y - 4} V${y + 4} L${a} ${y + 7} Z`, fill: colour, ...line }), el('ellipse', { cx: b - 34, cy: y, rx: 34, ry: 19, fill: colour, ...line })];
  }
  function drawRuler() {
    const a = at(first()), b = at(LAST) + 19, low = TOP + 78;
    const edge = broken ? `M${a - 12} ${TOP} L${a - 21} ${TOP + 18} L${a - 11} ${TOP + 34} L${a - 22} ${TOP + 52} L${a - 13} ${TOP + 64} L${a - 18} ${low}` : `M${a - 16} ${TOP} V${low}`;
    const kids = [el('path', { d: `${edge} H${b} V${TOP} Z`, fill: '#f6df8f', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' })];
    for (let n = first(); n <= LAST; n++) kids.push(
      el('line', { x1: at(n), y1: TOP + 1, x2: at(n), y2: TOP + (n % 5 ? 20 : 27), stroke: INK, 'stroke-width': 3 }),
      el('text', { x: at(n), y: TOP + 56, 'font-size': 24, 'font-weight': 600, 'text-anchor': 'middle', fill: INK }, String(n)));
    return kids;
  }
  function draw() {
    const a = LEFT, b = LEFT + thing().long * STEP, kids = [...drawRuler()];
    for (const x of [a, b]) kids.push(el('line', { x1: x, y1: 118, x2: x, y2: TOP, stroke: '#8a6238', 'stroke-width': 2.5, 'stroke-dasharray': '5 5' }));
    kids.push(...drawThing(a, b));
    if (counted && reaches()) for (let i = 0; i < thing().long; i++) {
      const x = a + i * STEP;
      kids.push(el('path', { d: `M${x + 2} 108 Q${x + STEP / 2} 64 ${x + STEP - 2} 108`, fill: 'none', stroke: RUST, 'stroke-width': 4, 'stroke-linecap': 'round' }),
        el('text', { x: x + STEP / 2, y: 74, 'font-size': 24, 'font-weight': 600, 'text-anchor': 'middle', fill: RUST }, String(i + 1)));
    }
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', vi ? `${thing().name} nằm trên cây thước có các số từ ${first()} đến ${LAST}` : `A ${thing().en} lies above a ruler with the numbers from ${first()} to ${LAST}`);
    mine.textContent = vi ? `Em đoán: ${guess} cm` : `Your guess: ${guess} cm`;
  }
  function tell() {
    const t = thing(), n = t.long;
    if (!reaches()) return vi ? `Chỗ này ${t.vi} thò ra ngoài các vạch rồi. Em đẩy thước đi, hoặc lấy cây thước kia.` : `Here the ${t.en} sticks out beyond the marks. Push the ruler, or take the other one.`;
    if (!counted) return vi ? `Trên thước, ${t.vi} nằm từ số mấy đến số mấy? Vậy dài bao nhiêu? Em đoán trước, rồi đếm bước.` : `From which number to which number does the ${t.en} lie? So how long is it? Guess first, and then count the steps.`;
    const lies = vi ? `${t.name} nằm từ ${from()} đến ${to()}. Đó là ${n} bước, tức là ${n} cm.` : `The ${t.en} lies from ${from()} to ${to()}. That is ${n} steps, so it is ${n} cm long.`;
    return lies + (guess === n ? (vi ? ' Em đoán đúng rồi.' : ' You guessed the same.') : '') + (vi ? ' Đẩy thước đi thì số bước có đổi không?' : ' Do the steps change if you push the ruler?');
  }
  const show = () => { draw(); say.textContent = tell(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: () => { f(); show(); } }, label);
  const row = (...kids) => el('div', { class: 'row' }, ...kids);
  box.append(svg, say,
    row(button('← ' + (vi ? 'Đẩy thước' : 'Push'), vi ? 'Đẩy thước sang trái một bước' : 'Push the ruler one step to the left', () => { place = Math.min(4, place + 1); }),
      button((vi ? 'Đẩy thước' : 'Push') + ' →', vi ? 'Đẩy thước sang phải một bước' : 'Push the ruler one step to the right', () => { place = Math.max(0, place - 1); })),
    row(button('−', vi ? 'Đoán ngắn hơn một xăng-ti-mét' : 'Guess one centimetre less', () => { guess = Math.max(1, guess - 1); }), mine,
      button('+', vi ? 'Đoán dài hơn một xăng-ti-mét' : 'Guess one centimetre more', () => { guess = Math.min(LAST, guess + 1); })),
    row(button(vi ? 'Đếm bước' : 'Count the steps', vi ? 'Đếm các bước dưới vật' : 'Count the steps under the thing', () => { counted = true; }),
      button(vi ? 'Thước kia' : 'Other ruler', vi ? 'Lấy cây thước kia' : 'Take the other ruler', () => { broken = !broken; }),
      button(vi ? 'Vật khác' : 'Other thing', vi ? 'Đo vật khác' : 'Measure another thing', () => { which = (which + 1) % THINGS.length; counted = false; guess = 8; })));
  show();
});
