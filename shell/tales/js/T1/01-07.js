Tales.start('year-walk', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 360, H = 262, M = 97;
  const jobs = [[15, 6], [100, 8], [83, 9], [1000, 14]];
  let j = 0, path = [[1, 3, '']];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Các năm đã đi qua, và số của mỗi năm' : 'The years on the way, and the number of each year' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const modes = jobs.map(([g], i) => btn(vi ? `Năm ${g}` : `Year ${g}`, () => { j = i; reset(); }));
  const last = () => path[path.length - 1], num = n => vi && n > 999 ? String(n).replace(/(\d)(?=(\d{3})$)/, '$1.') : !vi && n > 999 ? String(n).replace(/(\d)(?=(\d{3})$)/, '$1,') : String(n);
  function reset() {
    path = [[1, 3, '']]; modes.forEach((m, i) => m.setAttribute('aria-pressed', i === j)); draw();
    const [g, b] = jobs[j]; say.textContent = vi ? `Bạn đang ở năm 1, số của năm là 3. Hãy đến năm ${num(g)}. Có đường chỉ mất ${b} bước.` : `You are at year 1, and its number is 3. Go to year ${num(g)}. There is a way with ${b} moves.`;
  }
  function move(twice) {
    const [g, b] = jobs[j], [y, n] = last(); if (y === g) return;
    if ((twice ? 2 * y : y + 1) > g) { say.textContent = vi ? `Như thế thì đi quá năm ${num(g)} mất. Hãy đi một năm, hoặc lùi lại.` : `That would take you past year ${num(g)}. Go one step, or take a move back.`; return; }
    if (path.length > 24) { say.textContent = vi ? 'Bạn đang đi bộ rồi! Hãy lùi lại, hoặc xem gợi ý.' : 'You are walking! Take some moves back, or look at the hint.'; return; }
    const p = twice ? n * n : 3 * n, r = p % M, q = (p - r) / M; path.push([twice ? 2 * y : y + 1, r, twice ? '×2' : '+1']); draw();
    const Y = last()[0], sum = twice ? `${n} × ${n} = ${num(p)}` : `3 × ${n} = ${num(p)}`;
    const cut = q === 0 ? '' : vi ? ` Bỏ đi ${q} lần 97, còn ${r}.` : ` Throw away ${q} ${q === 1 ? 'ninety-seven' : 'ninety-sevens'}, and ${r} is left.`;
    const k = path.length - 1; let end = '';
    if (Y === g) end = k === b ? (vi ? ` Đến nơi rồi! Năm ${num(g)} mang số ${r}. ${k} bước, không thể ít hơn. Oliver phải đi ${num(g - 1)} bước.` : ` You are there! Year ${num(g)} has the number ${r}. ${k} moves, and with these two buttons nobody needs fewer. Oliver walks ${num(g - 1)} steps.`)
      : (vi ? ` Đến nơi rồi! Năm ${num(g)} mang số ${r}. Bạn đi ${k} bước. Có đường chỉ mất ${b} bước.` : ` You are there! Year ${num(g)} has the number ${r}. You needed ${k} moves. There is a way with ${b}.`);
    say.textContent = `${sum}.${cut}` + (end || (vi ? ` Bây giờ là năm ${num(Y)}.` : ` This is year ${num(Y)}.`));
  }
  function back() { if (path.length > 1) path.pop(); draw(); const [y, n] = last(); say.textContent = vi ? `Lùi lại. Bạn ở năm ${num(y)}, số của năm là ${n}.` : `One move back. You are at year ${num(y)}, and its number is ${n}.`; }
  function hint() {
    const [g] = jobs[j]; let y = g; const chain = [g]; while (y > 1) { y = Math.floor(y / 2); chain.push(y); }
    let i = chain.findIndex(c => c === last()[0]); if (i < 0) i = chain.findIndex(c => c < last()[0]); 
    if (last()[0] === g) { say.textContent = vi ? 'Bạn đến nơi rồi.' : 'You are there already.'; return; }
    const t = chain.includes(last()[0]) ? chain[i - 1] : g, h = Math.floor(t / 2);
    say.textContent = t % 2 ? (vi ? `Hãy nghĩ ngược lại. ${num(t)} là số lẻ, vậy nó là ${h} nhân đôi rồi thêm một.` : `Think backwards. ${num(t)} is odd, so it is ${h} doubled and one more.`) : (vi ? `Hãy nghĩ ngược lại. ${num(t)} là ${h} nhân đôi.` : `Think backwards. ${num(t)} is ${h} doubled.`);
  }
  function draw() {
    const kids = [], g = jobs[j][0], [y, n] = last(), t = (x, Y, s, size, c, w) => el('text', { x, y: Y, 'font-size': size, 'text-anchor': 'middle', fill: c, 'font-weight': w || 400 }, String(s));
    const X = v => 24 + 312 * Math.log2(v) / Math.log2(1024);
    kids.push(el('circle', { cx: 100, cy: 62, r: 46, fill: y === g ? '#d5e6d3' : '#fffdf7', stroke: y === g ? '#2f6b3a' : '#3b3a36', 'stroke-width': 3 }), t(100, 77, n, 44, '#3b3a36', 700));
    kids.push(t(250, 50, vi ? 'năm' : 'year', 17, '#6b675e'), t(250, 88, num(y), 38, '#b3412b', 700));
    kids.push(el('line', { x1: 24, y1: 166, x2: 336, y2: 166, stroke: '#3b3a36', 'stroke-width': 2 }), el('line', { x1: X(g), y1: 132, x2: X(g), y2: 166, stroke: '#2f6b3a', 'stroke-width': 3 }), el('path', { d: `M${X(g)} 132 l-20 7 l20 7 Z`, fill: '#2f6b3a' }));
    for (const v of [1, 10, 100, 1000]) kids.push(el('line', { x1: X(v), y1: 166, x2: X(v), y2: 174, stroke: '#3b3a36' }), t(X(v), 190, num(v), 14, '#6b675e'));
    path.forEach(([v], i) => { if (i) { const a = X(path[i - 1][0]), z = X(v), d = path[i][2] === '×2'; kids.push(el('path', { d: `M${a} 164 Q${(a + z) / 2} ${d ? 128 : 150} ${z} 164`, fill: 'none', stroke: d ? '#2f5d8a' : '#b3412b', 'stroke-width': 2.4 })); } });
    path.forEach(([v]) => kids.push(el('circle', { cx: X(v), cy: 166, r: 4, fill: v === y ? '#b3412b' : '#3b3a36' })));
    const from = Math.max(0, path.length - 8);
    path.slice(from).forEach(([v, r, how], i) => { const x = 26 + i * 44; kids.push(t(x, 222, how, 12, how === '×2' ? '#2f5d8a' : '#b3412b', 700), t(x, 238, num(v), 15, '#3b3a36', 700), t(x, 256, r, 15, '#6b675e')); });
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, btn(vi ? 'Nhân đôi' : 'Double', () => move(true)), btn(vi ? 'Thêm một' : 'One more', () => move(false)), btn(vi ? 'Lùi lại' : 'Back', back), btn(vi ? 'Gợi ý' : 'Hint', hint)), el('div', { class: 'row' }, ...modes)); reset();
});
