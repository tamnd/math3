Tales.start('chain-breaker', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#b4432f', GREEN = '#3f8f5b', yes = [true, false];
  const L = (en, v) => vi ? v : en, up = (s) => s[0].toUpperCase() + s.slice(1), imp = (p, q) => !(p && !q);
  // a night: t = platform, s = points stuck, l = lamp burns, w = stove lit (warm), n = wind from the north
  const signs = [
    [L('If the train leaves from platform 1, the stove there is lit.', 'Nếu tàu chạy từ sân ga số 1 thì lò sưởi ở đó đỏ lửa.'), (x) => imp(x.t === 1, x.w)],
    [L('If the points are stuck, the red lamp burns.', 'Nếu ghi bị kẹt thì đèn đỏ sáng.'), (x) => imp(x.s, x.l)],
    [L('The train leaves from platform 2, or the points are stuck.', 'Tàu chạy từ sân ga số 2, hoặc ghi bị kẹt.'), (x) => x.t === 2 || x.s],
    [L('If the wind blows from the north, the train does not leave from platform 3.', 'Nếu gió thổi từ phía bắc thì tàu không chạy từ sân ga số 3.'), (x) => imp(x.n, x.t !== 3)]];
  const stove = L('the stove is lit', 'lò sưởi đỏ lửa'), from = (k) => L(`the train leaves from platform ${k}`, `tàu chạy từ sân ga số ${k}`);
  const chains = [
    [stove, (x) => x.w, from(1), (x) => x.t === 1],
    [L('the wind does not blow from the north', 'gió không thổi từ phía bắc'), (x) => !x.n, from(3), (x) => x.t === 3],
    [L('the stove is not lit', 'lò sưởi không đỏ lửa'), (x) => !x.w, L('the train does not leave from platform 1', 'tàu không chạy từ sân ga số 1'), (x) => x.t !== 1],
    [L('the red lamp burns', 'đèn đỏ sáng'), (x) => x.l, L('the points are stuck', 'ghi bị kẹt'), (x) => x.s],
    [L('the red lamp does not burn', 'đèn đỏ không sáng'), (x) => !x.l, from(2), (x) => x.t === 2]];
  const all = [1, 2, 3].flatMap(t => yes.flatMap(s => yes.flatMap(l => yes.flatMap(w => yes.map(n => ({ t, s, l, w, n }))))));
  const broken = (x, c) => c[1](x) && !c[3](x) && signs.every(z => z[1](x));
  let job = 0, night = { t: 1, s: true, l: true, w: true, n: true }, claim = false;
  const head = el('p', { class: 'say' }), plate = el('p', { class: 'say' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('div', {});
  plate.style.cssText = `font-weight:bold;background:#e8dcc0;color:${INK};border:2px solid ${INK};border-radius:4px;padding:.5em .7em;text-align:center`;
  const press = (f) => el('button', { type: 'button', onclick: () => { claim = false; f(); draw(); } }, '');
  const bT = press(() => { night.t = night.t % 3 + 1; }), flips = ['s', 'l', 'w', 'n'].map(k => press(() => { night[k] = !night[k]; }));
  const holds = el('button', { type: 'button', onclick: () => { claim = true; draw(); } }, L('It holds', 'Xích này bền'));
  const next = el('button', { type: 'button', onclick: () => { job = (job + 1) % chains.length; claim = false; night = { t: 1, s: true, l: true, w: true, n: true }; draw(); } }, '');
  const row = (ok, words, strong) => { const m = el('div', {}, `${ok ? '✓' : '✗'} ${words}`); m.style.cssText = `border-left:5px solid ${ok ? GREEN : RED};padding:.2em .6em;margin:.25em 0;font-size:.9em;line-height:1.35;background:#fffdf7;color:${INK};${strong ? 'font-weight:bold' : ''}`; return m; };
  function draw() {
    const c = chains[job], ways = all.filter(x => broken(x, c)).length, won = broken(night, c), done = won || (claim && !ways);
    head.textContent = `${L('Chain', 'Dây xích')} ${job + 1}/${chains.length}`;
    plate.textContent = `${up(c[0])}. ${L('So', 'Vậy')} ${c[2]}.`;
    bT.textContent = L(`Train: platform ${night.t}`, `Tàu: sân ga số ${night.t}`);
    const names = [[L('Points: stuck', 'Ghi: bị kẹt'), L('Points: free', 'Ghi: không kẹt')], [L('Lamp: burns', 'Đèn: sáng'), L('Lamp: dark', 'Đèn: tắt')], [L('Stove: lit', 'Lò sưởi: đỏ lửa'), L('Stove: cold', 'Lò sưởi: nguội')], [L('Wind: north', 'Gió: bắc'), L('Wind: west', 'Gió: tây')]];
    flips.forEach((b, i) => { b.textContent = names[i][night['slwn'[i]] ? 0 : 1]; });
    const fact = c[1](night), end = c[3](night);
    list.replaceChildren(...signs.map(z => row(z[1](night), z[0])), row(fact, `${L('The fact', 'Điều đã biết')}: ${c[0]}`, true), row(end, `${L('The end', 'Kết luận')}: ${c[2]}`, true));
    if (won) say.textContent = L('Broken. All the signs are true, the fact is true, and the end is false. One such night is enough.', 'Đứt rồi. Mọi tấm biển đều đúng, điều đã biết cũng đúng, mà kết luận thì sai. Một đêm như thế là đủ.') + L(` Of 48 nights, ${ways} do it.`, ` Trong 48 đêm có ${ways} đêm làm được.`);
    else if (claim) say.textContent = ways ? L('It does not hold. There is a night that breaks it. Keep looking.', 'Không bền đâu. Có một đêm làm nó đứt. Hãy tìm tiếp.') : L('It holds. The play has tried all 48 nights, and none of them breaks it.', 'Đúng, xích này bền. Trò chơi đã thử cả 48 đêm và không đêm nào làm nó đứt.');
    else say.textContent = L('Needed: a tick at the four signs and at the fact, and a cross at the end.', 'Cần có: dấu ✓ ở bốn tấm biển và ở điều đã biết, dấu ✗ ở kết luận.');
    holds.style.display = done ? 'none' : ''; next.style.display = done ? '' : 'none';
    next.textContent = job === chains.length - 1 ? L('Back to the first chain', 'Lại từ dây đầu tiên') : L('The next chain', 'Dây tiếp theo');
  }
  box.append(head, plate, el('div', { class: 'row' }, bT, ...flips), list, say, el('div', { class: 'row' }, holds, next)); draw();
});
