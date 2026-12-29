Tales.start('thread-order', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 220, INK = '#3b3a36', RED = '#c2410c', EPS = 1e-13;
  const dot = s => vi ? s.replace('.', ',') : s;
  const list = n => Array.from({ length: n }, (_, i) => i + 1);
  const on = vi ? ' và cứ thế' : ' and so on';
  // each order: its threads for the picture, the good cut, and a thread behind a place x that is too early
  const ORDERS = [
    { name: '3/10, 9/10, 1/2', threads: [.3, .9, .5], cut: .9, last: true, lost: () => '9/10' },
    { name: '1/2, 2/3, 3/4, 4/5' + on, threads: list(140).map(n => n / (n + 1)), cut: 1, lost: x => { const n = Math.max(2, Math.floor(1 / (1 - x) + 1e-7) + 1); return `${n - 1}/${n}`; } },
    { name: '1, 1/2, 1/3, 1/4' + on, threads: list(140).map(n => 1 / n), cut: 1, last: true, lost: () => '1' },
    { name: dot('0.3') + '; ' + dot('0.33') + '; ' + dot('0.333') + on, threads: list(12).map(k => (1 - 10 ** -k) / 3), cut: 1 / 3, lost: x => { let k = 1; while ((1 - 10 ** -k) / 3 <= x + EPS && k < 14) k++; return dot('0.' + '3'.repeat(k)); } },
    { name: '1, 2, 3, 4' + on, threads: [1, 2], cut: Infinity, lost: x => String(Math.max(1, Math.floor(x) + 1)) },
    { name: vi ? 'không có sợi chỉ nào' : 'no thread at all', threads: [], cut: -Infinity },
  ];
  let at = 0, x = 1.5, done = ORDERS.map(() => false);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Sợi dây với những sợi chỉ đỏ và con dao' : 'The rope with the red threads and the knife' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const slide = el('input', { type: 'range', min: 0, max: 2, step: .01, value: 1.5, 'aria-label': vi ? 'Chỗ đặt dao' : 'The place of the knife', style: 'width:100%;min-height:44px' });
  const field = el('input', { type: 'text', value: dot('1.5'), inputmode: 'text', 'aria-label': vi ? 'Chỗ đặt dao, viết thành số hoặc phân số' : 'The place of the knife, as a number or a fraction', style: 'width:7em;min-height:44px;font:inherit;padding:0 .4em' });
  const tabs = ORDERS.map((_, i) => button('', () => open(i)));
  function parse(t) {
    const m = t.trim().replace(',', '.').match(/^(-?\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?$/);
    if (!m || (m[2] !== undefined && +m[2] === 0)) return NaN;
    return +m[1] / (m[2] === undefined ? 1 : +m[2]);
  }
  function open(i) {
    at = i; draw();
    say.textContent = vi ? `Đơn hàng: ${ORDERS[i].name}. Con dao đặt ở đâu?` : `The order: ${ORDERS[i].name}. Where does the knife go?`;
  }
  function win(t) { done[at] = true; draw(); say.textContent = t + (done.every(Boolean) ? (vi ? ' Hết đơn hàng rồi. Bà thợ bện nhận bạn vào nghề.' : ' The box is empty. The rope maker says that you will do.') : ''); }
  function cut() {
    const v = parse(field.value), o = ORDERS[at];
    if (Number.isNaN(v)) { say.textContent = vi ? 'Hãy viết một số như 0,9 hoặc một phân số như 2/3.' : 'Write a number like 0.9 or a fraction like 2/3.'; return; }
    if (Math.abs(v) > 1e6) { say.textContent = vi ? 'Xưởng không dài đến thế.' : 'The shed is not as long as that.'; return; }
    x = v; slide.value = Math.max(0, Math.min(2, v)); draw();
    if (Math.abs(v - o.cut) < EPS) {
      win(o.last ? (vi ? 'Không ai phàn nàn. Ngay chỗ cắt có một sợi chỉ, đó là sợi cuối cùng.' : 'Nobody complains. There is a thread at the cut, and it is the last one.')
        : (vi ? 'Không ai phàn nàn. Mọi sợi chỉ đều ở phía trước, và ngay chỗ cắt thì không có sợi nào.' : 'Nobody complains. All the threads are in front of the knife, and at the cut there is none.'));
    } else if (v < o.cut) say.textContent = vi ? `"Bà cắt mất một sợi của tôi rồi!" Sợi chỉ ở ${o.lost(v)} rơi xuống sàn.` : `"You have cut one off!" The thread at ${o.lost(v)} is on the floor.`;
    else {
      const better = o.cut === -Infinity ? (v > 0 ? v / 2 : v - 1) : (v + o.cut) / 2, d = Math.min(12, Math.max(2, 2 - Math.floor(Math.log10(Math.abs(v - better))))), show = dot(String(+better.toFixed(d))).replace('-', '−');
      say.textContent = vi ? `"Ngắn hơn cũng được mà!" Cắt ở ${show} là đủ.` : `"It could have been shorter!" A cut at ${show} would do.`;
    }
  }
  function back() {
    const o = ORDERS[at];
    if (o.cut === Infinity) win(vi ? 'Đúng. Đặt dao ở đâu thì phía sau vẫn còn sợi chỉ. Không có chỗ nào ở sau tất cả.' : 'Right. Wherever the knife stands, there are threads behind it. No place is behind them all.');
    else if (o.cut === -Infinity) win(vi ? 'Đúng. Không có sợi chỉ nào thì cắt đâu cũng không mất gì, nên lúc nào cũng ngắn hơn được nữa.' : 'Right. Without a thread no cut does any harm, so it can always be shorter.');
    else say.textContent = vi ? 'Khoan. Có ít nhất một sợi chỉ, và cắt ở 2 thì sợi nào cũng còn. Vậy phải có một nhát cắt tốt.' : 'Wait. There is at least one thread, and a cut at 2 keeps them all. So there must be a good cut.';
  }
  function draw() {
    const o = ORDERS[at], X = v => 22 + 180 * v, kids = [el('rect', { width: W, height: H, fill: '#fffdf7' })], cx = X(Math.max(-.08, Math.min(2.14, x)));
    kids.push(el('rect', { x: X(0) - 8, y: 92, width: 392, height: 26, fill: '#efe6d0', stroke: '#c9b98f', 'stroke-dasharray': '4 4' }));
    if (cx > X(0) - 8) kids.push(el('rect', { x: X(0) - 8, y: 92, width: cx - X(0) + 8, height: 26, fill: '#d9c49a', stroke: '#8a7348', 'stroke-width': 1.5 }));
    for (let i = 0; i <= 20; i++) kids.push(el('line', { x1: X(i / 10), x2: X(i / 10), y1: 118, y2: i % 10 ? 122 : 128, stroke: INK, 'stroke-width': i % 10 ? 1 : 2 }));
    for (const i of [0, 1, 2]) kids.push(el('text', { x: X(i), y: 145, 'font-size': 15, 'text-anchor': 'middle', fill: INK }, String(i)));
    o.threads.forEach((v, i) => {
      if (v <= x + EPS) kids.push(el('line', { x1: X(v), x2: X(v), y1: 87, y2: 125, stroke: RED, 'stroke-width': i < 9 ? 2.4 : 1.2 }));
      else if (i < 40) kids.push(el('line', { x1: X(v) + (i * 7) % 17 - 6, y1: 178 + (i * 5) % 19, x2: X(v) + (i * 7) % 17 + 4, y2: 174 + (i * 11) % 23, stroke: RED, 'stroke-width': 1.8 }));
    });
    if (o.cut === Infinity) kids.push(el('text', { x: W - 10, y: 82, 'font-size': 20, 'text-anchor': 'end', fill: RED }, '→'));
    kids.push(el('path', { d: `M${cx} 88 V44 C${cx + 9} 48 ${cx + 13} 66 ${cx} 88 Z`, fill: '#dfe6ea', stroke: INK, 'stroke-width': 1.3 }), el('rect', { x: cx - 3, y: 16, width: 12, height: 29, rx: 4, fill: '#b08a5b', stroke: INK, 'stroke-width': 1.3 }), el('line', { x1: cx, x2: cx, y1: 88, y2: 122, stroke: INK, 'stroke-width': 2 }));
    svg.replaceChildren(...kids);
    tabs.forEach((b, i) => { b.textContent = (done[i] ? '✓ ' : '') + String(i + 1); b.setAttribute('aria-pressed', i === at); });
  }
  slide.addEventListener('input', () => { x = +slide.value; field.value = dot(String(x)); draw(); });
  field.addEventListener('keydown', e => { if (e.key === 'Enter') cut(); });
  box.append(svg, slide, el('div', { class: 'row' }, ...tabs), say, el('div', { class: 'row' }, field, button(vi ? 'Cắt' : 'Cut', cut), button(vi ? 'Trả lại đơn hàng' : 'Send the order back', back)));
  open(0);
});
