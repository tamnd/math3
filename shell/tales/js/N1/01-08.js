Tales.start('twin-ropes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 224, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', GREEN = '#3f7d3a', EDGE = '#8a7348';
  const GLOVES = [Math.SQRT2, 0.6, Math.sqrt(3)];
  const so = vi ? ' và cứ thế' : ' and so on';
  const PAIRS = [['1/2', 0.5, '3/4', 0.75, 0.4, 0.85], ['√2', Math.SQRT2, '17/12', 17 / 12, 1.412, 1.419], ['√2', Math.SQRT2, '99/70', 99 / 70, 1.4142, 1.4143], ['0.999' + so, 1, '1', 1, 0.99, 1.01]];
  const dot = s => vi ? String(s).replace('.', ',') : String(s);
  let part = 0, k = 0, lo = 0, hi = 2, marks = [], found = false, done = [false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Hai sợi dây với vạch phấn và găng tay' : 'Two ropes with lines of chalk and gloves' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const field = el('input', { type: 'text', inputmode: 'text', size: 8, maxlength: 12, autocomplete: 'off', 'aria-label': vi ? 'Một phân số' : 'A fraction', style: 'min-height:44px;font:inherit;padding:0 .4em' });
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  function parse(t) {
    const s = t.trim().replace(',', '.'), f = s.match(/^(\d+)\s*\/\s*(\d+)$/);
    const v = f ? Number(f[1]) / Number(f[2]) : /^\d*\.?\d+$/.test(s) ? Number(s) : NaN;
    return Number.isFinite(v) && v <= 2 ? v : NaN;
  }
  const same = (a, b) => Math.abs(a - b) < 1e-13;
  const wide = () => dot((hi - lo).toFixed(hi - lo < 0.1 ? 3 : 2));
  function ask() {
    const v = parse(field.value), s = dot(field.value.trim());
    if (Number.isNaN(v)) { say.textContent = vi ? 'Hãy hỏi bằng một số từ 0 đến 2, như 3/2 hoặc 1,4.' : 'Ask with a number from 0 to 2, such as 3/2 or 1.4.'; return; }
    if (part) { compare(v, s); return; }
    if (found) { say.textContent = vi ? 'Chiếc găng này tìm thấy rồi. Lấy chiếc tiếp theo nhé.' : 'You have found this glove. Take the next one.'; return; }
    const g = GLOVES[k];
    if (v < lo || v > hi || ((v === lo || v === hi) && marks.length && marks.includes(v))) { say.textContent = vi ? `${s}? Điều ấy bạn biết rồi. Hãy hỏi trong đoạn màu xanh.` : `${s}? You know that already. Ask inside the blue piece.`; return; }
    marks.push(v);
    if (same(v, g)) { lo = hi = v; end(vi ? `Đúng ngay chỗ ${s}! ` : `Exactly on ${s}! `); return; }
    const behind = g > v;
    if (behind) lo = v; else hi = v;
    const t = vi ? `Chiếc găng ở ${behind ? 'sau' : 'trước'} ${s}. ` : `The glove is ${behind ? 'behind' : 'before'} ${s}. `;
    if (hi - lo < 0.01) { end(t); return; }
    say.textContent = t + (vi ? `Nó còn ${wide()} độ dài để trốn.` : `It has ${wide()} of a length left to hide in.`);
    field.value = ''; draw();
  }
  function end(t) {
    found = done[0] = true; field.value = '';
    const n = marks.length;
    say.textContent = t + (vi ? `Tìm thấy sau ${n} câu hỏi. Trên sợi dây kia cũng có một chỗ với đúng những câu trả lời ấy.` : `Found after ${n} question${n === 1 ? '' : 's'}. The other rope has a place with the same answers.`);
    draw();
  }
  function compare(v, s) {
    const [a, x, b, y] = PAIRS[k];
    if (found) { say.textContent = vi ? 'Cặp này xong rồi. Lấy cặp tiếp theo nhé.' : 'This pair is done. Take the next one.'; return; }
    marks = [v];
    if (x !== y && (same(v, x) || same(v, y))) say.textContent = vi ? `Ở ${s} có một chiếc găng nằm rồi. Hãy tìm một phân số ở giữa hai chiếc.` : `One of the gloves lies on ${s} itself. Find a fraction between the two.`;
    else if (v > x && v < y) { found = true; if (k === 2) done[1] = true; say.textContent = vi ? `${s} ở sau ${dot(a)} và ở trước ${dot(b)}. Oliver phải trả lời hai câu khác nhau. Vậy đây là hai chỗ.` : `${s} is behind ${a} and before ${b}. Oliver has to give two different answers. So these are two places.`; }
    else say.textContent = same(v, x) ? (vi ? `${s} là chính chỗ ấy, cho cả hai cái tên. Vẫn cùng một câu trả lời.` : `${s} is the place itself, for both names. Still the same answer.`) : vi ? `Cả hai chiếc găng đều ở ${v < x ? 'sau' : 'trước'} ${s}. Cùng một câu trả lời. Hỏi tiếp đi.` : `Both gloves are ${v < x ? 'behind' : 'before'} ${s}. That is the same answer twice. Ask again.`;
    field.value = ''; draw();
  }
  function one() {
    const [a, x, b, y] = PAIRS[k];
    if (found) { say.textContent = vi ? 'Cặp này xong rồi. Lấy cặp tiếp theo nhé.' : 'This pair is done. Take the next one.'; return; }
    if (x === y) { found = true; say.textContent = vi ? `Đúng. ${dot(a)} và ${dot(b)} có cùng câu trả lời cho mọi phân số. Đó là một chỗ với hai cái tên.` : `Yes. ${a} and ${b} have the same answer for every fraction. That is one place with two names.`; }
    else say.textContent = vi ? 'Không phải. Giữa hai chiếc còn một đoạn dây, dù mỏng đến đâu. Mà trong đoạn nào cũng có một phân số.' : 'No. There is a piece of rope between them, however thin. And in each piece there is a fraction.';
    draw();
  }
  function start() {
    lo = 0; hi = 2; marks = []; found = false; field.value = '';
    say.textContent = part ? (vi ? `Hai chiếc găng, ở ${dot(PAIRS[k][0])} và ở ${dot(PAIRS[k][2])}. Có phân số nào ở giữa không?` : `Two gloves, at ${PAIRS[k][0]} and at ${PAIRS[k][2]}. Is there a fraction between them?`) : (vi ? 'Chiếc găng nằm trên dây trên. Hãy hỏi: nó ở trước hay ở sau 1?' : 'The glove lies on the upper rope. Ask: is it before or behind 1?');
    draw();
  }
  function glove(x, y, c) {
    return el('path', { d: `M${x} ${y} l-9 -10 v-13 q0 -5 5 -5 h8 q5 0 5 5 v3 l5 -3 q4 1 1 5 l-6 9 Z`, fill: c, stroke: INK, 'stroke-width': 1.2, 'stroke-linejoin': 'round' });
  }
  function draw() {
    const T = (x, y, t, c, z) => el('text', { x, y, 'font-size': z || 14, 'text-anchor': 'middle', fill: c || INK }, t), kids = [el('rect', { width: W, height: H, fill: '#fffdf7' })];
    const rope = (x, y, w) => el('rect', { x, y, width: w, height: 18, rx: 3, fill: '#d9c49a', stroke: EDGE });
    if (!part) {
      const U = v => 24 + 172 * v, L = v => 404 - 192 * v;
      kids.push(rope(16, 56, 368), rope(12, 146, 400));
      kids.push(el('rect', { x: L(hi), y: 142, width: Math.max(3, L(lo) - L(hi)), height: 26, fill: BLUE, opacity: .35 }));
      for (const n of [0, 1, 2]) kids.push(T(U(n), 92, String(n)), T(L(n), 136, String(n)));
      for (const v of marks) { const c = v < GLOVES[k] ? RED : BLUE; kids.push(el('line', { x1: U(v), x2: U(v), y1: 54, y2: 76, stroke: c, 'stroke-width': 2 }), el('line', { x1: L(v), x2: L(v), y1: 144, y2: 166, stroke: c, 'stroke-width': 2 })); }
      kids.push(glove(U(GLOVES[k]), 56, '#e3a92b'));
      if (found) kids.push(el('path', { d: `M${L((lo + hi) / 2)} 170 l-6 14 h12 Z`, fill: GREEN }), T(L((lo + hi) / 2), 204, '✓', GREEN, 20));
    } else {
      const [a, x, b, y, p, q] = PAIRS[k], X = v => 30 + 360 * (v - p) / (q - p);
      kids.push(rope(16, 96, 388), T(38, 140, dot(p), '#6b675e', 13), T(382, 140, dot(q), '#6b675e', 13));
      if (x === y) kids.push(glove(X(x), 96, '#e3a92b'), T(X(x) - 50, 60, dot(a), RED), T(X(x) + 36, 60, dot(b), BLUE));
      else kids.push(glove(X(x), 96, '#e3a92b'), glove(X(y), 96, '#9db7d9'), T(X(x), 58, dot(a), RED), T(X(y), 58, dot(b), BLUE));
      for (const v of marks) {
        if (v >= p && v <= q) kids.push(el('line', { x1: X(v), x2: X(v), y1: 90, y2: 122, stroke: GREEN, 'stroke-width': 2.6 }));
        else kids.push(T(v < p ? 14 : 406, 112, v < p ? '←' : '→', GREEN, 20));
      }
      if (found) kids.push(T(210, 190, '✓', GREEN, 30));
    }
    svg.replaceChildren(...kids);
    tabs.forEach((b, i) => { b.textContent = (done[i] ? '✓ ' : '') + (vi ? ['Một chiếc găng', 'Hai chiếc găng'] : ['One glove', 'Two gloves'])[i]; b.setAttribute('aria-pressed', i === part); });
    single.style.display = part ? '' : 'none';
    next.textContent = part ? (vi ? 'Cặp tiếp theo' : 'Next pair') : (vi ? 'Chiếc tiếp theo' : 'Next glove');
  }
  const tabs = [0, 1].map(i => button('', () => { part = i; k = 0; start(); }));
  const single = button(vi ? 'Chỉ là một chỗ' : 'It is one place', one);
  const next = button('', () => { k = (k + 1) % (part ? PAIRS : GLOVES).length; start(); });
  field.addEventListener('keydown', e => { if (e.key === 'Enter') ask(); });
  box.append(svg, el('div', { class: 'row' }, ...tabs), say, el('div', { class: 'row' }, el('label', {}, vi ? 'Trước hay sau: ' : 'Before or behind: ', field), button(vi ? 'Hỏi' : 'Ask', ask), single), el('div', { class: 'row' }, next, button(vi ? 'Bắt đầu lại' : 'Start again', start)));
  start();
});
