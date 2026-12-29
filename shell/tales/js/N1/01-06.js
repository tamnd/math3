Tales.start('every-box', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 250, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', GREEN = '#3f7d3a', WOOD = '#ecd3a4', EDGE = '#7a5c36', LAST = 17;
  const dot = s => vi ? s.replace('.', ',') : s, big = n => String(n).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  const ORDERS = [
    { name: vi ? 'Cái bến' : 'The landing', ask: vi ? 'Hộp đầu tiên đi từ 1 đến 2. Cái bến là chỗ có bình phương bằng 2. Lần nào cũng chọn nửa có cái bến, mười lần liền.' : 'The first box goes from 1 to 2. The landing is the place whose square is 2. Choose the half with the landing each time, ten times in a row.' },
    { name: '0,9 0,99 0,999', ask: vi ? 'Hộp 1 đi từ 0,9 đến 1, hộp 2 từ 0,99 đến 1, cứ thế mãi, có đủ ván hai đầu. Ai ở trong tất cả?' : 'Box 1 goes from 0.9 to 1, box 2 from 0.99 to 1, and so on for ever. They have both their boards. Who is in all of them?' },
    { name: vi ? 'Không ván' : 'Without boards', ask: vi ? 'Hộp của Oliver: hộp n đi từ 0 đến 1/n, nhưng hai đầu không thuộc về nó. Ai ở trong tất cả?' : 'The boxes of Oliver: box n goes from 0 to 1/n, but the two ends are not in it. Who is in all of them?' },
    { name: vi ? 'Không ván phải' : 'No right end', ask: vi ? 'Hộp n bắt đầu ở n, có ván bên trái, còn bên phải thì đi mãi. Ai ở trong tất cả?' : 'Box n starts at n, with a board on the left, and to the right it never ends. Who is in all of them?' },
  ];
  let at = 0, lo = 1, hi = 2, k = 0, lost = 0, place = null, out = 0;
  const done = [false, false, false, false], thrown = [0, 0, 0, 0];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Những chiếc hộp, cái sau nằm trong cái trước' : 'Boxes, each inside the one before' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const label = i => vi ? ORDERS[i].name : i === 1 ? '0.9 0.99 0.999' : ORDERS[i].name;
  const tabs = ORDERS.map((_, i) => button(label(i), () => { at = i; place = null; out = 0; draw(); say.textContent = at ? ORDERS[i].ask : middle(k ? '' : ORDERS[0].ask + ' '); }));
  const field = el('input', { type: 'text', inputmode: 'decimal', value: vi ? '0,5' : '0.5', 'aria-label': vi ? 'Một chỗ trên dây' : 'A place on the rope', style: 'width:8em;min-height:44px;font:inherit;padding:0 .4em' });
  const size = () => { const m = 100 / 2 ** k; return dot(m >= 1 ? String(+m.toFixed(2)) + ' m' : m >= .01 ? (100 * m).toFixed(1) + ' cm' : (1000 * m).toFixed(1) + ' mm'); };
  function middle(before) {
    const m = (lo + hi) / 2;
    if (k >= LAST) return before + (vi ? `Hộp dài ${size()}. Từ đây ông thợ phải thay kính.` : `The box is ${size()} long. From here on the husband needs the other glasses.`);
    return before + (vi ? `Chỗ chính giữa là ${dot(String(+m.toFixed(8)))}, bình phương của nó là ${dot(String(+(m * m).toFixed(8)))}.` : `The middle is ${+m.toFixed(8)}, and its square is ${+(m * m).toFixed(8)}.`);
  }
  function half(right) {
    if (k >= LAST) { say.textContent = middle(''); return; }
    const m = (lo + hi) / 2, was = lo * lo < 2 && hi * hi >= 2;
    if (right) lo = m; else hi = m;
    k++;
    const is = lo * lo < 2 && hi * hi >= 2; let t = '';
    if (was && !is) { lost = k; t = vi ? 'Cái bến vừa ở lại nửa kia. ' : 'The landing stayed in the other half. '; }
    if (!is) t += vi ? 'Từ giờ các hộp vẫn khép dần, nhưng về một chỗ khác. Bắt đầu lại nhé? ' : 'The boxes still close in, but on some other place. Start again? ';
    else if (k === 10) { done[0] = true; t = vi ? `Mười lần, hộp còn ${size()}, và cái bến ở trong cả mười một hộp. ` : `Ten times, the box is ${size()} long, and the landing is in all eleven boxes. `; }
    else t = vi ? `Đúng. Hộp ${k + 1} dài ${size()}. ` : `Right. Box ${k + 1} is ${size()} long. `;
    draw(); say.textContent = is ? middle(t) : t.trim();
  }
  function again() { lo = 1; hi = 2; k = 0; lost = 0; draw(); say.textContent = middle(''); }
  function read() {
    const s = field.value.trim().replace(/,/g, '.'), f = s.match(/^(-?\d{1,9})\s*\/\s*(\d{1,9})$/);
    if (f && +f[2]) return +f[1] / +f[2];
    if (/^-?\d{1,9}(\.\d{0,12})?$/.test(s)) return +s;
    return null;
  }
  function thrower(x) { // the number of the first box that does not contain x, or 0
    if (at === 1) return x === 1 ? 0 : x > 1 || x < .9 ? 1 : Math.floor(-Math.log10(1 - x) + 1e-9) + 1;
    if (at === 2) return x <= 0 || x >= 1 ? 1 : Math.ceil(1 / x - 1e-9);
    return x < 1 ? 1 : Math.floor(x) + 1;
  }
  function name() {
    const x = read();
    if (x === null) { say.textContent = vi ? 'Hãy viết một số như 0,25 hoặc một phân số như 1/7, nhiều nhất 12 chữ số sau dấu phẩy.' : 'Write a number such as 0.25 or a fraction such as 1/7, with at most 12 digits behind the point.'; return; }
    place = x; out = thrower(x); const s = field.value.trim();
    if (!out) { done[1] = true; say.textContent = vi ? 'Đúng. 1 là tấm ván bên phải của mọi hộp, nên không hộp nào ném nó ra được. Và các hộp ngắn đến mức không còn chỗ cho người thứ hai.' : 'Right. 1 is the right board of each box, so no box can throw it out. And the boxes get so short that there is no room for a second one.'; }
    else {
      thrown[at]++;
      if (out === 1) say.textContent = vi ? `${s} không ở trong hộp đầu tiên.` : `${s} is not even in the first box.`;
      else say.textContent = vi ? `${s} ở trong ${out === 2 ? 'hộp 1' : big(out - 1) + ' hộp đầu'}. Hộp ${big(out)} ném nó ra. Còn ai khác không?` : `${s} is in ${out === 2 ? 'box 1' : 'the first ' + big(out - 1) + ' boxes'}. Box ${big(out)} throws it out. Is there somebody else?`;
    }
    draw();
  }
  function none() {
    if (at === 1) { say.textContent = vi ? 'Có đấy. Hãy nhìn những tấm ván.' : 'There is somebody. Look at the boards.'; return; }
    if (!thrown[at]) { say.textContent = vi ? 'Có thể. Nhưng hãy đưa ra ít nhất một chỗ đã, để xem nó bị ném ra thế nào.' : 'Perhaps. But name at least one place first, and see how it is thrown out.'; return; }
    done[at] = true; draw();
    say.textContent = at === 2 ? (vi ? 'Đúng. Chỗ nào lớn hơn 0 thì cũng có một 1/n nằm trước nó, còn số 0 thì không ở trong hộp nào. Hộp nào cũng đầy, mà không ai ở trong tất cả.' : 'Right. For each place above 0 there is a 1/n in front of it, and 0 itself is in no box. Each box is full, and nobody is in all of them.') : (vi ? 'Đúng. Ai cũng có một số nguyên lớn hơn mình, và hộp mang số ấy bắt đầu ở sau người ta.' : 'Right. For each place there is a larger whole number, and the box with that number starts behind the place.');
  }
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#fffdf7' })], T = (x, y, t, c, z) => el('text', { x, y, 'font-size': z || 14, 'text-anchor': 'middle', fill: c || INK }, t);
    if (at === 0) {
      const X = v => 20 + 380 * (v - 1), Z = v => 60 + 300 * (v - lo) / (hi - lo), m = (lo + hi) / 2, r = Math.SQRT2;
      kids.push(el('rect', { x: 20, y: 20, width: 380, height: 16, fill: '#d9c49a', stroke: EDGE }), el('rect', { x: X(lo), y: 14, width: Math.max(2, X(hi) - X(lo)), height: 28, fill: BLUE, opacity: .3 }), T(20, 58, '1'), T(400, 58, '2'));
      kids.push(el('path', { d: `M${X(lo)} 42 L60 100 H360 L${X(hi)} 42 Z`, fill: BLUE, opacity: .08 }));
      kids.push(el('rect', { x: 20, y: 120, width: 380, height: 30, fill: '#d9c49a', stroke: EDGE }), el('rect', { x: 60, y: 104, width: 150, height: 62, fill: WOOD, opacity: .75 }), el('rect', { x: 210, y: 104, width: 150, height: 62, fill: '#dcb97c', opacity: .75 }));
      kids.push(el('rect', { x: 54, y: 98, width: 12, height: 74, rx: 3, fill: EDGE }), el('rect', { x: 354, y: 98, width: 12, height: 74, rx: 3, fill: EDGE }), el('line', { x1: 210, x2: 210, y1: 98, y2: 172, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
      const d = v => dot(String(+v.toFixed(7)));
      kids.push(T(60, 192, d(lo), RED), T(360, 192, d(hi), BLUE), T(210, 214, d(m)), T(210, 238, size(), INK, 15));
      if (lost) { const x = r < lo ? 28 : 392; kids.push(T(x, 140, '√2', RED, 15)); }
    } else {
      const N = 8, a = at === 1 ? .88 : 0, b = at === 1 ? 1.01 : at === 2 ? 1.05 : 9, X = v => 24 + 372 * (v - a) / (b - a);
      for (let n = 1; n <= N; n++) {
        const l = at === 1 ? 1 - 10 ** -n : at === 2 ? 0 : n, r = at === 1 ? 1 : at === 2 ? 1 / n : b, y = 12 + 24 * n, inside = place !== null && (out === 0 || n < out);
        kids.push(el('rect', { x: X(l), y, width: Math.max(1.5, X(r) - X(l)), height: 17, fill: WOOD, stroke: place === null ? EDGE : inside ? GREEN : RED, 'stroke-width': 1.6, 'stroke-dasharray': at === 2 ? '3 3' : '0' }));
        if (at !== 2) kids.push(el('rect', { x: X(l) - 2, y: y - 2, width: 4, height: 21, fill: EDGE }));
        if (at === 1) kids.push(el('rect', { x: X(1) - 2, y: y - 2, width: 4, height: 21, fill: EDGE }));
      }
      if (place !== null) {
        const x = Math.max(6, Math.min(W - 6, X(place)));
        kids.push(el('line', { x1: x, x2: x, y1: 14, y2: 228, stroke: out ? BLUE : GREEN, 'stroke-width': 2 }), el('circle', { cx: x, cy: 13, r: 6, fill: out ? BLUE : GREEN }));
      }
      (at === 1 ? [.9, 1] : at === 2 ? [0, .5, 1] : [1, 2, 3, 4, 5, 6, 7, 8]).forEach(v => kids.push(T(X(v), 244, dot(String(v)))));
    }
    svg.replaceChildren(...kids);
    tabs.forEach((b, i) => { b.textContent = (done[i] ? '✓ ' : '') + label(i); b.setAttribute('aria-pressed', i === at); });
    cut.style.display = at ? 'none' : ''; ask.style.display = at ? '' : 'none';
  }
  field.addEventListener('keydown', e => { if (e.key === 'Enter') name(); });
  const cut = el('div', { class: 'row' }, button(vi ? 'Nửa trái' : 'Left half', () => half(false)), button(vi ? 'Nửa phải' : 'Right half', () => half(true)), button(vi ? 'Làm lại' : 'Start again', again));
  const ask = el('div', { class: 'row' }, el('label', {}, vi ? 'Một chỗ: ' : 'A place: ', field), button(vi ? 'Xem các hộp' : 'Ask the boxes', name), button(vi ? 'Không có ai' : 'There is nobody', none));
  box.append(svg, el('div', { class: 'row' }, ...tabs), say, cut, ask);
  draw(); say.textContent = middle(ORDERS[0].ask + ' ');
});
