Tales.start('one-each', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36';
  const COL = ['#cdeaf6', '#d5ecc9', '#fbe6ae', '#f7cdbc', '#e3d3ee'], GUESS = { 2: [1, 2, 3], 3: [2, 3, 4], 4: [4, 5, 6, 8] }, HAS = { 2: 1, 3: 3, 4: 6 };
  const NAME = [T('the large cube', 'khối to'), T('a plate', 'một tấm'), T('a bar', 'một thanh'), T('the small cube', 'khối nhỏ')];
  let n = 3, set = ['a', 'a', 'a'], found = [], guess = null, note = '', last = '';
  const svg = el('svg', { viewBox: '0 0 420 300', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), r0 = el('div', { class: 'row' }), r1 = el('div', { class: 'row' }), r2 = el('div', { class: 'row' }), r3 = el('div', { class: 'row' });
  const btn = (name, f, off, on) => { const b = el('button', { type: 'button', onclick: f }, name); b.disabled = !!off; if (on !== undefined) b.setAttribute('aria-pressed', String(on)); return b; };
  const bs = w => [...w].filter(c => c === 'b').length, all = () => Array.from({ length: 2 ** n }, (_, i) => i.toString(2).padStart(n, '0').replace(/0/g, 'a').replace(/1/g, 'b'));
  const txt = (x, y, s, size, fill) => { const t = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: fill || INK }); t.textContent = s; return t; };
  function ice(w) { // the piece of ice with this name, drawn inside the outline of the whole block
    const u = 6.5, ox = 356, oy = 76, p = (x, y, z) => `${ox + (x - y) * .8 * u} ${oy + (x + y) * .42 * u - z * u}`, out = [];
    const at = [w[0] === 'a' ? 4 : 0, w[1] === 'a' ? 4 : 0, w[2] === 'a' ? 0 : 6], d = [...w].map(c => c === 'a' ? 6 : 4), draw = (a, s, fill, op) => {
      const [x, y, z] = a, X = x + s[0], Y = y + s[1], Z = z + s[2];
      for (const q of [[[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], [[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], [[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]]]) out.push(el('path', { d: 'M' + q.map(c => p(...c)).join(' L') + ' Z', fill, 'fill-opacity': op, stroke: INK, 'stroke-width': 1.2 }));
    };
    draw(at, d, COL[bs(w)], 1); draw([0, 0, 0], [10, 10, 10], '#ffffff', .12);
    return out;
  }
  function reset(m) { n = m; set = Array(m).fill('a'); found = []; guess = null; note = ''; last = ''; draw(); }
  function drop() {
    const w = set.join('');
    if (found.includes(w)) note = T(`You have ${w} already. Change a switch.`, `Bạn đã có ${w} rồi. Hãy gạt một công tắc.`);
    else { found.push(w); last = w; note = T(`${w} is new. It has ${bs(w)} times b`, `${w} là từ mới. Nó có ${bs(w)} chữ b`) + (n === 3 ? T(`, and that is ${NAME[bs(w)]}.`, `, và đó là ${NAME[bs(w)]}.`) : '.'); finish(); }
    draw();
  }
  function finish() {
    if (found.length < 2 ** n) return;
    const row = Array.from({ length: n + 1 }, (_, k) => found.filter(w => bs(w) === k).length).join(', ');
    note = T(`That is all of them: ${row}. `, `Thế là đủ: ${row}. `) + (guess === HAS[n] ? T('You guessed the column with two b right. ', 'Bạn đoán đúng cột có hai chữ b. ') : T(`You guessed ${guess} for the column with two b, and there are ${HAS[n]}. `, `Bạn đoán cột có hai chữ b là ${guess}, còn thật ra là ${HAS[n]}. `));
    note += n === 4 ? T('Cover the last letter of the six: three times you see a bar and three times a plate. The numbers of the row before were enough.', 'Hãy che chữ cuối của sáu từ ấy: ba lần bạn thấy một thanh, ba lần thấy một tấm. Chỉ cần các số của hàng trước là đủ.') : T('Now take one bracket more.', 'Giờ hãy thêm một dấu ngoặc.');
  }
  function draw() {
    const cw = 420 / (n + 1), kids = [el('rect', { x: 0, y: 0, width: 420, height: 300, fill: '#fffdf7' })];
    set.forEach((c, i) => { const x = 40 + i * 62; kids.push(el('rect', { x: x - 26, y: 14, width: 52, height: 74, rx: 7, fill: '#fff', stroke: INK, 'stroke-width': 1.8 }), el('rect', { x: x - 21, y: c === 'a' ? 19 : 52, width: 42, height: 31, rx: 5, fill: c === 'a' ? '#93c9e2' : '#e79a7e' }), txt(x, 42, 'a', 22), txt(x, 74, 'b', 22)); });
    if (n === 3) kids.push(...ice(set.join('')));
    for (let k = 0; k <= n; k++) {
      const w = found.filter(v => bs(v) === k);
      kids.push(el('rect', { x: k * cw + 4, y: 132, width: cw - 8, height: 132, rx: 7, fill: COL[k], stroke: INK, 'stroke-width': 1.4 }), txt(k * cw + cw / 2, 288, String(w.length), 22, '#c2410c'));
      w.forEach((v, j) => kids.push(txt(k * cw + cw / 2, 152 + j * 21, v, v === last ? 21 : 18, v === last ? '#c2410c' : INK)));
    }
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', T(`The switches show ${set.join('')}. Words found: `, `Các công tắc đang chỉ ${set.join('')}. Đã có các từ: `) + (found.join(', ') || T('none', 'chưa có')));
    r0.replaceChildren(...[2, 3, 4].map(m => btn(T(`${m} brackets`, `${m} dấu ngoặc`), () => reset(m), false, m === n)));
    r1.replaceChildren(...(guess === null ? GUESS[n].map(g => btn(String(g), () => { guess = g; draw(); })) : []));
    const full = found.length === 2 ** n;
    r2.replaceChildren(...set.map((c, i) => btn(T(`Switch ${i + 1}: ${c}`, `Công tắc ${i + 1}: ${c}`), () => { set[i] = c === 'a' ? 'b' : 'a'; note = ''; draw(); }, guess === null || full)));
    r3.replaceChildren(btn(T('Put the word in', 'Thả từ vào'), drop, guess === null || full), btn(T('Put in the rest', 'Thả nốt phần còn lại'), () => { for (const w of all()) if (!found.includes(w)) found.push(w); last = ''; finish(); draw(); }, guess === null || found.length < Math.min(4, 2 ** n) || full));
    say.textContent = note || (guess === null ? T(`${n} brackets, and one letter from each. How many different words have exactly two b? Guess first.`, `${n} dấu ngoặc, mỗi ngoặc lấy một chữ. Có bao nhiêu từ khác nhau chứa đúng hai chữ b? Hãy đoán trước.`) : T(`The word is ${set.join('')}. Put it in, or change a switch.`, `Đang có từ ${set.join('')}. Hãy thả vào, hoặc gạt một công tắc.`));
  }
  box.append(r0, svg, say, r1, r2, r3);
  draw();
});
