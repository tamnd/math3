Tales.start('four-doors', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1d4ed8', RED = '#c2410c', SAND = '#f1e7d0', ROOF = '#e2a27c';
  const to = [null, null, null, null], tried = new Set(), at = k => 70 + 120 * k, FLOOR = 134;
  let guess = null;
  const svg = el('svg', { viewBox: '0 0 500 230', role: 'img', 'aria-label': vi ? 'Bốn ngôi nhà và những mũi tên bạn đã vẽ' : 'Four houses and the arrows that you have drawn' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), ask = el('div', { class: 'row' }), row = el('div', { class: 'row' });
  const button = (label, name, act, on) => el('button', { type: 'button', 'aria-label': name, 'aria-pressed': String(!!on), onclick: act }, label);
  function arrow(k, colour) {
    const a = at(k), b = at(to[k]), tip = (x, y, d) => el('polygon', { points: `${x},${y} ${x - 6},${y - d * 12} ${x + 6},${y - d * 12}`, fill: colour });
    if (a === b) return [el('path', { d: `M${a - 14} ${FLOOR + 4}C${a - 26} ${FLOOR + 46} ${a + 26} ${FLOOR + 46} ${a + 12} ${FLOOR + 14}`, fill: 'none', stroke: colour, 'stroke-width': 3 }), tip(a + 12, FLOOR + 4, -1)];
    if (b > a) { const h = 62 - 26 * (to[k] - k); return [el('path', { d: `M${a + 8} 62C${a + 12} ${h} ${b - 12} ${h} ${b - 8} 52`, fill: 'none', stroke: colour, 'stroke-width': 3 }), tip(b - 8, 64, 1)]; }
    const h = FLOOR + 22 + 26 * (k - to[k]);
    return [el('path', { d: `M${a - 8} ${FLOOR + 4}C${a - 12} ${h} ${b + 12} ${h} ${b + 8} ${FLOOR + 16}`, fill: 'none', stroke: colour, 'stroke-width': 3 }), tip(b + 8, FLOOR + 4, -1)];
  }
  function faults() { // the houses that show the first broken rule, and the words for it
    const twice = [0, 1, 2, 3].flatMap(i => [0, 1, 2, 3].filter(j => j > i && to[i] === to[j]).map(j => [i, j]))[0], home = to.indexOf(0), seen = new Set();
    for (let k = 0; !seen.has(k); k = to[k]) seen.add(k);
    const lost = [0, 1, 2, 3].filter(k => !seen.has(k)), out = [];
    if (twice) out.push([1, twice, vi ? `quy tắc 1: nhà ${twice[0]} và nhà ${twice[1]} cùng dẫn tới nhà ${to[twice[0]]}` : `rule 1: houses ${twice[0]} and ${twice[1]} both lead to ${to[twice[0]]}`]);
    if (home >= 0) out.push([2, [home], vi ? `quy tắc 2: nhà ${home} dẫn về nhà 0` : `rule 2: house ${home} leads to 0`]);
    if (lost.length) out.push([3, [], vi ? `quy tắc 3: đi từ nhà 0 thì không tới được nhà ${lost.join(', ')}` : `rule 3: from house 0 one never reaches ${lost.join(', ')}`]);
    return out;
  }
  function draw() {
    const ready = !to.includes(null), bad = ready ? faults() : [], red = new Set(bad.flatMap(b => b[1])), kids = [el('rect', { width: 500, height: 230, fill: '#fff' })];
    for (let k = 0; k < 4; k++) {
      const x = at(k);
      kids.push(el('rect', { x: x - 26, y: FLOOR - 38, width: 52, height: 38, fill: SAND, stroke: INK, 'stroke-width': 2 }), el('polygon', { points: `${x - 32},${FLOOR - 38} ${x},${FLOOR - 64} ${x + 32},${FLOOR - 38}`, fill: ROOF, stroke: INK, 'stroke-width': 2 }), el('text', { x, y: FLOOR - 11, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 600, fill: INK }, String(k)));
      if (to[k] !== null) kids.push(...arrow(k, red.has(k) ? RED : BLUE));
    }
    svg.replaceChildren(...kids);
    ask.replaceChildren(el('span', {}, vi ? 'Bạn đoán:' : 'Your guess:'), button(vi ? 'làm được' : 'it can be done', vi ? 'tôi đoán là làm được' : 'I guess that it can be done', () => { guess = true; draw(); }, guess === true), button(vi ? 'không làm được' : 'it cannot be done', vi ? 'tôi đoán là không làm được' : 'I guess that it cannot be done', () => { guess = false; draw(); }, guess === false));
    row.replaceChildren(...(guess === null ? [] : to.map((v, k) => button(`${k} → ${v === null ? '?' : v}`, vi ? `đổi mũi tên của nhà ${k}` : `change the arrow of house ${k}`, () => { to[k] = v === null ? (k + 1) % 4 : (v + 1) % 4; if (!to.includes(null)) tried.add(to.join('')); draw(); }))));
    if (guess === null) say.textContent = vi ? 'Đoán trước đã. Bốn nhà có giữ được cả ba quy tắc không?' : 'Guess first. Can four houses keep all three rules?';
    else if (!ready) say.textContent = vi ? 'Bấm vào từng nhà để chọn chỗ dừng cho mũi tên. Bấm nữa thì mũi tên dời đi.' : 'Press a house to choose where its arrow ends. Press again, and the arrow moves.';
    else {
      const kept = 3 - bad.length;
      say.textContent = (vi ? `Giữ được ${kept} trong 3 quy tắc. Hỏng ` : `You keep ${kept} of 3 rules. Broken: `) + bad.map(b => b[2]).join('; ') + '.'
        + (tried.size > 5 ? (vi ? ` Bạn đã thử ${tried.size} cách. Hãy đếm xem mũi tên có mấy chỗ được dừng.` : ` You have tried ${tried.size} plans. Count the places where an arrow may end.`) : '');
    }
  }
  box.append(svg, say, ask, row);
  draw();
});
