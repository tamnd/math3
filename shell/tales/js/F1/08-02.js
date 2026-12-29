Tales.start('hidden-stone', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36', COL = ['#c9c5ba', '#bdb8ab', '#d2cec3'], RED = '#c2410c', GREEN = '#4d7c5a';
  // rod, does it go into the whole row, does it go into each stone that can be seen, answer (in, out, open), hidden stones that agree with the slip of paper
  const ROWS = [
    { d: 6, whole: 1, seen: [[18, 1], [12, 1]], ans: 'in', hid: [24] },
    { d: 6, whole: 0, seen: [[24, 1], [18, 1]], ans: 'out', hid: [20] },
    { d: 6, whole: 1, seen: [[20, 0], [18, 1]], ans: 'out', hid: [22] },
    { d: 5, whole: 1, seen: [[15, 1], [10, 1], [20, 1]], ans: 'in', hid: [25] },
    { d: 6, whole: 1, seen: [[20, 0], [16, 0]], ans: 'open', hid: [24], alt: [[20, 14], 26] },
    { d: 6, whole: 0, seen: [[20, 0], [12, 1]], ans: 'open', hid: [18], alt: [[20, 12], 21] },
    { d: 2, whole: 1, seen: [[17, 0], [21, 0]], ans: 'in', hid: [20] },
  ];
  let k = 0, said = null, right = 0;
  const svg = el('svg', { viewBox: '0 0 420 300', role: 'img' }), tools = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (name, f, more = {}) => el('button', { type: 'button', onclick: f, ...more }, name);
  const txt = (x, y, s, size, fill = INK) => { const e = el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill }); e.textContent = s; return e; };
  const rect = (x, y, w, h, fill, more = {}) => el('rect', { x, y, width: w, height: h, rx: 2.5, fill, stroke: INK, 'stroke-width': 1.5, ...more });
  const tick = ok => ok ? '✓' : '✗', shade = ok => ok ? GREEN : RED;
  function row(y, stones, hidden, d, open, u) {
    const out = []; let x = 24;
    stones.forEach(([s, ok], i) => { out.push(rect(x, y, s * u, 40, COL[i % 3]), txt(x + s * u / 2, y + (open ? 18 : 28), tick(ok), open ? 15 : 22, shade(ok))); if (open) out.push(txt(x + s * u / 2, y + 34, s, 14)); x += s * u; });
    const w = hidden * u, ok = hidden % d === 0;
    if (open) out.push(rect(x, y, w, 40, '#e6d9b8', { 'stroke-width': 2.4 }), txt(x + w / 2, y + 18, tick(ok), 15, shade(ok)), txt(x + w / 2, y + 34, hidden, 14));
    else out.push(el('path', { d: `M${x - 8} ${y + 52} C${x} ${y - 6} ${x + w * .2} ${y - 24} ${x + w * .5} ${y - 24} C${x + w * .85} ${y - 24} ${x + w} ${y - 4} ${x + w + 6} ${y + 52} Z`, fill: '#a3835e', stroke: INK, 'stroke-width': 1.5 }), txt(x + w / 2, y + 28, '?', 28, '#fffdf7'));
    x += w; const yy = y + 68, total = stones.reduce((a, s) => a + s[0], 0) + hidden;
    out.push(el('path', { d: `M24 ${yy} H${x} M24 ${yy - 7} v14 M${x} ${yy - 7} v14`, stroke: RED, 'stroke-width': 2.2 }), rect(24, yy - 4, d * u, 8, '#c79a2b', { 'stroke-width': 1.1 }), txt(12 + x / 2, yy + 26, `${tick(total % d === 0)}${open ? ' ' + total : ''}`, open ? 15 : 22, shade(total % d === 0)));
    return out;
  }
  const NAME = { in: T('It goes in', 'Vừa, không thừa'), out: T('It leaves a rest', 'Còn thừa'), open: T('Nobody can know', 'Không ai biết được') };
  function draw() {
    if (k === ROWS.length) return end();
    const r = ROWS[k], sum = r.seen.reduce((a, s) => a + s[0], 0) + Math.max(r.hid[0], r.alt ? r.alt[1] : 0), u = 372 / Math.max(sum, 52), kids = [rect(0, 0, 420, 300, '#eef0e4', { stroke: 'none' })];
    if (said && r.alt) kids.push(...row(30, r.seen, r.hid[0], r.d, true, u), ...row(166, r.alt[0].map((s, i) => [s, r.seen[i][1]]), r.alt[1], r.d, true, u));
    else kids.push(...row(96, r.seen, r.hid[0], r.d, !!said, u));
    svg.replaceChildren(...kids);
    const seen = r.seen.map(s => s[1] ? T('goes in', 'vừa') : T('leaves a rest', 'còn thừa')).join(', ');
    const slip = T(`Row ${k + 1} of ${ROWS.length}. The rod has ${r.d} fingers. Whole row: ${r.whole ? 'goes in' : 'leaves a rest'}. The stones that can be seen: ${seen}. And the hidden one?`, `Hàng ${k + 1} trên ${ROWS.length}. Cây thước dài ${r.d} ngón. Cả hàng: ${r.whole ? 'vừa' : 'còn thừa'}. Những hòn nhìn thấy: ${seen}. Còn hòn bị che?`);
    svg.setAttribute('aria-label', slip);
    if (!said) { say.textContent = slip; tools.replaceChildren(...['in', 'out', 'open'].map(a => btn(NAME[a], () => { said = a; if (a === r.ans) right++; draw(); }))); return; }
    say.textContent = (said === r.ans ? T('Yes. ', 'Đúng. ') : T(`Not quite: ${NAME[r.ans].toLowerCase()}. `, `Chưa đúng: ${NAME[r.ans].toLowerCase()}. `)) + why(r);
    tools.replaceChildren(btn(k + 1 < ROWS.length ? T('Next row', 'Hàng tiếp theo') : T('Count the stars', 'Đếm sao'), () => { k++; said = null; draw(); }));
  }
  function why(r) {
    if (r.d === 2) return T('This is the odd one. Two stones leave a rest, but with a rod of two a rest is always one finger, and one and one make a new rod. So here one does know.', 'Hàng này mới lạ. Hai hòn còn thừa, nhưng với cây thước hai ngón thì mẩu thừa lúc nào cũng là một ngón, mà một với một lại thành một cây thước. Nên ở đây thì biết được.');
    if (r.ans === 'open') return r.whole ? T('Both rows have the same ticks. Two rests can cover up for each other, or they can need the hidden stone to help.', 'Hai hàng có dấu y như nhau. Hai mẩu thừa có thể bù cho nhau, mà cũng có thể phải nhờ đến hòn bị che.') : T('Both rows have the same ticks. The rest of the row can come from the stone that you see, or from both of them together.', 'Hai hàng có dấu y như nhau. Mẩu thừa của cả hàng có thể do hòn nhìn thấy, mà cũng có thể do cả hai hòn góp lại.');
    if (r.ans === 'in') return T('It begins at a scratch and it stops at a scratch.', 'Nó bắt đầu ở một vạch và kết thúc ở một vạch.');
    return r.whole ? T('One stone leaves a rest, and yet the row comes out. Somebody must have made up for it, and only one can have done it.', 'Một hòn còn thừa mà cả hàng lại vừa. Phải có ai bù vào, và chỉ có một hòn bù được.') : T('It begins at a scratch. If it stopped at one too, the whole row would come out.', 'Nó bắt đầu ở một vạch. Nếu nó cũng kết thúc ở một vạch thì cả hàng đã vừa.');
  }
  function end() {
    svg.replaceChildren(rect(0, 0, 420, 300, '#eef0e4', { stroke: 'none' }), ...ROWS.map((_, i) => txt(54 + i * 52, 160, i < right ? '★' : '☆', 40, '#c79a2b')));
    svg.setAttribute('aria-label', `${right} / ${ROWS.length}`);
    say.textContent = T(`${right} of ${ROWS.length} stars: not seen, but known. ${right === ROWS.length ? 'Jexver would like to have you in the yard.' : 'Try the rows again.'}`, `${right} trên ${ROWS.length} ngôi sao: không nhìn thấy, nhưng biết. ${right === ROWS.length ? 'Anh Jexver muốn mời bạn về làm ở bãi đá.' : 'Bạn thử lại các hàng ấy xem.'}`);
    tools.replaceChildren(btn(T('Begin again', 'Làm lại'), () => { k = 0; said = null; right = 0; draw(); }));
  }
  box.append(svg, say, tools);
  draw();
});
