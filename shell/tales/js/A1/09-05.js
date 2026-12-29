Tales.start('too-long', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GOLD = '#c79a2b', GREEN = '#4c7a56', BLUE = '#1d4ed8';
  const TEETH = [6, 12, 20, 30, 60], NAME = ['½', '⅓', '¼', '⅕', '⅙'], CX = 210, CY = 210, U = 116;
  let teeth = 12, wheels = 0, path = [], timer = 0, best = 0;
  // one push and its corrections as a list of small arrows, each a quarter turn from the last
  const one = () => {
    const h = 2 * Math.PI / teeth, out = [];
    let a = 1;
    for (let k = 1; k <= wheels + 1; k++) { a *= h / k; out.push([[0, 1], [-1, 0], [0, -1], [1, 0]][(k - 1) % 4].map(x => x * a)); }
    return out;
  };
  function result() {
    const [x, y] = one().reduce((p, q) => [p[0] + q[0], p[1] + q[1]], [1, 0]);
    return { size: Math.hypot(x, y) ** teeth, late: (1 - Math.atan2(y, x) * teeth / (2 * Math.PI)) * 60 };
  }
  const cost = () => teeth * (1 + wheels);
  const at = ([x, y]) => [CX + U * x, CY - U * y];
  const d = list => 'M' + list.map(p => at(p).map(v => Math.max(-400, Math.min(1200, v)).toFixed(1)).join(' ')).join(' L');
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', 'aria-label': vi ? 'Mặt đồng hồ nhìn từ phía sau. Đầu kim phải chạy trên vòng tròn xanh.' : 'The clock face from behind. The tip of the hand should run on the green circle.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function gear(x, y, r, n, fill) {
    const p = [];
    for (let i = 0; i < n; i++) [[-0.28, 0.84], [-0.16, 1.06], [0.16, 1.06], [0.28, 0.84]].forEach(([f, k]) => { const a = 2 * Math.PI * (i + f) / n; p.push(`${(x + r * k * Math.cos(a)).toFixed(1)} ${(y + r * k * Math.sin(a)).toFixed(1)}`); });
    return el('path', { d: `M${p.join(' L')} Z`, fill, stroke: INK, 'stroke-width': n > 20 ? 1.2 : 1.8 });
  }
  function draw() {
    const tip = path.length ? path[path.length - 1] : [0, 1], [tx, ty] = at(tip);
    const kids = [el('rect', { width: 640, height: 420, fill: '#cdb48f' }), el('circle', { cx: CX, cy: CY, r: U * 1.5 + 10, fill: '#6f5a41' }), el('circle', { cx: CX, cy: CY, r: U * 1.5, fill: '#f3f6f2', stroke: INK, 'stroke-width': 2 }),
      el('circle', { cx: CX, cy: CY, r: U, fill: 'none', stroke: GREEN, 'stroke-width': 3, 'stroke-dasharray': '7 7' })];
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, s = Math.sin(a), c = Math.cos(a); kids.push(el('line', { x1: CX + U * 1.38 * s, y1: CY - U * 1.38 * c, x2: CX + U * 1.47 * s, y2: CY - U * 1.47 * c, stroke: INK, 'stroke-width': i % 3 ? 3 : 6 })); }
    if (path.length > 1) kids.push(el('path', { d: d(path), fill: 'none', stroke: RED, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
    kids.push(el('line', { x1: CX, y1: CY, x2: tx, y2: ty, stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round' }), el('circle', { cx: CX, cy: CY, r: 10, fill: GOLD, stroke: INK, 'stroke-width': 2 }));
    kids.push(el('rect', { x: 424, y: 0, width: 216, height: 420, fill: '#b99c73' }), gear(530, 84, 50, teeth, GOLD), el('circle', { cx: 530, cy: 84, r: 30, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.8 }), el('text', { x: 530, y: 93, 'text-anchor': 'middle', 'font-size': 26, fill: INK }, `${teeth}`));
    for (let k = 0; k < 5; k++) {
      const x = 460 + 70 * (k % 3) + (k > 2 ? 35 : 0), y = k > 2 ? 256 : 190;
      if (k < wheels) kids.push(gear(x, y, 25, 10, '#d9b95a'), el('circle', { cx: x, cy: y, r: 16, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5 }), el('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 20, fill: INK }, NAME[k]));
      else kids.push(el('circle', { cx: x, cy: y, r: 6, fill: '#8d7450', stroke: INK, 'stroke-width': 1.5 }));
    }
    const full = Math.min(cost() / 60, 1) * 176;
    kids.push(el('rect', { x: 442, y: 322, width: 176, height: 22, fill: '#f3ead8', stroke: INK, 'stroke-width': 1.6 }), el('rect', { x: 442, y: 322, width: full, height: 22, fill: cost() > 60 ? RED : BLUE, opacity: 0.8 }),
      el('text', { x: 530, y: 374, 'text-anchor': 'middle', 'font-size': 20, fill: cost() > 60 ? RED : INK }, vi ? `${cost()} vòng / 60` : `${cost()} turns of 60`));
    svg.replaceChildren(...kids);
  }
  function stop() { clearInterval(timer); timer = 0; }
  function ready() { stop(); path = []; draw(); }
  function verdict() {
    const { size, late } = result(), long = num(size * 100, size > 1.005 || size < 0.995 ? 1 : 2), sec = Math.round(Math.abs(late) * 60);
    const clock = sec < 1 ? (vi ? 'giờ đúng' : 'the time is right') : late > 0 ? (vi ? `chậm ${sec} giây` : `it is ${sec} second${sec === 1 ? '' : 's'} slow`) : (vi ? `nhanh ${sec} giây` : `it is ${sec} second${sec === 1 ? '' : 's'} fast`);
    const head = vi ? `Sau một giờ, kim dài ${long} cm thay vì 100 cm, ${clock}.` : `After an hour the hand is ${long} cm long and not 100 cm, and ${clock}.`;
    const fine = Math.abs(size - 1) <= 0.005 && Math.abs(late) <= 0.25;
    if (!fine) {
      const why = !wheels ? (vi ? 'Không có bánh răng nhỏ thì cú đẩy nào cũng đi quá ra ngoài.' : 'Without small wheels each push goes too far out.')
        : teeth > 12 ? (vi ? 'Thử bước ít hơn mà sửa kỹ hơn xem sao?' : 'What if you take fewer steps and correct them better?') : (vi ? 'Gần được rồi. Còn chỗ cho một bánh răng nhỏ nữa không?' : 'It is getting close. Is there room for one more small wheel?');
      return `${head} ${why}`;
    }
    if (!best || cost() < best) best = cost();
    return `${head} ` + (best > 36 ? (vi ? `Được rồi! Hết ${cost()} vòng. Có cách chỉ tốn 36 vòng, bạn tìm thử xem.` : `That will do! It costs ${cost()} turns. There is a way with only 36. Can you find it?`) : cost() === 36 ? (vi ? 'Được rồi, mà chỉ hết 36 vòng. Không có cách nào rẻ hơn: sáu bước thật dài, bước nào cũng được sửa kỹ.' : 'That will do, and with only 36 turns. No other way is cheaper: six giant steps, and each of them well corrected.') : (vi ? 'Được rồi!' : 'That will do!'));
  }
  function run() {
    stop();
    if (cost() > 60) { path = []; draw(); say.textContent = vi ? `Cần ${cost()} vòng mà dây cót chỉ có 60. Đồng hồ chết trước khi hết giờ.` : `This needs ${cost()} turns, and the spring has only 60. The clock stops before the hour is over.`; return; }
    path = [[0, 1]];
    let n = 0;
    const push = () => {
      const [x, y] = path[path.length - 1];
      let p = [x, y];
      one().forEach(([a, b]) => { p = [p[0] + a * x - b * y, p[1] + a * y + b * x]; path.push(p); });
      n++;
    };
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) while (n < teeth) push();
    say.textContent = verdict();
    draw();
    if (!calm) timer = setInterval(() => { if (n >= teeth || !svg.isConnected) return stop(); push(); draw(); }, 1800 / teeth);
  }
  const pick = (label, list, now, set) => el('label', {}, `${label} `, el('select', { onchange: e => { set(Number(e.target.value)); say.textContent = vi ? `Bánh ${teeth} răng, ${wheels} bánh răng nhỏ: ${cost()} vòng mỗi giờ.` : `A wheel with ${teeth} teeth and ${wheels} small ${wheels === 1 ? 'wheel' : 'wheels'}: ${cost()} turns in an hour.`; ready(); } }, ...list.map(v => el('option', v === now ? { value: v, selected: '' } : { value: v }, `${v}`))));
  box.append(svg, say, el('div', { class: 'row' },
    pick(vi ? 'Số răng:' : 'Teeth:', TEETH, teeth, v => { teeth = v; }),
    pick(vi ? 'Bánh răng nhỏ:' : 'Small wheels:', [0, 1, 2, 3, 4, 5], wheels, v => { wheels = v; }),
    el('button', { type: 'button', onclick: run }, vi ? 'Chạy một giờ' : 'Run an hour')));
  say.textContent = vi ? 'Bánh 12 răng, chưa có bánh răng nhỏ nào. Hãy cho đồng hồ chạy một giờ.' : 'The wheel has 12 teeth, and there are no small wheels yet. Let the clock run for an hour.';
  draw();
});
