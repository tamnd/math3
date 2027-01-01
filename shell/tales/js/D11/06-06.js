// The play of the workshop: ropes between six posts, and a count of the elbows for each pair of posts.
Tales.start('rope-ring', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', PALE = '#d8d4c8';
  const POSTS = [...'ABCDEF'], PAIRS = POSTS.flatMap((a, i) => POSTS.slice(i + 1).map(b => a + b));
  const at = Object.fromEntries(POSTS.map((p, i) => [p, [150 - 112 * Math.sin(-Math.PI / 3 * i), 150 - 112 * Math.cos(Math.PI / 3 * i)]]));
  const tied = new Set(['AB', 'BC', 'CD', 'AD', 'EF']), kinds = new Set(), key = (a, b) => a < b ? a + b : b + a;
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Bên trái: sáu cọc và các sợi dây. Bên phải: mười lăm ô, mỗi cặp cọc một ô, trong ô là số khuỷu dây của cặp ấy.' : 'On the left six posts with their ropes. On the right fifteen boxes, one for each pair of posts, with the number of its elbows.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const middles = pair => POSTS.filter(m => !pair.includes(m) && tied.has(key(m, pair[0])) && tied.has(key(m, pair[1])));
  const ends = p => [...tied].filter(r => r.includes(p)).length;
  function look() {
    const mid = PAIRS.map(middles), rings = [];
    mid.forEach((m, i) => { for (const s of m.slice(1)) rings.push([PAIRS[i][0], m[0], PAIRS[i][1], s]); });
    return { mid, rings, elbows: mid.reduce((n, m) => n + m.length, 0) };
  }
  function draw({ mid, rings }) {
    const hot = new Set(rings.flatMap(r => r.map((p, i) => key(p, r[(i + 1) % 4])))), kids = [];
    for (const r of tied) {
      const [p, q] = [at[r[0]], at[r[1]]];
      kids.push(el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: hot.has(r) ? ORANGE : BLUE, 'stroke-width': hot.has(r) ? 7 : 3.5 }));
    }
    for (const p of POSTS) kids.push(el('circle', { cx: at[p][0], cy: at[p][1], r: 17, fill: INK }), el('text', { x: at[p][0], y: at[p][1] + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#fff' }, p));
    PAIRS.forEach((pair, i) => {
      const x = 322 + 62 * (i % 5), y = 30 + 88 * Math.floor(i / 5), n = mid[i].length;
      kids.push(el('text', { x: x + 27, y: y - 6, 'text-anchor': 'middle', 'font-size': 19, fill: INK }, pair),
        el('rect', { x, y, width: 54, height: 46, rx: 5, fill: n > 1 ? '#fbe3cc' : '#fff', stroke: n > 1 ? ORANGE : PALE, 'stroke-width': n > 1 ? 4 : 2 }));
      for (let k = 0; k < n; k++) { const c = x + 27 + 11 * (k - (n - 1) / 2); kids.push(el('line', { x1: c - 3, y1: y + 36, x2: c + 3, y2: y + 10, stroke: INK, 'stroke-width': 4 })); }
    });
    svg.replaceChildren(...kids);
  }
  function tell({ rings, elbows }) {
    let s = vi ? `${tied.size} sợi dây, ${elbows} khuỷu dây. ` : `Ropes: ${tied.size}. Elbows: ${elbows}. `;
    if (rings.length) s += vi ? `Có vòng bốn cọc: ${rings[0].join(', ')}. Ô viền đậm có hơn một nét gạch.` : `There is a ring of four: ${rings[0].join(', ')}. The boxes with a thick edge have more than one stroke.`;
    else if (tied.size < 7) s += vi ? 'Không có vòng bốn cọc nào.' : 'There is no ring of four.';
    else {
      const most = Math.max(...POSTS.map(ends)), threes = PAIRS.filter(p => tied.has(p) && middles(p).length).length / 3;
      kinds.add(most + ' ' + (most === 3 ? threes : 0));
      s += vi ? `Bảy sợi dây mà không có vòng bốn cọc nào! Bạn đã tìm được ${kinds.size} trong 4 kiểu.` : `Seven ropes and no ring of four! You have found ${kinds.size} of the 4 kinds.`;
    }
    say.textContent = s;
  }
  const buttons = PAIRS.map(r => el('button', { type: 'button', 'aria-label': vi ? `Dây từ ${r[0]} đến ${r[1]}` : `Rope from ${r[0]} to ${r[1]}`, onclick: () => { tied.has(r) ? tied.delete(r) : tied.add(r); show(); } }, r));
  function show() {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', tied.has(PAIRS[i])));
    const now = look(); draw(now); tell(now);
  }
  box.append(svg, say, el('div', { class: 'row' }, ...buttons),
    el('div', { class: 'row' }, el('button', { type: 'button', onclick: () => { tied.clear(); show(); } }, vi ? 'Tháo hết dây' : 'Take all ropes off')));
  show();
});
