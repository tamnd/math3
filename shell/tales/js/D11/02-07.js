// Two plays of the workshop of D11 Chapter 2: cups that are turned k at a time, and four wishes for the row of lamps.
Tales.start('many-hands', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e;
  const ORANGE = '#d9730d', BLUE = '#2a6fbb', INK = '#2b2b2b', GREY = '#6a6a6a';
  let n = 6, hand = 4, up = [], picked = new Set(), past = [], guess = null, told = false;
  const svg = el('svg', { viewBox: '0 0 360 300', role: 'img', 'aria-label': T('The cups on the table. You can also tap a cup', 'Những chiếc cốc trên bàn. Bạn cũng có thể chạm vào một chiếc cốc') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), cups = el('div', { class: 'row' });
  const count = () => up.filter(Boolean).length;
  const fewest = () => {
    let edge = new Set([0]), seen = new Set([0]);
    for (let steps = 0; edge.size; steps++) {
      if (edge.has(n)) return steps;
      const next = new Set();
      for (const u of edge) for (let j = 0; j <= hand; j++) { const w = u + hand - 2 * j; if (j <= u && hand - j <= n - u && !seen.has(w)) { next.add(w); seen.add(w); } }
      edge = next;
    }
    return null;
  };
  const fresh = () => { up = Array(n).fill(false); picked = new Set(); past = []; guess = null; told = false; };
  const pick = i => {
    if (guess === null || count() === n) return;
    picked.has(i) ? picked.delete(i) : picked.add(i);
    if (picked.size === hand) { past.push([...up]); up = up.map((v, k) => picked.has(k) ? !v : v); picked = new Set(); }
    draw();
  };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: () => { f(); draw(); } }, label);
  const sizes = (words, less, more) => el('div', { class: 'row' }, less, words, more);
  const nCups = el('span'), nHand = el('span');
  const yes = button(T('It can be done', 'Làm được'), T('I guess that it can be done', 'Tôi đoán là làm được'), () => { guess = true; });
  const no = button(T('Never', 'Không bao giờ'), T('I guess that it can never be done', 'Tôi đoán là không bao giờ làm được'), () => { guess = false; });
  const undo = button(T('One move back', 'Lùi một nước'), T('Take back the last move', 'Lùi lại một nước'), () => { if (past.length) up = past.pop(); picked = new Set(); });
  const again = button(T('From the start', 'Chơi lại'), T('Begin again with the same numbers', 'Chơi lại với cùng các số'), () => { const g = guess; fresh(); guess = g; });
  const tell = button(T('Tell me', 'Cho tôi biết'), T('Tell me whether it can be done', 'Cho tôi biết có làm được không'), () => { told = true; });
  function draw() {
    const kids = [el('rect', { width: 360, height: 300, fill: '#fff', rx: 8 })];
    up.forEach((v, i) => {
      const x = 48 + 88 * (i % 4), y = 84 + 130 * Math.floor(i / 4), a = v ? 30 : 20, b = v ? 20 : 30;
      const g = el('g', { onclick: () => pick(i), style: 'cursor:pointer' });
      g.append(el('text', { x, y: y - 42, 'text-anchor': 'middle', 'font-size': 15, fill: GREY }, String(i + 1)));
      g.append(el('path', { d: `M${x + 24} ${y - 12}c20 -5 20 27 0 22`, fill: 'none', stroke: INK, 'stroke-width': 2.5 }));
      g.append(el('polygon', { points: `${x - a},${y - 28} ${x + a},${y - 28} ${x + b},${y + 28} ${x - b},${y + 28}`, fill: v ? '#b9d2ec' : '#f4efe6', stroke: picked.has(i) ? ORANGE : INK, 'stroke-width': picked.has(i) ? 5 : 2 }));
      g.append(el('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 17, fill: v ? BLUE : INK }, v ? T('U', 'N') : T('D', 'U')));
      kids.push(g);
    });
    svg.replaceChildren(...kids);
    nCups.textContent = T(`${n} cups`, `${n} chiếc cốc`); nHand.textContent = T(`${hand} at a time`, `mỗi nước ${hand} chiếc`);
    cups.replaceChildren(...up.map((v, i) => el('button', { type: 'button', 'aria-pressed': picked.has(i), 'aria-label': T(`Cup ${i + 1}, ${v ? 'upright' : 'upside down'}`, `Cốc ${i + 1}, ${v ? 'ngửa' : 'úp'}`), onclick: () => pick(i) }, String(i + 1))));
    for (const b of [...cups.children, undo, again, tell]) b.disabled = guess === null;
    yes.setAttribute('aria-pressed', guess === true); no.setAttribute('aria-pressed', guess === false);
    const list = [...past.map(r => r.filter(Boolean).length), count()].slice(-9).join(vi ? '; ' : ', '), best = fewest();
    if (guess === null) { say.textContent = T('Can all of them stand upright? Guess first: press "It can be done" or "Never".', 'Có làm cho tất cả cùng ngửa được không? Hãy đoán trước: bấm "Làm được" hoặc "Không bao giờ".'); return; }
    let words = T(`Moves: ${past.length}. Upright cups after each move: ${list}. `, `Số nước đã đi: ${past.length}. Số cốc ngửa sau mỗi nước: ${list}. `);
    if (count() === n) words += T('All of them stand! ', 'Tất cả đều ngửa! ') + (past.length === best ? T('It cannot be done in fewer moves.', 'Không thể làm với ít nước hơn.') : T('It can be done in fewer moves.', 'Có thể làm với ít nước hơn.'));
    else if (told) words += best === null
      ? T(`Never. Each move changes the number of upright cups by an even number. It begins with 0, and ${n} is odd.`, `Không bao giờ. Mỗi nước làm số cốc ngửa tăng hoặc giảm một số chẵn. Số ấy bắt đầu từ 0, mà ${n} là số lẻ.`)
      : T(`It can be done, and ${best} ${best === 1 ? 'move is' : 'moves are'} enough.`, `Làm được, và chỉ cần ${best} nước.`);
    else words += T(`Choose ${hand - picked.size} more.`, `Hãy chọn thêm ${hand - picked.size} chiếc.`);
    say.textContent = words;
  }
  fresh();
  box.append(
    sizes(nCups, button('−', T('One cup less', 'Bớt một chiếc cốc'), () => { n = Math.max(4, n - 1); fresh(); }), button('+', T('One cup more', 'Thêm một chiếc cốc'), () => { n = Math.min(8, n + 1); fresh(); })),
    sizes(nHand, button('−', T('One fewer at a time', 'Mỗi nước bớt một chiếc'), () => { hand = Math.max(2, hand - 1); fresh(); }), button('+', T('One more at a time', 'Mỗi nước thêm một chiếc'), () => { hand = Math.min(4, hand + 1); fresh(); })),
    el('div', { class: 'row' }, yes, no), svg, cups, say, el('div', { class: 'row' }, undo, again, tell));
  draw();
});

