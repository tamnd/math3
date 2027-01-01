// The line of flags: take some flags down, guess which way is shorter, and look at both ways.
Tales.start('flag-line', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RUST = '#b4532a', BLUE = '#1f5fa8', TINT = ['#f0b3a8', '#f7dd86', '#b9d3ea'];
  const words = vi ? ['', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'] : ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const upper = s => s[0].toUpperCase() + s.slice(1), X = n => 64 + 64 * (n - 1);
  let gone = 2, guess = '';
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Dây cờ ghi số từ 1 đến 9' : 'A line of flags with the numbers 1 to 9' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const press = (word, act) => el('button', { type: 'button', onclick: act }, word);
  const fewer = press(vi ? 'Bớt một lá' : 'One flag fewer', () => { gone = Math.max(1, gone - 1); guess = ''; draw(); });
  const more = press(vi ? 'Thêm một lá' : 'One flag more', () => { gone = Math.min(8, gone + 1); guess = ''; draw(); });
  const ends = [['back', vi ? 'Đếm lùi' : 'Count back'], ['flags', vi ? 'Đếm cờ còn treo' : 'Count the flags']].map(([key, word]) => ({ key, button: press(word, () => { guess = key; draw(); }) }));
  function row(y, away, said, colour) {
    const kids = [el('line', { x1: 14, y1: y, x2: 626, y2: y, stroke: '#7a5a2c', 'stroke-width': 4 })];
    for (let n = 1; n <= 9; n++) {
      const d = `M${X(n) - 23} ${y} H${X(n) + 23} V${y + 66} L${X(n)} ${y + 54} L${X(n) - 23} ${y + 66} Z`;
      if (away(n)) { kids.push(el('path', { d, fill: 'none', stroke: '#8a8a8a', 'stroke-width': 2, 'stroke-dasharray': '5 5' })); continue; }
      kids.push(el('path', { d, fill: TINT[n % 3], stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }),
        el('text', { x: X(n), y: y + 42, 'font-size': 34, 'font-weight': 700, 'text-anchor': 'middle', fill: INK }, String(n)),
        el('rect', { x: X(n) - 4, y: y - 9, width: 8, height: 18, rx: 2, fill: '#c79a2b', stroke: INK, 'stroke-width': 1.5 }));
    }
    said.forEach(([n, word]) => kids.push(el('text', { x: X(n), y: y + 104, 'font-size': 34, 'font-weight': 700, 'text-anchor': 'middle', fill: colour }, String(word))));
    return kids;
  }
  function draw() {
    const left = 9 - gone, back = [], count = [], off = n => n <= gone;
    for (let n = 1; n <= gone; n++) back.push([n, 9 - n]);
    for (let n = gone + 1; n <= 9; n++) count.push([n, n - gone]);
    svg.replaceChildren(...(guess ? [...row(24, off, back, RUST), ...row(196, off, count, BLUE)] : row(110, off, [], INK)));
    fewer.disabled = gone === 1; more.disabled = gone === 8;
    ends.forEach(e => e.button.setAttribute('aria-pressed', e.key === guess));
    const list = a => a.map(pair => words[pair[1]]).join(', '), short = ends[gone < left ? 0 : 1].button.textContent;
    const w = n => vi ? `${upper(words[n])} số.` : `${upper(words[n])} ${n === 1 ? 'number' : 'numbers'}.`;
    if (!guess) { say.textContent = vi ? `Lúc đầu có chín lá. Mất ${words[gone]} lá rồi. Em đoán xem: đường nào ngắn hơn?` : `There were nine flags, and ${words[gone]} ${gone === 1 ? 'is' : 'are'} gone. Guess: which way is shorter?`; return; }
    say.textContent = vi
      ? `Đếm lùi: ${list(back)}. ${w(gone)} Đếm cờ còn treo: ${list(count)}. ${w(left)} Đường ngắn hơn là: ${short}. Đường nào cũng dẫn tới ${words[left]}.`
      : `Count back: ${list(back)}. ${w(gone)} Count the flags: ${list(count)}. ${w(left)} The shorter way is: ${short}. Both ways end at ${words[left]}.`;
  }
  box.append(svg, say, el('div', { class: 'row' }, fewer, more), el('div', { class: 'row' }, ...ends.map(e => e.button)));
  draw();
});
