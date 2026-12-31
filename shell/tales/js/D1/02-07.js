// Slips of paper with lists on them. Guess how often each thing was written, then see the slips in piles.
Tales.start('sorted-slips', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#8a8a8a', W = 80, H = 50;
  const FLAG = ['#cf3a2e', '#2a6fbb', '#f2c53d', '#ffffff'];
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), ask = el('p', {});
  const svg = el('svg', { role: 'img' });
  const orders = s => s.length < 2 ? [s] : [...s].flatMap((c, i) => orders(s.slice(0, i) + s.slice(i + 1)).map(r => c + r));
  const lists = (s, k) => k ? lists(s, k - 1).flatMap(r => [...s].map(c => r + c)) : [''];
  const turns = s => [...s].map((_, k) => s.slice(k) + s.slice(0, k));
  const back = s => [...s].reverse().join(''), least = a => [...a].sort()[0], sorted = s => [...s].sort().join('');
  const pairs = s => lists(s, 2).filter(p => p[0] !== p[1]);
  const CASES = [
    { slips: pairs('ABCD'), key: sorted, by: 2, kind: 'word',
      ask: vi ? 'Đội hai người chọn trong bốn người. Mỗi mảnh ghi chỗ ngồi thứ nhất và chỗ ngồi thứ hai.' : 'Crews of two out of four people. A slip says who has the first seat and who has the second.',
      end: vi ? 'Mỗi đội được viết 2 lần, nên có 12 : 2 = 6 đội.' : 'Each crew was written twice, so there are 12 / 2 = 6 crews.' },
    { slips: orders('AaNn'), key: s => s.toUpperCase(), by: 4, kind: 'word',
      ask: vi ? 'Từ ghép bằng bốn lá cờ A, A, N, N. Chữ thường là lá cờ thứ hai cùng loại.' : 'Words from the flags A, A, N, N. A small letter is the second flag of its kind.',
      end: vi ? 'Hai lá A đổi chỗ được, hai lá N cũng vậy: mỗi từ được viết 2 · 2 = 4 lần, nên có 24 : 4 = 6 từ.' : 'The two A can change places, and so can the two N. Each word was written 2 · 2 = 4 times, so there are 24 / 4 = 6 words.' },
    { slips: pairs('1234'), key: s => s, by: 1, kind: 'flags',
      ask: vi ? 'Tín hiệu hai lá cờ chọn trong bốn lá, lá này treo dưới lá kia.' : 'Signals of two flags chosen from four, one flag under the other.',
      end: vi ? 'Đổi chỗ hai lá thì được tín hiệu khác. Mỗi tín hiệu chỉ được viết 1 lần, nên cả 12 đều còn lại.' : 'Two flags that change places make another signal. Each signal was written once, so all 12 remain.' },
    { slips: lists('wr', 4).filter(s => sorted(s) === 'rrww'), key: s => least(turns(s)), by: 0, kind: 'ring',
      ask: vi ? 'Vòng bốn ngọn đèn, hai đỏ hai trắng. Xoay được thành nhau thì coi như một.' : 'Rings of four lamps, two red and two white. Rings that become one another by turning are the same.',
      end: vi ? 'Hai đèn đỏ cạnh nhau cho 4 mảnh, hai đèn đỏ đối diện chỉ cho 2 mảnh. Có 2 vòng, và phép chia không tìm ra số ấy.' : 'Two red lamps side by side give 4 slips, two opposite ones give only 2. There are 2 rings, and dividing does not find them.' },
    { slips: orders('ABCD'), key: s => least([...turns(s), ...turns(back(s))]), by: 8, kind: 'table',
      ask: vi ? 'Bốn thuyền trưởng quanh bàn tròn. Hai mảnh coi như một nếu xoay bàn hoặc soi gương thì mảnh này thành mảnh kia.' : 'Four captains at a round table. Plans that become one another by turning or in a mirror are the same.',
      end: vi ? 'Bốn cách xoay, thêm gương là gấp đôi: mỗi bữa tiệc được viết 8 lần, nên có 24 : 8 = 3 bữa tiệc.' : 'Four turns, and twice as many with the mirror. Each dinner was written 8 times, so there are 24 / 8 = 3 dinners.' },
    { slips: lists('123', 2), key: sorted, by: 0, kind: 'word',
      ask: vi ? 'Hai viên kẹo giống nhau cho ba đứa trẻ 1, 2, 3. Mỗi mảnh ghi đứa nhận viên thứ nhất và đứa nhận viên thứ hai.' : 'Two like sweets for the children 1, 2, 3. A slip says who gets the first sweet and who gets the second.',
      end: vi ? 'Một đứa nhận cả hai viên thì chỉ được viết 1 lần, hai đứa khác nhau thì được viết 2 lần. Có 3 + 3 = 6 cách, còn 9 : 2 không phải số nguyên.' : 'Both sweets for one child were written once, two different children twice. There are 3 + 3 = 6 ways, and 9 / 2 is no whole number.' },
  ];
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const mixed = s => { let step = s.length > 6 ? Math.floor(s.length / 2) + 1 : 5; while (gcd(step, s.length) > 1) step++; return s.map((_, i) => s[(i * step + 1) % s.length]); };
  let at = 0, right = 0;
  const guess = Array(CASES.length).fill(null);
  function slip(kind, s, x, y) {
    const g = [el('rect', { x: x + 4, y: y + 3, width: W - 8, height: H - 6, rx: 3, fill: '#fffdf6', stroke: GREY, 'stroke-width': 1.5 })], X = x + W / 2, Y = y + H / 2;
    const text = (a, b, words, size) => el('text', { x: a, y: b, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: INK }, words);
    if (kind === 'word') g.push(text(X, Y + 8, [...s].join(' '), s.length > 2 ? 20 : 23));
    if (kind === 'flags') [...s].forEach((c, i) => g.push(
      el('rect', { x: X - 21, y: Y - 19 + 19 * i, width: 42, height: 18, fill: FLAG[c - 1], stroke: INK, 'stroke-width': 1.2 }),
      el('circle', { cx: X, cy: Y - 10 + 19 * i, r: 8, fill: '#fff' }), text(X, Y - 5 + 19 * i, c, 14)));
    const wide = kind === 'table' ? 24 : 14, tall = kind === 'table' ? 12 : 14;
    if (kind === 'ring' || kind === 'table') g.push(el('ellipse', { cx: X, cy: Y, rx: wide, ry: tall, fill: 'none', stroke: GREY, 'stroke-width': 1.5 }));
    const spot = i => [X + wide * Math.sin(i * Math.PI / 2), Y - tall * Math.cos(i * Math.PI / 2)];
    if (kind === 'ring') [...s].forEach((c, i) => g.push(el('circle', { cx: spot(i)[0], cy: spot(i)[1], r: 6.5, fill: c === 'r' ? '#c8372d' : '#fff', stroke: INK, 'stroke-width': 1.5 })));
    if (kind === 'table') [...s].forEach((c, i) => { const [a, b] = spot(i); g.push(el('rect', { x: a - 7, y: b - 7, width: 14, height: 14, fill: '#fffdf6' }), text(a, b + 5.5, c, 16)); });
    return g;
  }
  function draw() {
    const c = CASES[at], open = guess[at] !== null, kids = [], N = c.slips.length;
    let high = Math.ceil(N / 6) * (H + 4) + 10;
    if (!open) mixed(c.slips).forEach((s, i) => kids.push(...slip(c.kind, s, (i % 6) * W, 5 + Math.floor(i / 6) * (H + 4))));
    else {
      const piles = new Map();
      for (const s of c.slips) { const k = c.key(s); piles.set(k, [...(piles.get(k) || []), s]); }
      const all = [...piles.values()].sort((a, b) => a.length - b.length), deep = Math.min(4, Math.max(...all.map(p => p.length)));
      let x = 0, y = 4;
      all.forEach(p => {
        const cols = Math.ceil(p.length / deep);
        if (x + cols * W > 480) { x = 0; y += deep * H + 14; }
        p.forEach((s, i) => kids.push(...slip(c.kind, s, x + W * (i % cols), y + 4 + H * Math.floor(i / cols))));
        kids.push(el('rect', { x: x + 1.5, y, width: cols * W - 3, height: Math.ceil(p.length / cols) * H + 8, rx: 6, fill: 'none', stroke: '#d9730d', 'stroke-width': 2 }));
        x += cols * W;
      });
      high = y + deep * H + 14;
    }
    svg.setAttribute('viewBox', `0 0 480 ${high}`);
    svg.setAttribute('aria-label', open ? (vi ? `${N} mảnh giấy đã xếp thành từng chồng cùng nghĩa.` : `The ${N} slips, sorted into piles with the same meaning.`) : (vi ? `${N} mảnh giấy nằm lẫn lộn: ` : `${N} slips in a mixed order: `) + mixed(c.slips).join(', '));
    svg.replaceChildren(...kids);
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const choices = [1, 2, 4, 6, 8, 0].map(v => {
    const b = button(v || (vi ? 'không bằng nhau' : 'not equal'), v ? (vi ? `Tôi đoán: chia cho ${v}` : `My guess: divide by ${v}`) : (vi ? 'Tôi đoán: các chồng không cao bằng nhau' : 'My guess: the piles are not equal'), () => {
      if (guess[at] !== null) return;
      guess[at] = v; if (v === CASES[at].by) right++; show(); next.focus({ preventScroll: true });
    });
    b.value = v; return b;
  });
  const next = button('', '', () => { if (at === CASES.length - 1) { guess.fill(null); right = 0; } at = (at + 1) % CASES.length; show(); choices[0].focus({ preventScroll: true }); });
  function show() {
    const c = CASES[at], g = guess[at], last = at === CASES.length - 1;
    ask.textContent = (vi ? `Câu ${at + 1} trên ${CASES.length}. ` : `Question ${at + 1} of ${CASES.length}. `) + c.ask + (vi ? ' Bạn chia cho mấy?' : ' What do you divide by?');
    let s = vi ? `Có ${c.slips.length} mảnh giấy. Hãy đoán trước, rồi giấy sẽ tự xếp thành chồng.` : `There are ${c.slips.length} slips. Guess first, and then the slips sort themselves.`;
    if (g !== null) {
      s = (g === c.by ? (vi ? 'Đúng. ' : 'Right. ') : (vi ? 'Chưa đúng. ' : 'Not this time. ')) + c.end;
      if (last) s += vi ? ` Bạn đoán đúng ${right} trên 6 câu.` : ` You had ${right} of 6 right.`;
    }
    say.textContent = s;
    choices.forEach(b => { b.disabled = g !== null; b.setAttribute('aria-pressed', g !== null && +b.value === g); });
    next.textContent = last ? (vi ? 'Làm lại từ đầu' : 'Start again') : (vi ? 'Câu tiếp theo' : 'Next question');
    next.setAttribute('aria-label', next.textContent); next.disabled = g === null;
    draw();
  }
  box.append(ask, svg, say, el('div', { class: 'row' }, ...choices), el('div', { class: 'row' }, next));
  show();
});
