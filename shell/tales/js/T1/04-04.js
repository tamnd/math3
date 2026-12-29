Tales.start('broom-walk', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', halls = [3, 5, 7, 11, 13, 17, 19, 23], seen = new Set();
  let p = 5, open = false, rounds = 0, hits = 0;
  const svg = el('svg', { viewBox: '0 0 360 300', role: 'img', 'aria-label': vi ? 'Vòng cổng và đường đi của Oliver' : 'The ring of gates and the walk of Oliver' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const b = el('button', { type: 'button', onclick: f }, label); if (name) b.setAttribute('aria-label', name); return b; };
  const sq = () => { const s = new Set(); for (let x = 1; x < p; x++) s.add(x * x % p); return s; };
  const num = v => vi ? v.toFixed(3).replace('.', ',') : v.toFixed(3);
  function draw() {
    const S = sq(), kids = [], dir = i => [Math.sin(2 * Math.PI * i / p), -Math.cos(2 * Math.PI * i / p)];
    kids.push(el('circle', { cx: 108, cy: 150, r: 74, fill: '#efe6d2', stroke: '#3b3a36', 'stroke-width': 1.6 }));
    const r = p > 13 ? 8 : 11;
    for (let i = 0; i < p; i++) {
      const [x, y] = dir(i), yes = S.has(i);
      kids.push(el('circle', { cx: (108 + 74 * x).toFixed(1), cy: (150 + 74 * y).toFixed(1), r, fill: i ? yes ? '#fffdf7' : '#3b3a36' : '#c9a66b', stroke: '#3b3a36', 'stroke-width': 1.8 }));
      if (p <= 13 || i % 2 === 0) kids.push(el('text', { x: (108 + 95 * x).toFixed(1), y: (155 + 95 * y).toFixed(1), 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#3b3a36' }, String(i)));
    }
    if (open) {
      const pts = [[0, 0]]; for (let i = 1; i < p; i++) { const [x, y] = dir(i), s = S.has(i) ? 1 : -1, q = pts[pts.length - 1]; pts.push([q[0] + s * x, q[1] + s * y]); }
      const X = pts.map(q => q[0]), Y = pts.map(q => q[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y);
      const k = Math.min(56, 124 / Math.max(b - a, .1), 240 / Math.max(d - c, .1)), P = q => [(280 + (q[0] - (a + b) / 2) * k).toFixed(1), (150 + (q[1] - (c + d) / 2) * k).toFixed(1)];
      const e = P(pts[p - 1]), o = P(pts[0]);
      for (let i = 1; i < p; i++) { const u = P(pts[i - 1]), v = P(pts[i]); kids.push(el('line', { x1: u[0], y1: u[1], x2: v[0], y2: v[1], stroke: S.has(i) ? '#b08a5b' : '#3b3a36', 'stroke-width': 3, 'stroke-linecap': 'round' })); }
      kids.push(el('line', { x1: o[0], y1: o[1], x2: e[0], y2: e[1], stroke: '#c8553d', 'stroke-width': 3, 'stroke-dasharray': '7 5' }), el('circle', { cx: o[0], cy: o[1], r: 6, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 2 }), el('circle', { cx: e[0], cy: e[1], r: 7, fill: '#c8553d', stroke: '#3b3a36', 'stroke-width': 1.6 }));
    }
    svg.replaceChildren(...kids);
  }
  function hall(q) {
    p = q; open = false; draw(); picks.forEach((b, i) => b.setAttribute('aria-pressed', halls[i] === p));
    say.textContent = vi ? `Vòng ${p}. Cổng trắng thì bước tới, cổng đen thì bước lùi. Cuối cùng Oliver đứng ở đâu?` : `The ring of ${p}. Toward the white gates, away from the black ones. Where does Oliver stand at the end?`;
  }
  function guess(w) {
    if (open) { say.textContent = vi ? 'Cậu đi xong rồi. Bạn chọn vòng khác nhé.' : 'He has walked already. Choose another ring.'; return; }
    const t = p % 4 === 1 ? 'a' : 's', ok = w === t, d = Math.sqrt(p); open = true; rounds++; if (ok) hits++; seen.add(p); draw();
    say.textContent = (ok ? (vi ? 'Đúng! ' : 'Right! ') : w === '0' ? (vi ? 'Không về đến chỗ cũ đâu. ' : 'He does not come home. ') : (vi ? 'Không phải. ' : 'No. '))
      + (t === 'a' ? (vi ? 'Cậu đứng thẳng phía trước, ' : 'He stands straight ahead, ') : (vi ? 'Cậu đứng ngang bên phải, ' : 'He stands at the side, on the right, '))
      + (vi ? `cách ${num(d)} cán chổi. ${num(d)} nhân chính nó là khoảng ${p}. Bạn đúng ${hits} trên ${rounds} lượt.` : `${num(d)} brooms away. ${num(d)} times itself is about ${p}. You have ${hits} right out of ${rounds}.`)
      + (seen.size >= 5 ? (vi ? ' Bạn thử chia số của vòng cho bốn xem còn dư mấy.' : ' Look at what is left when you divide the number of the ring by four.') : '');
  }
  const picks = halls.map(q => btn(String(q), () => hall(q), vi ? `Vòng ${q}` : `The ring of ${q}`));
  box.append(el('div', { class: 'row' }, el('span', {}, vi ? 'Vòng:' : 'Ring:'), ...picks), svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Phía trước' : 'Ahead', () => guess('a')), btn(vi ? 'Ngang một bên' : 'At the side', () => guess('s')), btn(vi ? 'Về chỗ cũ' : 'Back at the start', () => guess('0'))));
  hall(5);
});
