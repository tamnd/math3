// The play of the workshop: nine cups in a ring, and each handshake of two neighbours turns over both of their cups.
Tales.start('cup-wishes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', ORANGE = '#d9730d', N = 9;
  const WISHES = [[1, 4], [1, 6], [2, 5, 8], [1, 3, 6, 8], [1, 2, 4, 5, 7, 8]];
  let wish = 0, up = new Set(), shakes = 0, last = 0, said = false;
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Chín cái cốc xếp thành vòng tròn trên bàn. Vòng nét đứt đánh dấu các cốc phải ngửa.' : 'Nine cups in a ring on a table. Dashed circles mark the cups that are to stand up.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const at = (k, r = 1) => { const a = 2 * Math.PI * (k - 1) / N; return [320 + 205 * r * Math.sin(a), 175 - 112 * r * Math.cos(a)]; };
  const next = i => i % N + 1, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (vi ? ' và ' : ' and ') + a[a.length - 1];
  const done = () => up.size === WISHES[wish].length && WISHES[wish].every(k => up.has(k));
  // the fewest handshakes: go round the ring once with "yes" and once with "no" for the pair 9 and 1
  function fewest(w) {
    if (w.length % 2) return -1;
    let used = 0, yes = false;
    for (let k = 1; k <= N; k++) { if (w.includes(k)) yes = !yes; if (yes) used++; }
    return Math.min(used, N - used);
  }
  function draw() {
    const kids = [el('ellipse', { cx: 320, cy: 175, rx: 262, ry: 160, fill: '#c79a63', stroke: '#6d4f30', 'stroke-width': 3 })];
    if (last) { const [a, b] = at(last), [c, d] = at(next(last)); kids.push(el('line', { x1: a, y1: b, x2: c, y2: d, stroke: ORANGE, 'stroke-width': 7, 'stroke-linecap': 'round' })); }
    for (let k = 1; k <= N; k++) {
      const [x, y] = at(k), top = up.has(k) ? 18 : 12, low = up.has(k) ? 12 : 18;
      if (WISHES[wish].includes(k)) kids.push(el('ellipse', { cx: x, cy: y, rx: 35, ry: 33, fill: 'none', stroke: ORANGE, 'stroke-width': 3.5, 'stroke-dasharray': '6 5' }));
      kids.push(el('path', { d: `M${x - low} ${y + 18} L${x - top} ${y - 18} H${x + top} L${x + low} ${y + 18} Z`, fill: '#fff', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
      if (up.has(k)) kids.push(el('ellipse', { cx: x, cy: y - 18, rx: 18, ry: 5, fill: '#8a4b20', stroke: INK, 'stroke-width': 2 }));
      kids.push(el('text', { x, y: y + 10, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 700, fill: INK }, k));
    }
    svg.replaceChildren(...kids);
  }
  function tell() {
    const w = WISHES[wish], now = [...up].sort((a, b) => a - b), best = fewest(w);
    let s = vi ? `Điều ước ${wish + 1} trong ${WISHES.length}: cốc ${list(w)} phải ngửa, các cốc khác phải úp. Số cái bắt tay: ${shakes}. ` : `Wish ${wish + 1} of ${WISHES.length}: cups ${list(w)} are to stand up, all others upside down. Handshakes: ${shakes}. `;
    s += vi ? (now.length ? `Đang ngửa: cốc ${list(now)}. ` : 'Mọi cốc đang úp. ') : (now.length ? `Standing up now: ${list(now)}. ` : 'All cups are upside down. ');
    if (done()) {
      s += vi ? `Được rồi, với ${shakes} cái bắt tay. ` : `Fulfilled, with ${shakes} handshakes. `;
      s += shakes > best ? (vi ? 'Có một cách ngắn hơn. Hãy bắt đầu lại.' : 'There is a shorter way. Begin again.') : (vi ? 'Không có cách nào ngắn hơn. Bạn sang điều ước tiếp theo nhé.' : 'No way is shorter. Take the next wish.');
    } else if (said) {
      if (best < 0) s += vi ? 'Đúng, điều ước này không thực hiện được. Bạn nói được vì sao không?' : 'Right, this wish cannot be fulfilled. Can you say why?';
      else s += vi ? 'Điều ước này thực hiện được đấy. Bạn thử tiếp nhé.' : 'This wish can be fulfilled. Go on trying.';
    }
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const begin = () => { up = new Set(); shakes = 0; last = 0; said = false; show(); };
  const shake = i => () => { for (const k of [i, next(i)]) up.has(k) ? up.delete(k) : up.add(k); shakes++; last = i; said = false; show(); };
  const pairs = Array.from({ length: N }, (_, j) => { const i = j + 1, n = next(i); return button(vi ? `${i} và ${n}` : `${i} and ${n}`, vi ? `Người ${i} và người ${n} bắt tay` : `Guests ${i} and ${n} shake hands`, shake(i)); });
  box.append(svg, say,
    el('p', {}, vi ? 'Hai người nào bắt tay nhau?' : 'Which two guests shake hands?'),
    el('div', { class: 'row' }, ...pairs),
    el('div', { class: 'row' },
      button(vi ? 'Không làm được' : 'It cannot be done', vi ? 'Tôi nói điều ước này không thực hiện được' : 'I say that this wish cannot be fulfilled', () => { said = true; show(); }),
      button(vi ? 'Bắt đầu lại' : 'Begin again', vi ? 'Úp mọi cốc xuống và bắt đầu lại' : 'Turn all cups upside down and begin again', begin),
      button(vi ? 'Điều ước khác' : 'Next wish', vi ? 'Sang điều ước tiếp theo' : 'Go to the next wish', () => { wish = (wish + 1) % WISHES.length; begin(); })));
  show();
});
