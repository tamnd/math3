Tales.start('town-builder', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREEN = '#398d76', ORANGE = '#d9730d', GREY = '#8a8a8a';
  // a set of houses is a number: A counts 1, B counts 2, C counts 4
  const CARDS = [0, 1, 2, 4, 3, 5, 6, 7];
  let on = new Set([0, 1, 2, 7]), full = new Set(), bet = null, note = '';
  const svg = el('svg', { viewBox: '0 0 640 292', role: 'img', 'aria-label': vi ? 'Tám tập hợp nhà, và bảy ô đánh số từ 2 đến 8.' : 'Eight sets of houses, and seven boxes with the numbers 2 to 8.' });
  const task = el('p', { style: 'font-weight:bold' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18, more = {}) => el('text', { x, y, fill: INK, 'font-size': size, 'text-anchor': 'middle', ...more }, s);
  const letters = m => ['A', 'B', 'C'].filter((_, i) => m >> i & 1);
  const name = m => m ? '{' + letters(m).join(', ') + '}' : '∅';
  // the first law that fails: its number, the two sets, and the set that is missing
  function fault() {
    for (const m of [0, 7]) if (!on.has(m)) return [1, 0, 0, m];
    const list = CARDS.filter(m => on.has(m));
    for (const a of list) for (const b of list) {
      if (!on.has(a | b)) return [2, a, b, a | b];
      if (!on.has(a & b)) return [3, a, b, a & b];
    }
    return null;
  }
  function flip(m) {
    if (bet === null) { note = vi ? 'Hãy đoán trước đã. ' : 'First make your bet. '; draw(); return; }
    note = '';
    if (!on.delete(m)) on.add(m);
    if (!fault() && !full.has(on.size)) { full.add(on.size); note = vi ? `Ô ${num(on.size, 0)} đã đầy. ` : `Box ${num(on.size, 0)} is full now. `; }
    draw();
  }
  function draw() {
    const bad = fault(), kids = [text(320, 24, vi ? 'Danh sách: các tập màu xanh' : 'The list: the green sets', 19)];
    CARDS.forEach((m, i) => {
      const x = 8 + 79 * i, yes = on.has(m), lost = bad && bad[3] === m;
      const act = { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-pressed': String(yes), 'data-at': m, 'aria-label': m ? letters(m).join(' ') : vi ? 'tập rỗng' : 'the empty set', onclick: () => flip(m),
        onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(m); svg.querySelector(`[data-at="${m}"]`)?.focus(); } } };
      const dots = [0, 1, 2].map(k => el('circle', { cx: x + 16 + 20 * k, cy: 72, r: 8, fill: m >> k & 1 ? INK : '#fff', stroke: INK, 'stroke-width': 1.5 }));
      kids.push(el('g', act, el('rect', { x, y: 40, width: 72, height: 92, rx: 8, fill: yes ? '#cfe6dd' : '#fff', stroke: lost ? ORANGE : yes ? GREEN : GREY, 'stroke-width': lost ? 5 : yes ? 3 : 1.5 }),
        ...dots, text(x + 36, 114, m ? letters(m).join('') : '∅', 20)));
    });
    kids.push(text(320, 176, vi ? 'Những cỡ thị trấn đã lập được' : 'Sizes of the towns that you have built', 19));
    for (let k = 2; k <= 8; k++) {
      const x = 28 + 86 * (k - 2), done = full.has(k);
      kids.push(el('rect', { x, y: 192, width: 68, height: 84, rx: 8, fill: done ? '#cfe6dd' : '#fff', stroke: done ? GREEN : GREY, 'stroke-width': done ? 3 : 1.5 }), text(x + 34, 226, num(k, 0), 26, { 'font-weight': 'bold' }));
      if (done) kids.push(el('path', { d: `M ${x + 22} 252 l 9 10 l 18 -20`, fill: 'none', stroke: GREEN, 'stroke-width': 5 }));
    }
    svg.replaceChildren(...kids);
    const end = full.size === 6;
    task.textContent = bet === null ? (vi ? 'Hãy đoán: rốt cuộc cả bảy ô có đầy hết không?' : 'Your bet: will all seven boxes be full in the end?')
      : end ? (vi ? 'Sáu ô đã đầy. Ô số 7 không bao giờ đầy được.' : 'Six boxes are full. The box with 7 will never be.') : (vi ? 'Hãy lập cho mỗi ô một thị trấn.' : 'Build a town for each box.');
    const size = vi ? `Trong danh sách có ${num(on.size, 0)} tập. ` : `There ${on.size === 1 ? 'is' : 'are'} ${num(on.size, 0)} ${on.size === 1 ? 'set' : 'sets'} on the list. `;
    let state;
    if (!bad) state = vi ? 'Cả ba điều luật đều đúng, đây là một thị trấn.' : 'All three laws hold, so this is a town.';
    else if (bad[0] === 1) state = vi ? `Thiếu ${bad[3] ? 'cả thị trấn' : 'tập rỗng'}, trái luật 1.` : `${bad[3] ? 'The whole town' : 'The empty set'} is missing, against law 1.`;
    else state = vi ? `Có ${name(bad[1])} và ${name(bad[2])} mà thiếu ${bad[0] === 2 ? 'hợp' : 'phần chung'} là ${name(bad[3])}, trái luật ${bad[0]}.`
      : `${name(bad[1])} and ${name(bad[2])} are there, but their ${bad[0] === 2 ? 'union' : 'overlap'} ${name(bad[3])} is missing, against law ${bad[0]}.`;
    const last = !end ? '' : (bet ? (vi ? ' Bạn đã đoán là đầy hết.' : ' You had bet on all of them.') : (vi ? ' Bạn đã đoán đúng.' : ' You won your bet.'))
      + (vi ? ' Với bảy tập thì chỉ thiếu một tập, và lần nào luật cũng đòi đúng tập ấy.' : ' With seven sets just one is missing, and each time a law asks for this very set.');
    say.textContent = note + size + state + last;
    for (const b of bets) b.style.display = bet === null ? '' : 'none';
    again.style.display = bet === null ? 'none' : '';
  }
  const button = (label, act) => el('button', { type: 'button', onclick: act }, label);
  const guess = all => () => { bet = all; note = ''; draw(); };
  const bets = [button(vi ? 'Đầy hết' : 'All of them', guess(true)), button(vi ? 'Có ô không bao giờ đầy' : 'Some box stays empty', guess(false))];
  const again = button(vi ? 'Chơi lại từ đầu' : 'Begin again', () => { on = new Set([0, 1, 2, 7]); full = new Set(); bet = null; note = ''; draw(); });
  box.append(task, svg, say, el('div', { class: 'row' }, ...bets, again));
  draw();
});

