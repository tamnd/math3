Tales.start('cup-and-saucer', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  // a sheet is a number of four bits: 1 wet, 2 torn, 4 feet, 8 pecked
  const WORDS = vi ? ['ướt', 'rách', 'chân', 'mổ'] : ['wet', 'torn', 'feet', 'pecked'], COLORS = ['#5b9bc8', '#c2410c', '#7a5a3c', '#c79a2b'];
  const SIGN = ['M0 -8 C4 -2 6 1 6 3 A6 6 0 0 1 -6 3 C-6 1 -4 -2 0 -8 Z', 'M-7 -7 H7 V7 H4 L1.5 1 L-1 7 L-3.5 2 L-5 7 H-7 Z', 'M0 7 V-7 M0 2 L-6 -4 M0 2 L6 -4', 'M-6 -6 L8 0 L-6 6 Z'];
  const size = j => WORDS.filter((_, i) => j >> i & 1).length, name = j => WORDS.filter((_, i) => j >> i & 1).join(', ');
  const ROUNDS = [{ m: 3, stay: 0 }, { m: 4, stay: 0 }, { m: 4, stay: 14 }];
  let turn = 0, left = [], pick = 0, steps = [];
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), wall = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(5.4em,1fr));gap:6px' });
  const gives = j => size(j) % 2 === 1, one = (a, b) => size(a ^ b) === 1;
  function sheet(j) {
    const here = left.includes(j), b = el('button', { type: 'button', 'aria-pressed': String(pick === j), 'aria-label': `${name(j)}, ${gives(j) ? (vi ? 'thêm' : 'gives') : (vi ? 'bớt' : 'takes')}`, onclick: () => tap(j) });
    b.style.cssText = `padding:4px 2px;min-height:4.6em;line-height:1.15;font-size:.82em;background:${pick === j ? '#ffe58a' : '#fffdf7'};visibility:${here ? 'visible' : 'hidden'};border-width:${pick === j ? 3 : 1.5}px`;
    const dots = el('svg', { viewBox: '0 0 84 20', width: 78, height: 18, 'aria-hidden': 'true' }), on = COLORS.map((_, i) => i).filter(i => j >> i & 1);
    on.forEach((i, k) => dots.append(el('path', { transform: `translate(${42 + (k - (on.length - 1) / 2) * 20} 10)`, d: SIGN[i], fill: i === 2 ? 'none' : COLORS[i], stroke: i === 2 ? COLORS[i] : 'none', 'stroke-width': 2.6, 'stroke-linecap': 'round' })));
    b.append(dots, el('div', {}, name(j)), el('strong', { style: `color:${gives(j) ? '#4d7c5a' : '#c2410c'}` }, gives(j) ? '+1' : '−1'));
    return b;
  }
  function draw() {
    const all = Array.from({ length: 2 ** ROUNDS[turn].m - 1 }, (_, i) => i + 1).sort((a, b) => size(a) - size(b) || a - b);
    wall.replaceChildren(...all.map(sheet));
    back.disabled = !steps.length;
    next.style.display = done() && turn < ROUNDS.length - 1 ? '' : 'none';
  }
  const done = () => left.length === 1 && (!ROUNDS[turn].stay || left[0] === ROUNDS[turn].stay);
  const stuck = () => !left.some(a => left.some(b => one(a, b)));
  function tap(j) {
    if (done()) return;
    if (!pick) { pick = j; say.textContent = vi ? `Bạn chọn “${name(j)}”. Bây giờ chọn tờ đi đôi với nó.` : `You have “${name(j)}”. Now choose the sheet that goes with it.`; }
    else if (pick === j) { pick = 0; say.textContent = task(); }
    else if (!one(pick, j)) {
      say.textContent = gives(pick) === gives(j)
        ? (vi ? 'Hai tờ này cùng thêm hoặc cùng bớt, nên không triệt tiêu nhau.' : 'These two both give or both take, so they do not cancel.')
        : (vi ? 'Một tờ thêm, một tờ bớt, nhưng chúng khác nhau nhiều hơn một kiểu hư.' : 'One gives and one takes, but they differ in more than one damage.');
      pick = 0;
    } else {
      steps.push([pick, j]); left = left.filter(x => x !== pick && x !== j); pick = 0;
      if (done()) say.textContent = (vi ? `Còn lại “${name(left[0])}”, một tờ thêm. ` : `“${name(left[0])}” is left, and it gives. `) + (turn === 0 ? (vi ? 'Ba kiểu hư: ba đôi và một tờ lẻ.' : 'Three damages: three pairs and one sheet alone.') : turn === 1 ? (vi ? 'Bốn kiểu hư: bảy đôi và một tờ lẻ.' : 'Four damages: seven pairs and one sheet alone.') : (vi ? 'Đúng tờ đã định. Tờ thêm nào cũng để lại được, tờ bớt thì không bao giờ.' : 'That is the right one. Any sheet that gives can be left, and one that takes never can.'));
      else if (left.length === 1) say.textContent = vi ? `Còn lại “${name(left[0])}”, nhưng tờ phải để lại là “${name(ROUNDS[turn].stay)}”. Hãy lùi vài bước.` : `“${name(left[0])}” is left, but it should be “${name(ROUNDS[turn].stay)}”. Go back some steps.`;
      else if (stuck()) say.textContent = vi ? `Còn ${left.length} tờ, và không tờ nào đi đôi với tờ nào. Hãy lùi vài bước, hoặc nhớ cách của Oliver.` : `${left.length} sheets are left, and no two of them go together. Go back some steps, or think of Oliver’s way.`;
      else say.textContent = vi ? `Thêm một rồi bớt một: thành chẳng có gì. Còn ${left.length} tờ.` : `One gives, one takes: together nothing. ${left.length} sheets are left.`;
    }
    draw();
  }
  const task = () => { const { m, stay } = ROUNDS[turn];
    return stay ? (vi ? `Lại mười lăm tờ. Lần này tờ để lại phải là “${name(stay)}”.` : `Fifteen sheets again. This time the sheet that is left must be “${name(stay)}”.`)
      : (vi ? `Lá thư có tên trong ${2 ** m - 1} danh sách. Hãy chạm vào hai tờ chỉ khác nhau một kiểu hư.` : `The letter is on ${2 ** m - 1} lists. Tap two sheets that differ in one damage only.`); };
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const start = () => { left = Array.from({ length: 2 ** ROUNDS[turn].m - 1 }, (_, i) => i + 1); pick = 0; steps = []; say.textContent = task(); draw(); };
  const next = button(vi ? 'Lượt tiếp theo' : 'The next round', () => { turn += 1; start(); });
  const back = button(vi ? 'Lùi một bước' : 'One step back', () => { left.push(...steps.pop()); pick = 0; say.textContent = task(); draw(); });
  box.append(wall, say, el('div', { class: 'row' }, next, back, button(vi ? 'Làm lại từ đầu' : 'Start again', () => { turn = 0; start(); })));
  start();
});
