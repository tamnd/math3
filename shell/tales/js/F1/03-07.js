Tales.start('nail-hole', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, INK = '#3b3a36', RED = '#c2410c', GREEN = '#3f7d4e', T = (en, v) => vi ? v : en;
  // each paper: given, the lines, the hole (0: none), the slips, the right slip (-1: no slip will do), and what one learns
  const P = [
    { given: T('Given: n is a whole number.', 'Cho: n là số nguyên.'), lines: [T('n is not even', 'n không chẵn'), 'n = 2 · k + 1', 'n · n = 2 · (2 · k · k + 2 · k) + 1', T('n · n is odd', 'n · n lẻ')], hole: 1, right: 0,
      slips: [T('Each whole number is even or odd.', 'Số nguyên nào cũng chẵn hoặc lẻ.'), T('No whole number is both even and odd.', 'Không số nguyên nào vừa chẵn vừa lẻ.'), T('There are 14 rows. I have counted them.', 'Có 14 hàng. Tôi đếm rồi.')],
      end: T('That was Wednesday. The nail is a plank of Friday.', 'Đó là hôm thứ Tư. Chiếc đinh là một tấm ván của thứ Sáu.') },
    { given: T('Given: a > 0 and a · b = a · c.', 'Cho: a > 0 và a · b = a · c.'), lines: ['a · b = a · c', 'a · (b − c) = 0', 'b − c = 0', 'b = c'], hole: 2, right: 2,
      slips: [T('b is not 0, because a > 0.', 'b khác 0, vì a > 0.'), T('b and c look much alike.', 'b và c trông rất giống nhau.'), T('a is not 0, because a > 0.', 'a khác 0, vì a > 0.')],
      end: T('If a could be 0, the end could be false: 0 · 1 = 0 · 2.', 'Nếu a có thể bằng 0 thì câu cuối có thể sai: 0 · 1 = 0 · 2.') },
    { given: T('Given: m and n are odd.', 'Cho: m và n lẻ.'), lines: [T('m = 2 · k + 1 and n = 2 · l + 1', 'm = 2 · k + 1 và n = 2 · l + 1'), 'm + n = 2 · k + 2 · l + 2', 'm + n = 2 · (k + l + 1)', T('m + n is even', 'm + n chẵn')], hole: 0, right: -1,
      slips: [T('Each whole number is even or odd.', 'Số nguyên nào cũng chẵn hoặc lẻ.'), T('2 is even.', '2 là số chẵn.'), T('m and n are not 0.', 'm và n khác 0.')],
      end: T('This paper had no gap. Nobody has to put a nail where one is already.', 'Tờ này không có lỗ nào. Chỗ đã có đinh thì không cần đóng thêm.') },
    { given: T('Given: n is a whole number.', 'Cho: n là số nguyên.'), lines: [T('If n is even, n · (n + 1) is even', 'Nếu n chẵn thì n · (n + 1) chẵn'), T('If n is odd, n + 1 is even', 'Nếu n lẻ thì n + 1 chẵn'), T('If n is odd, n · (n + 1) is even', 'Nếu n lẻ thì n · (n + 1) chẵn'), T('n · (n + 1) is even', 'n · (n + 1) chẵn')], hole: 3, right: 1,
      slips: [T('n + 1 is greater than n.', 'n + 1 lớn hơn n.'), T('Each whole number is even or odd.', 'Số nguyên nào cũng chẵn hoặc lẻ.'), T('Even times even is even.', 'Chẵn nhân chẵn là chẵn.')],
      end: T('Two roads, and now they are all the roads there are.', 'Hai con đường, và giờ thì đó là tất cả các con đường.') },
    { given: T('Given: x is whole, x · x = 4 · x.', 'Cho: x nguyên, x · x = 4 · x.'), lines: ['x · x = 4 · x', 'x · x − 4 · x = 0', 'x · (x − 4) = 0', 'x = 4'], hole: 3, right: -1,
      slips: [T('x is not 0, because x · x = 4 · x.', 'x khác 0, vì x · x = 4 · x.'), T('4 is not 0.', '4 khác 0.'), T('x is a whole number.', 'x là số nguyên.')],
      end: T('Right. For x = 0 the first line is true and the last one is false. This hole has no nail.', 'Đúng. Với x = 0, dòng đầu đúng mà dòng cuối sai. Lỗ này không có đinh nào vừa.') },
    { given: T('Given: x > 0 and x · x = 9.', 'Cho: x > 0 và x · x = 9.'), lines: ['x · x − 9 = 0', '(x − 3) · (x + 3) = 0', 'x − 3 = 0', 'x = 3'], hole: 2, right: 1,
      slips: [T('x − 3 is not 0, because x > 0.', 'x − 3 khác 0, vì x > 0.'), T('x + 3 is not 0, because x > 0.', 'x + 3 khác 0, vì x > 0.'), '9 = 3 · 3.'],
      end: T('Without this nail, −3 would like a word with you.', 'Thiếu chiếc đinh này, số −3 sẽ có ý kiến.') }];
  const st = P.map(() => ({ hole: 0, slip: -1, tries: 0, ask: 0, done: false, answer: '' })); let at = 0;
  const svg = el('svg', { role: 'img' }), menu = el('div', { class: 'row' }), holes = el('div', { class: 'row' }), slips = el('div', { class: 'row' }), end = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), notes = el('p', {});
  const btn = (name, f, on) => { const b = el('button', { type: 'button', onclick: f }, name); if (on !== undefined) b.setAttribute('aria-pressed', on); return b; };
  const txt = (x, y, s, n = 16.5, c = INK, a = 'start') => el('text', { x, y, 'font-size': n, 'text-anchor': a, fill: c }, s);
  const top = i => 46 + i * 58;
  function draw(words) {
    const q = P[at], s = st[at], H = top(4) + 4, kids = [el('rect', { width: W, height: H, fill: '#e4ecef' }), txt(16, 27, q.given, 16)];
    q.lines.forEach((l, i) => {
      kids.push(el('rect', { x: 14, y: top(i), width: 392, height: 34, rx: 3, fill: s.ask === i + 1 ? '#ffe6a8' : '#fffdf4', stroke: s.ask === i + 1 ? RED : INK, 'stroke-width': s.ask === i + 1 ? 3 : 1.4 }), txt(28, top(i) + 23, String(i + 1), 15, '#6b665c'), txt(50, top(i) + 23, l));
      if (i === 3) return;
      const y = top(i) + 46, on = s.hole === i + 1;
      kids.push(el('circle', { cx: 210, cy: y, r: 7, fill: on && s.slip >= 0 ? s.answer === 'yes' ? GREEN : '#c99f66' : '#5b5a57', stroke: on ? RED : INK, 'stroke-width': on ? 3 : 1.4 }));
      if (on && s.slip >= 0) kids.push(el('path', { d: `M210 ${y - 14} V${y + 12} M201 ${y - 14} H219`, stroke: INK, 'stroke-width': 3 }));
    });
    if (s.answer) kids.push(el('rect', { x: 316, y: 6, width: 90, height: 32, rx: 4, fill: '#fffdf4', stroke: s.answer === 'yes' ? GREEN : RED, 'stroke-width': 3 }), txt(361, 29, s.answer === 'yes' ? T('Yes.', 'Có.') : T('No.', 'Không.'), 18, s.answer === 'yes' ? GREEN : RED, 'middle'));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', `${q.given} ${q.lines.map((l, i) => `${i + 1}. ${l}.`).join(' ')} ` + (s.hole ? T(`The hole chosen is between ${s.hole} and ${s.hole + 1}.`, `Lỗ đang chọn nằm giữa ${s.hole} và ${s.hole + 1}.`) : T('No hole is chosen.', 'Chưa chọn lỗ nào.')));
    menu.replaceChildren(...P.map((z, i) => { const b = btn(String(i + 1) + (st[i].done ? ' ✓' : ''), () => { at = i; draw(start()); }, i === at); b.setAttribute('aria-label', T(`Paper ${i + 1}`, `Tờ ${i + 1}`)); return b; }));
    const pick = (k, v) => () => { s[k] = s[k] === v ? (k === 'hole' ? 0 : -1) : v; s.answer = ''; s.ask = 0; draw(''); };
    holes.replaceChildren(...[1, 2, 3].map(i => btn(T(`Hole ${i} to ${i + 1}`, `Lỗ ${i} đến ${i + 1}`), pick('hole', i), s.hole === i)));
    slips.replaceChildren(...q.slips.map((z, i) => btn(z, pick('slip', i), s.slip === i)));
    end.replaceChildren(btn(T('Hand in', 'Nộp'), hand), btn(T('Ask Ponver', 'Hỏi ông Ponver'), ask), btn(T('No nail will do', 'Không đinh nào vừa'), tear));
    say.textContent = words; notes.textContent = T(`Handed in: ${st.reduce((a, z) => a + z.tries, 0)}. Papers settled: ${st.filter(z => z.done).length} of 6.`, `Đã nộp: ${st.reduce((a, z) => a + z.tries, 0)} lần. Số tờ đã xong: ${st.filter(z => z.done).length} trên 6.`);
  }
  const start = () => T('Is there a nail in each hole? You may also hand the paper in as it is.', 'Lỗ nào cũng có đinh chưa? Bạn cũng có thể nộp tờ giấy y như thế này.');
  function hand() {
    const q = P[at], s = st[at]; s.ask = 0;
    if ((s.hole > 0) !== (s.slip >= 0)) return draw(s.hole ? T('You have a hole and no slip.', 'Bạn có lỗ mà chưa có mẩu giấy.') : T('You have a slip and no hole.', 'Bạn có mẩu giấy mà chưa có lỗ.'));
    s.tries++; const ok = !q.hole || (q.right >= 0 && s.hole === q.hole && s.slip === q.right);
    s.answer = ok ? 'yes' : 'no'; if (ok) s.done = true; draw(ok ? T('Yes. ', 'Có. ') + q.end : T('No.', 'Không.'));
  }
  function ask() {
    const q = P[at], s = st[at]; s.answer = ''; s.ask = q.hole ? q.hole + 1 : 0;
    draw(q.hole ? T(`Ponver puts his finger on line ${q.hole + 1}. "What does it lie on?"`, `Ông Ponver đặt ngón tay lên dòng ${q.hole + 1}. "Nó nằm trên cái gì?"`) : T('Ponver knocks on each line and nods.', 'Ông Ponver gõ vào từng dòng và gật đầu.'));
  }
  function tear() {
    const q = P[at], s = st[at]; s.ask = 0; s.answer = '';
    if (at === 4) { s.done = true; s.hole = 0; s.slip = -1; return draw(q.end); }
    draw(T('Can you name a case in which the lines above are true and the last one is false? Here there is none.', 'Bạn có nêu được trường hợp nào các dòng trên đúng mà dòng cuối sai không? Ở đây thì không có.'));
  }
  box.append(menu, svg, holes, slips, end, say, notes);
  draw(start());
});