Tales.start('four-wishes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e;
  const ORANGE = '#d9730d', INK = '#2b2b2b', GREY = '#6a6a6a', TAGS = ['#e57a81', '#f8d64d', '#a9c5e5'], LETTERS = T('RYB', 'ĐVX');
  const WISHES = [[6, 7], [1, 3, 5, 7, 9, 11], [1, 2, 11, 12], [1, 4, 7, 10]].map(w => Array.from({ length: 12 }, (_, i) => w.includes(i + 1)));
  const START = Array.from({ length: 12 }, (_, i) => i !== 4);
  let wish = 0, lit = [...START], used = [], guess = null, help = '';
  const svg = el('svg', { viewBox: '0 0 360 300', role: 'img', 'aria-label': T('Above the wish, below the row of twelve lamps, in two lines of six', 'Bên trên là điều ước, bên dưới là dãy mười hai ngọn đèn, xếp thành hai dòng sáu ngọn') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const colours = r => [0, 1, 2].map(c => r.filter((v, i) => v && i % 3 === c).length);
  const wrong = () => lit.map((v, i) => v === WISHES[wish][i] ? 0 : i + 1).filter(Boolean);
  const pull = k => { lit = lit.map((v, i) => i >= k - 1 && i <= k + 1 ? !v : v); used.push(k); help = ''; };
  const fresh = () => { lit = [...START]; used = []; help = ''; };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: () => { f(); draw(); } }, label);
  const slips = [0, 1, 2, 3].map(i => button('ABCD'[i], T(`Wish ${'ABCD'[i]}`, `Điều ước ${'ABCD'[i]}`), () => { wish = i; guess = null; fresh(); }));
  const yes = button(T('It can be done', 'Làm được'), T('I guess that the wish can be done', 'Tôi đoán là làm được'), () => { guess = true; });
  const no = button(T('Never', 'Không bao giờ'), T('I guess that the wish can never be done', 'Tôi đoán là không bao giờ làm được'), () => { guess = false; });
  const levers = Array.from({ length: 10 }, (_, i) => button(String(i + 1), T(`Pull lever ${i + 1}`, `Gạt cần ${i + 1}`), () => pull(i + 1)));
  const step = button(T('Help me one step', 'Giúp tôi một bước'), T('Pull the lever for the first wrong lamp from the left', 'Gạt cần cho ngọn đèn sai đầu tiên tính từ trái'), () => {
    const k = wrong()[0]; if (!k) return;
    if (k <= 10) { pull(k); help = T(`Lamp ${k} was the first wrong one, so lever ${k} was pulled. `, `Ngọn ${k} là ngọn sai đầu tiên, nên cần ${k} đã được gạt. `); }
    else help = T(`The lamps 1 to 10 are right, and lamp ${k} is wrong. It has no lever with its number. `, `Các ngọn 1 đến 10 đều đúng, còn ngọn ${k} thì sai. Không có cần nào mang số ấy. `);
  });
  const again = button(T('From the start', 'Chơi lại'), T('Set the lamps as at the start', 'Đưa dãy đèn về lúc đầu'), fresh);
  function draw() {
    const kids = [el('rect', { width: 360, height: 300, fill: '#fff', rx: 8 })], bad = wrong();
    const lamps = (row, top, name, marks) => {
      kids.push(el('text', { x: 14, y: top, 'font-size': 15, 'font-weight': 'bold', fill: INK }, name));
      row.forEach((v, i) => {
        const x = 34 + 58 * (i % 6), y = top + 26 + 56 * Math.floor(i / 6);
        if (v) for (let k = 0; k < 8; k++) { const a = Math.PI * (k / 4 + 1 / 8); kids.push(el('line', { x1: x + 16 * Math.cos(a), y1: y + 16 * Math.sin(a), x2: x + 20 * Math.cos(a), y2: y + 20 * Math.sin(a), stroke: ORANGE, 'stroke-width': 2 })); }
        kids.push(el('circle', { cx: x, cy: y, r: 13, fill: v ? '#fff' : '#b9b9b9', stroke: v ? ORANGE : INK, 'stroke-width': 2 }));
        kids.push(el('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 13, fill: INK }, String(i + 1)));
        kids.push(el('rect', { x: x + 15, y: y + 7, width: 15, height: 16, rx: 3, fill: TAGS[i % 3], stroke: INK, 'stroke-width': 1 }));
        kids.push(el('text', { x: x + 22.5, y: y + 19.5, 'text-anchor': 'middle', 'font-size': 12, fill: INK }, LETTERS[i % 3]));
      });
    };
    lamps(WISHES[wish], 24, T(`Wish ${'ABCD'[wish]}`, `Điều ước ${'ABCD'[wish]}`));
    kids.push(el('line', { x1: 14, y1: 146, x2: 346, y2: 146, stroke: GREY, 'stroke-width': 1, 'stroke-dasharray': '3 4' }));
    lamps(lit, 172, T('The row now', 'Dãy đèn lúc này'));
    svg.replaceChildren(...kids);
    slips.forEach((b, i) => b.setAttribute('aria-pressed', i === wish));
    yes.setAttribute('aria-pressed', guess === true); no.setAttribute('aria-pressed', guess === false);
    for (const b of [...levers, step, again]) b.disabled = guess === null;
    const sep = vi ? '; ' : ', ', on = WISHES[wish].map((v, i) => v ? i + 1 : 0).filter(Boolean).join(sep);
    if (guess === null) { say.textContent = T(`This wish wants only the lamps ${on} to burn. Count first, then guess: can it be done, or never?`, `Điều ước này chỉ muốn các ngọn ${on} sáng. Hãy đếm trước, rồi đoán: làm được, hay không bao giờ?`); return; }
    const state = help + T(`Pulls: ${used.length ? used.join(sep) : 'none'}. `, `Các cần đã gạt: ${used.length ? used.join(sep) : 'chưa có'}. `);
    const counts = T(`Red, yellow, blue: the wish has ${colours(WISHES[wish]).join(sep)}, the row has ${colours(lit).join(sep)}. `, `Đỏ, vàng, xanh lam: điều ước có ${colours(WISHES[wish]).join(sep)}, dãy đèn có ${colours(lit).join(sep)}. `);
    say.textContent = state + counts + (!bad.length ? T('The wish has come true.', 'Điều ước đã thành.')
      : (help && bad[0] > 10) ? T('In the row yellow is always of another kind than red and blue, and in the wish it is not. So it never comes.', 'Trong dãy đèn, vàng luôn khác kiểu chẵn lẻ với đỏ và xanh lam, còn trong điều ước thì không. Vậy không bao giờ được.')
      : T(`Still wrong: ${bad.join(sep)}.`, `Còn sai: ${bad.join(sep)}.`));
  }
  box.append(el('div', { class: 'row' }, ...slips), svg, el('div', { class: 'row' }, yes, no), el('div', { class: 'row' }, ...levers), say, el('div', { class: 'row' }, step, again));
  draw();
});
