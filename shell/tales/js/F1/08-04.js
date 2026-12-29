Tales.start('cut-and-claim', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', GREEN = '#4d7c5a';
  const PAIRS = [[30, 12], [85, 51], [252, 198], [200, 8], [21, 13]];
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const best = ([a, b]) => { const g = gcd(a, b); let k = 0; while (Math.min(a, b) !== g) { if (a > b) a -= b; else b -= a; k++; } return k; };
  let at = 0, a, b, cuts, total = 0, solved = false, over = false, note = '', trail;
  const svg = el('svg', { viewBox: '0 0 420 270', role: 'img', tabindex: '0' }), tools = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (name, f, more = {}) => el('button', { type: 'button', onclick: f, ...more }, name);
  const txt = (x, y, s, size, fill = INK, anchor = 'middle') => { const e = el('text', { x, y, 'text-anchor': anchor, 'font-size': size, fill }); e.textContent = s; return e; };
  const ln = (x1, y1, x2, y2, c, w, dash) => el('path', { d: `M${x1} ${y1} L${x2} ${y2}`, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', ...(dash ? { 'stroke-dasharray': dash } : {}) });
  function start() { [a, b] = PAIRS[at]; cuts = 0; solved = false; note = ''; trail = [`${a}, ${b}`]; draw(); }
  function draw() {
    const [A, B] = PAIRS[at], X = v => 24 + v / Math.max(A, B) * 372, s = Math.min(a, b), kids = [];
    // the two sides that the rod must fit
    for (const [v, y, c] of [[A, 32, BLUE], [B, 62, GREEN]]) {
      kids.push(ln(24, y, X(v), y, c, 3), txt(24, y - 8, v, 14, c, 'start'));
      if (solved || note) for (let k = 0; k * s <= v; k++) kids.push(ln(X(k * s), y - 6, X(k * s), y + 6, v % s ? RED : INK, 1.4));
      if ((solved || note) && v % s) kids.push(ln(X(v - v % s), y, X(v), y, RED, 6));
    }
    kids.push(ln(12, 84, 408, 84, '#c9c5ba', 1, '3 5'));
    // the two cords on the table
    for (const [v, y, c] of [[a, 128, BLUE], [b, 172, GREEN]]) kids.push(ln(24, y, X(v), y, c, 11), txt(24, y - 14, v, 18, c, 'start'));
    if (a !== b && !solved) kids.push(ln(X(s), 104, X(s), 188, RED, 1.8, '4 5'));
    const shown = trail.slice(-5); kids.push(txt(210, 226, (trail.length > 5 ? '… → ' : '') + shown.join(' → '), 14, '#6b6659'));
    if (solved) kids.push(txt(210, 258, s, 28, RED));
    svg.replaceChildren(...kids);
    const line = T(`Pair ${at + 1} of ${PAIRS.length}: the sides are ${A} and ${B}. On the table lie cords of ${a} and ${b}, after ${cuts} ${cuts === 1 ? 'cut' : 'cuts'}.`, `Cặp ${at + 1} trên ${PAIRS.length}: hai bên dài ${A} và ${B}. Trên bàn có hai sợi dây dài ${a} và ${b}, sau ${cuts} lần cắt.`);
    svg.setAttribute('aria-label', line); say.textContent = note ? `${note} ${line}` : line;
    if (over) tools.replaceChildren(btn(T('Begin again', 'Chơi lại'), () => { at = 0; total = 0; over = false; start(); }));
    else if (solved) tools.replaceChildren(btn(T('Next pair', 'Cặp sau'), () => { at++; start(); }));
    else tools.replaceChildren(btn(T('Cut', 'Cắt'), cut, a === b ? { disabled: '' } : {}), btn(T(`${s} is the rod`, `${s} là cây thước`), claim), btn(T('New cords', 'Lấy dây mới'), start));
  }
  function cut() { if (solved || a === b) return; if (a > b) a -= b; else b -= a; cuts++; note = ''; trail.push(`${a}, ${b}`); draw(); }
  function claim() {
    if (solved) return;
    const [A, B] = PAIRS[at], s = Math.min(a, b), few = best(PAIRS[at]);
    if (s !== gcd(A, B)) {
      const bad = A % s ? A : B;
      note = T(`Not yet. A rod of ${s} leaves a rest of ${bad % s} on the side of ${bad}.`, `Chưa được. Cây thước ${s} đặt lên bên dài ${bad} thì thừa ${bad % s}.`); draw(); return;
    }
    solved = true; total += cuts;
    note = T(`Yes. ${s} goes into ${A} and into ${B}, and no longer rod does.`, `Đúng. ${s} chia vừa ${A} và chia vừa ${B}, và không cây nào dài hơn làm được.`);
    note += cuts > few ? T(` One could have stopped after ${few}: a cord that goes into the other one is already the rod.`, ` Có thể dừng sau ${few} lần cắt: sợi nào chia vừa sợi kia thì đã là cây thước rồi.`) : cuts === 0 ? T(' And the scissors stayed in the pocket.', ' Mà cây kéo vẫn nằm trong túi.') : T(' Nobody can do it with fewer cuts.', ' Không ai cắt ít hơn được.');
    if (at === PAIRS.length - 1) { over = true; const all = PAIRS.reduce((x, q) => x + best(q), 0); note += T(` All five pairs together: ${total} cuts, and ${all} are enough. The shortest cords needed as many cuts as the longest.`, ` Cả năm cặp: ${total} lần cắt, còn ít nhất thì cần ${all}. Hai sợi ngắn nhất lại phải cắt nhiều bằng hai sợi dài nhất.`); }
    draw();
  }
  svg.addEventListener('keydown', e => {
    if (e.key === 'c' || e.key === 'ArrowLeft') cut(); else if (e.key === 'Enter') claim(); else return;
    e.preventDefault();
  });
  box.append(svg, say, tools);
  start();
});
