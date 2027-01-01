// One play: three bowls of milk on three evenings, after a print that the reader chooses.
Tales.start('three-bowls', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d';
  const NAME = vi ? ['khu vườn', 'quán trà', 'gác diều', 'vườn quả', 'bến phà'] : ['garden', 'tea house', 'kite loft', 'orchard', 'ferry'];
  const AT = [[320, 134], [320, 40], [520, 134], [320, 228], [120, 134]], TINT = ['#c2580a', '#e08a3c', '#f0b987'];
  const ring = i => [0, 1 + i % 4, 1 + (i + 2) % 4];      // from a place of the ring: garden and the two neighbours
  const RULE = [[1 / 2, 1 / 8, 1 / 8, 1 / 8, 1 / 8], ...[1, 2, 3, 4].map(i => [0, 1, 2, 3, 4].map(j => ring(i).includes(j) ? 1 / 3 : 0))];
  const FIRST = [RULE[1], RULE[0], [0.4, 0.15, 0.15, 0.15, 0.15]];
  const night = row => row.map((_, j) => row.reduce((s, x, i) => s + x * RULE[i][j], 0));
  // the chance to meet the tiger for the first time on each evening: take the beans at the bowl away, let the others walk
  const parts = plan => { let row = FIRST[print]; return plan.map((b, n) => { if (n) row = night(row); const x = row[b]; row = row.map((v, i) => i === b ? 0 : v); return x; }); };
  const sum = a => a.reduce((s, x) => s + x, 0), all = [];
  for (let k = 0; k < 125; k++) all.push([k % 5, Math.floor(k / 5) % 5, Math.floor(k / 25)]);
  let print = 0, plan = [0, 0, 0], shown = false, mine = 0, met = -1, seed = 12;
  const chance = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = row => { let u = chance(); for (let i = 0; i < 4; i++) { u -= row[i]; if (u < 0) return i; } return row[4] ? 4 : row.lastIndexOf(Math.max(...row)); };
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': T('The map with the five places, the last print and the three bowls. Below, a bar for the chance.', 'Bản đồ năm nơi, dấu chân cuối cùng và ba bát sữa. Bên dưới là thanh xác suất.') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18, fill = INK, at = 'middle', weight = 400) => el('text', { x, y, 'text-anchor': at, 'font-size': size, 'font-weight': weight, fill }, s);
  function draw() {
    const kids = [], line = (a, b) => el('line', { x1: AT[a][0], y1: AT[a][1], x2: AT[b][0], y2: AT[b][1], stroke: '#cfc8b6', 'stroke-width': 3 });
    for (let i = 1; i < 5; i++) kids.push(line(0, i), line(i, i % 4 + 1));
    AT.forEach(([x, y], i) => {
      kids.push(el('rect', { x: x - 78, y: y - 32, width: 156, height: 64, rx: 12, fill: i ? '#eef3f8' : '#e3eedd', stroke: INK, 'stroke-width': 1.6 }), text(x, y - 10, NAME[i], 18, INK, 'middle', 700));
      if (print < 2 && i === 1 - print) kids.push(el('circle', { cx: x - 58, cy: y + 14, r: 7, fill: ORANGE }), ...[-9, -3, 3, 9].map((d, k) => el('circle', { cx: x - 58 + d, cy: y + (k % 3 ? 2 : 6), r: 3, fill: ORANGE })));
      const here = [0, 1, 2].filter(n => plan[n] === i);
      here.forEach((n, k) => { const X = x + 34 * (k - (here.length - 1) / 2) + (print < 2 && i === 1 - print ? 14 : 0); kids.push(el('circle', { cx: X, cy: y + 13, r: 14, fill: '#fff', stroke: BLUE, 'stroke-width': 3 }), text(X, y + 19, n + 1, 17, BLUE, 'middle', 700)); });
    });
    kids.push(el('rect', { x: 20, y: 282, width: 600, height: 34, fill: '#fff', stroke: INK, 'stroke-width': 1.6 }));
    if (shown) {
      let x = 20;
      parts(plan).forEach((p, n) => { const w = 600 * p; if (w > 0) kids.push(el('rect', { x, y: 282, width: w, height: 34, fill: TINT[n], stroke: INK, 'stroke-width': 1.2 })); if (w > 24) kids.push(text(x + w / 2, 305, n + 1, 17, n < 2 ? '#fff' : INK, 'middle', 700)); x += w; });
    } else kids.push(text(320, 305, T('What is your guess?', 'Bạn đoán bao nhiêu?')));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const where = [T('This morning the print was at the tea house. ', 'Sáng nay dấu chân ở quán trà. '), T('This morning the print was in the garden. ', 'Sáng nay dấu chân ở khu vườn. '), T('Nobody has seen a print. ', 'Không ai thấy dấu chân nào. ')][print];
    let s = where + T('The bowls: ', 'Ba bát sữa: ') + plan.map(b => NAME[b]).join(', ') + '. ';
    if (shown) {
      const p = parts(plan), x = sum(p), values = all.map(q => sum(parts(q))), top = Math.max(...values), ties = values.filter(v => v > top - 1e-9).length;
      mine = Math.max(mine, x);
      s += T(`The chance to meet the tiger is about ${num(100 * x)} per cent: ${p.map(v => num(100 * v)).join(' + ')}. `, `Xác suất gặp con cọp là khoảng ${num(100 * x)} phần trăm: ${p.map(v => num(100 * v)).join(' + ')}. `);
      if (x > top - 1e-9) s += ties > 1 ? T(`No plan is better. There are ${ties} plans as good as this one, counting this one.`, `Không cách nào hơn được nữa. Kể cả cách này có ${ties} cách tốt như nhau.`) : T('No plan is better, and no other one is as good.', 'Không cách nào hơn được nữa, và cũng không cách nào khác bằng.');
      else s += T(`Some plan is better. Your best one so far has ${num(100 * mine)} per cent.`, `Vẫn còn cách hơn. Cách tốt nhất bạn đã thử được ${num(100 * mine)} phần trăm.`);
    }
    else if (met < 0) s += T('What is your guess? Then press "Show the chance".', 'Bạn đoán bao nhiêu? Đoán rồi thì bấm "Xem xác suất".');
    if (met >= 0) s += T(` Of 1,000 paper tigers ${met} came to a bowl on its evening. Such a count is often 15 away from the true number.`, ` Trong 1000 con cọp giấy, ${met} con gặp bát sữa. Con số đếm như thế hay lệch chừng 15 con so với số đúng.`);
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const again = () => { shown = false; met = -1; show(); };
  const choose = (label, words, value, set) => { const s = el('select', { 'aria-label': label, onchange: e => { set(+e.target.value); again(); } }, ...words.map((w, i) => el('option', { value: i }, w))); s.value = value; return el('label', {}, label + ' ', s); };
  const button = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const papers = () => { met = 0; for (let k = 0; k < 1000; k++) { let at = pick(FIRST[print]), hit = at === plan[0]; for (let n = 1; n < 3; n++) { at = pick(RULE[at]); hit = hit || at === plan[n]; } met += hit; } show(); };
  box.append(svg, say,
    el('div', { class: 'row' }, ...[0, 1, 2].map(n => choose(T(`Evening ${n + 1}`, `Tối ${n + 1}`), NAME, 0, v => { plan[n] = v; }))),
    el('div', { class: 'row' }, button(T('Show the chance', 'Xem xác suất'), () => { shown = true; show(); }), button(T('1,000 paper tigers', '1000 con cọp giấy'), papers)),
    el('div', { class: 'row' }, choose(T('Last print', 'Dấu chân cuối'), [NAME[1], NAME[0], T('nobody knows', 'không ai biết')], 0, v => { print = v; mine = 0; })));
  show();
});
