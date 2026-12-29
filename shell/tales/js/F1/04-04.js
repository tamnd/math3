Tales.start('two-tables', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36';
  // W white, B blue, w white and broken, b blue and broken. What each sentence lets through is checked in sums.py.
  const cups = { W: ['the white cup', 'tách trắng'], B: ['the blue cup', 'tách xanh'], w: ['the broken white cup', 'tách trắng vỡ'], b: ['the broken blue cup', 'tách xanh vỡ'] };
  const rules = [['W', 'not (broken or blue)', 'không (vỡ hoặc xanh)'], ['WBw', 'not (broken and blue)', 'không (vỡ và xanh)'], ['w', 'broken and not blue', 'vỡ và không xanh'],
    ['WBw', 'not broken or not blue', 'không vỡ hoặc không xanh'], ['w', 'not (not broken or blue)', 'không (không vỡ hoặc xanh)'], ['W', 'not broken and not blue', 'không vỡ và không xanh']];
  let pick = [0, 3], shown = false, wrong = 0, found = new Set();
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Hai cái bàn và bốn cái tách' : 'Two tables and four cups' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), signs = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (name, f) => el('button', { type: 'button', onclick: f }, name);
  const P = (d, fill, w = 1.6) => el('path', { d, fill, stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round' });
  function cup(k, x, y, s) {
    const c = 'Bb'.includes(k) ? '#3f6fa8' : '#fffdf7', bad = 'wb'.includes(k), g = el('g', { transform: `translate(${x} ${y}) scale(${s})` });
    if (!bad) g.append(P('M14 -10 C28 -14 26 8 11 6', 'none', 3.4));
    g.append(P(`${bad ? 'M-16 -14 L-6 -14 L-2 -5 L3 -10 L7 -3 L10 -14 L16 -14' : 'M-16 -14 H16'} C15 6 9 14 0 14 C-9 14 -15 6 -16 -14 Z`, c));
    if (bad) g.append(P('M-2 -5 L-5 3 L1 6 L-2 13', 'none'));
    g.append(el('ellipse', { cx: 0, cy: 16, rx: 19, ry: 3.6, fill: c, stroke: INK, 'stroke-width': 1.4 }));
    return g;
  }
  const same = () => rules[pick[0]][0] === rules[pick[1]][0], pair = () => [...pick].sort().join('');
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#efe3cb' }), el('rect', { y: 170, width: 420, height: 66, fill: '#b08a5b' })];
    [0, 1].forEach(t => {
      const x = 10 + t * 206;
      kids.push(P(`M${x + 12} 126 V214 M${x + 182} 126 V214`, 'none', 7), el('rect', { x, y: 114, width: 194, height: 14, rx: 3, fill: '#8a5a33', stroke: INK, 'stroke-width': 1.6 }), P(`M${x + 24} 226 L${x + 32} 184 H${x + 162} L${x + 170} 226 Z`, '#c99f66'));
      if (shown) { let a = 0, b = 0; for (const k of 'WBwb') rules[pick[t]][0].includes(k) ? kids.push(cup(k, x + 32 + 48 * a++, 95, .92)) : kids.push(cup(k, x + 52 + 30 * b++, 196, .62)); }
    });
    if (!shown) kids.push(el('rect', { x: 102, y: 12, width: 216, height: 52, rx: 8, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.6 }), ...[...'WBwb'].map((k, i) => cup(k, 134 + 50 * i, 36, .9)));
    svg.replaceChildren(...kids);
    signs.replaceChildren(...[0, 1].map(t => btn(`${vi ? ['Bàn trái', 'Bàn phải'][t] : ['Left', 'Right'][t]}: ${rules[pick[t]][vi ? 2 : 1]}`, () => turn(t))));
    tools.replaceChildren(...(shown ? [] : [btn(vi ? 'Giống nhau' : 'The same cups', () => guess(true)), btn(vi ? 'Khác nhau' : 'Not the same', () => guess(false))]), btn(vi ? 'Làm lại' : 'Again', start));
  }
  function turn(t) { do pick[t] = (pick[t] + 1) % rules.length; while (pick[0] === pick[1]); shown = false; draw(); ask(); }
  const ask = () => { say.textContent = vi ? 'Chạm vào câu của một bàn để đổi câu khác. Hai câu này có cho cùng những cái tách đi qua không?' : 'Tap the sentence of a table to change it. Do these two sentences let the same cups through?'; };
  function guess(g) {
    shown = true; const ok = g === same(); if (!ok) wrong++; else if (g) found.add(pair()); draw();
    const diff = [...'WBwb'].find(k => rules[pick[0]][0].includes(k) !== rules[pick[1]][0].includes(k));
    const why = same() ? (vi ? 'Trên hai bàn là cùng những cái tách.' : 'The same cups are on both tables.') : (vi ? `Hãy nhìn ${cups[diff][1]}: chỉ một bàn cho nó qua.` : `Look at ${cups[diff][0]}: only one table lets it through.`);
    const end = vi ? `Số cặp đã tìm được: ${found.size} trên 3. Số lần đoán sai: ${wrong}.` : `Pairs found: ${found.size} of 3. Wrong guesses: ${wrong}.`;
    say.textContent = `${ok ? (vi ? 'Đúng.' : 'Right.') : (vi ? 'Chưa đúng.' : 'Not so.')} ${why} ${end}${found.size === 3 ? (vi ? ' Cô Quonna cất phấn đi.' : ' Quonna puts her chalk away.') : ''}`;
  }
  function start() { pick = [0, 3]; shown = false; wrong = 0; found = new Set(); draw(); ask(); }
  box.append(svg, signs, say, tools);
  start();
});
