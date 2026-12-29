Tales.start('over-under', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 230, max = 2048;
  const story = [800, 805, 810, 815, 820, 827, 835, 843, 851, 862, 874, 887, 901, 915, 929, 941, 952, 962, 972, 981, 990, 999, 1007, 1014, 1020, 1024, 1026, 1024, 1020, 1014, 1007, 1000, 993, 986, 980, 976, 974, 975, 978, 982, 987, 992, 997, 1005, 1014, 1025, 1037, 1049, 1062, 1075, 1088, 1102, 1117, 1133, 1149, 1165, 1181, 1197, 1213, 1229, 1244, 1258, 1272, 1286, 1300].map((h, i) => [i * 32, h]);
  // each path is a list of [metres from the start, height]; two points at the same place make a step
  const paths = [story, [[0, 800], [500, 860], [972, 1020], [1172, 1100], [1600, 1150], [2048, 1300]], [[0, 800], [400, 905], [900, 940], [1178, 965], [1178, 1040], [1500, 1120], [2048, 1300]]];
  let k = 0, x = 1024, read = [], open = false;
  const X = m => 14 + m * 392 / max, Y = h => 206 - (h - 780) * .34;
  const height = m => { const p = paths[k]; for (let i = 1; i < p.length; i++) if (m <= p[i][0] && p[i][0] > p[i - 1][0]) return p[i - 1][1] + (m - p[i - 1][0]) * (p[i][1] - p[i - 1][1]) / (p[i][0] - p[i - 1][0]); };
  const whole = n => String(n).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  const show = h => Math.abs(h - Math.round(h)) < 1e-9 ? whole(Math.round(h)) : Math.floor(h) >= 1000 ? (vi ? '1.' : '1,') + num(h - 1000, h < 1000.2 ? 2 : 1).padStart(h < 1000.2 ? 6 : 5, '0') : num(h, h > 999.8 ? 2 : 1);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Con đường giấu trong mây và các chỗ đã đo' : 'The path hidden in the cloud, and the places that were read' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('span', {}, whole(x));
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const slide = el('input', { type: 'range', min: 0, max, step: 1, value: x, 'aria-label': vi ? 'Chỗ treo kính, tính bằng mét từ đầu đường' : 'The place of the glass, in metres from the start', oninput: e => { x = +e.target.value; draw(); } });
  const t = (a, b, s, size = 15, c = '#3b3a36', at = 'middle') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': at, fill: c }, s);
  function draw() {
    out.textContent = whole(x); slide.value = x;
    const c = [], p = paths[k];
    if (open) for (let i = 1; i < p.length; i++) if (p[i][0] > p[i - 1][0]) c.push(el('line', { x1: X(p[i - 1][0]), y1: Y(p[i - 1][1]), x2: X(p[i][0]), y2: Y(p[i][1]), stroke: '#3b3a36', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    if (!open) c.push(el('rect', { x: X(0) + 12, y: 14, width: 368, height: 200, rx: 26, fill: '#eef1f3', stroke: '#a9b6c0' }));
    c.push(el('line', { x1: 8, x2: W - 8, y1: Y(1000), y2: Y(1000), stroke: '#c2410c', 'stroke-width': 1.8, 'stroke-dasharray': '6 5' }), t(24, Y(1000) - 6, vi ? '1.000' : '1,000', 15, '#c2410c', 'start'));
    c.push(el('line', { x1: X(x), x2: X(x), y1: 18, y2: 212, stroke: '#c79a2b', 'stroke-width': 1.6 }), el('polygon', { points: `${X(x)},212 ${X(x) - 6},224 ${X(x) + 6},224`, fill: '#c79a2b' }));
    for (const [m, h] of [[0, 800], [max, 1300], ...read]) c.push(el('circle', { cx: X(m), cy: Y(h), r: 5, fill: Math.abs(h - 1000) < 1e-9 ? '#c79a2b' : h < 1000 ? '#1d4ed8' : '#c2410c', stroke: '#fffdf7' }));
    svg.replaceChildren(...c);
  }
  function hang() {
    if (open) return;
    const h = height(x); if (!read.some(r => r[0] === x)) read.push([x, h]);
    const n = read.length, lo = Math.max(0, ...read.filter(r => r[1] < 1000).map(r => r[0]).filter(m => m < Math.min(max, ...read.filter(r => r[1] > 1000 && r[0] > m).map(r => r[0]))));
    const hi = Math.min(max, ...read.filter(r => r[1] > 1000 && r[0] > lo).map(r => r[0]));
    if (Math.abs(h - 1000) < 1e-9) { open = true; say.textContent = (vi ? `Đúng 1.000 mét, sau ${n} lần đo. Mây tan rồi. ` : `Exactly 1,000 metres, after ${n} readings. The cloud is gone. `) + (k === 0 ? (vi ? 'Con đường này cắt vạch đỏ ba lần. Bạn đã tìm ra một chỗ trong ba chỗ.' : 'This path crosses the red line three times. You have found one of the three places.') : (vi ? 'Con đường này chỉ cắt vạch đỏ một lần.' : 'This path crosses the red line only once.')); draw(); return; }
    const u = h < 1000 ? (vi ? 'Dưới' : 'Under') : (vi ? 'Trên' : 'Over');
    if (k === 2 && hi - lo <= 1) { open = true; say.textContent = vi ? `Bên trái một bước là dưới, bên phải một bước là trên, và giữa hai chỗ ấy không có 1.000. Mây tan: ở đây có một cái thang. Con đường này có một cú nhảy, nên nó bỏ sót được một độ cao.` : 'One step to the left it is under, one step to the right it is over, and there is no 1,000 in between. The cloud is gone: here is a ladder. This path has a jump, so it can leave out a height.'; draw(); return; }
    say.textContent = vi ? `Lần đo ${n}: ${show(h)} mét. ${u}. Giữa mét thứ ${whole(lo)} và mét thứ ${whole(hi)}, đường đi từ dưới lên trên.` : `Reading ${n}: ${show(h)} metres. ${u}. Between metre ${whole(lo)} and metre ${whole(hi)} the path gets from under to over.`;
    draw();
  }
  const names = vi ? ['Đường A', 'Đường B', 'Đường C'] : ['Path A', 'Path B', 'Path C'];
  const picks = names.map((s, i) => button(s, () => pick(i)));
  function pick(i) { k = i; x = 1024; read = []; open = false; picks.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); say.textContent = vi ? 'Đầu đường ở 800 mét, cuối đường ở 1.300 mét. Bạn treo kính ở đâu trước?' : 'The path begins at 800 metres and ends at 1,300. Where do you hang up the glass first?'; draw(); }
  const nudge = d => { x = Math.max(0, Math.min(max, x + d)); draw(); };
  box.append(svg, say, el('div', { class: 'row' }, ...picks),
    el('div', { class: 'row' }, el('label', {}, vi ? 'Mét thứ ' : 'Metre ', out), slide, button('−1', () => nudge(-1)), button('+1', () => nudge(1))),
    el('div', { class: 'row' }, button(vi ? 'Treo kính' : 'Hang up the glass', hang)));
  pick(0);
});
