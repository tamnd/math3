Tales.start('walnut-ring', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36';
  const NUT = vi ? { W: 'hạt óc chó', C: 'quả anh đào' } : { W: 'walnut', C: 'cherry' }, WHERE = vi ? ['Trên', 'Phải', 'Dưới', 'Trái'] : ['Top', 'Right', 'Bottom', 'Left'];
  const turned = (w, t) => w.slice(4 - t) + w.slice(0, 4 - t);
  const heap = w => new Set([0, 1, 2, 3].map(t => turned(w, t))).size;
  const SPOT = [[290, 48], [370, 48], [290, 125], [370, 125], [290, 202], [370, 202]];
  let nuts, laid, done;
  const svg = el('svg', { viewBox: '0 0 418 250', role: 'group', 'aria-label': vi ? 'Chiếc bánh vòng lớn của bạn và sáu chỗ cho sáu thuyền trưởng' : 'Your big ring and six places for six captains' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const press = (g, f) => { g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); };
  const bread = (x, y, r) => el('g', {}, el('circle', { cx: x, cy: y, r: r * .72, fill: 'none', stroke: INK, 'stroke-width': r * .56 + 3 }), el('circle', { cx: x, cy: y, r: r * .72, fill: 'none', stroke: '#dba45c', 'stroke-width': r * .56 }));
  function topping(x, y, r, i, k) {
    const u = x + r * .72 * [0, 1, 0, -1][i], v = y + r * .72 * [-1, 0, 1, 0][i], q = r * .25, g = el('g');
    g.append(el('circle', { cx: u, cy: v, r: q, fill: k === 'C' ? '#c8102e' : '#6b4423', stroke: INK, 'stroke-width': 1.4 }));
    g.append(k === 'C' ? el('circle', { cx: u - q * .3, cy: v - q * .35, r: q * .24, fill: '#fff' }) : el('path', { d: `M${u} ${v - q} V${v + q}`, stroke: '#d9b48a', 'stroke-width': 1.6 }));
    return g;
  }
  svg.append(el('rect', { width: 418, height: 250, fill: '#fffdf6' }), bread(120, 125, 100));
  const seats = [0, 1, 2, 3].map(i => {
    const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer' });
    press(g, () => tap(i)); svg.append(g); return g;
  });
  const plates = SPOT.map(([x, y]) => { const g = el('g'); svg.append(g); return { g, x, y }; });
  function draw(hit = -1) {
    seats.forEach((g, i) => { g.replaceChildren(el('circle', { cx: 120 + 72 * [0, 1, 0, -1][i], cy: 125 + 72 * [-1, 0, 1, 0][i], r: 31, fill: 'transparent' }), topping(120, 125, 100, i, nuts[i])); g.setAttribute('aria-label', `${WHERE[i]}: ${NUT[nuts[i]]}`); });
    plates.forEach(({ g, x, y }, n) => {
      g.replaceChildren(el('circle', { cx: x, cy: y, r: 34, fill: n === hit ? '#f3dfa6' : '#fff', stroke: n === hit ? '#c2410c' : '#a89c86', 'stroke-width': n === hit ? 4 : 2, 'stroke-dasharray': laid[n] ? 'none' : '6 6' }));
      if (laid[n]) g.append(bread(x, y, 29), ...[0, 1, 2, 3].map(i => topping(x, y, 29, i, laid[n][i])));
      if (done) g.append(el('circle', { cx: x, cy: y, r: 13, fill: '#fffdf6', stroke: INK }), el('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 21, fill: INK }, heap(laid[n])));
    });
    lay.style.display = no.style.display = done ? 'none' : '';
  }
  function tap(i) {
    if (done) return;
    nuts = nuts.slice(0, i) + (nuts[i] === 'W' ? 'C' : 'W') + nuts.slice(i + 1); draw();
    say.textContent = `${WHERE[i]}: ${NUT[nuts[i]]}.`;
  }
  function go() {
    for (let n = 0; n < laid.length; n++) for (let t = 0; t < 4; t++) if (turned(laid[n], t) === nuts) {
      draw(n);
      say.textContent = t === 0 ? (vi ? `Thuyền trưởng số ${n + 1} đã có đúng chiếc này.` : `Captain number ${n + 1} has exactly this one.`) : (vi ? `"Đó là bánh của tôi!" thuyền trưởng số ${n + 1} nói. "Chỉ bị xoay đi thôi."` : `"That's mine!" says captain number ${n + 1}. "It's only turned."`);
      return;
    }
    laid.push(nuts); draw();
    const c = heap(nuts), k = laid.length;
    say.textContent = (vi ? `Đã nhận! Chiếc thứ ${k} là chiếc mới. ` : `Received! Ring number ${k} is a new one. `) + (c === 1 ? (vi ? 'Xoay thế nào nó cũng y như cũ.' : 'It looks the same after every turn.') : c === 2 ? (vi ? 'Xoay hai lần là nó đã y như cũ.' : 'After two turns it looks the same already.') : (vi ? 'Phải xoay hết một vòng nó mới y như cũ.' : 'It has to go all the way round until it looks the same.'));
  }
  function never() {
    const k = laid.length;
    if (k < 6) { say.textContent = k === 4 ? (vi ? 'Ông thợ làm bánh cũng nghĩ là bốn. Nhưng vẫn còn chiếc khác.' : 'Four is what the baker thought as well. But there is another one.') : (vi ? `Mới có ${k}. Vẫn còn chiếc khác.` : `You have ${k}. There is another one.`); return; }
    done = true; draw();
    const sum = laid.map(heap);
    say.textContent = vi ? `Đúng, sáu chiếc! Con số ở giữa cho biết mỗi chiếc có mấy lần trong mười sáu cách: ${sum.join(' + ')} = 16. Vì thế không được chia cho 4.` : `Yes, six! The number in the middle says how often each ring is in the sixteen: ${sum.join(' + ')} = 16. That is why you may not divide by 4.`;
  }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const lay = button(vi ? 'Đặt lên bàn' : 'Lay it on the table', go), no = button(vi ? 'Hết rồi, không còn chiếc nào' : 'That is all of them', never);
  const reset = () => { nuts = 'WCCW'; laid = []; done = false; draw(); say.textContent = vi ? 'Bấm vào một chỗ trên bánh để đổi hạt óc chó thành quả anh đào, hoặc ngược lại.' : 'Tap on a place of the big ring to change a walnut into a cherry, or back.'; };
  box.append(svg, say, el('div', { class: 'row' }, lay, no, button(vi ? 'Làm lại từ đầu' : 'Start again', reset)));
  reset();
});
