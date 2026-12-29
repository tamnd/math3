Tales.start('missing-passenger', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 214, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', GREEN = '#3f7d3a', WOOD = '#ecd3a4', EDGE = '#7a5c36', GOAL = 10;
  const BOOK = ['0.2', '0.5', '0.35', '0.39', '0.7125', '1/2', '0.38', '1/3', '3/8', '2/3', '10/27', '1/4', '3/7', '3/4', '0.375'];
  const dot = s => vi ? s.replace('.', ',') : s;
  let part = 0, a = 0n, d = 1n, line = 0, list = [], hit = null, done = [false, false]; // the box goes from a/d to (a+1)/d
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Chiếc hộp cắt làm ba phần, và chỗ của dòng đang đọc' : 'The box cut into three pieces, and the place of the line that is read' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), pages = el('p', {});
  const field = el('input', { type: 'text', inputmode: 'text', size: 8, maxlength: 14, autocomplete: 'off', 'aria-label': vi ? 'Một chỗ từ 0 đến 1' : 'A place from 0 to 1', style: 'min-height:44px;font:inherit;padding:0 .4em' });
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  function parse(t) { // a number as [top, bottom], or null
    const s = t.trim().replace(',', '.'), f = s.match(/^(\d{1,9})\s*\/\s*(\d{1,9})$/), g = s.match(/^(\d{0,3})(?:\.(\d{0,10}))?$/);
    let p, q;
    if (f) { p = BigInt(f[1]); q = BigInt(f[2]); }
    else if (g && /\d/.test(s)) { const k = g[2] || ''; q = 10n ** BigInt(k.length); p = BigInt(g[1] || '0') * q + BigInt(k || '0'); }
    else return null;
    return q > 0n && p <= q ? [p, q] : null;
  }
  // the place p/q against the mark m/(3d): below, on it or above
  const side = ([p, q], m) => { const l = p * 3n * d, r = m * q; return l < r ? -1 : l > r ? 1 : 0; };
  const inside = (x, i) => side(x, 3n * a + BigInt(i)) >= 0 && side(x, 3n * a + BigInt(i) + 1n) <= 0;
  const num = (n, m) => { const v = Number(n * 10n ** 9n / m) / 1e9; return dot(String(+v.toFixed(Math.min(8, 3 + Math.floor(line / 2))))); };
  const word = i => vi ? ['bên trái', 'ở giữa', 'bên phải'][i] : ['left', 'middle', 'right'][i];
  const range = () => vi ? `từ ${num(a, d)} đến ${num(a + 1n, d)}` : `from ${num(a, d)} to ${num(a + 1n, d)}`;
  function read() {
    const x = parse(BOOK[line]), n = [0, 1, 2].filter(i => inside(x, i)), s = dot(BOOK[line]);
    const t = vi ? `Dòng ${line + 1}: ${s}. ` : `Line ${line + 1}: ${s}. `;
    if (!n.length) return t + (vi ? 'Chỗ ấy đã ở ngoài hộp rồi. Giữ phần nào cũng được.' : 'That place is outside the box already. You may keep any piece.');
    if (n.length === 2) return t + (vi ? 'Chỗ ấy nằm đúng trên một tấm ván. Giữ phần nào?' : 'That place is exactly on a board. Which piece do you keep?');
    return t + (vi ? 'Bạn giữ phần nào?' : 'Which piece do you keep?');
  }
  function keep(i) {
    if (line >= GOAL) return;
    const x = parse(BOOK[line]);
    if (inside(x, i)) {
      const two = [0, 1, 2].filter(j => inside(x, j)).length === 2;
      say.textContent = vi ? `${dot(BOOK[line])} nằm trong phần ${word(i)}${two ? ', vì tấm ván thuộc về cả hai phần' : ''}. Nếu giữ phần ấy thì người khách của bạn có thể chính là dòng ${line + 1}. Chọn phần khác.` : `${BOOK[line]} is in the ${word(i)} piece${two ? ', because the board belongs to both pieces' : ''}. If you keep it, your passenger could be the one on line ${line + 1}. Take another one.`;
      return;
    }
    a = 3n * a + BigInt(i); d *= 3n; line++;
    if (line === GOAL) { done[0] = true; hit = null; say.textContent = vi ? `Mười dòng, mười hộp. Ai ở trong hộp cuối, ${range()}, thì không đứng trên dòng nào trong mười dòng ấy. Và bạn có thể làm tiếp mãi.` : `Ten lines, ten boxes. Whoever is in the last box, ${range()}, is on none of the ten lines. And you could go on for ever.`; }
    else { hit = parse(BOOK[line]); say.textContent = read(); }
    draw();
  }
  function write() {
    const x = parse(field.value), s = field.value.trim();
    if (!x) { say.textContent = vi ? 'Hãy viết một số từ 0 đến 1, như 0,37 hoặc 3/8.' : 'Write a number from 0 to 1, such as 0.37 or 3/8.'; return; }
    if (line >= 30) { say.textContent = vi ? 'Ba mươi dòng, và người khách vẫn không có trong sổ. Mực hết rồi. Bắt đầu lại nhé?' : 'Thirty lines, and the passenger is still not in the book. The ink is finished. Start again?'; return; }
    const was = side(x, 3n * a) >= 0 && side(x, 3n * a + 3n) <= 0, i = [0, 1, 2].find(j => !inside(x, j)), two = [0, 1, 2].filter(j => inside(x, j)).length === 2;
    a = 3n * a + BigInt(i); d *= 3n; line++; list.push(s); hit = null;
    if (line >= 5) done[1] = true;
    say.textContent = (two ? (vi ? `Đúng trên một tấm ván! Nó ở trong hai phần cùng một lúc, nhưng không ở trong phần ${word(i)}. Tôi giữ phần ấy. ` : `Exactly on a board! That is in two pieces at once, but not in the ${word(i)} one. I keep that. `) : was ? (vi ? `Trúng hộp rồi! Nhưng tôi cắt làm ba và giữ phần ${word(i)}. ` : `You hit the box! But I cut it in three and keep the ${word(i)} piece. `) : (vi ? `Chỗ ấy đã ở ngoài. Tôi giữ phần ${word(i)}. ` : `That was outside already. I keep the ${word(i)} piece. `)) + (vi ? `Bây giờ người khách ở đâu đó ${range()}, không có trên dòng nào trong ${line} dòng của bạn.` : `Now the passenger is somewhere ${range()}, and ${line === 1 ? 'not on your line' : `on none of your ${line} lines`}.`);
    field.value = ''; draw();
  }
  function start() {
    a = 0n; d = 1n; line = 0; list = []; hit = part ? null : parse(BOOK[0]); draw();
    say.textContent = part ? (vi ? 'Bạn cầm bút. Viết số nào từ 0 đến 1 cũng được, và cố trúng vào hộp.' : 'You have the pen. Write any number from 0 to 1, and try to hit the box.') : read();
  }
  function draw() {
    const T = (x, y, t, c, z) => el('text', { x, y, 'font-size': z || 14, 'text-anchor': 'middle', fill: c || INK }, t), lo = Number(a * 10n ** 15n / d) / 1e15, w = Number(10n ** 15n / d) / 1e15, X = v => 24 + 372 * v;
    const kids = [el('rect', { width: W, height: H, fill: '#fffdf7' }), el('rect', { x: 24, y: 22, width: 372, height: 14, fill: '#d9c49a', stroke: EDGE }), T(24, 54, '0'), T(396, 54, '1'), el('rect', { x: X(lo), y: 16, width: Math.max(2, 372 * w), height: 26, fill: BLUE, opacity: .35 }), el('path', { d: `M${X(lo)} 42 L48 96 H372 L${X(lo + w)} 42 Z`, fill: BLUE, opacity: .08 })];
    for (let i = 0; i < 3; i++) {
      const bad = hit && inside(hit, i);
      kids.push(el('rect', { x: 48 + 108 * i, y: 98, width: 108, height: 54, fill: bad ? '#f3c7b4' : i === 1 ? '#f3dfb8' : WOOD }), T(102 + 108 * i, 131, String(i + 1), '#8a7348', 20));
    }
    for (let i = 0; i < 4; i++) kids.push(el('rect', { x: 43 + 108 * i, y: 92, width: 10, height: 66, rx: 2, fill: EDGE }), T(48 + 108 * i, 178, num(3n * a + BigInt(i), 3n * d), i % 3 ? INK : BLUE, 12));
    if (hit) {
      const [p, q] = hit, z = Number((p * d - a * q) * 10n ** 9n / q) / 1e9, x = 48 + 324 * z;
      if (z >= -1e-9 && z <= 1 + 1e-9) kids.push(el('line', { x1: x, x2: x, y1: 82, y2: 158, stroke: RED, 'stroke-width': 2.4 }), el('circle', { cx: x, cy: 80, r: 6, fill: RED }));
      else kids.push(T(z < 0 ? 20 : 400, 131, z < 0 ? '←' : '→', RED, 22));
    }
    if (line) kids.push(T(210, 204, vi ? `hộp ${line}` : `box ${line}`, GREEN, 15));
    svg.replaceChildren(...kids);
    pages.textContent = part ? list.map((s, i) => `${i + 1}. ${s}`).join('   ') : BOOK.slice(0, Math.min(line + 1, GOAL)).map((s, i) => `${i + 1}. ${dot(s)}`).join('   ');
    tabs.forEach((b, i) => { b.textContent = (done[i] ? '✓ ' : '') + (vi ? ['Bạn là Alice', 'Bạn viết sổ'] : ['You are Alice', 'You write the book'])[i]; b.setAttribute('aria-pressed', i === part); });
    cut.style.display = part ? 'none' : ''; pen.style.display = part ? '' : 'none';
  }
  const tabs = [0, 1].map(i => button('', () => { part = i; start(); }));
  field.addEventListener('keydown', e => { if (e.key === 'Enter') write(); });
  const cut = el('div', { class: 'row' }, ...[0, 1, 2].map(i => button((vi ? 'Giữ phần ' : 'Keep piece ') + (i + 1), () => keep(i))));
  const pen = el('div', { class: 'row' }, el('label', {}, vi ? 'Dòng tiếp theo: ' : 'Next line: ', field), button(vi ? 'Viết vào sổ' : 'Write it down', write));
  box.append(svg, el('div', { class: 'row' }, ...tabs), say, cut, pen, pages, el('div', { class: 'row' }, button(vi ? 'Bắt đầu lại' : 'Start again', start)));
  start();
});
