Tales.start('clerk-window', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 250, INK = '#3b3a36', GOLD = '#c79a2b', RED = '#c2410c', GREEN = '#4d7c5a', PAPER = '#fffdf7';
  // Five doors with what their locks want (a dot: any height), and five keys. Paper 3 is tested on all 125 keys.
  const DOORS = { 4: '2.4', 5: '..4', 7: '2..', 8: '3.2', 12: '5..' }, NUM = [4, 5, 7, 8, 12], KEYS = ['234', '312', '514', '231', '432'], D = ['1', '2', '3', '4', '5'], ALL = D.flatMap(a => D.flatMap(b => D.map(c => a + b + c)));
  const COLOR = { 4: '#7a4a2b', 5: '#2f6b5e', 7: '#8f2f3f', 8: '#35557a', 12: '#a8742e' }, fits = (k, d) => [...DOORS[d]].every((w, i) => w === '.' || w === k[i]), name = k => [...k].join('-');
  let paper = 1, hooks = {}, tray = null, tried = new Set(), rule = { t: null, a: null, b: null }, stamp = null, bad = null, yes = { 1: false, 3: false }, words = '';
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), goals = el('p', {}), rows = el('div', {});
  const btn = (label, f, on, aria) => { const b = el('button', { type: 'button', onclick: f }, label); if (on !== undefined) b.setAttribute('aria-pressed', on); if (aria) b.setAttribute('aria-label', aria); return b; };
  const write = (x, y, s, size = 16, fill = INK) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill }, s);
  const T = vi ? {
    papers: ['Tờ 1', 'Tờ 2', 'Tờ 3'], door: 'Cửa', key: 'chìa', tooth: 'Nếu răng đầu là', then: 'thì cửa', other: 'nếu không thì cửa', hand: 'Đút qua song sắt', yes: 'Có', no: 'Không',
    hello: ['Cho mọi cánh cửa, có một chiếc chìa. Người thư ký đi trước với cánh cửa. Hãy treo lên móc của mỗi cửa một chiếc chìa, rồi nộp cả bức tường. Một chiếc được treo ở nhiều móc.', 'Có một chiếc chìa cho mọi cánh cửa. Bạn đi trước. Hãy đặt một chiếc chìa vào khay.', 'Cho mọi chiếc chìa, có một cánh cửa mà nó không mở được. Người thư ký đi trước với chiếc chìa, và có đến 125 chiếc. Hãy viết một quy tắc.'],
    empty: d => `Người thư ký gọi cửa số ${d}. Cái móc ấy còn trống. Không.`, wrong: (d, k) => `Người thư ký gọi cửa số ${d}. Trên móc là ${name(k)}, mà ổ này đòi ${lock(d)}. Không.`,
    wall: 'Người thư ký gọi cửa nào, trên móc cũng có chiếc chìa mở được cửa ấy. Có.', tray: (k, d) => `Chìa ${name(k)} đã nằm trong khay, bây giờ người thư ký mới gọi: cửa số ${d}. Ổ ấy đòi ${lock(d)}. Không.`,
    all: ' Cả năm chiếc đều đã thử. Đống chữ Không ấy vẫn chưa chứng tỏ được là không có chiếc nào. Muốn thế thì sang tờ 3.', half: 'Quy tắc còn chỗ trống.',
    broken: (k, d, n) => `Người thư ký đặt xuống chìa ${name(k)}. Quy tắc của bạn trả lời: cửa số ${d}. Nhưng chìa ấy mở được cửa số ${d}. Không. Số chìa làm hỏng quy tắc: ${n}.`, good: 'Người thư ký tìm trong cả 125 chiếc và không thấy chiếc nào làm hỏng quy tắc của bạn. Có.',
    end: ' Tờ 1 được Có, tờ 3 được Có. Tờ 2 thì không bao giờ, vì tờ 3 nói ngược lại nó.' } : {
    papers: ['Paper 1', 'Paper 2', 'Paper 3'], door: 'Door', key: 'key', tooth: 'If the first tooth is', then: 'then door', other: 'else door', hand: 'Hand it in', yes: 'Yes', no: 'No',
    hello: ['For every door there is a key. The clerk goes first, with a door. Hang a key on the hook of each door, and then hand in the whole wall. The same key may hang on several hooks.', 'There is a key for every door. You go first. Lay one key into the tray.', 'For every key there is a door that it does not open. The clerk goes first, with a key, and there are 125 of them. Write a rule.'],
    empty: d => `The clerk names door ${d}. That hook is empty. No.`, wrong: (d, k) => `The clerk names door ${d}. On the hook is ${name(k)}, but this lock wants ${lock(d)}. No.`,
    wall: 'Whatever door the clerk names, on its hook hangs a key that opens it. Yes.', tray: (k, d) => `Key ${name(k)} lies in the tray, and only now the clerk names a door: ${d}. That lock wants ${lock(d)}. No.`,
    all: ' You have tried all five. This heap of No does not yet show that there is no such key. For that, go to paper 3.', half: 'The rule still has a gap.',
    broken: (k, d, n) => `The clerk lays down key ${name(k)}. Your rule answers: door ${d}. But this key opens door ${d}. No. Keys that break the rule: ${n}.`, good: 'The clerk looks through all 125 keys and finds none that breaks your rule. Yes.',
    end: ' Paper 1 has a Yes, and paper 3 has a Yes. Paper 2 never gets one, because paper 3 says the opposite.' };
  const lock = d => DOORS[d].replaceAll('.', '•').split('').join(' '), answer = k => k[0] === rule.t ? rule.a : rule.b;
  function finish(ok, s) { stamp = ok; if (ok) yes[paper] = true; words = s + (ok && yes[1] && yes[3] ? T.end : ''); draw(); }
  function wall() { const d = NUM.find(n => !hooks[n] || !fits(hooks[n], n)); bad = d ?? null; if (d === undefined) finish(true, T.wall); else finish(false, hooks[d] ? T.wrong(d, hooks[d]) : T.empty(d)); }
  function lay(k) { tray = k; tried.add(k); bad = NUM.find(d => !fits(k, d)); finish(false, T.tray(k, bad) + (tried.size === KEYS.length ? T.all : '')); }
  function test() {
    if (!rule.t || !rule.a || !rule.b) { words = T.half; stamp = null; draw(); return; }
    const broken = ALL.filter(k => fits(k, answer(k))); bad = broken[0] ?? null;
    if (broken.length) finish(false, T.broken(bad, answer(bad), broken.length)); else finish(true, T.good);
  }
  function turn(n) { paper = n; stamp = null; bad = null; tray = null; words = T.hello[n - 1]; draw(); }
  function keyAt(x, y, k, s, down) {
    return el('g', { transform: `translate(${x} ${y}) rotate(${down ? 90 : 0}) scale(${s})` }, el('circle', { cx: 0, cy: 0, r: 9, fill: 'none', stroke: INK, 'stroke-width': 7 }), el('circle', { cx: 0, cy: 0, r: 9, fill: 'none', stroke: GOLD, 'stroke-width': 4.6 }),
      el('rect', { x: 11, y: -3, width: 52, height: 6, fill: GOLD, stroke: INK }), ...[...k].map((t, i) => el('rect', { x: 31 + i * 11, y: 2, width: 8, height: 2 + t * 3.4, fill: GOLD, stroke: INK })));
  }
  function doorAt(x, y, d, hot) {
    return el('g', {}, el('rect', { x: x - 3, y: y - 3, width: 64, height: 94, fill: PAPER, stroke: hot ? RED : INK, 'stroke-width': hot ? 4 : 1 }), el('rect', { x, y, width: 58, height: 88, fill: COLOR[d], stroke: INK }), write(x + 29, y + 32, String(d), 20, PAPER),
      el('rect', { x: x + 5, y: y + 48, width: 48, height: 24, rx: 3, fill: '#c9cdd2', stroke: INK }), write(x + 29, y + 66, lock(d), 16));
  }
  function seal(x, y) { return stamp === null ? el('g', {}) : el('g', { transform: `rotate(-8 ${x} ${y})` }, el('rect', { x: x - 40, y: y - 20, width: 80, height: 38, rx: 6, fill: PAPER, stroke: stamp ? GREEN : RED, 'stroke-width': 4 }), write(x, y + 7, stamp ? T.yes : T.no, 21, stamp ? GREEN : RED)); }
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#e9e2d0' })];
    if (paper < 3) NUM.forEach((d, i) => kids.push(doorAt(21 + i * 80, 16, d, bad === d)));
    if (paper === 1) NUM.forEach((d, i) => { const x = 50 + i * 80; kids.push(el('line', { x1: x - 4, y1: 116, x2: x + 2, y2: 124, stroke: INK, 'stroke-width': 3 }), hooks[d] ? keyAt(x, 133, hooks[d], .9, true) : write(x, 160, '?', 28, '#a8a294')); });
    if (paper === 1) kids.push(seal(210, 222));
    if (paper === 2) {
      kids.push(el('rect', { x: 110, y: 126, width: 130, height: 58, rx: 6, fill: GREEN, stroke: INK, 'stroke-width': 4 }), tray ? keyAt(134, 148, tray, 1.25, false) : write(175, 163, '?', 28, PAPER), seal(310, 156));
      KEYS.forEach((k, i) => kids.push(write(50 + i * 80, 226, tried.has(k) ? `${name(k)} ×` : name(k), 17, tried.has(k) ? RED : INK)));
    }
    if (paper === 3) {
      const done = stamp !== null;
      ALL.forEach(k => { const [a, b, c] = [...k].map(Number), out = done && fits(k, answer(k)); kids.push(el('circle', { cx: 27 + (a - 1) * 81 + (c - 1) * 15, cy: 46 + (b - 1) * 21, r: out ? 7 : done ? 5.4 : 4, fill: out ? RED : done ? GOLD : PAPER, stroke: done ? INK : '#a8a294' })); });
      D.forEach((a, i) => { const d = a === rule.t ? rule.a : rule.t ? rule.b : null; kids.push(write(57 + i * 81, 28, a, 16), write(57 + i * 81, 164, d ? `→ ${d}` : '?', 16, a === rule.t ? RED : INK)); });
      if (done && bad) kids.push(keyAt(60, 206, bad, 1.25, false), write(196, 218, name(bad), 20)); kids.push(seal(330, 210));
    }
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', `${T.papers[paper - 1]}. ${stamp === null ? '' : stamp ? T.yes : T.no}`);
    goals.textContent = `${T.papers[0]}: ${yes[1] ? T.yes : '?'} · ${T.papers[1]}: ${tried.size ? `${T.no} × ${tried.size}` : '?'} · ${T.papers[2]}: ${yes[3] ? T.yes : '?'}`;
    if (say.textContent !== words) say.textContent = words;
    const row = (...x) => el('div', { class: 'row' }, ...x), clear = f => () => { f(); stamp = null; bad = null; words = T.hello[paper - 1]; draw(); }, out = [row(...T.papers.map((p, i) => btn(p, () => turn(i + 1), paper === i + 1)))];
    if (paper === 1) out.push(...NUM.map(d => row(el('span', {}, `${T.door} ${d}`), ...KEYS.map(k => btn(name(k), clear(() => { hooks[d] = k; }), hooks[d] === k, `${T.door} ${d}: ${T.key} ${name(k)}`)))), row(btn(T.hand, wall)));
    if (paper === 2) out.push(row(...KEYS.map(k => btn(name(k), () => lay(k), tray === k))));
    if (paper === 3) out.push(row(el('span', {}, T.tooth), ...D.map(t => btn(t, clear(() => { rule.t = t; }), rule.t === t, `${T.tooth} ${t}`))), ...[['a', T.then], ['b', T.other]].map(([w, s]) => row(el('span', {}, s), ...NUM.map(d => btn(String(d), clear(() => { rule[w] = d; }), rule[w] === d, `${s} ${d}`)))), row(btn(T.hand, test)));
    rows.replaceChildren(...out);
  }
  box.append(goals, svg, say, rows);
  turn(1);
});
