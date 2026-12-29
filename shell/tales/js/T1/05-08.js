Tales.start('three-lists', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', ink = '#3b3a36', red = '#c1440e', blue = '#1d4ed8', gold = '#c8992b';
  const drawers = [30, 60, 120, 360], extra = [6, 10, 15, 30], word = { 1: '+', '-1': '−', 0: '0' };
  let n = 30, sign = { 6: 0, 10: 0, 15: 0, 30: 0 }, tries = 0;
  const svg = el('svg', { viewBox: '0 0 360 256', role: 'img', 'aria-label': vi ? 'Ba vòng tròn, và mỗi phần cho biết thẻ ở đó còn được tính mấy lần' : 'Three circles, and each part shows how often its cards still count' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const nums = drawers.map(m => btn(String(m), () => { n = m; clear(); }, vi ? `Ngăn kéo ${m} thẻ` : `Drawer with ${m} cards`));
  const turn = extra.map(d => btn('', () => { sign[d] = sign[d] === 1 ? -1 : sign[d] === -1 ? 0 : 1; tries++; tell(); }, vi ? `Dòng của số ${d}` : `Line for ${d}`));
  const parts = [[1, 24, 236], [2, 74, 78], [3, 196, 78], [5, 135, 206], [6, 135, 60], [10, 90, 142], [15, 180, 142], [30, 135, 112]];
  const times = m => 1 - [2, 3, 5].filter(p => m % p === 0).length + extra.reduce((s, d) => s + (m % d === 0 ? sign[d] : 0), 0);
  const total = () => n - n / 2 - n / 3 - n / 5 + extra.reduce((s, d) => s + sign[d] * n / d, 0);
  const clear = () => { sign = { 6: 0, 10: 0, 15: 0, 30: 0 }; tries = 0; tell(); };
  function tell() {
    nums.forEach((q, i) => q.setAttribute('aria-pressed', drawers[i] === n));
    turn.forEach((q, i) => { const d = extra[i]; q.textContent = `${d}: ${word[sign[d]]}`; q.setAttribute('aria-pressed', sign[d] !== 0); q.setAttribute('aria-label', (vi ? `Dòng của số ${d}, bây giờ là ` : `Line for ${d}, now `) + (vi ? { 1: 'cộng', '-1': 'trừ', 0: 'không gì cả' } : { 1: 'plus', '-1': 'minus', 0: 'nothing' })[sign[d]]); });
    const bad = parts.map(p => p[0]).filter(m => m > 1 && times(m) !== 0), done = !bad.length, pairs = [6, 10, 15].every(d => sign[d] === 1);
    let t;
    if (done) t = vi ? `Khớp rồi. Còn ${total()} thẻ, mỗi thẻ được tính đúng một lần. Con dấu hạ xuống.` : `It agrees. ${total()} cards are left, and each counts once. The stamp comes down.`;
    else if (!tries) t = vi ? `Ba thư ký đã lấy ${n / 2 + n / 3 + n / 5} thẻ từ ngăn kéo có ${n} thẻ. Dòng nào còn thiếu?` : `Three clerks have taken ${n / 2 + n / 3 + n / 5} cards out of a drawer with ${n}. Which lines are missing?`;
    else if (pairs && bad.length === 1) t = vi ? `Mọi phần đều đúng, trừ phần ở giữa. Thẻ 30 đang được tính ${times(30)} lần. Cần dòng nào nữa?` : `All parts are right but the middle one. The 30 counts ${times(30) === 1 ? 'once' : `${times(30)} times`}. Which line helps?`;
    else {
      const m = bad[0], k = times(m);
      if (k < 0) t = vi ? `Thẻ ${m} đang được tính ${String(k).replace('-', '−')} lần. Nó đã bị lấy đi quá nhiều.` : `Card ${m} counts ${String(k).replace('-', '−')} times. It has been taken away too often.`;
      else t = vi ? `Thẻ ${m} vẫn được tính ${k} lần, mà nó không nằm trong ngăn kéo.` : `Card ${m} still counts ${k === 1 ? 'once' : `${k} times`}, and it is not in the drawer.`;
    }
    draw(done); say.textContent = t;
  }
  function draw(done) {
    const T = (x, y, s, size, c, a = 'middle') => el('text', { x, y, 'text-anchor': a, 'font-size': size, 'font-weight': 700, fill: c }, String(s).replace('-', '−'));
    const kids = [[104, 88, blue], [166, 88, gold], [135, 162, red]].map(([x, y, c]) => el('circle', { cx: x, cy: y, r: 72, fill: c, 'fill-opacity': .16, stroke: c, 'stroke-width': 2.6 }));
    kids.push(T(26, 40, 2, 20, blue), T(244, 40, 3, 20, '#8a6412'), T(52, 214, 5, 20, red));
    parts.forEach(([m, x, y]) => { const k = times(m), ok = m === 1 ? k === 1 : k === 0; kids.push(T(x, y + 8, k, 23, ok ? ink : red)); });
    const rows = [[1, 1], [2, -1], [3, -1], [5, -1], ...extra.map(d => [d, sign[d]])].filter(r => r[1]);
    rows.forEach(([d, s], i) => kids.push(T(344, 82 + i * 19, `${s > 0 ? '+' : '−'} ${n / d}`, 16, s > 0 ? '#8a6412' : '#44678f', 'end')));
    const y = 82 + rows.length * 19;
    kids.push(el('path', { d: `M284 ${y - 12} H348`, stroke: ink, 'stroke-width': 1.6 }), T(344, y + 9, total(), 21, done ? ink : red, 'end'));
    const g = done ? 28 : 8;
    kids.push(el('path', { d: `M314 0 V${g}`, stroke: '#a8492e', 'stroke-width': 2.4 }), el('path', { d: `M308 ${g + 22} C308 ${g + 12} 303 ${g + 10} 303 ${g + 4} A11 11 0 0 1 325 ${g + 4} C325 ${g + 10} 320 ${g + 12} 320 ${g + 22} Z M288 ${g + 22} H340 V${g + 33} H288 Z`, fill: '#8a5a2b', stroke: ink, 'stroke-width': 1.4 }));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, el('span', {}, vi ? 'Ngăn kéo: ' : 'Drawer: '), ...nums), el('div', { class: 'row' }, el('span', {}, vi ? 'Dòng mới: ' : 'New lines: '), ...turn),
    el('div', { class: 'row' }, btn(vi ? 'Làm lại từ đầu' : 'Start again', clear)));
  tell();
});
