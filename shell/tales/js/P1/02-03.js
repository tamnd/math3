Tales.start('two-facts', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', DARK = '#5b5e68', GREY = '#8a8d96', LIT = '#e9c95a', PALE = '#f7e7a8';
  const CAT = ['the lamp went out', 'đèn tắt', 'cat on the wall', 'có mèo trên tường', 'no cat', 'không có mèo'], EYES = ['the first is right', 'người thứ nhất đúng', 'the second is right', 'người thứ hai đúng', 'the second is wrong', 'người thứ hai sai'];
  const JOBS = [
    { n: 100, a: 20, c: 45, b: 14, names: CAT, tell: ['Of 100 evenings the lamp went out on 20, and on 45 there was a cat. On how many did both happen, if they know nothing of each other?', 'Trong 100 buổi tối, đèn tắt 20 buổi, có mèo 45 buổi. Nếu đèn và mèo không biết gì về nhau thì cả hai cùng xảy ra bao nhiêu buổi?'], end: ['Nine, as in the book of Bodmur. The two pieces have become one line.', 'Chín buổi, đúng như trong sổ của ông Bodmur. Hai mẩu đã nối thành một đường.'] },
    { n: 100, a: 30, c: 50, b: 27, names: CAT, tell: ['A rainy season: the lamp went out on 30 evenings, and on 50 there was a cat. Clear the cat of all suspicion.', 'Một mùa mưa: đèn tắt 30 buổi, có mèo 50 buổi. Hãy xóa hết nghi ngờ cho con mèo.'], end: ['Fifteen. With a cat 15 of 50, without a cat 15 of 50.', 'Mười lăm. Có mèo thì 15 trên 50, không có mèo cũng 15 trên 50.'] },
    { n: 50, a: 40, c: 40, b: 36, names: EYES, tell: ['Now the test book, with 50 cards. The first witness is right for 40, and the second one too. How often are both right, if they know nothing of each other?', 'Bây giờ đến sổ kiểm tra, có 50 tấm thẻ. Nhân chứng thứ nhất đúng 40 thẻ, người thứ hai cũng 40. Nếu họ không biết gì về nhau thì cả hai cùng đúng bao nhiêu thẻ?'], end: ['Thirty-two. But the book says 40, and so the judge had only one witness.', 'Ba mươi hai. Nhưng trong sổ ghi 40, nên bà thẩm phán thật ra chỉ có một nhân chứng.'] },
    { n: 100, a: 15, c: 10, b: 5, never: true, names: CAT, tell: ['In summer the lamp went out on 15 evenings, and only on 10 there was a cat. Try again.', 'Mùa hè đèn tắt 15 buổi, và chỉ 10 buổi có mèo. Hãy thử lần nữa.'], end: ['Right. It would have to be one evening and a half. In a real book two things hardly ever fit exactly, even if they know nothing of each other.', 'Đúng. Phải là một buổi rưỡi mới vừa. Trong một cuốn sổ thật, hai điều hiếm khi khớp từng con số, dù chúng chẳng biết gì về nhau.'] }];
  let job = 0, b, done = false;
  const svg = el('svg', { viewBox: '0 0 520 280', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), count = el('span', {});
  const button = (s, f, more) => el('button', { type: 'button', onclick: f, ...more }, s), S = 220, X = 30, Y = 12;
  const rect = (x, y, w, d, fill) => el('rect', { x, y, width: w, height: d, fill, stroke: INK, 'stroke-width': 1.5 });
  const word = (x, y, s, fill, size = 14, at = 'start') => el('text', { x, y, 'font-size': size, 'text-anchor': at, fill }, s);
  const steps = [-5, -1, 1, 5].map(d => [d, button(d < 0 ? `−${-d}` : `+${d}`, () => { b += d; draw(); }, { 'aria-label': d < 0 ? t(`${-d} fewer`, `Bớt ${-d}`) : t(`${d} more`, `Thêm ${d}`) })]);
  function draw() {
    const { n, a, c, names } = JOBS[job], w = S * c / n, l = b / c, r = (a - b) / (n - c), low = Math.max(0, a + c - n), top = Math.min(a, c), i = vi ? 1 : 0;
    svg.replaceChildren(rect(X, Y, w, S * (1 - l), LIT), rect(X + w, Y, S - w, S * (1 - r), PALE), rect(X, Y + S * (1 - l), w, S * l, DARK), rect(X + w, Y + S * (1 - r), S - w, S * r, GREY));
    [[X, w, l], [X + w, S - w, r]].forEach(([x, d, p]) => svg.append(el('line', { x1: x, x2: x + d, y1: Y + S * (1 - p), y2: Y + S * (1 - p), stroke: RED, 'stroke-width': 4 })));
    svg.append(word(X + w / 2, 252, `${c}`, INK, 14, 'middle'), word(X + (S + w) / 2, 252, `${n - c}`, INK, 14, 'middle'));
    svg.append(rect(276, 34, 14, 14, DARK), rect(294, 34, 14, 14, GREY), word(316, 46, names[i], INK), word(276, 92, names[2 + i], INK), word(276, 114, t(`${b} of ${c}`, `${b} trên ${c}`), RED, 18), word(276, 160, names[4 + i], INK), word(276, 182, t(`${a - b} of ${n - c}`, `${a - b} trên ${n - c}`), RED, 18));
    svg.setAttribute('aria-label', `${names[i]}: ${names[2 + i]} ${t(`${b} of ${c}`, `${b} trên ${c}`)}, ${names[4 + i]} ${t(`${a - b} of ${n - c}`, `${a - b} trên ${n - c}`)}`);
    count.textContent = t(`Both: ${b} `, `Cả hai: ${b} `);
    steps.forEach(([d, s]) => { s.disabled = done || b + d < low || b + d > top; });
    tell.disabled = never.disabled = done; next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
  }
  function answer() {
    const { n, a, c, end } = JOBS[job];
    if (b * n === a * c) { done = true; say.textContent = t(...end); }
    else say.textContent = b * n > a * c ? t('The left piece is too high. Here the one still gives the other away: they come together too often.', 'Mẩu bên trái cao quá. Điều này vẫn mách lẻo điều kia: chúng đi cùng nhau quá nhiều.') : t('The left piece is too low. Here the one still gives the other away: they avoid each other.', 'Mẩu bên trái thấp quá. Điều này vẫn mách lẻo điều kia: chúng tránh mặt nhau.');
    draw();
  }
  function cannot() {
    if (JOBS[job].never) { done = true; say.textContent = t(...JOBS[job].end); } else say.textContent = t('It can be done. Move the two pieces until they meet.', 'Làm được đấy. Hãy dời hai mẩu cho đến khi chúng gặp nhau.');
    draw();
  }
  const tell = button(t('They know nothing of each other', 'Chúng không biết gì về nhau'), answer), never = button(t('This cannot be done', 'Không thể làm được'), cannot), next = button(t('Next order', 'Lệnh tiếp theo'), () => { job += 1; begin(); });
  function begin() { b = JOBS[job].b; done = false; say.textContent = t(...JOBS[job].tell); draw(); }
  const row = el('div', { class: 'row' }, count); steps.forEach(([, s]) => row.append(s, ' '));
  box.append(svg, say, row, el('div', { class: 'row' }, tell, never, next), el('div', { class: 'row' }, button(t('This order again', 'Làm lại lệnh này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
