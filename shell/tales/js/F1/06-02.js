Tales.start('eight-patterns', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1c4fd6', RED = '#c0392b', P = [[130, 190], [230, 50], [330, 190]], L = 'ABC';
  // A rule is a set of arrows, stored as strings such as "01" for A to B. All eight patterns of yes and no are possible with three people (sums.py).
  let arrows = new Set(), from = null, found = {};
  const all3 = f => [0, 1, 2].every(f), yes = vi ? 'có' : 'yes', no = vi ? 'không' : 'no';
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Ba người A, B, C và các mũi tên' : 'Three people A, B, C and the arrows' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), people = el('div', { class: 'row' }), lamps = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t);
  const has = (i, j) => arrows.has(`${i}${j}`), name = (i, j) => `${L[i]} → ${L[j]}`;
  // The first thing that spoils each question, or null.
  function faults() {
    let r = null, s = null, t = null;
    all3(i => has(i, i) || (r = i, false));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      if (!s && has(i, j) && !has(j, i)) s = [i, j];
      for (let k = 0; k < 3; k++) if (!t && has(i, j) && has(j, k) && !has(i, k)) t = [i, j, k];
    }
    return [r, s, t];
  }
  const word = p => [...p].map(c => c === '1' ? yes : no).join(', ');
  function road(i, j) {
    const [x1, y1] = P[i];
    if (i === j) { const s = i === 0 ? -1 : 1; return el('g', {}, el('path', { d: `M${x1 + s * 17} ${y1 - 17} C${x1 + s * 38} ${y1 - 50} ${x1 + s * 74} ${y1 - 14} ${x1 + s * 36} ${y1 + 6}`, fill: 'none', stroke: BLUE, 'stroke-width': 3 }), el('path', { d: `M${x1 + s * 25} ${y1 + 9} l${s * 11} -12 l${s * 5} 13 Z`, fill: BLUE })); }
    const [x2, y2] = P[j], d = Math.hypot(x2 - x1, y2 - y1), k = has(j, i) ? 18 : 0, mx = (x1 + x2) / 2 + (y2 - y1) / d * k, my = (y1 + y2) / 2 - (x2 - x1) / d * k, a = Math.atan2(my - y1, mx - x1), b = Math.atan2(y2 - my, x2 - mx), ex = x2 - 26 * Math.cos(b), ey = y2 - 26 * Math.sin(b), q = t => `${ex - 14 * Math.cos(b + t)} ${ey - 14 * Math.sin(b + t)}`;
    return el('g', {}, el('path', { d: `M${x1 + 25 * Math.cos(a)} ${y1 + 25 * Math.sin(a)} Q${mx} ${my} ${ex - 9 * Math.cos(b)} ${ey - 9 * Math.sin(b)}`, fill: 'none', stroke: BLUE, 'stroke-width': 3 }), el('path', { d: `M${ex} ${ey} L${q(.42)} L${q(-.42)} Z`, fill: BLUE }));
  }
  function draw() {
    const f = faults(), kids = [el('rect', { width: 420, height: 236, fill: '#cfc6b4' })];
    for (const a of arrows) kids.push(road(+a[0], +a[1]));
    P.forEach(([x, y], i) => kids.push(el('g', { style: 'cursor:pointer', onclick: () => tap(i) }, el('circle', { cx: x, cy: y, r: 24, fill: from === i ? '#fff0b8' : '#fffdf4', stroke: INK, 'stroke-width': from === i ? 4 : 2 }), el('text', { x, y: y + 9, 'font-size': 25, 'text-anchor': 'middle', fill: INK }, L[i]))));
    f.forEach((x, i) => { const y = 34 + 30 * i, g = x === null; kids.push(el('text', { x: 16, y: y + 6, 'font-size': 17, fill: INK }, `${i + 1}`), el('path', { d: g ? `M34 ${y} l6 7 l10 -15` : `M35 ${y - 7} l13 13 M48 ${y - 7} l-13 13`, fill: 'none', stroke: g ? '#2f8a4a' : RED, 'stroke-width': 4, 'stroke-linecap': 'round' })); });
    svg.replaceChildren(...kids);
    task.textContent = vi ? `Người gác cửa hỏi: 1. Có cùng với chính mình không? 2. Ngược lại thì sao? 3. Có truyền tiếp không? Đã tìm được ${Object.keys(found).length}/8 kiểu.` : `The doorkeeper asks: 1. Together with yourself? 2. The other way round? 3. Does it pass on? You have found ${Object.keys(found).length} of 8 patterns.`;
    people.replaceChildren(el('span', {}, from === null ? (vi ? 'Mũi tên từ:' : 'Arrow from:') : `${L[from]} →`), ...[0, 1, 2].map(i => btn(L[i], () => tap(i), from === i)));
    lamps.replaceChildren(...['111', '110', '101', '100', '011', '010', '001', '000'].map(p => el('button', { type: 'button', onclick: () => tell(p), 'aria-pressed': found[p] ? 'true' : 'false' }, word(p))));
    tools.replaceChildren(btn(vi ? 'Hỏi người gác cửa' : 'Ask the doorkeeper', ask), btn(vi ? 'Xóa các mũi tên' : 'Wipe the arrows', () => { arrows.clear(); from = null; draw(); say.textContent = vi ? 'Không còn mũi tên nào. Cứ hỏi người gác cửa xem.' : 'No arrows are left. Ask the doorkeeper all the same.'; }), btn(vi ? 'Làm lại từ đầu' : 'Start again', start));
  }
  function tap(i) {
    if (from === null) { from = i; draw(); say.textContent = vi ? `Mũi tên đi ra từ ${L[i]}. Đến ai? Chạm ${L[i]} lần nữa thì được một vòng khuyên.` : `The arrow starts at ${L[i]}. To whom? Tap ${L[i]} again for a loop.`; return; }
    const k = `${from}${i}`, on = !arrows.has(k), t = name(from, i); on ? arrows.add(k) : arrows.delete(k); from = null; draw();
    say.textContent = `${t}: ${on ? (vi ? 'đã vẽ.' : 'drawn.') : (vi ? 'đã xóa.' : 'gone.')}`;
  }
  function ask() {
    from = null; const f = faults(), p = f.map(x => x === null ? '1' : '0').join(''), fresh = !found[p], why = [];
    found[p] = 1; draw();
    if (f[0] !== null) why.push(vi ? `${L[f[0]]} không có vòng khuyên.` : `${L[f[0]]} has no loop.`);
    if (f[1]) why.push(vi ? `Có ${name(...f[1])} mà không có ${name(f[1][1], f[1][0])}.` : `There is ${name(...f[1])}, but not ${name(f[1][1], f[1][0])}.`);
    if (f[2]) why.push(vi ? `Có ${name(f[2][0], f[2][1])} và ${name(f[2][1], f[2][2])}, mà không có ${name(f[2][0], f[2][2])}.` : `There are ${name(f[2][0], f[2][1])} and ${name(f[2][1], f[2][2])}, but not ${name(f[2][0], f[2][2])}.`);
    const n = Object.keys(found).length;
    say.textContent = `${word(p).replace(/^./, c => c.toUpperCase())}. ${why.map(w => `${w} `).join('')}${!fresh ? (vi ? 'Kiểu này bạn đã có rồi.' : 'You have this pattern already.') : n === 8 ? (vi ? 'Đủ cả tám kiểu. Người gác cửa hỏi: "Mai anh chị có rảnh không?"' : 'That makes all eight. The doorkeeper asks: "Are you free tomorrow?"') : p === '111' ? (vi ? 'Cửa trước mở ra.' : 'The front door opens.') : (vi ? 'Một kiểu mới.' : 'A new pattern.')}`;
  }
  function tell(p) {
    if (found[p]) { say.textContent = vi ? `Kiểu ${word(p)}: đã tìm được.` : `The pattern ${word(p)}: found.`; return; }
    const hint = { '111': vi ? 'Ai cũng có vòng khuyên thì thế nào?' : 'What if everybody has a loop?', '110': vi ? 'Nhớ đến bà nuôi ngỗng.' : 'Think of the lady with the geese.', '101': vi ? 'Nhớ đến ông cụ chín mươi mốt tuổi.' : 'Think of the old gentleman.', '100': vi ? 'Vòng khuyên cho mọi người, rồi hai mũi tên nối đuôi nhau.' : 'Loops for all, and then two arrows, one after the other.', '011': vi ? 'Nhớ đến bác Gavonn. Có người đứng một mình.' : 'Think of Gavonn. Somebody stands alone.', '010': vi ? 'Hai người, mũi tên đi rồi về.' : 'Two people, an arrow there and an arrow back.', '001': vi ? 'Một mũi tên là đủ.' : 'One arrow is enough.', '000': vi ? 'Hai mũi tên nối đuôi nhau.' : 'Two arrows, one after the other.' };
    say.textContent = vi ? `Kiểu ${word(p)}: chưa có. ${hint[p]}` : `The pattern ${word(p)}: still missing. ${hint[p]}`;
  }
  function start() { arrows = new Set(['01', '12', '02', '11']); from = null; found = {}; draw(); say.textContent = vi ? 'Đây là một quy tắc. Hãy hỏi người gác cửa, rồi sửa các mũi tên.' : 'Here is a rule. Ask the doorkeeper, and then change the arrows.'; }
  box.append(task, svg, people, lamps, say, tools);
  start();
});
