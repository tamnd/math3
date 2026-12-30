// Two plays: ten strips to send home, and the last rug that is needed.
Tales.start('send-home', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', RED = '#c2410c', LONG = 24;
  const STRIPS = { A: [-1, 7], B: [-1, 4], C: [3, 9], D: [6, 13], E: [8, 17], F: [12, 19], G: [13, 20], H: [16, 22], I: [18, 26], J: [20, 26] };
  const NAMES = Object.keys(STRIPS), keep = new Set(NAMES), X = v => 60 + 21.6 * v;
  // the closed pieces of the string that a set of strips leaves bare; [a, a] is a single point
  const bare = names => {
    const out = []; let at = 0;
    for (const [a, b] of names.map(k => STRIPS[k]).sort((p, q) => p[0] - q[0])) { if (a >= at) out.push([at, a]); at = Math.max(at, b); }
    if (at <= LONG) out.push([at, LONG]);
    return out;
  };
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Mười dải giấy trên sợi dây từ 0 đến 24. Bấm vào một dải để trả về hoặc lấy lại.' : 'Ten strips over the string from 0 to 24. Press a strip to send it home or to take it back.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const flip = k => { keep.has(k) ? keep.delete(k) : keep.add(k); show(); };
  const buttons = NAMES.map(k => el('button', { type: 'button', onclick: () => flip(k) }, k));
  const part = ([a, b]) => a === b ? (vi ? `điểm ${a}` : `the point ${a}`) : (vi ? `từ ${a} đến ${b}` : `from ${a} to ${b}`);
  function show() {
    const kids = [], names = NAMES.filter(k => keep.has(k)), holes = bare(names), n = names.length, y = 292;
    NAMES.forEach((k, i) => {
      const [a, b] = STRIPS[k], on = keep.has(k), top = 8 + 26 * i;
      kids.push(el('g', { onclick: () => flip(k), style: 'cursor:pointer', opacity: on ? 1 : 0.35 },
        el('rect', { x: X(a), y: top, width: X(b) - X(a), height: 21, fill: on ? BLUE : '#fff', 'fill-opacity': on ? 0.25 : 1, stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }),
        el('text', { x: X((a + b) / 2), y: top + 16, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: INK }, k)));
    });
    kids.push(el('line', { x1: X(0), x2: X(LONG), y1: y, y2: y, stroke: INK, 'stroke-width': 5 }));
    for (const v of [0, 4, 8, 12, 16, 20, 24]) kids.push(el('text', { x: X(v), y: y + 28, 'text-anchor': 'middle', 'font-size': 16, fill: INK }, v));
    for (const [a, b] of holes) kids.push(a === b ? el('circle', { cx: X(a), cy: y, r: 8, fill: RED }) : el('line', { x1: X(a), x2: X(b), y1: y, y2: y, stroke: RED, 'stroke-width': 10 }));
    svg.replaceChildren(...kids);
    buttons.forEach((b, i) => {
      const k = NAMES[i], on = keep.has(k), [from, to] = STRIPS[k];
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', vi ? `Dải ${k}, từ ${from} đến ${to}, ${on ? 'đang giữ' : 'đã trả về'}` : `Strip ${k}, from ${from} to ${to}, ${on ? 'kept' : 'sent home'}`);
    });
    const list = names.join(', ');
    let s = n ? (vi ? `Đang giữ ${n} dải: ${list}. ` : `You keep ${n} strip${n > 1 ? 's' : ''}: ${list}. `) : (vi ? 'Đã trả hết. ' : 'All strips have gone home. ');
    if (holes.length) s += vi ? `Hở ${holes.map(part).join(', ')}. Bánh phải trả lại hộp.` : `Bare: ${holes.map(part).join(', ')}. The biscuits go back into the tin.`;
    else {
      s += vi ? `Sợi dây vẫn kín, được ${10 - n} cái bánh. ` : `The string is covered, and you have ${10 - n} biscuit${10 - n === 1 ? '' : 's'}. `;
      if (n === 4) s += vi ? 'Không thể ít hơn: chẳng dải nào che được hai trong bốn chỗ 0, 7, 13, 19.' : 'Fewer is not possible, for no strip covers two of the places 0, 7, 13, 19.';
      else if (names.every(k => bare(names.filter(m => m !== k)).length)) s += vi ? 'Bây giờ không bỏ được dải nào nữa. Vậy mà vẫn còn cách giữ ít hơn. Hãy lấy lại vài dải rồi thử cách khác.' : 'Now none of them can be spared. And yet fewer are possible. Take some strips back and try another way.';
      else s += vi ? 'Vẫn còn dải trả về được.' : 'Some strip can still go home.';
    }
    say.textContent = s;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...buttons),
    el('div', { class: 'row' }, el('button', { type: 'button', onclick: () => { NAMES.forEach(k => keep.add(k)); show(); } }, vi ? 'Lấy lại cả mười dải' : 'Take all ten back')));
  show();
});

