Tales.start('empty-chair', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 262, INK = '#3b3a36', RED = '#c2410c', R2 = Math.SQRT2, T = (en, v) => vi ? v : en, MAX = 99999;
  let part = 0, p = 1, q = 1, best = null, seat = 0; const gone = new Set();
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), menu = el('div', { class: 'row' }), size = el('div', { class: 'row' }), tools = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), notes = el('p', {});
  const btn = (name, f, on) => { const b = el('button', { type: 'button', onclick: f }, name); if (on !== undefined) b.setAttribute('aria-pressed', on); return b; };
  const txt = (x, y, s, n = 18, c = INK) => el('text', { x, y, 'font-size': n, 'text-anchor': 'middle', fill: c }, s);
  const off = () => p * p - 2 * q * q, gap = () => off() / (q * q) / (p / q + R2);          // exact whole numbers, then the difference in rods
  const word = n => n % 2 ? T('odd', 'lẻ') : T('even', 'chẵn');
  function saw() {
    const d = off(), g = gap(), kids = [el('rect', { width: W, height: H, fill: '#efe3cd' })], X = 26, Y = 200, S = 150, L = Math.min(p / q, 1.62) * S / R2;
    kids.push(el('rect', { x: X, y: Y - S, width: S, height: S, fill: 'none', stroke: '#a4743f', 'stroke-width': 8 }), el('path', { d: `M${X} ${Y} l${L.toFixed(1)} ${(-L).toFixed(1)}`, stroke: RED, 'stroke-width': 6 }));
    // the lens: the corner of the frame is in the middle of it, and the end of the brace is g rods away from it
    let z = 1; while (Math.abs(g) * z < .06) z *= 10; const e = Math.max(-1, Math.min(1, g * z * 1.1)), cx = 314, cy = 104, k = 74 * e / R2;
    kids.push(el('circle', { cx, cy, r: 82, fill: '#fffdf4', stroke: INK, 'stroke-width': 4 }), el('path', { d: `M${cx - 81} ${cy} H${cx} V${cy + 81}`, fill: 'none', stroke: '#a4743f', 'stroke-width': 5 }));
    kids.push(el('path', { d: `M${cx - 57} ${cy + 57} L${(cx + k).toFixed(1)} ${(cy - k).toFixed(1)}`, stroke: RED, 'stroke-width': 9 }), txt(314, 214, T(`enlarged ${z} times`, `phóng to ${z} lần`), 16), txt(101, 240, `${p} / ${q}`, 26), txt(314, 246, p / q > R2 ? T('too long', 'dài quá') : T('too short', 'ngắn quá'), 20, RED));
    svg.replaceChildren(...kids); svg.setAttribute('aria-label', T(`A square frame with a brace of ${p} over ${q} rods, and a lens on the corner`, `Khung vuông với thanh chống dài ${p} phần ${q} sào, và một chiếc kính lúp ở góc`));
    const step = (n, s, set) => { const a = btn('−', () => set(Math.max(1, n - 1))), b = btn('+', () => set(Math.min(MAX, n + 1))); a.setAttribute('aria-label', s + ' −'); b.setAttribute('aria-label', s + ' +'); return [a, el('span', {}, `${s}: ${n}`), b]; };
    size.replaceChildren(...step(p, T('Above', 'Trên'), v => { p = v; draw(); }), ...step(q, T('Below', 'Dưới'), v => { q = v; draw(); }));
    tools.replaceChildren(btn(T('The rule of Oliver', 'Quy tắc của Oliver'), () => { if (p + 2 * q > MAX) { say.textContent = T('The wheels have only five digits. The rule goes on, and it is off by one each time.', 'Bánh xe chỉ có năm chữ số. Quy tắc vẫn đi tiếp được, và lần nào cũng sai một.'); return; } [p, q] = [p + 2 * q, p + q]; draw(); }), btn(T('Back to 1 / 1', 'Về 1 / 1'), () => { p = q = 1; draw(); }));
    const m = Math.abs(d); if (!best || Math.abs(g) < best[2]) best = [p, q, Math.abs(g)];
    say.textContent = `${p} · ${p} = ${p * p}, 2 · ${q} · ${q} = ${2 * q * q}. ` + (d > 0 ? T(`${m} too many.`, `Thừa ${m}.`) : T(`${m} too few.`, `Thiếu ${m}.`)) + (p % 2 === 0 && q % 2 === 0 ? T(' Both are even, so you can halve both.', ' Cả hai cùng chẵn, nên chia đôi cả hai được.') : '');
    notes.textContent = T(`Your best: ${best[0]} / ${best[1]}. Is there one with 0?`, `Tốt nhất đến giờ: ${best[0]} / ${best[1]}. Có phân số nào sai 0 không?`);
  }
  // the four guests: p odd or even, q odd or even, and the reason that sends each of them away
  const G = [[1, 1], [1, 0], [0, 1], [0, 0]], par = b => b ? T('odd', 'lẻ') : T('even', 'chẵn');
  const why = [T('"Your p · p is odd, but 2 · q · q is even."', '"p · p của bạn lẻ, mà 2 · q · q thì chẵn."'), T('"p = 2 · k, so q · q = 2 · k · k is even, but your q · q is odd."', '"p = 2 · k, nên q · q = 2 · k · k là chẵn, mà q · q của bạn thì lẻ."'), T('"The sign says: not both even."', '"Nội quy ghi: không được cả hai cùng chẵn."'), T('"You are too long to write down."', '"Bạn dài quá, viết không hết."')];
  const right = i => G[i][0] ? 0 : G[i][1] ? 1 : 2;
  function chairs() {
    const kids = [el('rect', { width: W, height: H, fill: '#d9c08e' }), el('rect', { y: 196, width: W, height: 66, fill: '#8a5f3c' })];
    G.forEach(([a, b], i) => {
      const x = 14 + i * 101, out = gone.has(i);
      kids.push(el('rect', { x: x + 12, y: 52, width: 66, height: 96, rx: 4, fill: '#a4743f', stroke: INK }), el('path', { d: `M${x + 4} 148 h82 v12 h-82 Z M${x + 12} 160 v56 M${x + 78} 160 v56`, fill: '#bd9058', stroke: INK, 'stroke-width': 2 }));
      if (!out) kids.push(el('circle', { cx: x + 45, cy: 94, r: 40, fill: i === seat ? '#ffe9a8' : '#fffdf4', stroke: i === seat ? RED : INK, 'stroke-width': i === seat ? 3 : 1.4 }), txt(x + 45, 86, 'p ' + par(a), 16), el('path', { d: `M${x + 20} 94 h50`, stroke: INK, 'stroke-width': 1.6 }), txt(x + 45, 114, 'q ' + par(b), 16));
    });
    kids.push(txt(210, 32, '(p / q) · (p / q) = 2', 20)); svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', T(`Four chairs, and ${4 - gone.size} guests sit on them`, `Bốn cái ghế, còn ${4 - gone.size} vị khách đang ngồi`));
    size.replaceChildren(...G.map(([a, b], i) => { const x = btn(`p ${par(a)}, q ${par(b)}`, () => { seat = i; draw(); say.textContent = ask(); }, i === seat); x.disabled = gone.has(i); return x; }));
    tools.replaceChildren(...(gone.size === 4 ? [btn(T('Ask them in again', 'Mời vào lại'), () => { gone.clear(); seat = 0; draw(); say.textContent = ask(); })] : why.map((s, i) => btn(s, () => answer(i)))));
    notes.textContent = gone.size === 4 ? T('Each fraction would have to sit on one of these four chairs.', 'Phân số nào cũng phải ngồi vào một trong bốn cái ghế này.') : T(`Chairs that are empty: ${gone.size} of 4.`, `Số ghế đã trống: ${gone.size} trên 4.`);
  }
  const ask = () => T(`This guest has an ${par(G[seat][0])} p and an ${par(G[seat][1])} q, and says: "I fit." Why must it go?`, `Vị khách này có p ${par(G[seat][0])}, q ${par(G[seat][1])}, và nói: "Tôi vừa." Vì sao nó phải đi?`);
  function answer(i) {
    const [a, b] = G[seat];
    if (i === 3) { say.textContent = T('That is no reason. A long name is still a name.', 'Đó không phải là lý do. Tên dài thì vẫn là tên.'); return; }
    if (i !== right(seat)) {
      say.textContent = i === 0 ? T('But this p is even, so p · p is even as well. The guest stays.', 'Nhưng p này chẵn, nên p · p cũng chẵn. Vị khách vẫn ngồi.')
        : i === 1 ? (a ? T('But this p is odd, so it is not 2 · k. The guest stays.', 'Nhưng p này lẻ, nên nó không phải là 2 · k. Vị khách vẫn ngồi.') : T('But this q is even, so q · q is even as well, and nothing is wrong yet. The guest stays.', 'Nhưng q này chẵn, nên q · q cũng chẵn, và chưa có gì sai. Vị khách vẫn ngồi.'))
          : T(`But not both are even: p is ${word(a)} and q is ${word(b)}. The guest stays.`, `Nhưng có phải cả hai cùng chẵn đâu: p ${word(a)}, q ${word(b)}. Vị khách vẫn ngồi.`); return;
    }
    gone.add(seat); for (let k = 0; k < 4; k++) if (!gone.has(k)) { seat = k; break; }
    draw(); say.textContent = gone.size === 4 ? T('No guest is left. So no fraction fits, and nobody had to try them all.', 'Không còn vị khách nào. Vậy không phân số nào vừa, mà chẳng ai phải thử hết.') : T('The guest stands up and goes. ', 'Vị khách đứng dậy và đi. ') + ask();
  }
  function draw() { menu.replaceChildren(btn(T('The saw', 'Cái cưa'), () => { part = 0; draw(); }, part === 0), btn(T('The four chairs', 'Bốn cái ghế'), () => { part = 1; draw(); say.textContent = gone.size === 4 ? '' : ask(); }, part === 1)); (part ? chairs : saw)(); }
  box.append(menu, svg, size, tools, say, notes);
  draw();
});
