Tales.start('sign-twins', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#b4432f', GREEN = '#3f8f5b';
  const up = (s) => s[0].toUpperCase() + s.slice(1), yes = [true, false];
  // each half has four texts: [true en, false en, true vi, false vi]
  const T = {
    stuck: ['the points are stuck', 'the points are not stuck', 'ghi bị kẹt', 'ghi không bị kẹt'], lamp: ['the red lamp burns', 'the red lamp does not burn', 'đèn đỏ sáng', 'đèn đỏ không sáng'],
    one: ['the train leaves from platform 1', 'the train does not leave from platform 1', 'tàu chạy từ sân ga số 1', 'tàu không chạy từ sân ga số 1'], stove: ['the stove there is lit', 'the stove there is not lit', 'lò sưởi ở đó đỏ lửa', 'lò sưởi ở đó không đỏ lửa'],
    two: ['the train leaves from platform 2', 'the train does not leave from platform 2', 'tàu chạy từ sân ga số 2', 'tàu không chạy từ sân ga số 2'],
    pay: ['you pay', 'you do not pay', 'bạn trả tiền', 'bạn không trả tiền'], sign: ['you get a sign', 'you do not get a sign', 'bạn được nhận biển', 'bạn không được nhận biển']};
  // a job: first half, second half, not in the first, not in the second, is it an "or"
  const jobs = [['stuck', 'lamp', 0, 0, 0], ['one', 'stove', 0, 0, 0], ['pay', 'sign', 1, 1, 0], ['two', 'stuck', 0, 0, 1]];
  let job = 0, swap = 0, na = 0, nb = 0, solved = false;
  const say2 = (k, no) => T[k][(vi ? 2 : 0) + (no ? 1 : 0)], when = (a, b) => vi ? `Nếu ${a} thì ${b}.` : `If ${a}, ${b}.`;
  const plate = (c) => { const p = el('p', { class: 'say' }); p.style.cssText = `font-weight:bold;background:${c};color:${INK};border:2px solid ${INK};border-radius:4px;padding:.5em .7em;text-align:center;min-height:2.6em`; return p; };
  const old = plate('#cfc8b8'), mine = plate('#e8dcc0'), head = el('p', { class: 'say' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), grid = el('div', { class: 'row' });
  const press = (f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, '');
  const bS = press(() => { swap ^= 1; }), bA = press(() => { na ^= 1; }), bB = press(() => { nb ^= 1; });
  const next = el('button', { type: 'button', onclick: () => { job = (job + 1) % jobs.length; swap = na = nb = 0; solved = false; draw(); } }, '');
  function draw() {
    const [p, q, n1, n2, or] = jobs[job];
    head.textContent = `${vi ? 'Biển' : 'Sign'} ${job + 1}/${jobs.length}`;
    old.textContent = or ? up(`${say2(p, n1)}${vi ? ' hoặc ' : ', or '}${say2(q, n2)}.`) : when(say2(p, n1), say2(q, n2));
    const first = swap ? q : p, second = swap ? p : q;
    mine.textContent = when(say2(first, na), say2(second, nb));
    bS.textContent = vi ? 'Đổi chỗ hai vế' : 'Change the order'; bA.textContent = vi ? 'KHÔNG ở vế đầu' : 'NOT in the first half'; bB.textContent = vi ? 'KHÔNG ở vế sau' : 'NOT in the second half';
    [[bS, swap], [bA, na], [bB, nb]].forEach(([b, on]) => b.setAttribute('aria-pressed', !!on));
    let same = true, met = false;
    grid.replaceChildren(...yes.flatMap(a => yes.map(b => [a, b])).map(([a, b]) => {
      const A = a !== !!n1, B = b !== !!n2, f = swap ? b : a, s = swap ? a : b, F = f !== !!na, S = s !== !!nb;
      const oldBad = or ? !A && !B : A && !B, newBad = F && !S;
      if (oldBad !== newBad) same = false; if (oldBad && newBad) met = true;
      const mark = (bad, name) => { const m = el('div', {}, `${name} ${bad ? '✗' : '✓'}`); m.style.cssText = `font-weight:bold;color:${bad ? RED : GREEN}`; return m; };
      const c = el('div', {}, el('div', {}, `${up(say2(p, !a))}. ${up(say2(q, !b))}.`), mark(oldBad, vi ? 'biển cũ' : 'old sign'), mark(newBad, vi ? 'biển mới' : 'new sign'));
      c.style.cssText = `flex:1 1 40%;min-width:130px;box-sizing:border-box;border:${oldBad !== newBad ? 3 : 1.5}px solid ${oldBad !== newBad ? RED : INK};border-radius:7px;padding:.4em .6em;font-size:.86em;line-height:1.35;background:#fffdf7;color:${INK}`;
      return c;
    }));
    const copy = !or && !swap && na === n1 && nb === n2;
    if (same && !copy) { solved = true; say.textContent = vi ? 'Đúng là cặp sinh đôi. Hai tấm sai trong cùng một đêm, và ba đêm kia thì cùng đúng.' : 'These are twins. Both are broken on the same night, and both hold on the other three.'; }
    else if (copy) say.textContent = vi ? 'Đây chính là tấm biển cũ, từng chữ một. Bác Edmund không bán thế.' : 'That is the old sign, word for word. Edmund does not sell that.';
    else say.textContent = met ? '' : (vi ? 'Chưa phải. Có hai đêm mà một tấm bị sai còn tấm kia thì không. Hai đêm ấy có viền đỏ.' : 'Not yet. There are two nights on which one sign is broken and the other one is not. They have a red frame.');
    next.style.display = solved ? '' : 'none'; next.textContent = job === jobs.length - 1 ? (vi ? 'Lại từ tấm đầu tiên' : 'Back to the first sign') : (vi ? 'Tấm tiếp theo' : 'The next sign');
  }
  box.append(head, old, mine, el('div', { class: 'row' }, bS, bA, bB), grid, say, el('div', { class: 'row' }, next)); draw();
});