Tales.start('last-rug', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', RED = '#c2410c', MAX = 250;
  const REACH = [2, 5, 10, 20, 50, 100, 200, 0];   // the rug over 0 ends at 1/q; 0 means that the point 0 is missing
  let q = 10, n = 5;
  const svg = el('svg', { viewBox: '0 0 640 290', role: 'img', 'aria-label': vi ? 'Sợi dây từ 0 đến 1 với tấm thảm đang giữ, và đoạn đầu được phóng to' : 'The string from 0 to 1 with the rugs that are kept, and its beginning enlarged' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function strip(kids, y, hi) {            // the string from 0 to hi, drawn 540 wide
    const X = v => 50 + 540 * Math.min(v, hi) / hi, left = 1 / (n + 1), e = q ? 1 / q : 0;
    const bar = (a, b, top, fill, o) => kids.push(el('rect', { x: X(a), y: top, width: Math.max(0, X(b) - X(a)), height: 24, fill, opacity: o }));
    const edge = (v, top) => kids.push(el('line', { x1: X(v), x2: X(v), y1: top, y2: top + 24, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
    bar(left, hi, y - 36, BLUE, 0.3); edge(left, y - 36);
    if (q) { bar(0, e, y - 64, ORANGE, 0.45); edge(e, y - 64); }
    if (q && hi === 1) { bar(0.9, 1, y - 64, ORANGE, 0.45); edge(0.9, y - 64); }
    kids.push(el('line', { x1: X(0), x2: X(hi), y1: y, y2: y, stroke: INK, 'stroke-width': 5 }));
    if (left > e) kids.push(el('line', { x1: X(e), x2: X(left), y1: y, y2: y, stroke: RED, 'stroke-width': 9 }));
    if (left >= e) kids.push(el('circle', { cx: X(left), cy: y, r: 7, fill: RED }));
    for (const v of hi === 1 ? [0, 1] : [0]) kids.push(el('circle', { cx: X(v), cy: y, r: 7, fill: q ? INK : '#fff', stroke: INK, 'stroke-width': 2 }));
    kids.push(el('text', { x: X(0), y: y + 28, 'text-anchor': 'middle', 'font-size': 17, fill: INK }, '0'));
    if (hi === 1) kids.push(el('text', { x: X(1), y: y + 28, 'text-anchor': 'middle', 'font-size': 17, fill: INK }, '1'));
    else kids.push(el('text', { x: X(left), y: y + 28, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: BLUE }, `1/${n + 1}`),
      ...(q ? [el('text', { x: X(e), y: y - 70, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: ORANGE }, `1/${q}`)] : []));
  }
  const input = el('input', { type: 'range', min: 1, max: MAX, value: n, id: 'last-rug-' + lang, oninput: () => set(+input.value) });
  const label = el('label', { for: 'last-rug-' + lang });
  const set = v => { n = Math.max(1, Math.min(MAX, v)); input.value = n; show(); };
  const move = d => el('button', { type: 'button', 'aria-label': (vi ? 'Đổi số tấm: ' : 'Change the number by ') + d, onclick: () => set(n + d) }, (d > 0 ? '+' : '−') + Math.abs(d));
  const ends = REACH.map(r => el('button', { type: 'button', onclick: () => { q = r; show(); } }, r ? `1/${r}` : (vi ? 'gỡ điểm 0 và 1' : 'no 0 and no 1')));
  function show() {
    const kids = [], left = 1 / (n + 1), hi = Math.min(0.999, 2.2 * Math.max(left, q ? 1 / q : 0));
    kids.push(el('path', { d: `M50 88 H${50 + 540 * hi} L590 260 H50 Z`, fill: BLUE, opacity: 0.07 }));
    strip(kids, 76, 1); strip(kids, 246, hi);
    svg.replaceChildren(...kids);
    ends.forEach((b, i) => b.setAttribute('aria-pressed', REACH[i] === q));
    label.textContent = (vi ? 'Giữ tấm số ' : 'Keep rug number ') + n;
    say.textContent = !q
      ? (vi ? `Không ai mang thảm cho điểm 0. Tấm số ${n} để hở mọi chỗ cho tới 1/${n + 1}. Vali không đóng được, với con số nào cũng vậy.` : `Nobody brings a rug for the point 0. Rug number ${n} leaves everything up to 1/${n + 1} bare. The suitcase does not close, whatever number you take.`)
      : n >= q ? (n === q ? (vi ? `Kín rồi! Tấm số ${n} là tấm đầu tiên lấp được khe. Ba tấm là đủ.` : `Covered! Rug number ${n} is the first that closes the gap. Three rugs are enough.`)
        : (vi ? `Kín rồi, ba tấm là đủ. Nhưng tấm số ${n} chưa phải tấm đầu tiên lấp được khe.` : `Covered, and three rugs are enough. But rug number ${n} is not the first that closes the gap.`))
      : n === q - 1 ? (vi ? `Hai tấm chạm nhau ở 1/${q}, và mép không thuộc về tấm nào. Hở đúng một điểm: 1/${q}.` : `The two rugs touch at 1/${q}, and the edge belongs to neither. Exactly one point is bare: 1/${q}.`)
      : (vi ? `Hở từ 1/${q} đến 1/${n + 1}. Vali chưa đóng được.` : `Bare from 1/${q} to 1/${n + 1}. The suitcase does not close yet.`);
  }
  box.append(svg, say, el('div', { class: 'row' }, label, input), el('div', { class: 'row' }, move(-10), move(-1), move(1), move(10)),
    el('p', {}, vi ? 'Tấm thảm ở điểm 0 dừng ở:' : 'The rug over 0 ends at:'), el('div', { class: 'row' }, ...ends));
  show();
});
