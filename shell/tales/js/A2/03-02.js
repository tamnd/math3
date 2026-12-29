Tales.start('two-levers', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 270, K = 46, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', PAPER = '#fffdf7';
  const half = n => { const s = n < 0 ? '−' : '', a = Math.abs(n), w = Math.floor(a); return s + (a === w ? w : (w || '') + '½'); };
  const X = x => 40 + K * x, Y = y => 226 - K * y;
  const JOBS = [[t('The old levers', 'Hai cần cũ'), [2, 1], [1, 1]], [t("Oliver's levers", 'Hai cần của Oliver'), [2, 1], [0, 1]], [t('The cheap shop', 'Hàng rẻ tiền'), [2, 1], [4, 2]]];
  let j = 0, who = 0, L = [[1, 0], [0, 1]]; const done = [false, false, false], own = [[false, false], [false, false], [false, false]];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('The settings with the arrows of the two levers and the lines of the gauge', 'Các vị trí, mũi tên của hai cần và những đường của đồng hồ') });
  const task = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), shows = el('p');
  const tabs = JOBS.map((q, i) => el('button', { type: 'button', onclick: () => open(i) }, q[0]));
  const dot = (l, p) => l[0] * p[0] + l[1] * p[1], pulls = () => [dot(L[who], JOBS[j][1]), dot(L[who], JOBS[j][2])], good = () => { const [r, g] = pulls(); return who ? r === 0 && g === 1 : r === 1 && g === 0; };
  const pick = [t('Red gauge', 'Đồng hồ đỏ'), t('Green gauge', 'Đồng hồ xanh')].map((n, i) => el('button', { type: 'button', onclick: () => { who = i; say.textContent = i ? t('Now the green gauge. It has to show 0 for red and 1 for green.', 'Giờ đến đồng hồ xanh. Kéo đỏ nó phải chỉ 0, kéo xanh nó phải chỉ 1.') : t('Now the red gauge. It has to show 1 for red and 0 for green.', 'Giờ đến đồng hồ đỏ. Kéo đỏ nó phải chỉ 1, kéo xanh nó phải chỉ 0.'); draw(); } }, n));
  function step(i, d) {
    const n = L[who][i] + d; if (Math.abs(n) > 3) return; L[who][i] = n; const [r, g] = pulls();
    if (good()) {
      own[j][who] = true; say.textContent = t('One for its own, nought for the other. The lines run along the other arrow. ', 'Của mình thì một, của người thì không. Các đường chạy dọc theo mũi tên kia. ');
      if (own[j][0] && own[j][1]) { done[j] = true; say.textContent += j ? t('Only one lever is new, and both labels are different.', 'Chỉ một cần mới, mà cả hai nhãn đều khác.') : t('Both gauges count the pulls now.', 'Cả hai đồng hồ đã đếm đúng số lần kéo.'); } else say.textContent += t('Now the other gauge.', 'Giờ đến đồng hồ kia.');
    } else say.textContent = (who ? r : g) === 0 && (r || g) ? t('The lines are right: the gauge does not notice the other lever. But for its own lever it must show 1.', 'Các đường đã đúng: đồng hồ không hay biết gì về cần kia. Nhưng với cần của mình thì nó phải chỉ 1.') : t('Look at the arrow of the other lever. It must stay on one line.', 'Hãy nhìn mũi tên của cần kia. Nó phải nằm yên trên một đường.');
    draw();
  }
  const mk = i => [el('span', {}, t(`Window ${i + 1}`, `Ô ${i + 1}`)), ...[[-.5, '−'], [.5, '+']].map(([d, s]) => el('button', { type: 'button', 'aria-label': `${t('Window', 'Ô')} ${i + 1} ${s}`, onclick: () => step(i, d) }, s))];
  const never = el('button', { type: 'button', onclick: () => {
    if (j < 2) { say.textContent = t('It can be done. First make the lines lie along the other arrow.', 'Làm được đấy. Trước hết hãy cho các đường nằm dọc theo mũi tên kia.'); return; }
    done[2] = true; say.textContent = t('Right. One green pull does the same as two red ones. So a gauge that is fair shows for green twice what it shows for red. One and nought is not possible.', 'Đúng. Kéo xanh một lần thì bằng kéo đỏ hai lần. Đồng hồ sòng phẳng thì kéo xanh phải chỉ gấp đôi kéo đỏ. Một và không thì không thể nào.'); draw();
  } }, t('There is no such label', 'Không có nhãn nào như thế'));
  function open(i) { j = i; who = 0; L = [[1, 0], [0, 1]]; say.textContent = t('Change the two windows of the label.', 'Hãy đổi hai ô trên nhãn.'); draw(); }
  function draw() {
    const [, A, B] = JOBS[j], col = who ? GREEN : RED, l = L[who], k = [el('rect', { width: W, height: H, fill: '#f6f1e3' })], lo = -.5, hx = 5.5, hy = 4.6;
    if (l[0] || l[1]) for (let v = -36; v <= 36; v++) {
      const p = [];
      if (l[1]) for (const x of [lo, hx]) { const y = (v - l[0] * x) / l[1]; if (y >= lo && y <= hy) p.push([x, y]); }
      if (l[0]) for (const y of [lo, hy]) { const x = (v - l[1] * y) / l[0]; if (x >= lo && x <= hx) p.push([x, y]); }
      if (p.length > 1) k.push(el('line', { x1: X(p[0][0]), y1: Y(p[0][1]), x2: X(p[p.length - 1][0]), y2: Y(p[p.length - 1][1]), stroke: col, 'stroke-width': v === 0 ? 3.4 : 1.5, opacity: v === 0 ? 1 : .7 }));
    }
    for (let x = 0; x < 6; x++) for (let y = 0; y < 5; y++) k.push(el('circle', { cx: X(x), cy: Y(y), r: 3, fill: '#6d7680' }));
    const arrow = (p, c, w) => { const a = Math.atan2(Y(p[1]) - Y(0), X(p[0]) - X(0)), x = X(p[0]), y = Y(p[1]), h = s => `${x - 15 * Math.cos(a + s)} ${y - 15 * Math.sin(a + s)}`; k.push(el('line', { x1: X(0), y1: Y(0), x2: x - 10 * Math.cos(a), y2: y - 10 * Math.sin(a), stroke: c, 'stroke-width': w }), el('path', { d: `M${x} ${y} L${h(.42)} L${h(-.42)} Z`, fill: c })); };
    if (j === 2) { arrow(B, GREEN, 9); arrow(A, RED, 4.5); } else { arrow(A, RED, 5); arrow(B, GREEN, 5); }
    const [r, g] = pulls(), ok = good();
    k.push(el('rect', { x: 318, y: 26, width: 124, height: 60, rx: 6, fill: '#c9ced3', stroke: col, 'stroke-width': 4 }));
    l.forEach((v, i) => k.push(el('rect', { x: 330 + 53 * i, y: 36, width: 46, height: 40, fill: PAPER, stroke: INK }), el('text', { x: 353 + 53 * i, y: 64, 'font-size': 24, 'text-anchor': 'middle', fill: INK }, half(v))));
    [[r, RED, 0], [g, GREEN, 1]].forEach(([v, c, i]) => k.push(el('path', { d: `M330 ${120 + 52 * i} l34 0 m-12 -8 l12 8 l-12 8`, fill: 'none', stroke: c, 'stroke-width': 5 }), el('circle', { cx: 404, cy: 120 + 52 * i, r: 22, fill: PAPER, stroke: ok ? INK : '#9aa1a8', 'stroke-width': 3 }), el('text', { x: 404, y: 127 + 52 * i, 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle', fill: INK }, half(v))));
    svg.replaceChildren(...k);
    task.textContent = [t('One red pull turns the dials by 2 and 1, one green pull by 1 and 1.', 'Kéo cần đỏ một lần thì hai mặt số quay 2 và 1, kéo cần xanh thì quay 1 và 1.'), t('The green lever turns only the right dial now, by 1. The red lever is as it was.', 'Bây giờ cần xanh chỉ quay mặt bên phải, 1 nấc. Cần đỏ vẫn như cũ.'), t('Red turns the dials by 2 and 1, and green turns them by 4 and 2.', 'Cần đỏ quay 2 và 1, còn cần xanh quay 4 và 2.')][j];
    shows.textContent = t(`One red pull: the gauge shows ${half(r)}. One green pull: it shows ${half(g)}.`, `Kéo đỏ một lần: đồng hồ chỉ ${half(r)}. Kéo xanh một lần: nó chỉ ${half(g)}.`);
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = JOBS[i][0] + (done[i] ? ' ✓' : ''); });
    pick.forEach((x, i) => { x.setAttribute('aria-pressed', i === who); x.textContent = [t('Red gauge', 'Đồng hồ đỏ'), t('Green gauge', 'Đồng hồ xanh')][i] + (own[j][i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), task, el('div', { class: 'row' }, ...pick), svg, shows, el('div', { class: 'row' }, ...mk(0), ...mk(1)), say, el('div', { class: 'row' }, never)); open(0);
});
