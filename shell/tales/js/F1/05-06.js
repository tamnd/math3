Tales.start('and-so-on', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36';
  // Eight rules that begin with 1, 2, 4. All rows are checked in sums.py.
  const RULES = [
    [[1, 2, 4, 5, 7, 8, 10, 11, 13, 14], 'All numbers that cannot be divided by 3.', 'Mọi số không chia hết cho 3, từ bé đến lớn.'],
    [[1, 2, 4, 7, 11, 16, 22, 29, 37, 46], 'One more, then two more, then three more: each time one more than the last time.', 'Thêm một, rồi thêm hai, rồi thêm ba: mỗi lần thêm nhiều hơn lần trước một tờ.'],
    [[1, 2, 4, 6, 10, 12, 16, 18, 22, 28], 'The prime numbers, each less one.', 'Các số nguyên tố, mỗi số bớt một.'],
    [[1, 2, 4, 8, 16, 23, 28, 38, 49, 62], 'Add to each number its own digits.', 'Lấy mỗi số cộng với các chữ số của chính nó.'],
    [[1, 2, 4, 5, 10, 11, 22, 23, 46, 47], 'By turns: one more, then double.', 'Lần lượt: thêm một, rồi gấp đôi.'],
    [[1, 2, 4, 7, 12, 20, 33, 54, 88, 143], 'Add the two lamps before, and one more.', 'Cộng hai cột đèn đứng trước, rồi thêm một.'],
    [[1, 2, 4, 6, 9, 12, 16, 20, 25, 30], 'Add 1 once, then 2 twice, then 3 twice, 4 twice and 5 twice.', 'Thêm 1 một lần, rồi thêm 2 hai lần, thêm 3 hai lần, thêm 4 hai lần và thêm 5 hai lần.'],
    [[1, 2, 4, 8, 16, 32, 64, 128, 256, 512], 'Always double.', 'Lần nào cũng gấp đôi.'],
  ];
  let round = 0, fit, seen, wrong, guesses, rule, over;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), head = el('p', {}), pick = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, off) => { const b = el('button', { type: 'button', onclick: f }, t); if (off) b.disabled = true; return b; };
  const sorted = a => [...new Set(a)].sort((x, y) => x - y);
  const terms = () => fit[0][0].slice(0, seen);
  function choices() {
    const next = sorted(fit.map(r => r[0][seen])), last = fit[0][0][seen - 1];
    return next.length > 1 ? next : sorted([...next, next[0] === 2 * last ? last + 7 : 2 * last]);
  }
  function tenth() {
    const near = RULES.filter(r => r !== rule && r[0][3] === rule[0][3]).map(r => r[0][9]);
    return sorted([rule[0][9], near[0], rule[0][9] === 512 ? 46 : 512]);
  }
  function draw() {
    const v = over ? rule[0] : terms(), kids = [el('rect', { width: 420, height: 236, fill: '#e4e0ea' }), el('path', { d: 'M0 200 H420', stroke: INK, 'stroke-width': 2 })];
    for (let i = 0; i < 10; i++) {
      const x = 22 + i * 41.8, on = i < v.length;
      kids.push(el('path', { d: `M${x} 200 V70`, stroke: '#2f3440', 'stroke-width': 4 }), el('path', { d: `M${x - 9} 70 L${x - 6} 54 H${x + 6} L${x + 9} 70 Z`, fill: '#ffe9a8', stroke: INK, 'stroke-width': 1.6 }), el('path', { d: `M${x - 9} 54 H${x + 9} L${x} 45 Z`, fill: '#2f3440' }));
      kids.push(el('rect', { x: x - 18, y: 102, width: 36, height: 42, rx: 3, fill: on ? '#fffdf7' : '#f3d9a0', stroke: INK, 'stroke-width': 1.8, 'stroke-dasharray': on ? 'none' : '4 3' }), el('text', { x, y: 129, 'font-size': on && v[i] > 99 ? 15 : 18, 'text-anchor': 'middle', fill: INK }, on ? String(v[i]) : '?'));
      kids.push(el('text', { x, y: 222, 'font-size': 14, 'text-anchor': 'middle', fill: INK }, String(i + 1)));
    }
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', (vi ? 'Số áp phích trên các cột đèn: ' : 'Posters on the lamps: ') + v.join(', '));
    head.textContent = over ? (vi ? 'Cả mười cột đèn đã xong.' : 'All ten lamps are done.') : rule ? (vi ? `Quy tắc: ${rule[2]} Vậy cột đèn thứ mười có bao nhiêu tờ?` : `The rule: ${rule[1]} How many posters are on the tenth lamp?`) : seen < 6 ? (vi ? `Cột đèn thứ ${seen + 1} có bao nhiêu tờ?` : `How many posters are on lamp ${seen + 1}?`) : (vi ? 'Sáu cột đèn rồi, và vẫn còn bốn cột nữa.' : 'Six lamps are done, and four are still to come.');
    pick.replaceChildren(...(over ? [] : rule ? tenth().map(n => btn(String(n), () => last(n))) : seen < 6 ? choices().map(n => btn(String(n), () => guess(n))) : []));
    tools.replaceChildren(btn(vi ? 'Quy tắc là gì ạ?' : 'What is the rule?', ask, !!rule), btn(over ? (vi ? 'Một quy tắc khác' : 'Another rule') : (vi ? 'Làm lại từ đầu' : 'Again'), start));
  }
  function guess(n) {
    // Any rule that fits may be the director's. He takes one that does not agree with the guess, if there is one.
    const other = fit.filter(r => r[0][seen] !== n), k = other.length ? other[round % other.length] : fit[0], t = k[0][seen];
    guesses++; if (t !== n) wrong++;
    fit = fit.filter(r => r[0][seen] === t); seen++;
    draw();
    const more = seen < 6 ? '' : vi ? ' Đoán nữa thì vẫn thế. Bạn còn có thể làm gì khác?' : ' You could go on like this. What else can you do?';
    say.textContent = (t === n ? (vi ? `${n}. Lần này thì đúng.` : `${n}. Right this time.`) : (vi ? `"Không phải ${n}! Là ${t}! Nhìn là thấy ngay!" ông giám đốc nói. Người chơi vĩ cầm thứ hai phải dán lại.` : `"Not ${n}! It is ${t}! One can see that!" says the director. The second violin must paste again.`)) + more;
  }
  function ask() {
    rule = fit[round % fit.length]; fit = [rule]; draw();
const c = count();
    say.textContent = (vi ? '"À, cái đó," ông giám đốc nói, và ông nói gọn trong một câu. ' : '"Oh, that," says the director, and he says it in one sentence. ') + (c > 1 ? (vi ? `Ông chọn câu ấy đúng lúc bạn hỏi. Trước đó, có đến ${c} quy tắc trong túi ông hợp với những cột đèn bạn đã thấy.` : `He chose it only when you asked. Until then ${c} rules in his pocket fitted the lamps that you had seen.`) : (vi ? 'Trong túi ông chỉ còn đúng một quy tắc hợp với những cột đèn bạn đã thấy. Lúc đầu có tám.' : 'Only one rule in his pocket still fitted the lamps that you had seen. At the beginning there were eight.'));
  }
  const count = () => RULES.filter(r => r[0].slice(0, seen).join() === rule[0].slice(0, seen).join()).length;
  function last(n) {
    const t = rule[0][9];
    if (n !== t) { wrong++; if (seen < 9) seen++; draw(); say.textContent = vi ? `${n} không theo quy tắc này. Cột đèn thứ ${seen} có ${rule[0][seen - 1]} tờ. Từ đó thì đi tiếp thế nào?` : `${n} does not follow this rule. Lamp ${seen} has ${rule[0][seen - 1]}. How does it go on from there?`; return; }
    over = true; draw();
    say.textContent = (vi ? `Đúng, ${t}. ` : `Yes, ${t}. `) + (guesses ? (vi ? `Số lần đoán: ${guesses}. Số lần phải dán lại: ${wrong}. ` : `Guesses: ${guesses}. Pasted again: ${wrong}. `) : '') + (vi ? 'Biết quy tắc rồi thì cột đèn thứ một trăm cũng tính được.' : 'Now that you have the rule, you can work out the hundredth lamp too.');
    round++;
  }
  function start() { fit = RULES.slice(); seen = 3; wrong = 0; guesses = 0; rule = null; over = false; draw(); say.textContent = vi ? 'Một, hai, bốn, cứ thế. Tiếp theo là mấy?' : 'One, two, four and so on. What comes next?'; }
  box.append(head, svg, pick, say, tools);
  start();
});
