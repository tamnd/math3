Tales.start('the-belts', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 330, INK = '#3b3a36', IRON = '#6d7680', PAPER = '#fffdf7', OIL = '#a9772e', RED = '#c2410c', BLUE = '#1d4ed8', TIN = '#c9ced3';
  const m = n => String(n).replace('-', '−'), name = g => g.map(m).join(vi ? '; ' : ', ');
  const MILL = [[1, 1], [0, 2], [1, 0]], BOT = [[1, 0, 1], [0, 1, 1]];
  const run = (M, v) => M.map(r => r.reduce((s, a, i) => s + a * v[i], 0)), back = (g, M) => M[0].map((_, j) => g.reduce((s, a, i) => s + a * M[i][j], 0)), dot = (g, v) => g.reduce((s, a, i) => s + a * v[i], 0);
  const JOBS = [
    [t('All three pots', 'Cả ba bình'), [1, 1, 1], t('Right, 2, 3. On the belts of the left dial 1 and 1 come back. On those of the right dial come 1 and, from the second pot, 2.', 'Đúng rồi, 2; 3. Theo dây đai của mặt trái, 1 và 1 chạy về. Theo dây của mặt phải thì có 1, và từ bình thứ hai là 2.')],
    [t('A strange gauge', 'Đồng hồ lạ'), [2, -1, -2], t('Right, 0, 0. At each dial everything that comes back goes out again. This gauge shows nought whatever the pump sends.', 'Đúng rồi, 0; 0. Ở mỗi mặt số, những gì chạy về đều trừ nhau hết. Máy bơm gửi gì thì đồng hồ này cũng chỉ không.')],
    [t('Behind the bottles', 'Sau hai cái chai'), [2, -1], t('Right, 3, 0. The label came back through the bottles first and was 2, −1, 1 there. Then it came through the mill.', 'Đúng rồi, 3; 0. Nhãn chạy về qua hai cái chai trước, ở đó nó thành 2; −1; 1. Rồi nó mới qua cối.')]];
  let j = 0, D = [3, 1], F = [0, 0]; const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('The dials, the pots and the two gauges, one in front and one behind', 'Hai mặt số, các bình và hai đồng hồ, một cái đằng trước, một cái đằng sau') });
  const shows = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const tabs = JOBS.map((q, i) => el('button', { type: 'button', onclick: () => open(i) }, q[0]));
  const pots = () => run(MILL, D), last = () => j === 2 ? run(BOT, pots()) : pots(), want = () => j === 2 ? back(back(JOBS[2][1], BOT), MILL) : back(JOBS[j][1], MILL);
  const behind = () => dot(JOBS[j][1], last()), front = () => dot(F, D), right = () => want().every((v, i) => v === F[i]);
  function step(k, i, d) {
    const A = k ? F : D, n = A[i] + d; if (k ? Math.abs(n) > 5 : n < 0 || n > 5) return; A[i] = n;
    if (right()) { if (k || !done[j]) say.textContent = JOBS[j][2]; done[j] = true; }
    else if (front() === behind()) say.textContent = !D[0] && !D[1] ? t('With both dials on nought every gauge shows nought. That says nothing yet.', 'Cả hai mặt số ở số không thì đồng hồ nào cũng chỉ không. Thế thì chưa biết được gì.') : t('Both show the same here. But only here? Turn a dial.', 'Ở đây hai cái chỉ như nhau. Nhưng có phải chỗ nào cũng thế không? Xoay thử một mặt số đi.');
    else if (k) say.textContent = t('They do not agree yet. Try the dials on 1 and 0. Then the gauge behind tells you the first window.', 'Hai cái chưa khớp. Thử để mặt số ở 1 và 0 xem. Khi ấy đồng hồ đằng sau cho bạn biết ô thứ nhất.');
    else say.textContent = D[0] + D[1] === 1 ? t(`Only the ${D[0] ? 'left' : 'right'} dial is on one now. What does the gauge behind show?`, `Bây giờ chỉ có mặt ${D[0] ? 'trái' : 'phải'} ở số một. Đồng hồ đằng sau chỉ bao nhiêu?`) : t('Here the two gauges show different numbers.', 'Ở đây hai đồng hồ chỉ hai số khác nhau.');
    draw();
  }
  const mk = (k, i, s) => el('span', { style: 'white-space:nowrap' }, s + ' ', ...[[-1, '−'], [1, '+']].map(([d, c]) => el('button', { type: 'button', 'aria-label': `${s} ${c}`, onclick: () => step(k, i, d) }, c)));
  const knobs = [mk(0, 0, t('Left dial', 'Mặt trái')), mk(0, 1, t('Right dial', 'Mặt phải'))], wins = [mk(1, 0, t('Window 1', 'Ô 1')), mk(1, 1, t('Window 2', 'Ô 2'))];
  function open(i) { j = i; F = i === 1 ? [2, 1] : [0, 0]; D = [3, 1]; say.textContent = i === 2 ? t('A second machine fills two bottles from the pots, and the gauge hangs behind the bottles. Which label does it have in front?', 'Máy thứ hai rót từ các bình sang hai cái chai, và đồng hồ treo sau hai cái chai. Ở đằng trước nhãn của nó là gì?') : t('Write a label in front, so that both gauges always show the same.', 'Hãy viết một nhãn ở đằng trước, sao cho hai đồng hồ lúc nào cũng chỉ như nhau.'); draw(); }
  function draw() {
    const k = [el('rect', { width: W, height: H, fill: '#f6f1e3' })], ok = right(), two = j === 2, PX = two ? 178 : 232, GX = 402;
    const txt = (x, y, s, z, c = INK) => el('text', { x, y, 'font-size': z, 'font-weight': 700, 'text-anchor': 'middle', fill: c }, s);
    const ln = (p, q, c, w) => el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: c, 'stroke-width': w });
    const L = [44, 62], R = [44, 164], P = [0, 1, 2].map(i => [PX, 44 + 68 * i]), B = [[292, 76], [292, 150]], G = [GX, 90];
    const gauge = (x, y, r, n, c) => k.push(el('circle', { cx: x, cy: y, r, fill: PAPER, stroke: c, 'stroke-width': 3.5 }), txt(x, y + r * .3, m(n), r * .85));
    const pot = ([x, y], n, lab) => { const f = Math.min(44, n * 2.6); k.push(el('rect', { x: x - 21, y: y - 26, width: 42, height: 52, rx: 5, fill: PAPER, stroke: INK, 'stroke-width': 2.2 }), el('rect', { x: x - 19, y: y + 24 - f, width: 38, height: f, rx: 3, fill: OIL, opacity: .55 }), txt(x, y + 7, ok ? m(lab) : n, 20, ok ? RED : INK)); };
    const tag = (p, q, n, u) => { const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u; k.push(el('circle', { cx: x, cy: y, r: 11, fill: PAPER, stroke: RED, 'stroke-width': 2 }), txt(x, y + 5, m(n), 14, RED)); };
    const g = JOBS[j][1], gp = two ? back(g, BOT) : g, c = ok ? RED : '#b7a48c';
    MILL.forEach((r, i) => r.forEach((a, d) => { if (!a) return; const p = [(d ? R : L)[0] + 28, (d ? R : L)[1]], q = [P[i][0] - 24, P[i][1]]; for (const s of [-5, 5]) k.push(ln([p[0], p[1] + s], [q[0], q[1] + s], c, 2)); if (a === 2 && !ok) k.push(txt(p[0] + (q[0] - p[0]) * .8, p[1] + (q[1] - p[1]) * .8 - 9, '2×', 15, INK)); }));
    if (ok) MILL.forEach((r, i) => r.forEach((a, d) => { if (a) tag([(d ? R : L)[0] + 28, (d ? R : L)[1]], [P[i][0] - 24, P[i][1]], gp[i] * a, i || d ? .78 : .45); }));
    if (two) { BOT.forEach((r, i) => r.forEach((a, d) => { if (a) k.push(ln([P[d][0] + 22, P[d][1]], [B[i][0] - 22, B[i][1]], ok ? RED : IRON, 2.4)); })); B.forEach((b, i) => { k.push(ln([b[0] + 22, b[1]], [G[0] - 30, G[1]], ok ? RED : IRON, 2.4)); pot(b, last()[i], g[i]); }); }
    else P.forEach(p => k.push(ln([p[0] + 22, p[1]], [G[0] - 32, G[1]], ok ? RED : IRON, 2.4)));
    const pv = pots(); P.forEach((p, i) => pot(p, pv[i], gp[i]));
    gauge(L[0], L[1], 27, D[0], INK); gauge(R[0], R[1], 27, D[1], INK);
    const strip = (x, y, a, z = 26) => { k.push(el('rect', { x: x - a.length * z / 2 - 5, y: y - 17, width: a.length * z + 10, height: 34, rx: 4, fill: TIN, stroke: INK, 'stroke-width': 1.6 })); a.forEach((v, i) => k.push(el('rect', { x: x - a.length * z / 2 + i * z + 2, y: y - 12, width: z - 4, height: 24, fill: PAPER, stroke: INK }), txt(x - a.length * z / 2 + i * z + z / 2, y + 6, m(v), 16))); };
    gauge(G[0], G[1], 33, behind(), IRON); strip(G[0], 152, g);
    k.push(ln([14, 226], [W - 14, 226], '#c9c2b0', 2)); gauge(300, 278, 36, front(), ok ? RED : BLUE); strip(150, 278, F, 40);
    svg.replaceChildren(...k);
    shows.textContent = t(`Dials ${name(D)}. Behind: ${m(behind())}. In front: ${m(front())}.`, `Mặt số ${name(D)}. Đằng sau: ${m(behind())}. Đằng trước: ${m(front())}.`);
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = JOBS[i][0] + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, shows, el('div', { class: 'row' }, ...knobs), el('div', { class: 'row' }, ...wins), say); open(0);
});
