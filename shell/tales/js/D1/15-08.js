Tales.start('three-cupboards', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', SAND = '#f4f0e4', ORANGE = '#c2410c', GOLD = '#c79a2b';
  let wind = false, medal = 0, mine = -1, open = -1, end = false, last = false, stay = 0;
  const guess = [null, null], tally = [[[0, 0], [0, 0]], [[0, 0], [0, 0]]];  // tally[game][stay or change] = [found, rounds]
  const pick = n => Math.floor(Math.random() * n), game = () => +wind;
  const svg = el('svg', { viewBox: '0 0 460 230', role: 'img', 'aria-label': vi ? 'Ba cái tủ, có thể mở' : 'Three cupboards that can be opened' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), count = el('p', {});
  const button = (label, f, name) => el('button', { type: 'button', onclick: f, 'aria-label': name || label }, label);
  const row = (...kids) => el('div', { class: 'row' }, ...kids);
  const answers = vi ? ['giữ thì hơn', 'đổi thì hơn', 'như nhau cả'] : ['staying is better', 'changing is better', 'it is all the same'];
  const games = (vi ? ['Bác giữ trạm mở', 'Gió mở'] : ['The keeper opens', 'The wind opens']).map((name, i) => button(name, () => { wind = !!i; fresh(); show(ask()); }));
  const guesses = answers.map((name, i) => button(name, () => { guess[game()] = i; fresh(); show(ask()); }));
  const names = [0, 1, 2].map(i => button(vi ? `Tủ ${i + 1}` : `Cupboard ${i + 1}`, () => name(i)));
  const keep = button(vi ? 'Giữ' : 'Stay', () => finish(0)), change = button(vi ? 'Đổi' : 'Change', () => finish(1));
  const next = button(vi ? 'Ván mới' : 'New round', () => { fresh(); show(ask()); });
  const many = [0, 1].map(c => button(vi ? `100 ván, luôn ${c ? 'đổi' : 'giữ'}` : `100 rounds, always ${c ? 'change' : 'stay'}`, () => hundred(c)));
  const guessRow = row(el('span', {}, vi ? 'Bạn đoán:' : 'Your guess:'), ...guesses), nameRow = row(...names), endRow = row(keep, change, next), manyRow = row(...many);

  function fresh() { medal = pick(3); mine = open = -1; end = last = false; }
  function opened(m, me) {  // the keeper avoids the medal, the wind avoids nothing
    const others = [0, 1, 2].filter(i => i !== me && (wind || i !== m));
    return others[pick(others.length)];
  }
  function ask() {
    if (guess[game()] === null) return wind ? (vi ? 'Gió thổi bật một trong hai tủ kia mà không biết huy chương ở đâu, và tủ ấy rỗng. Bạn nên làm gì? Hãy đoán trước đã.' : 'The wind blows open one of the other two and knows nothing, and that one is empty. What should you do? Guess first.')
      : (vi ? 'Bác giữ trạm biết huy chương ở đâu, và luôn mở một tủ rỗng trong hai tủ kia. Bạn nên làm gì? Hãy đoán trước đã.' : 'The keeper knows where the medal is and always opens an empty one of the other two. What should you do? Guess first.');
    return vi ? `Bạn đoán: ${answers[guess[game()]]}. Bây giờ hãy chỉ một tủ.` : `Your guess: ${answers[guess[game()]]}. Now name a cupboard.`;
  }
  function name(i) {
    if (mine >= 0) return;
    mine = i; open = opened(medal, i);
    const who = wind ? (vi ? 'Gió' : 'The wind') : (vi ? 'Bác giữ trạm' : 'The keeper');
    if (open === medal) { end = true; show(vi ? `${who} mở tủ ${open + 1}, và huy chương nằm trong đó. Ván này không tính, vì ta chỉ hỏi về những ván tủ mở ra rỗng.` : `${who} opens cupboard ${open + 1}, and there is the medal. This round does not count, because we ask only about rounds with an empty one.`); return; }
    show(vi ? `Bạn chỉ tủ ${i + 1}. ${who} mở tủ ${open + 1}: rỗng. Giữ hay đổi?` : `You named cupboard ${i + 1}. ${who} opens cupboard ${open + 1}: empty. Stay or change?`);
  }
  function finish(c) {
    const at = c ? 3 - mine - open : mine, found = at === medal; stay = at; end = last = true;
    const t = tally[game()][c]; t[1]++; if (found) t[0]++;
    show(vi ? `Bạn ${c ? 'đổi sang' : 'giữ'} tủ ${at + 1}. ${found ? 'Huy chương ở đó!' : `Tủ rỗng. Huy chương ở tủ ${medal + 1}.`} Một ván thì chưa nói lên điều gì.` : `You ${c ? 'change to' : 'stay with'} cupboard ${at + 1}. ${found ? 'There is the medal!' : `It is empty. The medal was in cupboard ${medal + 1}.`} One round says nothing yet.`);
  }
  function hundred(c) {
    let n = 0, found = 0;
    while (n < 100) { const m = pick(3), me = pick(3), o = opened(m, me); if (o === m) continue; n++; if ((c ? 3 - me - o : me) === m) found++; }
    const t = tally[game()][c]; t[0] += found; t[1] += 100; fresh();
    show(vi ? `Trong 100 ván luôn ${c ? 'đổi' : 'giữ'}, tìm được huy chương ${found} lần. Đó là ước lượng. Muốn biết chính xác, hãy kê mọi trường hợp kèm trọng lượng.` : `In 100 rounds of always ${c ? 'changing' : 'staying'} the medal was found ${found} times. That is an estimate. For the exact chance, list all cases with their weights.`);
  }
  function show(words) {
    const kids = [el('rect', { width: 460, height: 230, fill: '#fffdf7' })];
    [0, 1, 2].forEach(i => {
      const x = 40 + i * 140, empty = i === open || (last && i === stay) || (end && i === medal);
      kids.push(el('rect', { x, y: 40, width: 100, height: 150, fill: SAND, stroke: i === mine ? ORANGE : INK, 'stroke-width': i === mine ? 5 : 2 }));
      kids.push(el('rect', { x: x + 9, y: 49, width: 82, height: 132, fill: empty ? '#fff' : SAND, stroke: INK, 'stroke-width': 1.5 }));
      if (empty) kids.push(el('line', { x1: x + 9, x2: x + 91, y1: 140, y2: 140, stroke: INK, 'stroke-width': 1.5 }));
      else kids.push(el('circle', { cx: x + 80, cy: 118, r: 4, fill: INK }));
      if (empty && i === medal) kids.push(el('circle', { cx: x + 50, cy: 119, r: 20, fill: GOLD, stroke: INK, 'stroke-width': 1.5 }));
      kids.push(el('text', { x: x + 50, y: 28, 'text-anchor': 'middle', 'font-size': 18, fill: INK }, String(i + 1)));
      if (i === mine) kids.push(el('text', { x: x + 50, y: 216, 'text-anchor': 'middle', 'font-size': 16, fill: INK }, vi ? 'bạn chỉ' : 'your choice'));
    });
    svg.replaceChildren(...kids);
    say.textContent = words;
    const ready = guess[game()] !== null, [s, c] = tally[game()];
    games.forEach((b, i) => b.setAttribute('aria-pressed', String(i === game())));
    guesses.forEach((b, i) => b.setAttribute('aria-pressed', String(i === guess[game()])));
    names.forEach(b => { b.disabled = !ready || mine >= 0; });
    keep.disabled = change.disabled = mine < 0 || end; next.disabled = !end; many.forEach(b => { b.disabled = !ready; });
    [...names, keep, change, next, ...many].forEach(b => { b.style.opacity = b.disabled ? .4 : 1; });
    count.textContent = vi ? `Đến giờ, trong trò này: giữ thì tìm được ${s[0]} trên ${s[1]} ván, đổi thì ${c[0]} trên ${c[1]} ván.` : `So far in this game: staying found it in ${s[0]} of ${s[1]} rounds, changing in ${c[0]} of ${c[1]}.`;
  }
  box.append(row(...games), svg, say, guessRow, nameRow, endRow, manyRow, count); fresh(); show(ask());
});
