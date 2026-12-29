Tales.start('lamp-board', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', OAK = '#6b4a32', BRASS = '#c9a13b';
  const W = vi ? { a: 'trà', b: 'bánh', and: 'và', or: 'hoặc', not: 'không', NOT: 'KHÔNG', AND: 'VÀ', OR: 'HOẶC' } : { a: 'tea', b: 'cake', and: 'and', or: 'or', not: 'not', NOT: 'NOT', AND: 'AND', OR: 'OR' };
  // the four states of the lamps, and for each order the states in which the bell must ring
  const states = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const jobs = [
    [[0, 0, 0, 1], 'A hungry customer: it shall ring only for a guest who takes both.', 'Khách đói bụng: chuông chỉ reo khi người ta lấy cả hai.'],
    [[0, 1, 1, 1], 'A mild customer: it shall ring for each guest who takes at least one of them.', 'Khách dễ tính: chuông reo khi người ta lấy ít nhất một thứ.'],
    [[0, 0, 1, 0], 'A baker: it shall ring only for a guest who takes cake and no tea.', 'Bác thợ làm bánh: chuông chỉ reo khi người ta lấy bánh mà không lấy trà.'],
    [[1, 0, 0, 0], 'The kitchen: it shall ring only for a guest who takes neither, because then nobody has to wash up.', 'Nhà bếp: chuông chỉ reo khi người ta không lấy gì, vì khi ấy không ai phải rửa bát.'],
    [[1, 1, 1, 0], 'A miser: it shall ring for each guest, except for one who takes both.', 'Khách keo kiệt: ai cũng được reo chuông, trừ người lấy cả hai.'],
    [[0, 1, 1, 0], 'Dovenn: it shall ring for a guest who takes one of them, but not both.', 'Bác Dovenn: chuông reo khi người ta lấy một thứ, nhưng không lấy cả hai.']];
  let job = 0, na = 0, nb = 0, word = 'or', all = 0, now = 0, seen = new Set(), solved = false;
  const value = ([a, b]) => { const x = a ^ na, y = b ^ nb; return (word === 'and' ? x & y : x | y) ^ all; };
  const bulb = (x, y, r) => el('circle', { cx: x, cy: y, r, stroke: INK, 'stroke-width': r > 10 ? 2 : 1.3 });
  const light = (c, on) => c.setAttribute('fill', on ? '#ffe27a' : '#8c8f93');
  const big = [bulb(110, 108, 22), bulb(310, 108, 22)], hook = (x) => el('path', { d: `M${x - 30} 98 H${x + 30} V118`, fill: 'none', stroke: '#b4432f', 'stroke-width': 7 });
  const small = [hook(110), hook(310)], card = el('text', { x: 210, y: 116, 'font-size': 22, 'font-weight': 700, 'text-anchor': 'middle', fill: INK });
  const clamp = el('path', { d: 'M62 158 V148 H358 V158', fill: 'none', stroke: '#b4432f', 'stroke-width': 7 });
  const waves = el('path', { d: 'M180 16 Q168 32 178 48 M168 10 Q152 32 164 54 M240 16 Q252 32 242 48 M252 10 Q268 32 256 54', fill: 'none', stroke: '#b4432f', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
  const svg = el('svg', { viewBox: '0 0 420 180', role: 'img', 'aria-label': vi ? 'Tấm bảng có hai ngọn đèn và một quả chuông' : 'The board with two lamps and a bell' },
    el('rect', { width: 420, height: 180, fill: '#efe6d2' }), el('rect', { x: 40, y: 66, width: 340, height: 104, rx: 9, fill: OAK, stroke: INK, 'stroke-width': 2 }), el('line', { x1: 210, x2: 210, y1: 50, y2: 88, stroke: INK, 'stroke-width': 4 }),
    el('path', { d: 'M188 50 C194 44 193 18 210 16 C227 18 226 44 232 50 Z', fill: BRASS, stroke: INK, 'stroke-width': 2 }), el('circle', { cx: 210, cy: 55, r: 5, fill: INK }), waves, ...big, ...small, el('rect', { x: 158, y: 90, width: 104, height: 38, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5 }), card, clamp);
  const order = el('p', { class: 'say' }), words = el('p', { class: 'say' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  words.style.fontWeight = 'bold';
  const press = (f, name, label) => el('button', { type: 'button', onclick: () => { f(); draw(); }, ...(label ? { 'aria-label': label } : {}) }, name);
  const bA = press(() => { na ^= 1; }, `${W.NOT} ${W.a}`), bB = press(() => { nb ^= 1; }, `${W.NOT} ${W.b}`), bW = press(() => { word = word === 'or' ? 'and' : 'or'; }, ''), bN = press(() => { all ^= 1; }, vi ? 'KHÔNG dài' : 'long NOT');
  // four small boards: what the customer wants and what the bell does
  const cells = states.map(([a, b], i) => {
    const l = bulb(24, 18, 9), r = bulb(56, 18, 9), want = el('circle', { cx: 24, cy: 46, r: 8, stroke: INK, 'stroke-width': 1.3 }), have = el('circle', { cx: 56, cy: 46, r: 8, stroke: INK, 'stroke-width': 1.3 }), mark = el('rect', { x: 2, y: 2, width: 76, height: 60, rx: 6, fill: '#fffdf7', stroke: INK });
    light(l, a); light(r, b);
    const s = el('svg', { viewBox: '0 0 80 64' }, mark, l, r, want, have), btn = el('button', { type: 'button', onclick: () => { now = i; draw(); } }, s);
    s.style.width = '100%'; s.style.display = 'block'; btn.style.cssText = 'padding:2px;flex:1 1 0;min-width:0;max-width:110px';
    return { btn, want, have, mark };
  });
  const key = el('p', { class: 'say' }, vi ? 'Dưới mỗi cặp đèn: chấm trái là điều khách muốn, chấm phải là điều chuông làm. Chấm xanh là reo, chấm trắng là im. Bấm vào một ô để bật đèn trên bảng lớn.' : 'Under each pair of lamps the left dot is what the customer wants, and the right dot is what the bell does. Green means that it rings, white means silence. Press a field to put its lamps on the large board.');
  const never = el('button', { type: 'button', onclick: () => { if (jobs[job][0].join() === '0,1,1,0') { solved = true; say.textContent = vi ? `Đúng. Đã có người thử đủ 16 câu, và lần nào chuông cũng reo một hoặc ba lần. Bác Dovenn cần hai. Bạn đã thử ${seen.size} câu.` : `That is right. Somebody has tried all 16 sentences, and the bell always rang once or three times. Dovenn needs two. You have tried ${seen.size} of them.`; next.style.display = ''; } else say.textContent = vi ? 'Đơn này thì làm được. Hãy đếm xem chuông phải reo mấy lần: một hay ba?' : 'This one can be done. Count how often it must ring: once or three times?'; } }, vi ? 'Bằng một từ thì không làm được' : 'It cannot be done with one word');
  const next = el('button', { type: 'button', onclick: () => { job = (job + 1) % jobs.length; seen = new Set(); solved = false; draw(); } }, '');
  function draw() {
    const want = jobs[job][0], have = states.map(value), good = have.join() === want.join(), n = have.reduce((s, x) => s + x, 0), miss = have.filter((h, i) => h !== want[i]).length;
    seen.add([na, nb, word, all].join());
    order.textContent = `${vi ? 'Đơn' : 'Order'} ${job + 1}/${jobs.length}. ${jobs[job][vi ? 2 : 1]}`;
    const A = (na ? `${W.not} ` : '') + W.a, B = (nb ? `${W.not} ` : '') + W.b;
    words.textContent = all ? `${W.NOT} ( ${A} ${W[word]} ${B} )` : `${A} ${W[word]} ${B}`;
    [[bA, na], [bB, nb], [bN, all]].forEach(([b, on]) => b.setAttribute('aria-pressed', !!on));
    bW.textContent = `${W[word.toUpperCase()]} ⇄ ${W[word === 'or' ? 'AND' : 'OR']}`; card.textContent = W[word.toUpperCase()];
    small[0].style.display = na ? '' : 'none'; small[1].style.display = nb ? '' : 'none'; clamp.style.display = all ? '' : 'none'; waves.style.display = have[now] ? '' : 'none';
    big.forEach((c, i) => light(c, states[now][i]));
    cells.forEach((c, i) => { c.want.setAttribute('fill', want[i] ? '#3f8f5b' : '#fff'); c.have.setAttribute('fill', have[i] ? '#3f8f5b' : '#fff'); c.mark.setAttribute('stroke-width', i === now ? 3.5 : 1); c.btn.setAttribute('aria-label', `${W.a}: ${states[i][0]}, ${W.b}: ${states[i][1]}. ${vi ? 'Muốn' : 'Wanted'}: ${want[i]}. ${vi ? 'Chuông' : 'Bell'}: ${have[i]}`); });
    say.textContent = good ? (vi ? 'Khách hài lòng. Bác Edmund đếm lại từng chữ.' : 'The customer is content. Edmund counts the words once more.') : (vi ? `Chuông reo ${n} lần trên 4. Có ${miss} ô chưa khớp.` : `It rings in ${n} of 4 states. ${miss === 1 ? 'One field does' : `${miss} fields do`} not fit yet.`);
    if (good) solved = true;
    next.style.display = solved ? '' : 'none'; next.textContent = job === jobs.length - 1 ? (vi ? 'Lại từ đơn đầu tiên' : 'Back to the first order') : (vi ? 'Đơn tiếp theo' : 'The next order');
  }
  box.append(order, svg, words, el('div', { class: 'row' }, bA, bW, bB, bN), el('div', { class: 'row' }, ...cells.map(c => c.btn)), key, say, el('div', { class: 'row' }, never, next)); draw();
});
