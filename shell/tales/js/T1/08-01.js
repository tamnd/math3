Tales.start('one-metre', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', D = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 60, 61, 62];
  let i = 5, y = 1, seen = [], best = 1e9;
  const svg = el('svg', { viewBox: '0 0 360 236', role: 'img', 'aria-label': vi ? 'Những thửa ruộng nhỏ và khoảng cách đến một hình vuông' : 'The small fields and the distance to a square' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const put = (x, yy, s, size, c) => el('text', { x, y: yy, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c || '#3b3a36' }, s);
  const near = (d, n) => { const r = Math.floor(Math.sqrt(d * n * n)), a = r * r - d * n * n, b = a + 2 * r + 1; return -a <= b && r > 0 && a !== 0 ? [r, a] : a === 0 ? [r, 0] : [r + 1, b]; };
  const num = n => Tales.num(n, 0);
  function field(k) { i = (i + k + D.length) % D.length; y = 1; seen = []; best = 1e9; draw(); }
  function side(k) { y = Math.min(200, Math.max(1, y + k)); draw(); }
  function draw() {
    const d = D[i], [x, m] = near(d, y), root = Math.round(Math.sqrt(d)), sq = root * root === d, kids = [];
    if (!seen.some(s => s[0] === y)) seen.push([y, m]);
    best = Math.min(best, ...seen.map(s => Math.abs(s[1] - 1)));
    const X = v => 180 + 14 * Math.max(-11.6, Math.min(11.6, v));
    const cols = Math.ceil(Math.sqrt(d * 2.4)), u = Math.min(24, 250 / cols, 62 / Math.ceil(d / cols));
    for (let k = 0; k < d; k++) kids.push(el('rect', { x: (180 - cols * u / 2 + (k % cols) * u).toFixed(1), y: (42 + Math.floor(k / cols) * u).toFixed(1), width: (u * .84).toFixed(1), height: (u * .84).toFixed(1), fill: '#d98a5b', stroke: '#3b3a36', 'stroke-width': 1 }));
    kids.push(put(180, 28, vi ? `${d} thửa, cạnh ${y}` : `${d} fields, side ${y}`, 22));
    kids.push(el('path', { d: 'M12 178 H348', stroke: '#3b3a36', 'stroke-width': 3 }));
    for (let k = -10; k <= 10; k++) kids.push(el('path', { d: `M${180 + 14 * k} ${k % 5 ? 173 : 169} V${k % 5 ? 183 : 187}`, stroke: '#3b3a36', 'stroke-width': k % 5 ? 1.2 : 2.4 }));
    [-10, -5, 0, 5, 10].forEach(k => kids.push(put(180 + 14 * k, 206, k < 0 ? '−' + -k : k, 17)));
    kids.push(el('path', { d: 'M194 178 V122 l26 10 l-26 10', fill: '#c2410c', stroke: '#c2410c', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    seen.forEach(s => { if (Math.abs(s[1]) <= 11) kids.push(el('circle', { cx: X(s[1]), cy: 178, r: 4, fill: '#8a857a' })); });
    kids.push(el('circle', { cx: X(m), cy: 178, r: 10, fill: m === 1 ? '#4d7c5a' : '#1d4ed8', stroke: '#fff', 'stroke-width': 2 }));
    svg.replaceChildren(...kids);
    const sum = `${num(d)} · ${num(y * y)} = ${num(d * y * y)}`, big = `${num(x)} · ${num(x)} = ${num(x * x)}`;
    let t;
    if (m === 1) t = vi ? `${sum}, và ${big}. Thừa đúng một mét vuông!` : `${sum}, and ${big}. That is one square metre too many!`;
    else if (m === 0) t = vi ? `${sum}, và ${big}. Vừa khít, nên không bao giờ thừa một.` : `${sum}, and ${big}. It fits exactly, so it is never one too many.`;
    else t = (vi ? `${sum}. Hình vuông gần nhất là ${big}. ` : `${sum}. The nearest square is ${big}. `) + (vi ? (m > 0 ? `Thừa ${num(m)}.` : `Thiếu ${num(-m)}.`) : (m > 0 ? `That is ${num(m)} too many.` : `That is ${num(-m)} too few.`));
    if (sq && seen.length > 3) t += vi ? ` Bạn có thể thôi: ${d} là ${root} nhân ${root}.` : ` You may stop: ${d} is ${root} times ${root}.`;
    if (m !== 1 && !sq && y >= 30 && d === 13) t += vi ? ' Đừng nản. Có một cạnh được, và nó chưa đến 200.' : ' Do not give up. There is a side that works, and it is less than 200.';
    if (m !== 1 && y >= 40 && d === 61) t += vi ? ' Alice và Oliver cũng dừng ở đây.' : ' This is as far as Alice and Oliver got.';
    say.textContent = t;
  }
  box.append(
    el('div', { class: 'row' }, btn(vi ? 'Ít thửa hơn' : 'Fewer fields', () => field(-1)), btn(vi ? 'Nhiều thửa hơn' : 'More fields', () => field(1))),
    svg, say,
    el('div', { class: 'row' }, ...[-10, -1, 1, 10].map(k => btn(k > 0 ? `+${k}` : `−${-k}`, () => side(k), vi ? (k > 0 ? `Cạnh dài thêm ${k}` : `Cạnh ngắn bớt ${-k}`) : (k > 0 ? `Side ${k} longer` : `Side ${-k} shorter`)))));
  draw();
});
