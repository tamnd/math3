Tales.start('clerk-steps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#b4432f', GREEN = '#3f8f5b', yes = [true, false];
  const L = (en, v) => vi ? v : en, imp = (p, q) => !(p && !q), S = (en, v, f) => ({ say: L(en, v), f });
  // a night: t = platform, s = points stuck, l = lamp burns, w = stove lit (warm), n = wind from the north
  const nights = [1, 2, 3].flatMap(t => yes.flatMap(s => yes.flatMap(l => yes.flatMap(w => yes.map(n => ({ t, s, l, w, n }))))));
  // a morning: f = Euclid has eaten the fish, z = he sleeps, w = the stove is lit, k = smoke
  const mornings = yes.flatMap(f => yes.flatMap(z => yes.flatMap(w => yes.map(k => ({ f, z, w, k })))));
  const at = (k) => S(`The train leaves from platform ${k}.`, `Tàu chạy từ sân ga số ${k}.`, (x) => x.t === k);
  const notAt = (k) => S(`The train does not leave from platform ${k}.`, `Tàu không chạy từ sân ga số ${k}.`, (x) => x.t !== k);
  const lamp = S('If the points are stuck, the red lamp burns.', 'Nếu ghi bị kẹt thì đèn đỏ sáng.', (x) => imp(x.s, x.l));
  const board = S('The train leaves from platform 2, or the points are stuck.', 'Tàu chạy từ sân ga số 2, hoặc ghi bị kẹt.', (x) => x.t === 2 || x.s);
  const stove = S('If the train leaves from platform 1, the stove there is lit.', 'Nếu tàu chạy từ sân ga số 1 thì lò sưởi ở đó đỏ lửa.', (x) => imp(x.t === 1, x.w));
  const wind = S('If the wind blows from the north, the train does not leave from platform 3.', 'Nếu gió thổi từ phía bắc thì tàu không chạy từ sân ga số 3.', (x) => imp(x.n, x.t !== 3));
  const lit = S('The stove at platform 1 is lit.', 'Lò sưởi ở sân ga số 1 đỏ lửa.', (x) => x.w), stuck = S('The points are stuck.', 'Ghi bị kẹt.', (x) => x.s), free = S('The points are not stuck.', 'Ghi không bị kẹt.', (x) => !x.s);
  const jobs = [
    { all: nights, given: [lamp, board, S('The red lamp does not burn.', 'Đèn đỏ không sáng.', (x) => !x.l), stove, lit], goal: at(2), more: [at(1), stuck, free, notAt(3)] },
    { all: nights, given: [S('The train leaves from platform 1, 2 or 3.', 'Tàu chạy từ sân ga số 1, 2 hoặc 3.', () => true), stove, wind, S('The stove at platform 1 is not lit.', 'Lò sưởi ở sân ga số 1 không đỏ lửa.', (x) => !x.w), S('The wind blows from the north.', 'Gió thổi từ phía bắc.', (x) => x.n)], goal: at(2), more: [free, notAt(3), at(3), notAt(1)] },
    { all: nights, given: [lamp, board, stove, S('The red lamp burns.', 'Đèn đỏ sáng.', (x) => x.l), lit], goal: at(1), more: [stuck, notAt(2), free, notAt(3)] },
    { all: mornings, given: [S('If Euclid has eaten the fish, he sleeps.', 'Nếu Euclid đã ăn con cá thì nó ngủ.', (x) => imp(x.f, x.z)), S('If Euclid sleeps, the stove is lit.', 'Nếu Euclid ngủ thì lò sưởi đỏ lửa.', (x) => imp(x.z, x.w)), S('If the stove is lit, there is smoke.', 'Nếu lò sưởi đỏ lửa thì có khói.', (x) => imp(x.w, x.k)), S('There is no smoke.', 'Không có khói.', (x) => !x.k)],
      goal: S('Euclid has not eaten the fish.', 'Euclid chưa ăn con cá.', (x) => !x.f), more: [S('Euclid sleeps.', 'Euclid ngủ.', (x) => x.z), S('The stove is not lit.', 'Lò sưởi không đỏ lửa.', (x) => !x.w), S('Euclid does not sleep.', 'Euclid không ngủ.', (x) => !x.z)] }];
  // the clerk says yes if two lines on the paper are enough for the new one
  const holds = (paper, c, all) => paper.some(a => paper.some(b => all.every(x => imp(a.f(x) && b.f(x), c.f(x)))));
  function can(j) { const p = [...j.given]; let was = 0; while (was !== p.length) { was = p.length; for (const c of [...j.more, j.goal]) if (!p.includes(c) && holds(p, c, j.all)) p.push(c); } return p.includes(j.goal); }
  let job = 0, paper = [...jobs[0].given], word = '', noes = 0, note = '', done = false;
  const start = () => { paper = [...jobs[job].given]; word = ''; noes = 0; note = ''; done = false; };
  const head = el('p', { class: 'say' }), want = el('p', { class: 'say' }), list = el('div', {}), clerk = el('p', { class: 'say', 'aria-live': 'polite' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), cards = el('div', { class: 'row' });
  want.style.cssText = `font-weight:bold;background:#e8dcc0;color:${INK};border:2px solid ${INK};border-radius:4px;padding:.5em .7em;text-align:center`;
  clerk.style.cssText = 'font-weight:bold;font-size:1.5em;text-align:center;min-height:1.4em;margin:.3em 0';
  const never = el('button', { type: 'button', onclick: () => { if (can(jobs[job])) note = L('Somebody can. Keep writing.', 'Có người viết được đấy. Viết tiếp đi.'); else { done = true; note = L('Right. The lines at the top fit a night with platform 1 and also a night with another platform. No clerk can say yes to that.', 'Đúng vậy. Những dòng ở trên hợp với một đêm tàu ở sân số 1, và cũng hợp với một đêm tàu ở sân khác. Không ai nói "Có" cho tờ này được.'); } word = ''; draw(); } }, L('Nobody can write this paper', 'Không ai viết được tờ này'));
  const next = el('button', { type: 'button', onclick: () => { job = (job + 1) % jobs.length; start(); draw(); } }, '');
  function hand(c) {
    const ok = holds(paper, c, jobs[job].all); word = ok ? L('Yes.', 'Có.') : L('No.', 'Không.'); note = '';
    if (ok) paper.push(c); else noes += 1;
    if (ok && c === jobs[job].goal) { done = true; note = L(`Stamped. Your own lines: ${paper.length - jobs[job].given.length}. Times the clerk said no: ${noes}.`, `Đã đóng dấu. Số dòng bạn tự viết: ${paper.length - jobs[job].given.length}. Số lần nghe "Không": ${noes}.`); }
    draw();
  }
  function draw() {
    const j = jobs[job]; head.textContent = `${L('Paper', 'Tờ giấy')} ${job + 1}/${jobs.length}`; want.textContent = `${L('Wanted:', 'Cần đi đến:')} ${j.goal.say}`;
    list.replaceChildren(...paper.map((c, i) => { const mine = i >= j.given.length, m = el('div', {}, `${i + 1}. ${c.say}`); m.style.cssText = `border-left:5px solid ${mine ? GREEN : '#8b8f94'};padding:.2em .6em;margin:.25em 0;font-size:.9em;line-height:1.35;background:#fffdf7;color:${INK};${mine ? 'font-weight:bold' : ''}`; return m; }));
    clerk.textContent = word; clerk.style.color = word === L('No.', 'Không.') ? RED : GREEN;
    say.textContent = note || (word ? '' : L('Which line comes next?', 'Dòng tiếp theo là dòng nào?')); say.style.display = say.textContent ? '' : 'none';
    cards.replaceChildren(...[...j.more, j.goal].filter(c => !paper.includes(c)).map(c => el('button', { type: 'button', onclick: () => hand(c) }, c.say))); cards.style.display = done ? 'none' : '';
    never.style.display = done ? 'none' : ''; next.style.display = done ? '' : 'none';
    next.textContent = job === jobs.length - 1 ? L('Back to the first paper', 'Lại từ tờ đầu tiên') : L('The next paper', 'Tờ tiếp theo');
  }
  box.append(head, want, list, clerk, say, cards, el('div', { class: 'row' }, never, next)); draw();
});
