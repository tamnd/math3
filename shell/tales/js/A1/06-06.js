Tales.start('right-frame', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 262, K = 13, L = [104, 146], R = [348, 146], INK = '#3b3a36', GOLD = '#b98d3c', IN = '#1d4ed8', OUT = '#c43c0f';
  const n0 = x => num(x, 0), tup = v => v.map(n0).join(vi ? '; ' : ', '), use = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1]);
  const kinds = [[[1, -1], [-1, 2]], [[-1, 2], [1, -1]], [[1, -1], [0, 0]], [[-1, 2], [-1, 2]], [[2, 1], [1, 1]]], lamps = [[1, 0], [0, 1], [2, 1], [1, 1], [5, 4]];
  const tell = ([p, q]) => !p && !q ? (vi ? 'chẳng có gì, 0; 0' : 'nothing at all, 0, 0') : (vi ? `cao ${n0(p)}, dốc ${n0(q)}` : `hangs at ${n0(p)}, climbs ${n0(q)}`);
  let order, seen, f = -1, g = 2, done = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Cùng một cặp số, bên trái là mũi tên trên sàn, bên phải là dây đèn trên tường' : 'The same two numbers, as an arrow on the floor on the left and as a garland on the wall on the right' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p');
  const pick = lamps.map((v, i) => el('button', { type: 'button', onclick: () => { g = i; draw(); step(); } }, tup(v)));
  const gates = [0, 1, 2, 3, 4].map(i => el('button', { type: 'button', onclick: () => { f = i; draw(); step(); } }, vi ? `Khung ${i + 1}` : `Frame ${i + 1}`));
  const take = el('button', { type: 'button', onclick: () => judge() }, vi ? 'Lấy khung này' : 'Take this frame');
  const fresh = el('button', { type: 'button', onclick: () => start() }, vi ? 'Đổi chỗ các khung' : 'Hang them up anew');
  function start() {
    order = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    seen = [{}, {}, {}, {}, {}]; f = -1; g = 2; done = false; draw();
    say.textContent = vi ? 'Cỗ máy xanh gửi 1; 0 đến 2; 1, và gửi 0; 1 đến 1; 1. Chọn một dây đèn, rồi chọn một khung.' : 'The green machine sends 1, 0 to 2, 1, and it sends 0, 1 to 1, 1. Choose a garland, and then a frame.';
  }
  function step() {
    if (f < 0) { say.textContent = (vi ? 'Dây đèn này: ' : 'This garland: ') + tell(lamps[g]) + (vi ? '. Giờ hãy chọn một khung.' : '. Now choose a frame.'); return; }
    seen[f][g] = true; notes();
    say.textContent = vi ? `Khung ${f + 1}. Đi vào: ${tell(lamps[g])}. Đi ra: ${tell(use(kinds[order[f]], lamps[g]))}.` : `Frame ${f + 1}. In: ${tell(lamps[g])}. Out: ${tell(use(kinds[order[f]], lamps[g]))}.`;
  }
  function judge() {
    if (f < 0) { say.textContent = vi ? 'Bạn chưa chọn khung nào.' : 'You have not chosen a frame yet.'; return; }
    const m = kinds[order[f]], bad = [[[2, 1], [1, 0]], [[1, 1], [0, 1]]].find(([v, w]) => use(m, v).join() !== w.join());
    if (bad) {
      const [v, w] = bad, other = order[f] === 2 || order[f] === 3;
      g = lamps.findIndex(q => q.join() === v.join()); seen[f][g] = true; draw(); notes();
      say.textContent = (vi ? `Không phải khung này. Cỗ máy xanh biến ${tup(w)} thành ${tup(v)}, vậy từ ${tup(v)} phải trở về ${tup(w)}. Ở đây lại ra ${tup(use(m, v))}.` : `Not this one. The green machine made ${tup(v)} out of ${tup(w)}, so ${tup(v)} has to come back as ${tup(w)}. Here it comes out as ${tup(use(m, v))}.`) + (other ? (vi ? ' Với dây kia thì nó đúng, và chính vì thế nó mới đánh lừa được.' : ' With the other garland it was right, and that is how it takes people in.') : '');
      return;
    }
    const keys = Object.keys(seen[f]).map(i => lamps[i]), sure = keys.some(a => keys.some(b => a[0] * b[1] - a[1] * b[0]));
    done = true; draw();
    say.textContent = sure ? (vi ? 'Đúng khung ấy rồi, và bạn biết chắc. Hai dây đèn không cùng hướng là đủ cho mọi dây đèn, vậy cũng đủ cho mọi mũi tên.' : 'That is the one, and you know it for certain. Two garlands with different directions are enough for all garlands, and so for all arrows.') : (vi ? `Đúng khung ấy rồi, nhưng bạn mới xem ${keys.length ? 'một dây đèn' : 'được không dây nào'}. Có khung khác cũng cho ra y như thế với một dây. Phải hai dây mới chắc.` : `That is the one, but you have held up ${keys.length ? 'only one garland' : 'no garland at all'}. With one garland, another frame can look just the same. It takes two to be sure.`);
  }
  function notes() {
    list.textContent = seen.map((s, i) => { const k = Object.keys(s); return k.length ? `${vi ? 'Khung' : 'Frame'} ${i + 1}: ` + k.map(j => `${tup(lamps[j])} → ${tup(use(kinds[order[i]], lamps[j]))}`).join(' · ') : ''; }).filter(Boolean).join('. ') || (vi ? 'Chưa thử gì cả.' : 'Nothing tried yet.');
  }
  function side(o, dark) {
    const x = o[0] - 90, y = 26, g0 = [el('rect', { x, y, width: 180, height: 226, rx: 6, fill: dark ? '#262c45' : '#f4f0e4', stroke: '#8d877a' })], a = dark ? '#8f98b5' : '#a49c86', b = dark ? '#3f4764' : '#ddd6c4';
    for (let i = -6; i <= 6; i++) g0.push(el('line', { x1: o[0] + K * i, x2: o[0] + K * i, y1: y, y2: y + 226, stroke: i ? b : a }));
    for (let j = -8; j <= 9; j++) g0.push(el('line', { x1: x, x2: x + 180, y1: o[1] - K * j, y2: o[1] - K * j, stroke: j ? b : a }));
    return g0;
  }
  function chain(v, c) {
    const g0 = [];
    for (let i = -6; i <= 6; i++) { const y = R[1] - K * (v[0] + v[1] * i); if (y > 32 && y < 246) g0.push(el('circle', { cx: R[0] + K * i, cy: y, r: 6.5, fill: c, opacity: .3 }), el('circle', { cx: R[0] + K * i, cy: y, r: 3.4, fill: c })); }
    return g0;
  }
  function rod(v, c) {
    if (!v[0] && !v[1]) return [el('circle', { cx: L[0], cy: L[1], r: 9, fill: 'none', stroke: c, 'stroke-width': 3 })];
    const t = Math.min(1, 6.5 / Math.max(Math.abs(v[0]), .1), 8.5 / Math.max(Math.abs(v[1]), .1));
    return [Tales.arrow(L[0], L[1], L[0] + K * v[0] * t, L[1] - K * v[1] * t, c, 4)];
  }
  function draw() {
    const v = lamps[g], w = f < 0 ? null : use(kinds[order[f]], v), kids = [el('rect', { width: W, height: H, fill: '#fffdf7' }), ...side(L, false), ...side(R, true)];
    kids.push(...rod(v, IN), ...chain(v, '#7fa8ff')); if (w) kids.push(...rod(w, OUT), ...chain(w, '#ff9c86'));
    kids.push(el('circle', { cx: L[0], cy: L[1], r: 4, fill: GOLD, stroke: INK }));
    kids.push(el('text', { x: W / 2 - 12, y: 18, 'font-size': 15, 'text-anchor': 'end', fill: IN }, (vi ? 'vào: ' : 'in: ') + tup(v)), el('text', { x: W / 2 + 12, y: 18, 'font-size': 15, fill: OUT }, (vi ? 'ra: ' : 'out: ') + (w ? tup(w) : '?')));
    svg.replaceChildren(...kids); pick.forEach((b, i) => b.setAttribute('aria-pressed', i === g)); gates.forEach((b, i) => { b.setAttribute('aria-pressed', i === f); b.textContent = (vi ? 'Khung ' : 'Frame ') + (i + 1) + (done && order[i] === 0 ? ' ✓' : ''); }); notes();
  }
  box.append(svg, say, el('div', { class: 'row' }, el('span', {}, vi ? 'Dây đèn: ' : 'Garland: '), ...pick), el('div', { class: 'row' }, ...gates), list, el('div', { class: 'row' }, take, fresh)); start();
});