Tales.start('two-stamps', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREEN = '#398d76', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a', GOLD = '#e0b13c';
  // the smallest district of each cup; a set of cups is a number, cup k counts 2 to the power k
  const NEAR = [127, 6, 4, 24, 16, 96, 96], AT = [58, 158, 232, 332, 406, 506, 580], CUP = 92;
  let coins = 2, rows = null, best = 0, note = '';
  const svg = el('svg', { viewBox: '0 0 640 352', role: 'img', 'aria-label': vi ? 'Bảy chiếc tách úp với các khu phố nhỏ nhất, bên dưới là hai hàng tờ giấy.' : 'Seven cups upside down with their smallest districts, and two rows of sheets below.' });
  const task = el('p', { style: 'font-weight:bold' }, vi ? 'Hãy tìm cách bày đồng xu cho ra mười bốn tờ khác nhau.' : 'Find a way to lay the coins that gives fourteen different sheets.'), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const close = m => NEAR.reduce((sum, near, k) => near & m ? sum | 1 << k : sum, 0), swap = m => 127 & ~m;
  const text = (x, y, s, size = 18, more = {}) => el('text', { x, y, fill: INK, 'font-size': size, 'text-anchor': 'middle', ...more }, s);
  const zone = (x, y, width, height, c, o) => el('rect', { x, y, width, height, rx: 20, fill: c, 'fill-opacity': o, stroke: c, 'stroke-width': 2.4, 'stroke-dasharray': '8 6' });
  const names = m => { const list = NEAR.map((_, k) => k).filter(k => m >> k & 1); return list.length ? list.join(', ') : ''; };
  const where = m => m ? (vi ? `Đồng xu ở các tách: ${names(m)}.` : `Coins on: ${names(m)}.`) : (vi ? 'Không tách nào có đồng xu.' : 'No cup has a coin.');
  function flip(k) { coins ^= 1 << k; rows = null; note = ''; draw(); }
  function press(shut) {
    const old = coins; coins = shut ? close(coins) : swap(coins); rows = null;
    const more = coins & ~old;
    note = !shut ? (vi ? 'ĐỔI: tách nào có đồng xu thì bỏ ra, tách nào không có thì đặt vào. ' : 'SWAP: the cups with a coin lose it, the others get one. ')
      : more ? (vi ? `ĐÓNG: thêm các tách bị ồn: ${names(more)}. ` : `CLOSE: these cups were disturbed too: ${names(more)}. `) : (vi ? 'ĐÓNG: không có gì thay đổi, vì tập này đã đóng. ' : 'CLOSE: nothing changes, because this set is closed already. ');
    draw();
  }
  function all() {
    const seen = new Set();
    rows = [true, false].map(shut => {
      let m = shut ? coins : swap(coins), first = true; const out = [];
      for (let i = 0; i < 7; i++) { if (i) { m = first ? close(m) : swap(m); first = !first; } out.push([m, !seen.has(m)]); seen.add(m); }
      return out;
    });
    best = Math.max(best, seen.size);
    note = (vi ? `Cách bày này cho ${num(seen.size, 0)} tờ khác nhau. ` : `This start gives ${num(seen.size, 0)} different sheets. `)
      + (seen.size === 14 ? (vi ? 'Không thị trấn nào cho được nhiều hơn. ' : 'No town in the world can give more. ') : (vi ? `Nhiều nhất cho đến giờ: ${num(best, 0)}. ` : `Your best so far: ${num(best, 0)}. `));
    draw();
  }
  function draw() {
    const kids = [zone(8, 24, 624, 140, GREY, .06), zone(118, 40, 154, 108, BLUE, .1), zone(198, 50, 66, 88, BLUE, .2), zone(292, 40, 154, 108, GREEN, .1), zone(372, 50, 66, 88, GREEN, .2), zone(466, 40, 154, 108, ORANGE, .12)];
    AT.forEach((x, k) => {
      const yes = coins >> k & 1;
      const act = { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-pressed': String(!!yes), 'data-at': k, 'aria-label': (vi ? 'tách ' : 'cup ') + k, onclick: () => flip(k),
        onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(k); svg.querySelector(`[data-at="${k}"]`)?.focus(); } } };
      const g = [el('rect', { x: x - 32, y: 44, width: 64, height: 98, fill: 'transparent' }), el('path', { d: `M ${x - 17} ${CUP - 14} L ${x + 17} ${CUP - 14} L ${x + 25} ${CUP + 34} L ${x - 25} ${CUP + 34} Z`, fill: '#fff', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }), text(x, CUP + 19, String(k), 22, { 'font-weight': 'bold' })];
      if (yes) g.push(el('ellipse', { cx: x, cy: CUP - 20, rx: 15, ry: 7, fill: GOLD, stroke: INK, 'stroke-width': 1.6 }));
      kids.push(el('g', act, ...g));
    });
    [vi ? 'bắt đầu từ các đồng xu, ĐÓNG trước' : 'from the coins, first CLOSE', vi ? 'ĐỔI trước' : 'first SWAP'].forEach((s, r) => {
      const y = 208 + 80 * r;
      kids.push(text(10, y - 10, s, 18, { 'text-anchor': 'start' }));
      for (let i = 0; i < 7; i++) {
        const x = 8 + 90 * i, cell = rows && rows[r][i], fresh = cell && cell[1];
        kids.push(el('rect', { x, y, width: 84, height: 34, rx: 5, fill: fresh ? '#fff6dc' : '#fff', stroke: fresh ? INK : '#cfcfcf', 'stroke-width': fresh ? 2 : 1.4 }));
        if (cell) for (let k = 0; k < 7; k++) kids.push(el('circle', { cx: x + 9 + 11 * k, cy: y + 17, r: 4.4, fill: cell[0] >> k & 1 ? (fresh ? INK : '#c4c4c4') : '#fff', stroke: fresh ? INK : '#c4c4c4', 'stroke-width': 1.2 }));
      }
    });
    svg.replaceChildren(...kids);
    say.textContent = note + where(coins);
  }
  const button = (label, act) => el('button', { type: 'button', onclick: act }, label);
  box.append(task, svg, say, el('div', { class: 'row' }, button(vi ? 'ĐÓNG' : 'CLOSE', () => press(true)), button(vi ? 'ĐỔI' : 'SWAP', () => press(false)),
    button(vi ? 'Tất cả các tờ' : 'All sheets', all), button(vi ? 'Bỏ hết đồng xu' : 'No coins', () => { coins = 0; rows = null; note = ''; draw(); })));
  draw();
});
