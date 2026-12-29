Tales.start('row-steps', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', BLUE = '#1d4ed8', RED = '#c2410c', GREEN = '#4d7c5a', INK = '#3b3a36';
  const forms = [[[1, 1, 1, 12], [2, 1, 1, 17], [1, 2, 3, 23]], [[0, 1, 1, 5], [1, 2, 1, 9], [1, 1, 1, 6]], [[2, 4, 2, 14], [1, 3, 2, 11], [2, 5, 4, 21]]];
  const factors = [-3, -2, -1, 0, 0.5, 2, 3];
  let j = 0, m, past, to, from, f, note;
  const show = v => num(v, Number.isInteger(v) ? 0 : Number.isInteger(2 * v) ? 1 : 2).replace('-', '\u2212');
  const svg = el('svg', { viewBox: '0 0 572 214', role: 'img', 'aria-label': vi ? 'Một bảng số ba hàng bốn cột. Chạm vào một hàng để chọn.' : 'A table with three rows and four columns. Touch a row to choose it.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, onclick) => el('button', { type: 'button', onclick }, s);
  const pick = [0, 1, 2].map(i => button(`${vi ? 'Hàng' : 'Row'} ${i + 1}`, () => touch(i)));
  const facts = factors.map(v => button(v === 0.5 ? '½' : String(v).replace('-', '\u2212'), () => { f = v; note = ''; draw(); }));
  const add = button('', () => step('add')), mult = button('', () => step('times')), swap = button('', () => step('swap')), both = button(vi ? 'Bước đôi của Oliver' : 'Oliver\'s double step', () => step('both'));
  const undo = button(vi ? 'Quay lại một bước' : 'One step back', () => { if (past.length) { m = past.pop(); note = vi ? 'Một bước đã được gỡ.' : 'One step is undone.'; draw(); } });
  const tabs = forms.map((_, i) => button(`${vi ? 'Mẫu' : 'Form'} ${i + 1}`, () => { j = i; start(); }));
  function start() { m = forms[j].map(r => [...r]); past = []; to = 1; from = 0; f = -1; note = ''; draw(); }
  // A touch makes the old target the helper, so two touches choose both rows.
  function touch(i) { if (i === to) [to, from] = [from, to]; else { from = to; to = i; } note = ''; draw(); }
  const text = (x, y, s, c, size, anchor = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': anchor }, s);
  function step(kind) {
    const T = to + 1, H = from + 1, no = vi ? 'Ông Percy trả lại mẫu đơn. ' : 'Percy gives the form back. ';
    if (kind === 'times' && f === 0) { note = no + (vi ? `Nhân hàng ${T} với không thì chẳng còn gì, và không có đường về.` : `Nought times row ${T} is nothing, and nothing has no way back.`); return draw(); }
    if (kind === 'both') { note = no + (vi ? `Hàng ${T} trừ hàng ${H} và cùng lúc hàng ${H} trừ hàng ${T}: hai hàng mới nói cùng một chuyện, chỉ khác dấu. Một tờ phiếu đã mất, và không có đường về.` : `Row ${T} less row ${H}, and at the same time row ${H} less row ${T}. The two new rows say the same thing with opposite signs. One note is lost, and there is no way back.`); return draw(); }
    if (kind === 'add' && f === 0) { note = vi ? 'Cộng không lần thì chẳng có gì xảy ra.' : 'You have added nothing, and nothing has happened.'; return draw(); }
    const next = m.map(r => [...r]);
    if (kind === 'swap') [next[to], next[from]] = [next[from], next[to]];
    if (kind === 'times') next[to] = next[to].map(v => f * v);
    if (kind === 'add') next[to] = next[to].map((v, i) => v + f * m[from][i]);
    if (next.flat().some(v => Math.abs(v) > 999)) { note = vi ? 'Số to quá, ô vuông không chứa nổi. Hãy quay lại vài bước.' : 'These numbers are too large for the squares. Go back a few steps.'; return draw(); }
    past.push(m); m = next.map(r => r.map(v => v + 0 || 0));
    const back = { swap: vi ? 'đổi chỗ lần nữa' : 'swap them again', times: vi ? `chia hàng ${T} cho ${show(f)}` : `divide row ${T} by ${show(f)}`, add: vi ? `cộng ${show(-f)} lần hàng ${H} vào hàng ${T}` : `add ${show(-f)} times row ${H} to row ${T}` }[kind];
    note = `${vi ? 'Đường về' : 'The way back'}: ${back}.`;
    draw();
  }
  function draw() {
    const kids = [], want = (r, c) => (r === c ? 1 : 0), done = m.every((r, i) => [0, 1, 2].every(c => r[c] === want(i, c)));
    m.forEach((r, i) => r.forEach((v, c) => {
      const x = 96 + c * 92 + (c === 3 ? 10 : 0), y = 10 + i * 66, good = c < 3 && v === want(i, c);
      kids.push(el('rect', { x, y, width: 86, height: 58, fill: good ? '#cfe0c0' : '#f1ead8', stroke: '#b9b09c' }), text(x + 43, y + 39, show(v), c === 3 && done ? GREEN : INK, 25));
    }));
    kids.push(el('line', { x1: 374, y1: 4, x2: 374, y2: 206, stroke: INK, 'stroke-width': 2.5 }));
    [[from, BLUE], [to, RED]].forEach(([i, c]) => kids.push(el('rect', { x: 90, y: 5 + i * 66, width: 384, height: 68, rx: 8, fill: 'none', stroke: c, 'stroke-width': 4 })));
    const a = 39 + from * 66, b = 39 + to * 66, s = Math.sign(b - a);
    kids.push(el('path', { d: `M482 ${a} C524 ${a + 8 * s} 524 ${b - 8 * s} 490 ${b}`, fill: 'none', stroke: GREEN, 'stroke-width': 4 }), el('path', { d: `M480 ${b} L494 ${b - 8} L494 ${b + 8} Z`, fill: GREEN }), text(521, (a + b) / 2 + 6, `× ${show(f)}`, GREEN, 18, 'start'));
    [0, 1, 2].forEach(i => { kids.push(text(60, 45 + i * 66, i + 1, i === to ? RED : i === from ? BLUE : INK, 21)); });
    [0, 1, 2].forEach(i => kids.push(el('rect', { x: 40, y: 6 + i * 66, width: 436, height: 66, fill: 'transparent', style: 'cursor:pointer', onclick: () => touch(i) })));
    svg.replaceChildren(...kids);
    pick.forEach((b, i) => b.setAttribute('aria-pressed', i === to || i === from));
    facts.forEach((b, i) => b.setAttribute('aria-pressed', factors[i] === f));
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === j));
    add.textContent = vi ? `Cộng ${show(f)} × hàng ${from + 1} vào hàng ${to + 1}` : `Add ${show(f)} × row ${from + 1} to row ${to + 1}`;
    mult.textContent = vi ? `Hàng ${to + 1} × ${show(f)}` : `Row ${to + 1} × ${show(f)}`;
    swap.textContent = vi ? `Đổi hàng ${from + 1} và ${to + 1}` : `Swap rows ${from + 1} and ${to + 1}`;
    undo.style.opacity = past.length ? 1 : 0.4;
    const steps = vi ? `Số bước: ${past.length}.` : `Steps: ${past.length}.`;
    say.textContent = [note, done ? (vi ? `Xong. Tờ mẫu tự nói ra: ${m.map(r => r[3]).join(', ')}.` : `Finished. The form says by itself: ${m.map(r => r[3]).join(', ')}.`) : '', steps].filter(Boolean).join(' ');
  }
  const row = (...k) => el('div', { class: 'row' }, ...k);
  box.append(svg, say, row(...pick), row(...facts), row(add, mult, swap), row(undo, both), row(...tabs)); start();
});
