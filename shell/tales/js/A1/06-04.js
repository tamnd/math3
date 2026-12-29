Tales.start('thin', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 292, SX = 46, SY = 8, OY = 140, L = 112, R = 348, INK = '#3b3a36', GOLD = '#c79a2b', NIGHT = '#262c45';
  const n0 = x => num(x, 0), tup = v => `(${v.map(n0).join(', ')})`, names = ['1', 'x', 'x²'];
  const curve = p => { let s = ''; p.forEach((q, i) => { if (!q) return; const m = Math.abs(q), t = (m === 1 && i ? '' : n0(m)) + (i ? names[i] : ''); s += s ? (q < 0 ? ' − ' : ' + ') + t : (q < 0 ? '−' : '') + t; }); return s || '0'; };
  let m, h = [2, -1, 1], sent = [], won = false;
  const out = v => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Dây đèn đi vào ở bên trái, và dây đèn đi ra ở bên phải' : 'The garland that goes in on the left, and the garland that comes out on the right' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p');
  const what = vi ? ['cao', 'dốc', 'cong'] : ['height', 'climb', 'bend'];
  const slides = what.map((w, i) => { const v = el('output', {}, n0(h[i])), s = el('input', { type: 'range', min: -3, max: 3, step: 1, value: h[i], name: `h${i}`, 'aria-label': w, oninput: () => { h[i] = +s.value; v.textContent = n0(h[i]); draw(false); } }); return el('label', {}, `${w} `, s, ' ', v); });
  const cells = [0, 1].map(r => [0, 1, 2].map(c => el('input', { type: 'number', min: -9, max: 9, step: 1, name: `p${r}${c}`, style: 'width:3.6em', 'aria-label': vi ? `Tấm biển, hàng ${r + 1}, cột ${c + 1}` : `Plate, row ${r + 1}, column ${c + 1}` })));
  const send = el('button', { type: 'button', onclick: () => push() }, vi ? 'Gửi dây đèn' : 'Send the garland');
  const test = el('button', { type: 'button', onclick: () => judge() }, vi ? 'Thử tấm biển' : 'Test the plate');
  const fresh = el('button', { type: 'button', onclick: () => start() }, vi ? 'Cánh cổng khác' : 'Another gate');
  const det = ([a, b, c]) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  const rank = vs => { const a = vs.filter(v => v.some(Boolean)); if (!a.length) return 0; for (const p of a) for (const q of a) for (const r of a) if (det([p, q, r])) return 3; const f = a[0]; return a.some(v => f[0] * v[1] - f[1] * v[0] || f[0] * v[2] - f[2] * v[0] || f[1] * v[2] - f[2] * v[1]) ? 2 : 1; };
  function start() {
    const r = () => Math.floor(Math.random() * 7) - 3;
    do m = [[r(), r(), r()], [r(), r(), r()]]; while (m[0].some((q, i) => !q && !m[1][i]) || !(m[0][0] * m[1][1] - m[0][1] * m[1][0]));
    sent = []; won = false; cells.flat().forEach(c => { c.value = ''; }); draw(false);
    say.textContent = vi ? 'Đặt ba con số cho dây đèn, rồi gửi nó qua cổng.' : 'Set the three numbers of a garland, and send it through the gate.';
  }
  function push() {
    if (sent.some(s => s.join() === h.join())) { draw(true); say.textContent = vi ? 'Dây này bạn gửi rồi. Nó lại ra đúng như trước.' : 'You have sent this one before. It comes out the same as last time.'; return; }
    const before = rank(sent); sent.push([...h]); const now = rank(sent); draw(true);
    const o = `${curve(h)} → ${curve(out(h))}. `;
    if (won) { say.textContent = o + (vi ? 'Tấm biển của bạn cũng nói thế.' : 'Your plate says so too.'); return; }
    say.textContent = o + (now === before ? (vi ? 'Dây này ghép được từ những dây bạn đã gửi, nên bạn đã có thể tự tính ra nó.' : 'This garland can be made from those that you have sent, so you could have worked it out.') : now === 3 ? (vi ? 'Từ bây giờ bạn có thể tính trước mọi dây đèn. Hãy viết tấm biển.' : 'From now on you can work out each garland in advance. Write the plate.') : (vi ? 'Thêm được một điều mới.' : 'That was something new.'));
  }
  function judge() {
    const p = cells.map(r => r.map(c => c.value.trim() === '' ? NaN : +c.value));
    if (p.flat().some(q => !Number.isFinite(q))) { say.textContent = vi ? 'Tấm biển có sáu chỗ, và chỗ nào cũng cần một con số.' : 'The plate has six places, and each of them needs a number.'; return; }
    const by = v => p.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), off = v => by(v).join() !== out(v).join();
    const old = sent.find(off), v = old || [[1, 0, 0], [0, 1, 0], [0, 0, 1]].find(off);
    if (v) {
      const a = curve(by(v)), b = curve(out(v));
      say.textContent = old ? (vi ? `Chưa đúng. Bạn đã gửi ${curve(v)}. Tấm biển của bạn cho ${a}, còn cánh cổng đã cho ${b}.` : `Not yet. You have sent ${curve(v)}. Your plate gives ${a}, but the gate gave ${b}.`) : (vi ? `Tấm biển hợp với ${sent.length ? 'mọi dây bạn đã gửi' : 'những gì bạn biết, tức là chưa có gì'}, vậy mà vẫn sai. Hãy thử gửi ${curve(v)}.` : `The plate agrees with ${sent.length ? 'each garland that you have sent' : 'all that you know, which is nothing'}, and it is still wrong. Try to send ${curve(v)}.`);
      return;
    }
    won = true; const n = sent.length, k = rank(sent);
    say.textContent = k < 3 ? (vi ? 'Đúng, nhưng bạn đã đoán. Những dây bạn gửi còn hợp với nhiều tấm biển khác nữa. Muốn biết chắc thì phải có ba.' : 'Right, but you have guessed. The garlands that you sent agree with many other plates too. To be sure, one needs three.') : n === 3 ? (vi ? 'Đúng, và chỉ với ba dây đèn. Ít hơn thì không ai biết chắc được. Còn ba dây nào cũng được, miễn là không dây nào ghép được từ hai dây kia.' : 'Right, and with three garlands. With fewer, nobody can be sure. It does not matter which three, if none can be made from the other two.') : (vi ? `Đúng, sau ${n} dây đèn. Ba dây là đủ, nếu không dây nào ghép được từ hai dây kia.` : `Right, after ${n} garlands. Three are enough, if none of them can be made from the other two.`);
  }
  function wall(cx, p, c) {
    const g = [el('rect', { x: cx - 100, y: 26, width: 200, height: 228, rx: 6, fill: NIGHT })], at = x => OY - SY * p.reduce((s, q, i) => s + q * x ** i, 0);
    for (let i = -2; i <= 2; i++) g.push(el('line', { x1: cx + SX * i, x2: cx + SX * i, y1: 26, y2: 254, stroke: i ? '#4a5270' : '#8f98b5' }));
    for (let j = -14; j <= 14; j += 2) g.push(el('line', { x1: cx - 100, x2: cx + 100, y1: OY - SY * j, y2: OY - SY * j, stroke: j ? '#4a5270' : '#8f98b5' }));
    let d = '', pen = false;
    for (let i = -52; i <= 52; i++) { const x = i / 25, y = at(x); if (y < 28 || y > 252) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${(cx + SX * x).toFixed(1)} ${y.toFixed(1)}`; pen = true; }
    if (d) g.push(el('path', { d, fill: 'none', stroke: c, 'stroke-width': 1.6 }));
    for (let i = -10; i <= 10; i++) { const x = i / 5, y = at(x); if (y > 28 && y < 252) g.push(el('circle', { cx: cx + SX * x, cy: y, r: 7, fill: c, opacity: .25 }), el('circle', { cx: cx + SX * x, cy: y, r: 3.4, fill: c })); }
    return g;
  }
  function draw(through) {
    const o = out(h), kids = [el('rect', { width: W, height: H, fill: '#fffdf7' }), ...wall(L, h, '#ffd95e'), el('text', { x: L, y: 18, 'font-size': 15, 'text-anchor': 'middle', fill: INK }, curve(h))];
    if (through) kids.push(...wall(R, o, '#9fd8ff'), el('text', { x: R, y: 18, 'font-size': 15, 'text-anchor': 'middle', fill: INK }, curve(o)));
    else kids.push(el('rect', { x: R - 100, y: 26, width: 200, height: 228, rx: 6, fill: '#e9e4d6' }), el('text', { x: R, y: 150, 'font-size': 30, 'text-anchor': 'middle', fill: '#8d877a' }, '?'));
    kids.push(el('rect', { x: 217, y: 96, width: 26, height: 90, rx: 4, fill: '#e7cf97', stroke: GOLD, 'stroke-width': 6 }), el('text', { x: W / 2, y: 280, 'font-size': 14, 'text-anchor': 'middle', fill: INK }, through ? `${tup(h)} → ${tup(o)}` : `${tup(h)} → ?`));
    svg.replaceChildren(...kids);
    list.textContent = (vi ? 'Đã gửi: ' : 'Sent: ') + (sent.length ? sent.map(s => `${tup(s)} → ${tup(out(s))}`).join(' · ') : (vi ? 'chưa có dây nào.' : 'nothing yet.'));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...slides), el('div', { class: 'row' }, send, fresh), list, el('div', { class: 'row' }, ...cells[0]), el('div', { class: 'row' }, ...cells[1]), el('div', { class: 'row' }, test)); start();
});
