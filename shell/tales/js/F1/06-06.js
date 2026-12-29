Tales.start('right-lines', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c0392b';
  const T = vi ? { O: 'Lò Bánh', M: 'Cối Xay', F: 'Lò Rèn', W: 'Bánh Xe', C: 'Quầy Hàng' } : { O: 'the Oven', M: 'the Mill', F: 'the Forge', W: 'the Wheel', C: 'the Counter' };
  const D = vi ? { a: 'tất trái', A: 'giày trái', b: 'tất phải', B: 'giày phải' } : { a: 'the left sock', A: 'the left shoe', b: 'the right sock', B: 'the right shoe' };
  // The nets: name, places, lines from below to above, how many right lines there are (see sums.py), and what is shown in a circle.
  const NETS = [
    { t: vi ? 'Các phường' : 'The guilds', p: { M: [74, 190], F: [218, 190], O: [46, 114], W: [192, 114], C: [120, 38] }, e: ['MO', 'MW', 'FW', 'OC', 'WC'], n: 5, name: T, c: { O: '#f0cf8a', M: '#bcd3dd', F: '#e2b19f', W: '#c0d4b0', C: '#d3c3e2' }, s: vi ? { O: 'L', M: 'X', F: 'R', W: 'B', C: 'Q' } : { O: 'O', M: 'M', F: 'F', W: 'W', C: 'C' } },
    { t: vi ? 'Tất và giày' : 'Socks and shoes', p: { a: [70, 170], A: [70, 62], b: [184, 170], B: [184, 62] }, e: ['aA', 'bB'], n: 6, name: D, c: { a: '#f0cf8a', A: '#e2b19f', b: '#bcd3dd', B: '#c0d4b0' }, s: { a: 'a', A: 'A', b: 'b', B: 'B' } },
    { t: vi ? 'Ước của 8' : 'Divisors of 8', p: { 1: [126, 206], 2: [126, 150], 4: [126, 94], 8: [126, 38] }, e: ['12', '24', '48'], n: 1, name: { 1: '1', 2: '2', 4: '4', 8: '8' }, c: { 1: '#f0cf8a', 2: '#bcd3dd', 4: '#c0d4b0', 8: '#d3c3e2' }, s: { 1: '1', 2: '2', 4: '4', 8: '8' } },
  ];
  let k = 0, sent = [], found = NETS.map(() => []), rounds = 0;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Mạng các đường, và bảng những hàng đúng đã tìm được' : 'A net, and a table of the right lines that you have found' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), who = el('div', { class: 'row' }), tools = el('div', { class: 'row' }), nets = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t);
  const cap = t => t[0].toUpperCase() + t.slice(1), and = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + (vi ? ' và ' : ' and ') + l.at(-1);
  const missing = x => NETS[k].e.filter(e => e[1] === x && !sent.includes(e[0])).map(e => NETS[k].name[e[0]]);
  const chip = (x, cx, cy, r) => [el('circle', { cx, cy, r, fill: NETS[k].c[x], stroke: INK, 'stroke-width': 1.4 }), el('text', { x: cx, y: cy + r * .4, 'font-size': r * 1.2, 'text-anchor': 'middle', fill: INK }, NETS[k].s[x])];
  function draw() {
    const N = NETS[k], keys = Object.keys(N.p), kids = [el('rect', { width: 420, height: 236, fill: '#cfc6b4' })];
    for (const e of N.e) kids.push(el('line', { x1: N.p[e[0]][0], y1: N.p[e[0]][1], x2: N.p[e[1]][0], y2: N.p[e[1]][1], stroke: INK, 'stroke-width': sent.includes(e[0]) ? 1 : 3.4, 'stroke-dasharray': sent.includes(e[0]) ? '3 5' : 'none' }));
    for (const x of keys) {
      const gone = sent.includes(x), free = !gone && !missing(x).length, [cx, cy] = N.p[x];
      kids.push(el('g', { style: 'cursor:pointer', opacity: gone ? .4 : 1, onclick: () => send(x) }, ...chip(x, cx, cy, 23), el('circle', { cx, cy, r: 23, fill: 'none', stroke: free ? RED : INK, 'stroke-width': free ? 4 : 1.6 })));
    }
    for (let i = 0; i < N.n; i++) (found[k][i] || '').padEnd(keys.length).split('').forEach((x, j) => {
      const cx = 280 + j * 29, cy = 34 + i * 30; kids.push(el('rect', { x: cx - 13.5, y: cy - 14, width: 27, height: 28, rx: 4, fill: '#fffdf4', stroke: INK, 'stroke-width': 1 })); if (x !== ' ') kids.push(...chip(x, cx, cy, 11));
    });
    if (!rounds) sent.forEach((x, j) => kids.push(...chip(x, 280 + j * 29, 218, 11)));
    svg.replaceChildren(...kids);
    task.textContent = vi ? `${N.t}: đã tìm được ${found[k].length} trên ${N.n} hàng đúng.` : `${N.t}: ${found[k].length} of ${N.n} right lines found.`;
    who.replaceChildren(el('span', {}, vi ? 'Cho đi:' : 'Send off:'), ...keys.map(x => btn(cap(N.name[x]), () => send(x), sent.includes(x))));
    tools.replaceChildren(btn(vi ? 'Ai đi được thì cùng đi' : 'All who can go, at once', all), btn(vi ? 'Làm lại hàng này' : 'Start this line again', () => { reset(); draw(); hello(); }), btn(vi ? 'Hàng nào mới là hàng thật?' : 'Which line is the real one?', real));
    nets.replaceChildren(el('span', {}, vi ? 'Mạng:' : 'Net:'), ...NETS.map((m, i) => btn(m.t, () => { k = i; reset(); draw(); hello(); }, i === k)));
  }
  const reset = () => { sent = []; rounds = 0; }, full = () => sent.length === Object.keys(NETS[k].p).length;
  const hello = () => { say.textContent = vi ? 'Vòng đỏ là chỗ phía dưới không còn thiếu ai. Bạn cho ai đi trước?' : 'A red ring means that nobody is missing below. Whom do you send first?'; };
  function send(x) {
    const N = NETS[k]; if (full() || rounds) reset();
    if (sent.includes(x)) { draw(); say.textContent = vi ? `${cap(N.name[x])} đi rồi.` : `${cap(N.name[x])} has gone already.`; return; }
    const m = missing(x);
    if (m.length) { draw(); say.textContent = vi ? `${cap(N.name[x])} chưa đi được. Còn phải chờ ${and(m)}.` : `${cap(N.name[x])} cannot go yet. Still missing: ${and(m)}.`; return; }
    sent.push(x);
    if (!full()) { draw(); say.textContent = vi ? `${cap(N.name[x])} lên đường.` : `${cap(N.name[x])} sets off.`; return; }
    const l = sent.join(''), old = found[k].includes(l); if (!old) found[k].push(l); draw();
    const done = found[k].length === N.n;
    say.textContent = old ? (vi ? 'Hàng này đúng, nhưng bạn đã có rồi.' : 'This line is right, but you have it already.') : done ? (N.n === 1 ? (vi ? 'Chỉ có một hàng. Ở đây hai số nào cũng so sánh được: đây là một thứ tự toàn phần.' : 'There is only one line. Here any two can be compared. This is a total order.') : (vi ? `Đủ cả ${N.n} hàng. Hàng nào cũng đúng, và mạng không ưu tiên hàng nào.` : `That is all ${N.n}. Each of them is right, and the net does not prefer any.`)) : (vi ? 'Một hàng đúng mới. Lần sau hãy thử rẽ khác đi ở chỗ có hai vòng đỏ.' : 'A new right line. Next time do something else where there are two red rings.');
  }
  function all() {
    const N = NETS[k]; if (full() || !rounds) reset();
    const go = Object.keys(N.p).filter(x => !sent.includes(x) && !missing(x).length); sent.push(...go); rounds++; const r = rounds, end = full(); draw();
    const many = Object.keys(N.p).length;
    say.textContent = (vi ? `Lượt ${r}: ${and(go.map(x => N.name[x]))}.` : `Round ${r}: ${and(go.map(x => N.name[x]))}.`) + (!end ? (vi ? ' Bấm lần nữa.' : ' Press again.') : r === many ? (vi ? ` Mất ${r} lượt, vẫn là đi từng người một.` : ` That took ${r} rounds, one after another all the same.`) : (vi ? ` Chỉ ${r} lượt thay vì ${many}, và không ai đi trước người mình phải chờ.` : ` Only ${r} rounds instead of ${many}, and nobody went before those whom they need.`));
  }
  // The impossible job: the order itself does not choose a line.
  function real() { say.textContent = NETS[k].n === 1 ? (vi ? 'Ở mạng này thì dễ trả lời: chỉ có một hàng.' : 'In this net one can answer that. There is only one.') : (vi ? 'Mạng không biết. Hỏi nó ai phải chờ ai thì nó đáp được. Ngoài ra nó không có ý kiến gì.' : 'The net does not know. It can tell you who has to wait for whom. About the rest it has no opinion.'); }
  box.append(task, svg, who, say, tools, nets);
  draw(); hello();
});
