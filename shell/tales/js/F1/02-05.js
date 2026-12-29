Tales.start('lock-maker', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 318, INK = '#3b3a36', GOLD = '#c79a2b', RED = '#c2410c';
  // A lock has three places. 0: any height will do; 1 to 5: this height; 6: a tooth that no key has. All 125 keys are looked through.
  const D = [1, 2, 3, 4, 5], KEYS = D.flatMap(a => D.flatMap(b => D.map(c => [a, b, c]))), NAMES = vi ? ['không có chìa', 'đúng một chìa', 'nhiều chìa'] : ['no key', 'exactly one', 'several keys'];
  let lock, done, counts, touched;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), goals = el('p', {}), rows = el('div', {});
  const btn = (name, f, on, place) => { const b = el('button', { type: 'button', onclick: f }, name); if (on !== undefined) b.setAttribute('aria-pressed', on); if (place) b.setAttribute('aria-label', `${vi ? 'Chỗ' : 'Place'} ${place}: ${name}`); return b; };
  const sign = w => w === 0 ? '•' : w === 6 ? '×' : String(w), good = () => KEYS.filter(k => k.every((t, i) => lock[i] === 0 || lock[i] === t));
  function set(i, w) { lock[i] = w; touched = true; const n = good().length; counts.add(n); done[Math.min(n, 2)] = true; draw(); talk(); }
  function start() { lock = [2, 0, 3]; done = [false, false, false]; counts = new Set(); touched = false; draw(); talk(); }
  function talk() {
    const g = good(), n = g.length, k = g.map(x => x.join('-'));
    let s;
    if (n === 0) s = vi ? 'Không có chìa nào mở được. Đây là ổ khóa trong tòa tháp: không có hai chiếc, mà một chiếc cũng không.' : 'No key opens it. This is the lock in the tower: there are not two keys, and there is not one either.';
    else if (n === 1) s = vi ? `Chìa ${k[0]} mở được. Trang không tìm ra chiếc thứ hai: chỗ nào cũng đòi một độ cao, nên hai chiếc cùng mở được phải giống nhau từng răng.` : `Key ${k[0]} opens it. The page finds no second one: each place wants one height, so two keys that both open it agree tooth by tooth.`;
    else { const p = g[0].findIndex((t, i) => t !== g[1][i]) + 1; s = vi ? `Chìa ${k[0]} mở được, và chìa ${k[1]} cũng mở được. Chúng khác nhau ở chỗ thứ ${p === 1 ? 'nhất' : p === 2 ? 'hai' : 'ba'}. Tất cả có ${n} chiếc.` : `Key ${k[0]} opens it, and key ${k[1]} opens it too. They differ at place ${p}. There are ${n} keys in all.`; }
    if (touched && done.every(Boolean)) s += counts.size === 5 ? (vi ? ' Bạn đã gặp đủ năm số: 0, 1, 5, 25 và 125. Không có số nào khác.' : ' You have met all five numbers: 0, 1, 5, 25 and 125. There are no others.') : (vi ? ` Đủ cả ba loại ổ khóa rồi. Số chìa bạn đã gặp: ${[...counts].sort((a, b) => a - b).join(', ')}. Còn số nào nữa không?` : ` You have built all three kinds. Numbers of keys so far: ${[...counts].sort((a, b) => a - b).join(', ')}. Are there others?`);
    say.textContent = s;
  }
  function keyAt(x, y, k, ring) {
    const g = el('g', { transform: `translate(${x} ${y})` });
    g.append(el('circle', { cx: 0, cy: 0, r: 13, fill: 'none', stroke: INK, 'stroke-width': 9 }), el('circle', { cx: 0, cy: 0, r: 13, fill: 'none', stroke: GOLD, 'stroke-width': 6 }), el('rect', { x: 16, y: -4, width: 110, height: 8, fill: GOLD, stroke: INK }),
      ...k.map((t, i) => el('rect', { x: 54 + i * 24, y: 3, width: 16, height: 3 + t * 6, fill: GOLD, stroke: ring === i ? RED : INK, 'stroke-width': ring === i ? 3 : 1.2 })), el('text', { x: 158, y: 14, 'font-size': 18, 'text-anchor': 'middle', fill: INK }, k.join('-')));
    return g;
  }
  function draw() {
    const g = good(), kids = [el('rect', { width: W, height: H, fill: '#e9e2d0' }), el('rect', { x: 14, y: 14, width: 176, height: 156, rx: 10, fill: '#8f979c', stroke: INK, 'stroke-width': 2 })];
    lock.forEach((w, i) => {
      const deep = w === 0 ? 5 : w, x = 32 + i * 50;
      kids.push(el('rect', { x, y: 24, width: 38, height: deep * 18, fill: INK, stroke: w === 0 ? '#fffdf7' : w === 6 ? RED : INK, 'stroke-width': 2, 'stroke-dasharray': w === 0 ? '4 4' : 'none' }), el('text', { x: x + 19, y: 160, 'font-size': 20, 'text-anchor': 'middle', fill: '#fffdf7' }, sign(w)));
    });
    const ring = g.length > 1 ? g[0].findIndex((t, i) => t !== g[1][i]) : -1;
    if (g.length) kids.push(keyAt(224, 46, g[0], ring)); else kids.push(el('text', { x: 306, y: 104, 'font-size': 44, 'text-anchor': 'middle', fill: RED }, '0'));
    if (g.length > 1) kids.push(keyAt(224, 122, g[1], ring));
    KEYS.forEach(([a, b, c]) => {
      const on = g.some(k => k[0] === a && k[1] === b && k[2] === c);
      kids.push(el('circle', { cx: 27 + (a - 1) * 81 + (c - 1) * 15, cy: 214 + (b - 1) * 21, r: on ? 7 : 4, fill: on ? GOLD : '#fffdf7', stroke: on ? INK : '#a8a294' }));
    });
    D.forEach(a => kids.push(el('text', { x: 57 + (a - 1) * 81, y: 198, 'font-size': 15, 'text-anchor': 'middle', fill: INK }, String(a))));
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', vi ? `Ổ khóa ${lock.map(sign).join(' ')}. ${g.length} trong 125 chìa mở được.` : `The lock ${lock.map(sign).join(' ')}. ${g.length} of 125 keys open it.`);
    goals.textContent = NAMES.map((n, i) => (done[i] ? '✓ ' : '○ ') + n).join('   ');
    rows.replaceChildren(...lock.map((w, i) => el('div', { class: 'row' }, el('span', {}, (vi ? 'Chỗ ' : 'Place ') + (i + 1)), ...[0, 1, 2, 3, 4, 5, 6].map(v => btn(v === 0 ? (vi ? 'tùy ý' : 'any') : v === 6 ? (vi ? 'quá dài' : 'too long') : String(v), () => set(i, v), v === w, i + 1)))),
      el('div', { class: 'row' }, btn(vi ? 'Làm lại từ đầu' : 'Start again', start)));
  }
  box.append(goals, svg, say, rows);
  start();
});
