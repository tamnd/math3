Tales.start('cup-strings', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', CUPS = 13, CX = 320, CY = 205, R = 160, r = 22;
  const COLOURS = ['#c2570c', '#2a6fbf', '#4d7c3a', '#3b3a36', '#8a5a9c', '#a07b1f'], DASHES = ['', '10 6', '2 7', '15 5 2 5', '6 4', '1 6'];
  let a = 0; const tried = new Set();
  const spot = k => k === 0 ? [CX + 260, CY + 150] : [CX + R * Math.sin(k * Math.PI / 6), CY - R * Math.cos(k * Math.PI / 6)];
  function loops() {
    const seen = new Set(), out = [];
    for (let k = 1; k < CUPS; k++) {
      if (seen.has(k)) continue;
      const loop = [k]; seen.add(k);
      for (let m = k * a % CUPS; m !== k; m = m * a % CUPS) { loop.push(m); seen.add(m); }
      out.push(loop);
    }
    return out;
  }
  // one straight string with an arrow at its end, or at both ends if two cups lead to each other
  function string(k, m, colour, dash, twice) {
    const [x, y] = spot(k), [u, v] = spot(m), t = Math.atan2(v - y, u - x), c = Math.cos(t), s = Math.sin(t), out = [], from = r + (twice ? 11 : 1);
    out.push(el('line', { x1: x + from * c, y1: y + from * s, x2: u - (r + 11) * c, y2: v - (r + 11) * s, stroke: colour, 'stroke-width': 3.4, 'stroke-dasharray': dash }));
    const head = (px, py, q) => { const p = w => `${px - 14 * Math.cos(q + w)},${py - 14 * Math.sin(q + w)}`; out.push(el('polygon', { points: `${px},${py} ${p(.42)} ${p(-.42)}`, fill: colour })); };
    head(u - (r + 2) * c, v - (r + 2) * s, t);
    if (twice) head(x + (r + 2) * c, y + (r + 2) * s, t + Math.PI);
    return out;
  }
  const svg = el('svg', { viewBox: '0 0 640 410', role: 'img', 'aria-label': vi ? 'Mười hai chiếc tách trên mặt đồng hồ, tách 0 đứng bên cạnh. Dây kéo từ mỗi tách đến tách có số gấp lên theo số nhân.' : 'Twelve cups on a clock face and cup 0 beside it. From each cup a string goes to the cup with the multiplied number.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const picks = Array.from({ length: CUPS - 1 }, (_, i) => el('button', { type: 'button', 'aria-label': vi ? `Nhân ${i + 1}` : `Times ${i + 1}`, onclick: () => { a = i + 1; tried.add(a); draw(); } }, `× ${i + 1}`));
  function draw() {
    const all = a ? loops() : [], kids = [el('circle', { cx: CX, cy: CY, r: R + 34, fill: '#fff', stroke: '#b9b2a0', 'stroke-width': 2 })];
    if (a > 1) all.forEach((loop, i) => (loop.length === 2 ? loop.slice(0, 1) : loop).forEach((k, j) => kids.push(...string(k, loop[(j + 1) % loop.length], COLOURS[i % 6], all.length > 1 ? DASHES[i % 6] : '', loop.length === 2))));
    for (let k = 0; k < CUPS; k++) {
      const [x, y] = spot(k);
      kids.push(el('circle', { cx: x, cy: y, r, fill: k ? '#fff' : '#f0e6cf', stroke: INK, 'stroke-width': 2.4 }), el('text', { x, y: y + 7, fill: INK, 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle' }, String(k)));
    }
    svg.replaceChildren(...kids);
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === a)));
    if (!a) { say.textContent = vi ? 'Chưa có sợi dây nào. Hãy đoán số nhân cho vòng dây năm tách, rồi chọn số ấy.' : 'No strings yet. Guess which multiplier makes a loop of five cups, and choose it.'; return; }
    const size = all[0].length, n = all.length, first = all[0].join(', ');
    let words;
    if (a === 1) words = vi ? 'Nhân 1: tách nào cũng chỉ nối với chính mình, nên có 12 vòng, mỗi vòng 1 tách.' : 'Times 1: each cup is tied to itself only, so there are 12 loops of 1 cup.';
    else if (n === 1) words = vi ? `Nhân ${a}: một vòng dây qua cả 12 tách: ${first}, rồi về 1.` : `Times ${a}: one loop through all 12 cups: ${first}, and back to 1.`;
    else words = vi ? `Nhân ${a}: ${n} vòng, mỗi vòng ${size} tách. Vòng của tách 1 là ${first}, rồi về 1.` : `Times ${a}: ${n} loops of ${size} cups. The loop of cup 1 is ${first}, and back to 1.`;
    if (tried.size === CUPS - 1) words += vi ? ' Bạn đã thử cả mười hai số: có vòng 1, 2, 3, 4, 6 và 12 tách, không có vòng 5 tách.' : ' You have tried all twelve: there are loops of 1, 2, 3, 4, 6 and 12 cups, and none of 5.';
    else words += vi ? ` Đã thử ${tried.size} trên 12 số nhân.` : ` Tried so far: ${tried.size} of 12 multipliers.`;
    say.textContent = words;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks)); draw();
});
