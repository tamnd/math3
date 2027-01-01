// Even nests: move eggs from nest to nest until there is the same number in each. Then choose the short line that belongs to it.
Tales.start('move-eggs', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', DARK = '#8a6238', RUST = '#c2410c';
  const ROUNDS = [[2, 4], [1, 5, 3], [0, 4, 2], [4, 0, 1, 3], [7, 1, 4, 4], [3, 5, 6, 2, 4], [0, 10, 0, 0, 0]];     // the same as in sums.py
  // where the eggs lie in a nest: rows of at most four, the last row below
  const ROWS = [[], [1], [2], [3], [2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [2, 3, 4], [3, 3, 4], [3, 4, 4], [4, 4, 4]];
  let round = 0, nests = [], guess = 0, from = -1, moved = 0, line = '', right = false;
  const all = () => nests.reduce((a, b) => a + b, 0), each = () => all() / nests.length;
  const even = () => from < 0 && nests.every(n => n === nests[0]);
  const eggs = n => vi ? `${n} quả trứng` : n === 1 ? '1 egg' : `${n} eggs`;
  const list = () => nests.join(', ');
  const svg = el('svg', { viewBox: '0 0 700 250', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const guesses = el('div', { class: 'row' }), places = el('div', { class: 'row' }), lines = el('div', { class: 'row' }), more = el('div', { class: 'row' });

  const egg = (x, y, k = 1) => el('path', { transform: `translate(${x} ${y}) scale(${k})`, d: 'M0 -13 C6 -13 10 -3 10 3 C10 9 6 13 0 13 C-6 13 -10 9 -10 3 C-10 -3 -6 -13 0 -13 Z', fill: '#fbf3e2', stroke: INK, 'stroke-width': 1.8 });
  function nest(i) {
    const wide = 700 / nests.length, x = wide * (i + .5), g = el('g', { transform: `translate(${x} 166)` }), straw = [];
    for (let j = 0; j < 30; j++) {
      const a = j * Math.PI / 15, b = a + .3;
      straw.push(el('line', { x1: 58 * Math.cos(a), y1: 46 * Math.sin(a), x2: 66 * Math.cos(b), y2: 54 * Math.sin(b), stroke: j % 2 ? '#8d6f26' : '#f1dc97', 'stroke-width': 3.4, 'stroke-linecap': 'round' }));
    }
    g.append(el('ellipse', { rx: 65, ry: 53, fill: '#dcb84e', stroke: i === from ? RUST : DARK, 'stroke-width': i === from ? 6 : 2.5 }), ...straw, el('ellipse', { rx: 52, ry: 40, fill: '#5f4718', stroke: DARK, 'stroke-width': 2 }));
    const rows = ROWS[nests[i]], high = rows.length > 2 ? 24 : 27;
    rows.forEach((n, r) => { for (let c = 0; c < n; c++) g.append(egg((c - (n - 1) / 2) * 22, (r - (rows.length - 1) / 2) * high, rows.length > 2 ? .85 : 1)); });
    g.append(el('text', { y: 78, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: INK }, String(i + 1)));
    return g;
  }
  function draw() {
    const kids = [el('rect', { width: 700, height: 250, fill: '#cfe2e3' }), ...nests.map((_, i) => nest(i))];
    if (from >= 0) kids.push(egg(700 / nests.length * (from + .5), 74, 1.5));
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', vi ? `${nests.length} cái ổ. Số trứng trong từng ổ: ${list()}.${from >= 0 ? ' Một quả đang được nhấc lên.' : ''}` : `${nests.length} nests. The eggs in them: ${list()}.${from >= 0 ? ' One egg is in the air.' : ''}`);
  }
  const button = (text, label, f, off = false) => { const b = el('button', { type: 'button', 'aria-label': label, onclick: f }, text); b.disabled = off; return b; };
  // the three short lines: the right one, one with a plus, and one with a nest too many. The Vietnamese edition writes the size of the group first
  const choices = () => {
    const n = nests.length, e = each(), a = [
      { text: vi ? `${e} × ${n}` : `${n} × ${e}`, sort: 'right' }, { text: vi ? `${e} + ${n}` : `${n} + ${e}`, sort: 'plus' }, { text: vi ? `${e} × ${n + 1}` : `${n + 1} × ${e}`, sort: 'more' }];
    return [a[round % 3], a[(round + 1) % 3], a[(round + 2) % 3]];
  };
  function press(i) {
    if (from < 0) { if (!nests[i]) return; from = i; nests[i]--; }
    else { nests[i]++; if (i !== from) moved++; from = -1; }
    show();
  }
  function pick(c) {
    const n = nests.length, e = each();
    right = c.sort === 'right';
    if (right) line = vi ? `Đúng: ${nests.join(' + ')} = ${e} × ${n} = ${n * e}. Có ${n} ổ, mỗi ổ ${eggs(e)}.` : `Yes: ${nests.join(' + ')} = ${n} × ${e} = ${n * e}. There are ${n} nests with ${eggs(e)} in each.`;
    else if (c.sort === 'plus') line = vi ? `${e} + ${n} = ${n + e}. Em đếm trứng xem: có phải ${n + e} quả không? Chọn lại nhé.` : `${n} + ${e} is ${n + e}. Count the eggs: are there ${n + e}? Choose again.`;
    else line = vi ? `${e} × ${n + 1} là ${n + 1} ổ, mỗi ổ ${eggs(e)}. Em đếm số ổ xem. Chọn lại nhé.` : `${n + 1} × ${e} is ${n + 1} nests with ${eggs(e)} in each. Count the nests. Choose again.`;
    show();
  }
  function tell() {
    if (!guess) say.textContent = vi ? `Trong các ổ có ${list()} quả. Em chuyển trứng cho đến khi ổ nào cũng như nhau. Lúc ấy mỗi ổ có mấy quả? Em đoán trước đi.` : `The nests have ${nests.slice(0, -1).join(', ')} and ${nests[nests.length - 1]} eggs. Move eggs until it is the same in each. How many will lie in each nest then? Guess first.`;
    else if (from >= 0) say.textContent = vi ? `Em đang cầm một quả của ổ ${from + 1}. Đặt vào ổ nào?` : `You have taken an egg out of nest ${from + 1}. Into which nest does it go?`;
    else if (!even()) say.textContent = vi ? `Bây giờ các ổ có: ${list()}. Ổ nào cũng như nhau chưa? Em bấm vào ổ muốn lấy bớt một quả.` : `The nests have ${nests.slice(0, -1).join(', ')} and ${nests[nests.length - 1]}. Is it the same in each? Press the nest that gives an egg away.`;
    else if (!line) say.textContent = (vi ? `Ổ nào cũng như nhau: mỗi ổ ${eggs(each())}. Em đã đoán ${guess}. Số lần chuyển: ${moved}. ` : `It is the same in each: ${eggs(each())}. Your guess was ${guess}. Eggs moved: ${moved}. `) + (vi ? 'Phép tính nào đúng với các ổ này?' : 'Which short line belongs to these nests?');
    else say.textContent = line;
  }
  function start(k) { round = k; nests = [...ROUNDS[k]]; guess = 0; from = -1; moved = 0; line = ''; right = false; show(); }
  function show() {
    const had = box.contains(document.activeElement) ? document.activeElement.getAttribute('data-k') : null;
    const key = (b, k) => { b.setAttribute('data-k', k); return b; };
    guesses.replaceChildren(...(guess ? [] : [1, 2, 3, 4, 5].map(n => key(button(String(n), vi ? `Em đoán mỗi ổ có ${eggs(n)}` : `I guess ${eggs(n)} in each nest`, () => { guess = n; show(); }), `g${n}`))));
    places.replaceChildren(...(guess && !even() ? nests.map((n, i) => key(button(vi ? `Ổ ${i + 1}` : `Nest ${i + 1}`,
      from < 0 ? (vi ? `Lấy một quả ở ổ ${i + 1}, trong ổ có ${eggs(n)}` : `Take an egg out of nest ${i + 1}, which has ${eggs(n)}`) : (vi ? `Đặt quả trứng vào ổ ${i + 1}, trong ổ có ${eggs(n)}` : `Put the egg into nest ${i + 1}, which has ${eggs(n)}`),
      () => press(i), from < 0 ? !n : n > 11), `n${i}`)) : []));
    lines.replaceChildren(...(guess && even() && !right ? choices().map(c => key(button(c.text, vi ? c.text.replace('×', 'nhân').replace('+', 'cộng') : c.text.replace('×', 'times').replace('+', 'plus'), () => pick(c)), c.sort)) : []));
    more.replaceChildren(key(button(vi ? 'Làm lại' : 'Once more', vi ? 'Làm lại lượt này từ đầu' : 'Begin this round once more', () => start(round)), 'again'),
      key(button(vi ? 'Ổ khác' : 'Other nests', vi ? 'Sang lượt tiếp theo, với những ổ khác' : 'Go to the next round with other nests', () => start((round + 1) % ROUNDS.length)), 'next'));
    draw(); tell();
    if (had) (box.querySelector(`[data-k="${had}"]:not([disabled])`) || places.firstChild || lines.firstChild || more.lastChild).focus({ preventScroll: true });
  }
  box.append(svg, say, guesses, places, lines, more);
  start(3);
});
