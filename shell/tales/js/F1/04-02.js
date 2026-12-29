Tales.start('lid-question', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 236, INK = '#3b3a36';
  // A thing is a letter, a box is a list. The pairs and the answers are checked in sums.py. The fourth item says why.
  const rounds = [
    [['d', 'k', 'c'], ['d', 'k'], 'part', vi ? 'Đổ hộp nhỏ ra: vịt và chìa khóa đều có trong hộp lớn. Nhưng hộp lớn không có chiếc hộp nào bên trong.' : 'Pour out the small box: the duck and the key are both in the large one. But no box is lying in the large one.'],
    [['c', ['d', 'k']], ['d', 'k'], 'in', vi ? 'Hộp nhỏ nằm trong hộp lớn, nắp đậy. Hỏi hộp lớn về con vịt thì nó nói không.' : 'The small box is lying there, shut. If you ask the large box about the duck, it says no.'],
    [['d', 'k'], ['d', 's'], 'none', vi ? 'Cái thìa không có trong hộp lớn. Chỉ một vật thiếu là đủ.' : 'The spoon is not in the large box. One thing that is missing is enough.'],
    [['d', 'k'], [], 'part', vi ? 'Đổ hộp rỗng ra thì chẳng có gì thiếu cả. Nhưng không ai bỏ hộp rỗng vào đây.' : 'Pour out the empty box: nothing is missing. But nobody has put the empty box in.'],
    [['s', []], [], 'both', vi ? 'Hộp rỗng nằm ở đó, và hộp rỗng thì lúc nào cũng là một phần.' : 'The empty box is lying there, and it is a part of each box anyway.'],
    [['5', ['5']], ['5'], 'both', vi ? 'Hộp nhỏ có số 5 nằm ở đó. Và số 5 cũng nằm ở đó, không có hộp.' : 'The small box with the 5 is lying there. And the 5 is lying there too, without a box.'],
    [[[['5']]], ['5'], 'none', vi ? 'Trong hộp lớn chỉ có một vật: một chiếc hộp, và trong hộp ấy có hộp số 5. Hộp lớn không nhìn được qua hai lớp nắp.' : 'There is only one thing in the large box: a box with the box of the 5 in it. The large box cannot see through two lids.']];
  const words = vi ? { in: 'nằm trong', part: 'là một phần', both: 'cả hai', none: 'không cái nào' } : { in: 'lies in it', part: 'is a part', both: 'both', none: 'neither' };
  const names = vi ? { d: 'vịt', k: 'chìa khóa', c: 'cây đèn nến', s: 'thìa', 5: 'số 5' } : { d: 'duck', k: 'key', c: 'candlestick', s: 'spoon', 5: 'the number 5' };
  let r = 0, right = 0, first = true, solved = false, over = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (name, f) => el('button', { type: 'button', onclick: f }, name);
  const P = (d, fill, w = 1.4) => el('path', { d, fill, stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round' }), C = (cx, cy, q, fill, w = 1.4) => el('circle', { cx, cy, r: q, fill, stroke: INK, 'stroke-width': w });
  const pic = {
    d: () => [P('M-22 -2 C-24 14 14 18 18 2 C19 -4 12 -6 8 -8 C2 -4 -14 -2 -22 -2 Z', '#e0b23c'), C(12, -14, 8.5, '#e0b23c'), P('M19 -15 L29 -12 L19 -9 Z', '#c2410c', 1), C(14, -16, 1, INK), C(-10, 16, 4, '#b08a5b', 1), C(9, 16, 4, '#b08a5b', 1)],
    k: () => [6.4, 3.6].flatMap((w, i) => [['circle', { cx: -14, cy: 0, r: 8 }], ['path', { d: 'M-5 0 H20 M12 0 V8 M19 0 V9' }]].map(([t, a]) => el(t, { ...a, fill: 'none', stroke: i ? '#c79a2b' : INK, 'stroke-width': w }))),
    c: () => [P('M-14 16 H14 L10 10 H4 V-4 H9 V-9 H-9 V-4 H-4 V10 H-10 Z', '#c79a2b'), el('rect', { x: -5, y: -27, width: 10, height: 18, fill: '#fffdf7', stroke: INK }), P('M0 -27 v-5', 'none')],
    s: () => [P('M-2 6 L-3.4 22 Q0 26 3.4 22 L2 6 Z', '#d5dbe0'), el('ellipse', { cx: 0, cy: -8, rx: 9, ry: 14, fill: '#d5dbe0', stroke: INK, 'stroke-width': 1.4 })],
    5: () => [C(0, 0, 17, '#fffdf7', 1.6), el('text', { x: 0, y: 8, 'font-size': 24, 'text-anchor': 'middle', fill: INK }, '5')]
  };
  const put = (kids, x, y, s) => { const g = el('g', { transform: `translate(${x} ${y}) scale(${s})` }); g.append(...kids); return g; };
  const width = b => Array.isArray(b) ? Math.max(70, 26 + b.reduce((a, t) => a + width(t) + 8, 0)) : 58;
  // An open box with its left lower corner at (0, 0). The empty box is flat and grey.
  function crate(b) {
    const w = width(b), grey = !b.length, deep = b.some(t => Array.isArray(t) && t.length) ? (b.some(t => Array.isArray(t) && t.some(Array.isArray)) ? 132 : 102) : grey ? 26 : 62, g = el('g');
    g.append(P(`M0 0 L8 ${-deep} H${w - 8} L${w} 0 Z`, grey ? '#59616a' : '#8f6b3c'));
    let x = 15; for (const t of b) { const q = width(t); g.append(Array.isArray(t) ? put([crate(t)], x, -8, 1) : put(pic[t](), x + q / 2 - 2, -24, 1)); x += q + 8; }
    g.append(el('rect', { x: 0, y: -10, width: w, height: 22, fill: grey ? '#8b939a' : '#c99f66', stroke: INK, 'stroke-width': 1.5 })); return g;
  }
  const tell = b => b.length ? (vi ? 'hộp có ' : 'a box with ') + b.map(t => Array.isArray(t) ? tell(t) : names[t]).join(vi ? ' và ' : ' and ') : (vi ? 'hộp rỗng' : 'the empty box');
  function draw() {
    const [large, small] = rounds[r], a = width(large), b = width(small), kids = [el('rect', { width: W, height: H, fill: '#e9e2d0' })], s = Math.min(1.1, 362 / (a + b)), gap = (W - (a + b) * s) / 3, bx = gap + a * s / 2, ax = W - gap - b * s / 2;
    kids.push(put([crate(large)], bx - a * s / 2, 180, s), put([crate(small)], ax - b * s / 2, 180, s));
    kids.push(el('text', { x: bx, y: 222, 'font-size': 22, 'text-anchor': 'middle', 'font-style': 'italic', fill: INK }, 'B'), el('text', { x: ax, y: 222, 'font-size': 22, 'text-anchor': 'middle', 'font-style': 'italic', fill: INK }, 'A'));
    kids.push(el('text', { x: 24, y: 30, 'font-size': 16, fill: '#8b8476' }, `${r + 1} / ${rounds.length}`));
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', (vi ? 'Hộp lớn B: ' : 'The large box B: ') + tell(large) + (vi ? '. Hộp nhỏ A: ' : '. The small box A: ') + tell(small) + '.');
    rows.replaceChildren(...(solved ? [] : Object.keys(words).map(w => btn(words[w], () => answer(w)))));
    tools.replaceChildren(...(solved && !over ? [btn(vi ? 'Cặp tiếp theo' : 'Next pair', next)] : []), btn(vi ? 'Làm lại' : 'Again', start));
  }
  function answer(w) {
    const [, , ok, why] = rounds[r];
    if (w !== ok) {
      first = false; const yes = k => k === ok || ok === 'both';
      say.textContent = w === 'none' ? (vi ? 'Có đấy. Hãy nhìn cả hai cách: bỏ vào và đổ ra.' : 'There is something. Look at both ways: put it in, and pour it out.')
        : (w === 'in' || w === 'both') && !yes('in') ? (vi ? 'Hãy tìm hộp A trong hộp lớn, nguyên cả hộp. Không thấy đâu.' : 'Look for the box A in the large one, as it is, with its lid. It is not lying there.')
          : (w === 'part' || w === 'both') && !yes('part') ? (vi ? 'Đổ A ra rồi tìm từng vật trong hộp lớn. Có vật không nằm thẳng ở đó.' : 'Pour out A and look for each thing in the large box. Something does not lie there itself.')
            : (vi ? 'Điều ấy đúng, nhưng chưa hết.' : 'That is true, but it is not all.'); return;
    }
    solved = true; if (first) right++; over = r === rounds.length - 1; draw();
    say.textContent = why + (over ? (vi ? ` Hết rồi. Đúng ngay lần đầu: ${right} trên ${rounds.length}.` : ` That was the last one. Right at the first try: ${right} of ${rounds.length}.`) : '');
  }
  function next() { r++; first = true; solved = false; draw(); ask(); }
  const ask = () => { say.textContent = vi ? 'Hộp nhỏ A nằm trong hộp lớn B, hay là một phần của B?' : 'Does the small box A lie in the large box B, or is it a part of B?'; };
  function start() { r = 0; right = 0; first = true; solved = false; over = false; draw(); ask(); }
  box.append(svg, rows, say, tools);
  start();
});
