Tales.start('eight-hooks', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', CLAY = '#c0392b', BLUE = '#2a6fbb', STRING = '#8a8577', NEW = '#e07a1f';
  const RED = [[1, 5], [1, 3], [9, 4], [11, 6]], HOOKS = [[10, 0], [2, 1], [13, 5], [6, 4]], NAMES = 'ABCD', START = [2, 3, 1, 0];
  const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  let way = [...START], fresh = [], before = null, count = 0, asked = false;
  // the lengths are rounded to tenths, as in the table of the page, so that a sum by hand gives the same number
  const long = (r, b) => Math.round(10 * Math.hypot(RED[r][0] - HOOKS[b][0], RED[r][1] - HOOKS[b][1])) / 10;
  const length = w => Math.round(10 * w.reduce((s, b, r) => s + long(r, b), 0)) / 10;
  const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const cross = (p, q, r, s) => side(p, q, r) * side(p, q, s) < 0 && side(r, s, p) * side(r, s, q) < 0;
  const crossings = w => PAIRS.filter(([r, s]) => cross(RED[r], HOOKS[w[r]], RED[s], HOOKS[w[s]]));
  const every = [];
  (function go(w) { if (w.length === 4) every.push(length(w)); for (let b = 0; b < 4; b++) if (!w.includes(b)) go([...w, b]); })([]);
  const least = Math.min(...every);
  const X = x => 50 + 46 * (x - 1), Y = y => 352 - 44 * y;
  const svg = el('svg', { viewBox: '0 0 640 380', role: 'img', 'aria-label': vi ? 'Bốn móc đỏ 1, 2, 3, 4 và bốn móc xanh A, B, C, D trên tường, nối với nhau bằng bốn sợi dây' : 'Four red hooks 1, 2, 3, 4 and four blue hooks A, B, C, D on a wall, joined by four strings' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const meet = (p, q, r, s) => { const k = side(r, s, p) / (side(r, s, p) - side(r, s, q)); return [p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1])]; };
  const hook = ([x, y], name, colour) => [el('circle', { cx: X(x), cy: Y(y), r: 14, fill: colour }), el('text', { x: X(x), y: Y(y) + 6, fill: '#fff', 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle' }, name)];
  const words = n => vi ? `${n} chỗ cắt nhau` : n === 1 ? '1 crossing' : `${n} crossings`;
  const pairs = PAIRS.map(([r, s]) => el('button', { type: 'button', 'aria-label': vi ? `Đổi móc xanh của ${r + 1} và ${s + 1}` : `Exchange the blue hooks of ${r + 1} and ${s + 1}`, onclick: () => {
    before = [length(way), crossings(way).length];
    [way[r], way[s]] = [way[s], way[r]]; fresh = [r, s]; count++; asked = false; draw();
  } }, `${r + 1} ↔ ${s + 1}`));
  const ask = el('button', { type: 'button', onclick: () => { asked = true; draw(); } }, vi ? 'Đây có phải cách ngắn nhất không?' : 'Is this the shortest way?');
  const back = el('button', { type: 'button', onclick: () => { way = [...START]; fresh = []; before = null; count = 0; asked = false; draw(); } }, vi ? 'Về lúc đầu' : 'Back to the start');
  function draw() {
    const kids = [], found = crossings(way), now = length(way);
    for (let x = 1; x <= 13; x++) kids.push(el('line', { x1: X(x), y1: Y(-.4), x2: X(x), y2: Y(7.6), stroke: '#eae4d4', 'stroke-width': 1.2 }));
    for (let y = 0; y <= 7; y++) kids.push(el('line', { x1: X(.6), y1: Y(y), x2: X(13.4), y2: Y(y), stroke: '#eae4d4', 'stroke-width': 1.2 }));
    way.forEach((b, r) => kids.push(el('line', { x1: X(RED[r][0]), y1: Y(RED[r][1]), x2: X(HOOKS[b][0]), y2: Y(HOOKS[b][1]), stroke: fresh.includes(r) ? NEW : STRING, 'stroke-width': 5, 'stroke-linecap': 'round' })));
    for (const [r, s] of found) { const [x, y] = meet(RED[r], HOOKS[way[r]], RED[s], HOOKS[way[s]]); kids.push(el('circle', { cx: X(x), cy: Y(y), r: 12, fill: 'none', stroke: INK, 'stroke-width': 2.5 })); }
    RED.forEach((p, r) => kids.push(...hook(p, String(r + 1), CLAY))); HOOKS.forEach((p, b) => kids.push(...hook(p, NAMES[b], BLUE)));
    svg.replaceChildren(...kids);
    const list = way.map((b, r) => `${r + 1}${vi ? ' với ' : ' to '}${NAMES[b]}`).join(', ');
    let line = vi ? `${list}. Dây dài ${num(now)} bước, có ${words(found.length)}.` : `${list}. The string is ${num(now)} steps long, with ${words(found.length)}.`;
    if (before) line += vi ? ` Trước lần đổi này là ${num(before[0])} bước và ${words(before[1])}. Số lần đổi: ${count}.` : ` Before this exchange it was ${num(before[0])} steps, with ${words(before[1])}. Exchanges: ${count}.`;
    if (asked) line += now === least ? (vi ? ' Đúng, trong 24 cách không có cách nào ngắn hơn.' : ' Yes, none of the 24 ways is shorter.') : (vi ? ' Chưa phải, còn có cách ngắn hơn.' : ' No, there is a shorter one.');
    say.textContent = line;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...pairs), el('div', { class: 'row' }, ask, back)); draw();
});
