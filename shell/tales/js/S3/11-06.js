// Strips for a letter: read the letter, choose the strip that tells the same story, and only then choose the sign.
Tales.start('letter-strips', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', NOTE = '#f7dc8f', OTHER = '#9fc6e0', X = 60, W = 520, Y = 66, H = 60;
  // kind: A two parts make the whole, B one part is missing, C equal parts make the whole, D the whole is cut into equal parts
  const LETTERS = [
    { kind: 'A', x: 8, y: 5, en: 'Pim has 8 eggs. Nora has 5 more than Pim. How many does Nora have?', vi: 'Ông Pim có 8 quả trứng. Cô Nora có nhiều hơn ông Pim 5 quả. Hỏi cô Nora có bao nhiêu quả?',
      hintEn: 'Nora has as many as Pim, and 5 behind them.', hintVi: 'Cô Nora có bằng ông Pim, rồi thêm 5 quả nữa.' },
    { kind: 'B', x: 11, y: 4, en: 'Nora has 11 nails. That is 4 more than Pim has. How many does Pim have?', vi: 'Cô Nora có 11 cái đinh, nhiều hơn ông Pim 4 cái. Hỏi ông Pim có mấy cái?',
      hintEn: 'Nora has more. So her 11 nails are the whole strip, and Pim’s nails are a part of it.', hintVi: 'Cô Nora có nhiều hơn. Vậy 11 cái đinh của cô là cả dải, còn đinh của ông Pim là một phần.' },
    { kind: 'C', x: 4, y: 6, en: 'There are 4 boxes with 6 eggs in each. How many eggs are there?', vi: 'Có 4 hộp trứng, mỗi hộp 6 quả. Hỏi có tất cả bao nhiêu quả?',
      hintEn: 'There is the same number in each box.', hintVi: 'Hộp nào cũng có số trứng bằng nhau.' },
    { kind: 'D', x: 3, y: 18, en: '18 eggs go into 3 nests, the same number into each. How many are in one nest?', vi: 'Xếp đều 18 quả trứng vào 3 ổ. Hỏi mỗi ổ có mấy quả?',
      hintEn: 'The 18 eggs are all of them, and the nests share them.', hintVi: '18 quả là tất cả số trứng, đem chia đều cho các ổ.' },
    { kind: 'C', x: 3, y: 5, en: 'Pim eats 5 nuts. Nora eats 3 times as many. How many does Nora eat?', vi: 'Ông Pim ăn 5 hạt dẻ. Cô Nora ăn gấp 3 lần ông Pim. Hỏi cô Nora ăn bao nhiêu hạt?',
      hintEn: 'Nora’s strip is the whole of Pim’s strip, laid 3 times.', hintVi: 'Dải của cô Nora là cả dải của ông Pim, xếp 3 lần.' },
    { kind: 'B', x: 16, y: 9, en: 'At first there were 16 eggs in the basket. Now there are 9. How many has Rufus carried away?', vi: 'Lúc đầu trong giỏ có 16 quả trứng. Bây giờ còn 9 quả. Hỏi chú Rufus đã mang đi mấy quả?',
      hintEn: 'The 16 eggs were all of them, and the 9 are a part of them.', hintVi: '16 quả là tất cả số trứng, còn 9 quả là một phần.' },
    { kind: 'A', x: 9, y: 6, en: 'Quin sells 9 eggs. After that she has 6 left. How many did she have at first?', vi: 'Bác Quin bán 9 quả trứng. Bán xong, bác còn 6 quả. Hỏi lúc đầu bác có bao nhiêu quả?',
      hintEn: 'At first she had the eggs that she sold, and the 6 as well.', hintVi: 'Lúc đầu bác có cả số trứng đã bán lẫn 6 quả còn lại.' },
    { kind: 'D', x: 3, y: 12, en: 'Today 12 people came to see the goose. That is 3 times as many as yesterday. How many came yesterday?', vi: 'Hôm nay có 12 người đến thăm cô ngỗng, gấp 3 lần hôm qua. Hỏi hôm qua có mấy người?',
      hintEn: 'Today is the longer strip. It is yesterday’s strip, laid 3 times.', hintVi: 'Hôm nay là dải dài hơn. Dải ấy là dải của hôm qua xếp 3 lần.' },
  ];
  const SIGN = { A: '+', B: '−', C: '×', D: vi ? ':' : '÷' };
  let at = 0, shown = null, found = false, done = false;
  const now = () => LETTERS[at];
  const times = (n, m) => (vi ? `${m} × ${n}` : `${n} × ${m}`);
  // What this letter would be with the strip of another kind.
  function parts(kind) {
    const { x, y } = now(), big = Math.max(x, y), small = Math.min(x, y), equal = 'CD'.includes(now().kind), n = equal ? x : small, m = equal ? y : big;
    if (kind === 'A') return { whole: null, cells: [x, y], widths: [x, y] };
    if (kind === 'B') return { whole: big, cells: [null, small], widths: [big - small, small] };
    return kind === 'C' ? { whole: null, cells: Array(n).fill(m), widths: Array(n).fill(1), n, m } : { whole: m, cells: Array(n).fill(null), widths: Array(n).fill(1), n };
  }
  const text = (x, y, t, size = 30) => el('text', { x, y, 'font-size': size, 'font-weight': 600, 'text-anchor': 'middle', fill: INK }, String(t));
  const svg = el('svg', { viewBox: '0 0 640 170', role: 'img' });
  const letter = el('p', { style: 'font-size:1.15rem;font-weight:600;border:2px solid #6b4a2c;border-radius:6px;padding:.7rem .9rem;background:#fffdf4;color:#3b3a36' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function draw(answer = null) {
    const out = [el('rect', { x: 0, y: 0, width: 640, height: 170, fill: '#cfe2e3' })];
    if (!shown) {
      out.push(el('rect', { x: X, y: Y, width: W, height: H, fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '8 8' }), text(320, Y + 41, '?'));
      svg.setAttribute('aria-label', vi ? 'Chỗ để trống cho dải giấy' : 'An empty place for the strip');
    } else {
      const p = parts(shown), sum = p.widths.reduce((a, b) => a + b, 0), label = v => (v === null ? answer ?? '?' : v);
      out.push(el('path', { d: `M${X} 58 v-10 H316 l4 -8 l4 8 H${X + W} v10`, fill: 'none', stroke: INK, 'stroke-width': 2.5 }), text(320, 32, label(p.whole)));
      let x = X;
      p.cells.forEach((v, i) => {
        const w = p.widths[i] * W / sum;
        out.push(el('rect', { x, y: Y, width: w, height: H, fill: 'AB'.includes(shown) && i ? OTHER : NOTE, stroke: INK, 'stroke-width': 2.5 }));
        if (shown !== 'D' || !i || answer !== null) out.push(text(x + w / 2, Y + 41, label(v)));
        x += w;
      });
      svg.setAttribute('aria-label', tells(shown));
    }
    svg.replaceChildren(...out);
  }
  function tells(kind) {
    const p = parts(kind), { x, y } = now();
    if (kind === 'A') return vi ? `Dải này có hai phần, ${x} và ${y}. Chưa biết cả dải.` : `This strip has two parts, ${x} and ${y}. The whole is missing.`;
    if (kind === 'B') return vi ? `Cả dải này là ${p.whole}, một phần là ${p.cells[1]}. Chưa biết phần kia.` : `This whole strip is ${p.whole}, and one part is ${p.cells[1]}. The other part is missing.`;
    if (kind === 'C') return vi ? `Dải này có ${p.n} phần bằng nhau, mỗi phần ${p.m}. Chưa biết cả dải.` : `This strip has ${p.n} equal parts, with ${p.m} in each. The whole is missing.`;
    return vi ? `Cả dải này là ${p.whole}, gồm ${p.n} phần bằng nhau. Chưa biết một phần là mấy.` : `This whole strip is ${p.whole}, in ${p.n} equal parts. One part is missing.`;
  }
  function lay(kind) {
    shown = kind; found = kind === now().kind; done = false;
    draw();
    say.textContent = `${tells(kind)} ` + (found ? (vi ? 'Đúng là chuyện trong thư. Bây giờ em cần dấu gì?' : 'That is the story of the letter. Which sign do you need now?')
      : (vi ? `Trong thư không nói thế. ${now().hintVi} Em thử dải khác xem.` : `That is not the story of the letter. ${now().hintEn} Try another strip.`));
    buttons();
  }
  function sign(kind) {
    const { x, y } = now(), own = now().kind;
    if (kind === own) {
      const sum = { A: [`${x} + ${y}`, x + y], B: [`${x} − ${y}`, x - y], C: [times(x, y), x * y], D: [`${y} ${SIGN.D} ${x}`, y / x] }[own], r = sum[1];
      const back = { A: `${r} − ${y} = ${x}`, B: `${r} + ${y} = ${x}`, C: `${r} ${SIGN.D} ${x} = ${y}`, D: `${times(x, r)} = ${y}` }[own];
      const keep = t => t.replace(/ /g, '\u00a0');
      done = true; draw(r);
      say.textContent = vi ? `${keep(`${sum[0]} = ${r}`)}. Thử lại bằng cách đi ngược: ${keep(back)}. Khớp rồi.` : `${keep(`${sum[0]} = ${r}`)}. Now go back to check: ${keep(back)}. It fits.`;
    } else if (own === 'C' && kind === 'A') {
      const long = Array(x).fill(y).join(' + ');
      say.textContent = vi ? `Cộng cũng được, nhưng phải cộng ${long}. Có dấu nào viết ngắn hơn không?` : `You can add, but then it is ${long}. Is there a sign that makes it shorter?`;
    } else {
      say.textContent = { A: vi ? 'Em nhìn dải giấy: chưa biết cả dải. Phải gộp hai phần lại.' : 'Look at the strip: the whole is missing. The two parts have to come together.',
        B: vi ? 'Em nhìn dải giấy: chưa biết một phần. Phải bớt phần đã biết khỏi cả dải.' : 'Look at the strip: a part is missing. The part that you know has to come off the whole.',
        C: vi ? 'Em nhìn dải giấy: chưa biết cả dải, mà các phần đều bằng nhau.' : 'Look at the strip: the whole is missing, and all its parts are equal.',
        D: vi ? 'Em nhìn dải giấy: đã biết cả dải, và dải được chia thành các phần bằng nhau.' : 'Look at the strip: the whole is there, and it is cut into equal parts.' }[own];
    }
    buttons();
  }
  function open() {
    shown = null; found = done = false;
    letter.textContent = vi ? `Thư ${at + 1}. ${now().vi}` : `Letter ${at + 1}. ${now().en}`;
    say.textContent = vi ? 'Dải giấy nào kể đúng chuyện trong thư?' : 'Which strip tells the story of the letter?';
    draw(); buttons();
  }
  function icon(kind) {
    const bar = { A: [[0, 62, NOTE, ''], [62, 38, OTHER, '']], B: [[0, 62, NOTE, '?'], [62, 38, OTHER, '']], C: [0, 1, 2, 3].map(i => [i * 25, 25, NOTE, '']), D: [0, 1, 2, 3].map(i => [i * 25, 25, NOTE, i ? '' : '?']) }[kind];
    return el('svg', { viewBox: '-3 -3 106 62', width: 106, height: 62, 'aria-hidden': 'true', style: 'display:block' },
      el('path', { d: 'M0 24 v-4 H100 v4', fill: 'none', stroke: INK, 'stroke-width': 2 }), ...('AC'.includes(kind) ? [text(50, 15, '?', 18)] : [el('path', { d: 'M38 10 H62', stroke: INK, 'stroke-width': 4 })]),
      ...bar.flatMap(([x, w, fill, t]) => [el('rect', { x, y: 27, width: w, height: 27, fill, stroke: INK, 'stroke-width': 2 }), ...(t ? [text(x + w / 2, 47, t, 19)] : [])]));
  }
  const name = { A: vi ? 'Hai phần, chưa biết cả dải' : 'Two parts, and the whole is missing', B: vi ? 'Biết cả dải và một phần, chưa biết phần kia' : 'The whole and one part, and the other part is missing',
    C: vi ? 'Các phần bằng nhau, chưa biết cả dải' : 'Equal parts, and the whole is missing', D: vi ? 'Biết cả dải, chia thành các phần bằng nhau, chưa biết một phần' : 'The whole in equal parts, and one part is missing' };
  const strips = [...'ABCD'].map(k => el('button', { type: 'button', 'aria-label': name[k], onclick: () => lay(k), style: 'padding:.3rem .5rem;background:#fffdf4' }, icon(k)));
  const called = { A: vi ? 'Dấu cộng' : 'Plus', B: vi ? 'Dấu trừ' : 'Minus', C: vi ? 'Dấu nhân' : 'Times', D: vi ? 'Dấu chia' : 'Divided by' };
  const signs = [...'ABCD'].map(k => el('button', { type: 'button', 'aria-label': called[k], onclick: () => sign(k), style: 'font-size:1.5rem;min-width:3.2rem;min-height:3rem' }, SIGN[k]));
  const next = el('button', { type: 'button', onclick: () => { at = (at + 1) % LETTERS.length; open(); }, style: 'font-size:1.05rem;min-height:3rem' }, vi ? 'Mở thư tiếp theo' : 'Open the next letter');
  function buttons() {
    strips.forEach((b, i) => { b.disabled = done; b.setAttribute('aria-pressed', String(shown === 'ABCD'[i])); b.style.outline = shown === 'ABCD'[i] ? `3px solid ${INK}` : 'none'; });
    for (const b of signs) b.disabled = !found || done;
  }
  box.append(letter, svg, say, el('div', { class: 'row' }, ...strips), el('div', { class: 'row' }, ...signs), el('div', { class: 'row' }, next));
  open();
});
