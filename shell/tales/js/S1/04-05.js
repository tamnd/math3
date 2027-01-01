// The shadow of 4.2 over six or ten pumpkins: the wall is at the right, and the row reads sun, then shade.
// The child says the hidden number first, and the ways fill a list.
Tales.start('shadow-list', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', DARK = '#3d4f38', CREAM = '#fffdf7', BLACK = '#26241f';
  let n = 6, shade = 2, open = false, found = new Set(), cat = null;      // cat: the place in the list on which Euclid sits
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Một hàng bí đỏ cạnh bức tường. Bóng râm che mấy quả. Bên dưới là danh sách các cách.' : 'A row of pumpkins beside a wall. The shadow covers some of them. Below is the list of the ways.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const word = (x, y, s, size, fill = INK) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill }, s);
  function pumpkin(x, y, k, dark) {
    const look = { fill: dark ? '#a85a24' : '#f8cf78', stroke: dark ? '#5c2f12' : '#bd7a22', 'stroke-width': 2.4 };
    return el('g', { transform: `translate(${x} ${y}) scale(${k})` },
      el('path', { d: 'M-3 -46 Q-4 -58 6 -60 L10 -54 Q4 -52 5 -45 Z', fill: '#5f8f5b' }),
      el('ellipse', { cx: -20, cy: -24, rx: 16, ry: 21, ...look }), el('ellipse', { cx: 20, cy: -24, rx: 16, ry: 21, ...look }), el('ellipse', { cx: 0, cy: -24, rx: 17, ry: 24, ...look }));
  }
  const euclid = (x, y, k) => el('g', { transform: `translate(${x} ${y}) scale(${k})`, fill: BLACK },
    el('path', { d: 'M-14 0 C-20 -22 -8 -34 0 -36 C10 -34 18 -18 14 0 Z' }), el('circle', { cx: 2, cy: -43, r: 11 }),
    el('path', { d: 'M-7 -49 L-6 -62 L2 -53 Z M4 -53 L11 -61 L11 -48 Z' }), el('circle', { cx: 6, cy: -44, r: 1.8, fill: CREAM }),
    el('path', { d: 'M-12 -3 C-34 -2 -34 -20 -26 -26', fill: 'none', stroke: BLACK, 'stroke-width': 5, 'stroke-linecap': 'round' }));
  // Euclid from the front, as wide as a place in the list, so that he hides both numbers
  const sitter = (x, w) => el('g', { transform: `translate(${x} 0)`, fill: BLACK },
    el('rect', { x: -w / 2, y: 218, width: w, height: 124, rx: 22 }), el('circle', { cx: 0, cy: 232, r: 27 }), el('path', { d: 'M-25 224 L-25 192 L-6 208 Z M6 208 L25 192 L25 224 Z' }),
    el('path', { d: `M${w / 2 - 8} 330 q26 6 24 -24`, fill: 'none', stroke: BLACK, 'stroke-width': 9, 'stroke-linecap': 'round' }),
    el('path', { d: 'M-15 230 q5 5 10 0 M5 230 q5 5 10 0', fill: 'none', stroke: CREAM, 'stroke-width': 2.6, 'stroke-linecap': 'round' }), el('path', { d: 'M-4 239 h8 l-4 5 Z', fill: '#ee9dba' }));
  function draw() {
    const step = 600 / n, k = n === 6 ? 1.2 : .78, sun = n - shade, at = i => 4 + step * (i + .5), edge = 4 + step * sun, kids = [];
    kids.push(el('rect', { x: 0, y: 0, width: 640, height: 208, fill: '#abc98d' }), el('rect', { x: 610, y: 84, width: 30, height: 104, fill: '#cfc6b4', stroke: '#8b8271', 'stroke-width': 2.5 }));
    if (shade) kids.push(el('path', { d: `M610 84 H${edge + 8} L${edge} 194 H610 Z`, fill: DARK, 'fill-opacity': open ? .45 : 1 }));
    for (let i = 0; i < (open ? n : sun); i++) kids.push(pumpkin(at(i), 180, k, i >= sun));
    if (shade) kids.push(word((610 + edge) / 2, open ? 64 : 160, open ? shade : '?', open ? 44 : 60, open ? INK : CREAM));
    if (cat === null) kids.push(sun ? euclid(at(sun - 1), 180 - 46 * k, .95) : euclid(622, 84, .9));
    const w = 628 / (n + 1);
    for (let s = 0; s <= n; s++) {
      const x = 6 + w * s, a = { x: x + 3, width: w - 6, height: 58, stroke: INK, 'stroke-width': 2 };
      if (found.has(s)) kids.push(el('rect', { ...a, y: 222, fill: '#f8cf78' }), el('rect', { ...a, y: 280, fill: DARK }), word(x + w / 2, 263, n - s, 34), word(x + w / 2, 321, s, 34, CREAM));
      else kids.push(el('rect', { ...a, y: 222, height: 116, fill: CREAM, 'stroke-dasharray': '6 6' }));
      if (s === cat) kids.push(sitter(x + w / 2, w));
    }
    svg.replaceChildren(...kids);
  }
  function tell(extra = '') {
    const sun = n - shade;
    let s = vi ? `Cả hàng có ${n} quả. Ngoài nắng: ${sun}. ` : `${n} pumpkins in all. In the sun: ${sun}. `;
    if (!open) s += vi ? 'Trong bóng râm có mấy quả? Nói đi, rồi bấm "Xem".' : 'How many are in the dark? Say it, and then press "Look".';
    else {
      s += vi ? `Trong bóng râm: ${shade}. ` : `In the dark: ${shade}. `;
      if (cat !== null) s += vi ? 'Danh sách đầy rồi! Nhưng Euclid ngồi đè lên một ô. Dưới chú là hai số nào? Nói đi, rồi bấm "Xem".' : 'The list is full! But Euclid sits on one place. Which two numbers are under him? Say them, and then press "Look".';
      else if (found.size > n) s += vi ? 'Không ô nào còn trống.' : 'No place in the list is empty.';
      else s += vi ? `Danh sách đã có ${found.size} cách, và vẫn còn ô trống.` : `Ways in the list: ${found.size}. Some places are still empty.`;
    }
    say.textContent = extra + s;
  }
  const show = extra => { draw(); tell(extra); };
  const go = to => () => {
    cat = null;
    if (to < 0 && !shade) return show(vi ? 'Trong bóng râm chẳng còn quả nào để trả lại. ' : 'The shadow has none to give back. ');
    if (to > 0 && shade === n) return show(vi ? 'Ngoài nắng chẳng còn quả nào. ' : 'No pumpkin is left in the sun. ');
    shade += to; open = false; show();
  };
  function jump() {
    const all = [...Array(n + 1).keys()].filter(s => s !== shade), fresh = all.filter(s => !found.has(s)), from = fresh.length ? fresh : all;
    cat = null; open = false; shade = from[Math.floor(Math.random() * from.length)]; show();
  }
  function look() {
    if (cat !== null) {
      const s = cat; cat = null; draw();
      say.textContent = vi ? `Dưới Euclid là ${n - s} ngoài nắng và ${s} trong bóng râm. Chú bỏ đi rồi. Có ${n} quả bí. Em đếm xem có mấy cách?` : `Under Euclid were ${n - s} in the sun and ${s} in the dark. Now he has gone. There are ${n} pumpkins. How many ways do you count?`;
      return;
    }
    const before = found.size; open = true; found.add(shade);
    if (before === n && found.size > n) { const rest = [...found].filter(s => s !== shade); cat = rest[Math.floor(Math.random() * rest.length)]; }
    show();
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const other = button('', '', () => { n = 16 - n; shade = 2; open = false; cat = null; found = new Set(); label(); show(); });
  const label = () => { other.textContent = vi ? `Chơi với ${16 - n} quả` : `Play with ${16 - n}`; other.setAttribute('aria-label', vi ? `Bắt đầu lại với ${16 - n} quả bí` : `Begin again with ${16 - n} pumpkins`); };
  box.append(svg, say,
    el('div', { class: 'row' },
      button(vi ? '← Thêm một quả' : '← One more', vi ? 'Bóng râm phủ thêm một quả' : 'The shadow takes one more pumpkin', go(1)),
      button(vi ? 'Lùi một quả →' : 'One back →', vi ? 'Bóng râm lùi lại một quả' : 'The shadow gives one pumpkin back', go(-1)),
      button(vi ? 'Xem' : 'Look', vi ? 'Xem trong bóng râm có gì' : 'Look into the dark', look)),
    el('div', { class: 'row' },
      button(vi ? 'Chỗ bất kỳ' : 'Anywhere', vi ? 'Bóng râm nhảy đến một chỗ khác' : 'The shadow goes to another place', jump), other));
  label(); show();
});
