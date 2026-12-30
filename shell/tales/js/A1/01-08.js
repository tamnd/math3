Tales.start('attic-lamps', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 268, NIGHT = '#26304a';
  const lamps = { r: [1, 0, 0], g: [0, 1, 0], y: [1, 1, 0], b: [0, 0, 1] };
  const name = vi ? { r: 'đỏ', g: 'xanh lá', y: 'vàng', b: 'xanh lam' } : { r: 'red', g: 'green', y: 'yellow', b: 'blue' };
  const cards = [
    { title: vi ? 'Cam' : 'Orange', goal: [6, 2, 0], bench: 'rgy', start: { r: 2, g: 2 }, ask: vi ? 'Thẻ màu cam.' : 'The orange card.' },
    { title: vi ? 'Táo non' : 'Apple green', goal: [3, 6, 0], bench: 'rgy', out: 'r', ask: vi ? 'Đèn đỏ bị cháy bóng. Thẻ màu táo non.' : 'The red lamp has burnt out. The apple green card.' },
    { title: vi ? 'Tím' : 'Violet', goal: [5, 0, 9], bench: 'rgy', cat: true, ask: vi ? 'Con mèo Euclid nằm trên đèn xanh lam. Thẻ màu tím.' : 'Euclid the cat lies on the blue lamp. The violet card.' },
    { title: vi ? 'Xanh lá' : 'Green', goal: [0, 5, 0], bench: 'ryb', ask: vi ? 'Đèn xanh lá đem đi sửa, đèn vàng vào thay. Thẻ màu xanh lá.' : 'The green lamp is away to be repaired, and the yellow one takes its place. The green card.' },
    { title: vi ? 'Trắng' : 'White', goal: [9, 9, 9], bench: 'rgb', ask: vi ? 'Đủ ba đèn. Thẻ màu trắng.' : 'All three lamps are here. The white card.' }];
  let card, bench, open, found, cat;
  const at = l => open[l] || 0;
  const mix = () => [0, 1, 2].map(i => bench.reduce((s, l) => s + at(l) * lamps[l][i], 0));
  const list = v => `(${v.map(x => num(x, 0)).join(vi ? '; ' : ', ')})`;
  const same = v => v.every((x, i) => x === card.goal[i]);
  // An amount of light is not the number that a screen wants. This is the usual change from one to the other.
  const code = v => `rgb(${v.map(c => { const x = Math.min(1, c / 10); return Math.round(255 * (x <= .0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - .055)); }).join(',')})`;
  function recipes() {
    const marks = l => card.out === l ? [0] : [...Array(11).keys()], old = open;
    let n = 0;
    for (const a of marks(bench[0])) for (const b of marks(bench[1])) for (const c of marks(bench[2])) { open = { [bench[0]]: a, [bench[1]]: b, [bench[2]]: c }; n += same(mix()); }
    open = old; return n;
  }
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Tấm vải có hai nửa: bên trái là màu của bạn, bên phải là màu trên thẻ. Phía dưới là các ngọn đèn.' : 'The sheet has two halves: your colour on the left and the colour of the card on the right. The lamps stand below it.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const never = el('button', { type: 'button', onclick: refuse }, vi ? 'Không thể làm được' : 'It cannot be done');
  const zero = el('button', { type: 'button', onclick: () => { open = {}; dials(); show(); } }, vi ? 'Vặn hết về 0' : 'All dials to 0');
  const picks = cards.map(c => el('button', { type: 'button', onclick: () => take(c) }, c.title));
  function take(c) {
    card = c; bench = [...c.bench]; open = { ...c.start }; found = new Set(); cat = c.cat;
    picks.forEach((b, i) => b.setAttribute('aria-pressed', cards[i] === c)); dials(); show(c.ask);
  }
  function dials() {
    rows.replaceChildren(...bench.map(l => {
      const count = el('span', {}, String(at(l))), label = el('span', {}, vi ? `Đèn ${name[l]}` : `${name[l][0].toUpperCase()}${name[l].slice(1)} lamp`);
      const input = el('input', { type: 'range', name: l, min: 0, max: 10, step: 1, value: at(l), 'aria-label': vi ? `Số vạch của đèn ${name[l]}` : `Marks of the ${name[l]} lamp`, oninput: e => { open[l] = +e.target.value; count.textContent = e.target.value; show(); } });
      input.disabled = card.out === l; label.style.minWidth = '6.5em'; count.style.minWidth = '1.6em';
      return el('div', { class: 'row' }, label, input, count);
    }));
  }
  function show(first = '') {
    draw();
    const v = mix(), state = vi ? `Màu của bạn: ${list(v)}. Trên thẻ: ${list(card.goal)}.` : `Your light: ${list(v)}. The card: ${list(card.goal)}.`;
    let end = '';
    if (same(v)) {
      found.add(bench.map(at).join()); const all = recipes();
      end = vi ? `Hai nửa giống nhau. ${all === 1 ? 'Với các vạch nguyên, chỉ có một công thức này.' : `Bạn đã tìm được ${found.size} trong ${all} công thức có vạch nguyên.`}`
        : `Both halves are the same. ${all === 1 ? 'With whole marks this is the only recipe.' : `You have found ${found.size} of the ${all} recipes with whole marks.`}`;
    }
    say.textContent = [first, state, end].filter(Boolean).join(' ');
  }
  function refuse() {
    if (recipes()) { show(vi ? 'Làm được đấy. Hãy vặn tiếp.' : 'It can be done. Go on turning.'); return; }
    if (cat) {
      cat = false; bench = ['r', 'g', 'b']; open = {}; dials();
      show(vi ? 'Đúng. Đèn đỏ, xanh lá và vàng đều có số thứ ba bằng 0, nên tổng nào cũng thế. Con mèo nghe tiếng đĩa thức ăn và đi xuống bếp. Đèn xanh lam trở lại thay đèn vàng.' : 'You are right. The third number of the red, the green and the yellow lamp is 0, so it is 0 in each sum. Now the cat hears a plate in the kitchen and goes down. The blue lamp comes back in the place of the yellow one.');
    } else show(vi ? 'Đúng. Với vector thì được: 5 lần vàng trừ 5 lần đỏ là (0; 5; 0). Nhưng không núm vặn nào có vạch −5.' : 'You are right. With vectors it can be done: 5 of yellow minus 5 of red is (0, 5, 0). But no dial has a mark at −5.');
  }
  function lamp(x, l, on) {
    const g = el('g');
    g.append(el('polygon', { points: `${x - 13},206 ${x + 13},206 ${x + 20},236 ${x - 20},236`, fill: on ? code(lamps[l].map(c => 10 * c)) : '#6d7584', stroke: '#fffdf7', 'stroke-width': 1.2 }),
      el('text', { x, y: 260, 'font-size': 15, 'text-anchor': 'middle', fill: '#fffdf7' }, name[l]));
    return g;
  }
  function draw() {
    const t = (x, s) => el('text', { x, y: 158, 'font-size': 16, 'text-anchor': 'middle', fill: '#fffdf7' }, s);
    svg.replaceChildren(el('rect', { width: W, height: H, fill: NIGHT }), el('rect', { x: 50, y: 18, width: 160, height: 122, fill: code(mix()) }), el('rect', { x: 210, y: 18, width: 160, height: 122, fill: code(card.goal) }),
      el('rect', { x: 50, y: 18, width: 320, height: 122, fill: 'none', stroke: '#8b93a5', 'stroke-width': 2 }), t(130, vi ? 'Đèn của bạn' : 'Yours'), t(290, vi ? 'Màu trên thẻ' : 'The card'),
      el('rect', { x: 20, y: 236, width: 380, height: 5, fill: '#7a5a3a' }), ...bench.map((l, i) => lamp(70 + 90 * i, l, card.out !== l && at(l) > 0)));
    if (cat) svg.append(lamp(350, 'b', false), el('path', { d: 'M318 206C310 180 332 174 350 178C374 174 390 186 382 206ZM316 194a11 11 0 1 1 0.1 0ZM308 176L307 163L317 172ZM318 171L326 163L325 176Z', fill: '#0f1013', stroke: '#cdd3de', 'stroke-width': 1.2 }));
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, never, zero), el('div', { class: 'row' }, ...picks)); take(cards[0]);
});
