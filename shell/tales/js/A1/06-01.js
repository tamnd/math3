Tales.start('rules', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 292, K = 15, INK = '#3b3a36', BLUE = '#1d4ed8', GREEN = '#4d7c5a', RED = '#c2410c';
  const gates = [
    { name: vi ? 'Cổng kéo dài' : 'Stretching gate', c: '#b98d3c', f: (x, y) => [2 * x, y], ok: true, why: vi ? 'Số thứ nhất gấp đôi, trước hay sau khi cộng thì cũng vậy.' : 'It doubles the first number, and it is all the same if one adds before or after.' },
    { name: vi ? 'Cổng xô nghiêng' : 'Leaning gate', c: '#b98d3c', f: (x, y) => [x + y, y], ok: true, why: vi ? 'Mọi thứ nghiêng đi, nhưng tổng vẫn là tổng.' : 'Everything comes out askew, but a sum stays a sum.' },
    { name: vi ? 'Cổng dẹt' : 'Flat gate', c: '#b98d3c', f: (x, y) => [x, 0], ok: true, why: vi ? 'Nó làm mất nhiều thứ, nhưng hai điều trên tấm bảng thì nó giữ.' : 'It loses a great deal, but it keeps the two rules.' },
    { name: vi ? 'Cổng đỏ' : 'Red gate', c: RED, f: (x, y) => [x + 1, y], ok: false, why: vi ? 'Không có gì đi vào mà vẫn có một ô đi ra.' : 'Nothing goes in, and one square comes out.' },
    { name: vi ? 'Cổng gấp' : 'Folding gate', c: GREEN, f: (x, y) => [Math.abs(x), y], ok: false, why: vi ? 'Khi hai thanh cùng chỉ về một phía thì nó ngoan. Hãy cho một thanh chỉ sang trái, một thanh chỉ sang phải.' : 'It behaves well as long as both rods point to the same side. Send one to the left and one to the right.' }
  ];
  let g = 0, seen = [false, false, false, false, false], v = [1, 2, 3, 1];
  const pair = p => `(${num(p[0], 0)}, ${num(p[1], 0)})`, add = (a, b) => [a[0] + b[0], a[1] + b[1]], same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bên trái là hai thanh trước cánh cổng, bên phải là những gì đi ra' : 'On the left two rods before the gate, on the right what comes out' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), verdict = el('p', { class: 'say', 'aria-live': 'polite' });
  const pick = gates.map((q, i) => el('button', { type: 'button', onclick: () => { g = i; verdict.textContent = ''; draw(); } }, q.name));
  const names = vi ? ['Thanh xanh dương, sang phải', 'Thanh xanh dương, lên trên', 'Thanh xanh lá, sang phải', 'Thanh xanh lá, lên trên'] : ['Blue rod, to the right', 'Blue rod, up', 'Green rod, to the right', 'Green rod, up'];
  const sliders = names.map((n, i) => el('input', { type: 'range', name: `rod${i}`, min: -3, max: 3, step: 1, value: v[i], 'aria-label': n, oninput: e => { v[i] = +e.target.value; draw(); } }));
  sliders.forEach(s => { s.style.flex = '1'; s.style.minWidth = '6em'; });
  const row = (i, c) => { const t = el('span', {}, vi ? (i ? 'Thanh xanh lá' : 'Thanh xanh dương') : (i ? 'Green rod' : 'Blue rod')); t.style.color = c; return el('div', { class: 'row' }, t, sliders[i], sliders[i + 1]); };
  function board(cx, u, w, whole) {
    const cy = 176, at = p => [cx + K * p[0], cy - K * p[1]], s = add(u, w), kids = [el('rect', { x: cx - 105, y: cy - 105, width: 210, height: 210, fill: '#f4f0e4' })];
    for (let i = -7; i <= 7; i++) kids.push(el('line', { x1: cx + K * i, x2: cx + K * i, y1: cy - 105, y2: cy + 105, stroke: '#ddd6c4' }), el('line', { x1: cx - 105, x2: cx + 105, y1: cy + K * i, y2: cy + K * i, stroke: '#ddd6c4' }));
    const clip = el('g'); const L = (a, b, c, w2) => clip.append(Tales.arrow(...at(a), ...at(b), c, w2));
    L([0, 0], u, BLUE, 2.8); L(u, s, GREEN, 2.8); L([0, 0], whole, INK, 3.4);
    if (!same(s, whole)) { const [a, b] = [at(whole), at(s)]; clip.append(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: RED, 'stroke-width': 4, 'stroke-dasharray': '5 4' })); }
    clip.append(el('circle', { cx, cy, r: 4, fill: '#c79a2b', stroke: INK })); kids.push(clip); return kids;
  }
  function draw() {
    const q = gates[g], u = [v[0], v[1]], w = [v[2], v[3]], s = add(u, w), a = q.f(...u), b = q.f(...w), one = add(a, b), all = q.f(...s);
    // The flat gate and the stretching gate can send the end of a rod outside the board, so the right board has its own scale.
    const far = Math.max(7, ...[a, one, all].flat().map(Math.abs)), k = 7 / far, small = p => [p[0] * k, p[1] * k];
    const kids = [el('rect', { width: W, height: H, fill: '#fffdf7' }), ...board(112, u, w, s), ...board(348, small(a), small(b), small(all))];
    kids.push(el('path', { d: 'M208 60 V34 A22 22 0 0 1 252 34 V60 H244 V34 A14 14 0 0 0 216 34 V60 Z', fill: q.c, stroke: INK, 'stroke-width': 1.4 }));
    kids.push(el('text', { x: 112, y: 58, 'font-size': 15, 'text-anchor': 'middle', fill: INK }, `${pair(u)} + ${pair(w)} = ${pair(s)}`));
    kids.push(el('text', { x: 348, y: 58, 'font-size': 15, 'text-anchor': 'middle', fill: same(one, all) ? INK : RED }, `${pair(one)} ${same(one, all) ? '=' : '≠'} ${pair(all)}`));
    svg.replaceChildren(...kids); pick.forEach((b2, i) => b2.setAttribute('aria-pressed', i === g));
    say.textContent = (vi ? `Từng thanh một: ${pair(a)} và ${pair(b)}, nối lại được ${pair(one)}. Đi cùng nhau: ${pair(all)}. ` : `One by one: ${pair(a)} and ${pair(b)}, end to end ${pair(one)}. Together: ${pair(all)}. `)
      + (same(one, all) ? (vi ? 'Lần này hai kết quả bằng nhau.' : 'This time they agree.') : (vi ? 'Hai kết quả khác nhau.' : 'They do not agree.'));
  }
  function judge(yes) {
    const q = gates[g];
    if (yes === q.ok) { seen[g] = true; const n = seen.filter(Boolean).length; verdict.textContent = `${vi ? 'Đúng.' : 'Right.'} ${q.why} ${n === 5 ? (vi ? 'Bạn đã xét đủ năm cánh cổng.' : 'You have judged all five gates.') : (vi ? `Đã xét ${n} trên 5 cánh cổng.` : `${n} of 5 gates judged.`)}`; }
    else verdict.textContent = q.ok ? (vi ? 'Vậy hãy tìm hai thanh mà hai kết quả khác nhau. Người giữ sảnh chờ.' : 'Then find two rods for which the results do not agree. The keeper waits.') : (vi ? 'Với hai thanh này thì có thể. Hãy thử những thanh khác, cả những thanh chỉ sang trái và cả thanh không có gì.' : 'With these two rods, perhaps. Try others, also some that point to the left, and also no rod at all.');
  }
  box.append(svg, say, el('div', { class: 'row' }, ...pick), row(0, BLUE), row(2, GREEN), el('div', { class: 'row' }, el('button', { type: 'button', onclick: () => judge(true) }, vi ? 'Nó thuộc về sảnh' : 'It belongs in the hall'), el('button', { type: 'button', onclick: () => judge(false) }, vi ? 'Nó không thuộc về sảnh' : 'It does not belong')), verdict);
  draw();
});
