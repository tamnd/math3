// Push together: guess the squares of a crooked felt, cut it, and push its pieces until they are a rectangle. No square comes or goes.
Tales.start('push-together', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', SIZE = 44, COLOURS = ['#8fbd85', '#f0c46c', '#8fb6d6'];
  const block = (rows, columns) => rows.flatMap(r => columns.map(c => [r, c])), to = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  // pieces: [squares as [row, column], rows down, squares to the right]. The first piece of B, C and D stays where it is
  const FORMS = [
    { name: vi ? 'A, ba hàng xô lệch' : 'A, the slipped rows', left: 3, top: 2, guess: [12, 15, 18], rows: 3, columns: 5, pieces: [[block([1], to(3, 7)), 0, -2], [block([2], to(2, 6)), 0, -1], [block([3], to(1, 5)), 0, 0]] },
    { name: vi ? 'B, chữ L' : 'B, the letter L', left: 2, top: 1, guess: [18, 21, 24], rows: 2, columns: 9, pieces: [[block([1, 2], to(1, 6)), 0, 0], [block([3, 4], to(1, 3)), -2, 6]] },
    { name: vi ? 'C, bậc thang' : 'C, the stairs', left: 4, top: 1, guess: [10, 12, 15], rows: 5, columns: 3, pieces: [[[3, 4, 5].flatMap(c => block(to(6 - c, 5), [c])), 0, 0], [[[4, 2], [5, 2]], -3, 1], [[[5, 1]], -4, 3]] },
    { name: vi ? 'D, lâu đài' : 'D, the castle', left: 4, top: 1, guess: [20, 24, 28], rows: 4, columns: 6, pieces: [[block(to(2, 5), to(1, 6)).filter(([r, c]) => r < 5 || c < 3 || c > 4), 0, 0], [[[1, 3], [1, 4]], 4, 0]] }];
  const WORD = vi ? ['', 'một', 'hai', 'ba'] : ['', 'one', 'two', 'three'];
  let form = 0, guess = 0, cut = false, pushed = [], shown = false, groups = [];
  const svg = el('svg', { viewBox: '0 0 646 312', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), sum = el('p', { class: 'say', 'aria-live': 'polite' });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moves = i => { const [, down, right] = FORMS[form].pieces[i]; return down || right; };
  const waiting = () => FORMS[form].pieces.map((_, i) => i).filter(i => moves(i) && !pushed.includes(i));

  // the squares are drawn once for each felt; afterwards only their colour and their place change
  function lay() {
    const { left, top, pieces } = FORMS[form];
    groups = pieces.map(([cells], i) => {
      const g = el('g', { onclick: () => push(i) });
      if (!calm) g.style.transition = 'transform .9s';
      for (const [r, c] of cells) g.append(el('rect', { x: 15 + (left + c - 1) * SIZE, y: 2 + (top + r - 1) * SIZE, width: SIZE, height: SIZE, stroke: '#3f6b43', 'stroke-width': 2.5 }));
      return g;
    });
    svg.replaceChildren(el('rect', { width: 646, height: 312, rx: 10, fill: '#ead9bd' }), ...groups);
  }
  function push(i) { if (cut && waiting().includes(i)) { pushed.push(i); show(); } }
  function fresh() { guess = 0; cut = false; pushed = []; shown = false; lay(); show(); }

  const button = (text, f) => el('button', { type: 'button', onclick: f }, text);
  const picks = FORMS.map((f, i) => button(f.name, () => { form = i; fresh(); }));
  const guesses = [0, 1, 2].map(i => button('', () => { guess = FORMS[form].guess[i]; show(); }));
  const scissors = button(vi ? 'Cắt' : 'Cut', () => { cut = true; show(); }), shove = button(vi ? 'Đẩy một miếng' : 'Push a piece', () => push(waiting()[0]));
  const read = button(vi ? 'Xem phép tính' : 'Show the sum', () => { shown = true; show(); }), again = button(vi ? 'Làm lại từ đầu' : 'From the start', fresh);

  function text(wait, done) {
    const pieces = FORMS[form].pieces.length, all = WORD[pieces];
    if (!guess) return vi ? 'Miếng nỉ này có bao nhiêu ô? Em đoán trước đi, rồi bấm một số.' : 'How many squares does this felt have? Guess first, and press a number.';
    if (!cut) return vi ? `Em đoán ${guess}. Nếu cắt ra thì em cắt ở đâu? Nghĩ xong em hãy bấm “Cắt”.` : `Your guess is ${guess}. Where would you cut? Then press “Cut”.`;
    if (done) return vi ? 'Thành hình chữ nhật rồi! Mỗi hàng có mấy ô, và có mấy hàng? Em tính xong hãy bấm “Xem phép tính”.' : 'Now it is a rectangle! How many rows are there, and how many squares are in a row? Then press “Show the sum”.';
    if (!pushed.length) return vi ? `Bây giờ có ${all} miếng. Muốn thành hình chữ nhật thì phải đẩy miếng nào, đẩy đến đâu? Em chỉ tay trước đã.` : `There are ${all} pieces now. Which one must move, and where to, to make a rectangle? Show it with your finger first.`;
    return vi ? `Còn ${WORD[wait]} miếng chưa vào chỗ. Miếng ấy nằm vào đâu thì vừa?` : `There is still ${WORD[wait]} piece to push. Where does it fit?`;
  }
  function show() {
    const { guess: numbers, rows, columns, pieces } = FORMS[form], wait = waiting().length, done = cut && !wait, squares = rows * columns;
    picks.forEach((p, i) => p.setAttribute('aria-pressed', String(i === form)));
    guesses.forEach((g, i) => { g.textContent = numbers[i]; g.setAttribute('aria-pressed', String(guess === numbers[i])); g.disabled = cut; });
    scissors.disabled = !guess || cut; shove.disabled = !cut || !wait; read.disabled = !done || shown;
    groups.forEach((g, i) => {
      const [, down, right] = pieces[i], there = pushed.includes(i);
      g.setAttribute('fill', cut ? COLOURS[i] : COLOURS[0]);
      g.style.transform = `translate(${there ? right * SIZE : 0}px, ${there ? down * SIZE : 0}px)`;
      g.style.cursor = cut && moves(i) && !there ? 'pointer' : 'default';
    });
    svg.setAttribute('aria-label', done ? (vi ? 'Một hình chữ nhật ghép bằng ô vuông.' : 'A rectangle made of squares.') : vi ? `Miếng nỉ ${FORMS[form].name}${cut ? `, đã cắt thành ${WORD[pieces.length]} miếng` : ''}.` : `The felt ${FORMS[form].name}${cut ? `, cut into ${WORD[pieces.length]} pieces` : ''}.`);
    say.textContent = text(wait, done);
    const off = Math.abs(guess - squares);
    sum.textContent = !shown ? '' : vi ? `${columns} × ${rows} = ${squares}. ` + (off ? `Em đoán ${guess}, ${guess < squares ? 'thiếu' : 'thừa'} ${off} ô.` : 'Em đoán đúng rồi.') + ' Lúc còn méo, miếng nỉ cũng có từng ấy ô, vì em chỉ đẩy thôi.'
      : `${rows} × ${columns} = ${squares}. ` + (off ? `Your guess was ${guess}, and that is ${off} too ${guess < squares ? 'few' : 'many'}.` : 'Your guess was right.') + ' The crooked felt had just as many squares, for you have only pushed them.';
  }
  box.append(el('div', { class: 'row' }, ...picks), svg, say, el('div', { class: 'row' }, ...guesses), el('div', { class: 'row' }, scissors, shove, read, again), sum);
  fresh();
});
