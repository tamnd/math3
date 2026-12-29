Tales.start('pier-planks', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 418, cols = 13;
  const jobs = [
    { a: 15, b: 40, seed: 25, tab: '15 … 40', ask: vi ? 'Các tấm ván từ 15 đến 40 đã mất, kể cả 15 và 40.' : 'The planks from 15 to 40 are gone, 15 and 40 too.' },
    { a: 7, b: 11, seed: 3, tab: '7 … 11', ask: vi ? 'Các tấm ván từ 7 đến 11 đã mất, kể cả 7 và 11.' : 'The planks from 7 to 11 are gone, 7 and 11 too.' },
    { a: 21, b: 29, keep: true, seed: 8, tab: '20 ] [ 30', ask: vi ? 'Tấm 20 và tấm 30 vẫn còn. Mọi tấm ở giữa hai tấm ấy đã mất.' : 'Plank 20 and plank 30 are still there. All the planks between them are gone.' },
    { a: 1, b: 38, seed: 30, tab: '1 … 38', ask: vi ? 'Ván từ đầu cầu tàu đến tấm 38 đã mất, kể cả tấm 38.' : 'The planks from the beginning of the pier to 38 are gone, 38 too.' }];
  let j = 0, n = 0, laid = 0, tries = 0;
  const gaps = () => jobs[j].b - jobs[j].a + 1;
  const svg = el('svg', { viewBox: `0 0 ${W} 200`, role: 'img', 'aria-label': vi ? 'Các chỗ trống trên cầu tàu, mỗi chỗ có số của tấm ván cũ' : 'The gaps in the pier, each with the number of the old plank' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), count = el('span', {}, '0');
  const add = d => () => { n = Math.max(0, Math.min(60, n + d)); laid = 0; count.textContent = n; draw(); say.textContent = vi ? `${jobs[j].ask} Trên xe có ${n} tấm.` : `${jobs[j].ask} On the barrow: ${n}.`; };
  const step = (d, t) => el('button', { type: 'button', onclick: add(d), 'aria-label': d > 0 ? (vi ? `Thêm ${d} tấm` : `${d} more`) : (vi ? `Bớt ${-d} tấm` : `${-d} fewer`) }, t);
  const lay = el('button', { type: 'button', onclick: () => go() }, vi ? 'Lát ván' : 'Lay the planks');
  const tabs = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.tab));
  count.style.minWidth = '2.4em'; count.style.textAlign = 'center';
  function reset() { n = jobs[j].seed; laid = 0; tries = 0; count.textContent = n; tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); draw(); say.textContent = vi ? `${jobs[j].ask} Trên xe có ${n} tấm. Như vậy đã đúng chưa?` : `${jobs[j].ask} On the barrow: ${n}. Is that right?`; }
  function draw() {
    const { a, b } = jobs[j], kids = [], place = i => [14 + (i % cols) * 30, 12 + Math.floor(i / cols) * 56];
    for (let i = 0; i <= b - a; i++) {
      const [x, y] = place(i), full = i < laid, bad = laid > 0 && !full;
      kids.push(el('rect', { x, y, width: 26, height: 40, rx: 2, fill: full ? '#d9b98a' : '#fffdf7', stroke: bad ? '#c2410c' : full ? '#6d4f30' : '#a9a396', 'stroke-width': bad ? 2.6 : 1.2, 'stroke-dasharray': full || bad ? 'none' : '4 3' }));
      kids.push(el('text', { x: x + 13, y: y + 25, 'font-size': 14, 'text-anchor': 'middle', fill: bad ? '#c2410c' : '#3b3a36' }, String(a + i)));
    }
    for (let i = gaps(); i < laid && i < gaps() + 8; i++) kids.push(el('rect', { x: 14 + (i - gaps()) * 44, y: 184, width: 38, height: 10, rx: 2, fill: '#d9b98a', stroke: '#c2410c', 'stroke-width': 2 }));
    svg.replaceChildren(...kids);
  }
  function go() {
    tries++; laid = n; draw();
    const d = n - gaps(), { a, b, keep } = jobs[j];
    const why = vi ? `Ghép số ${a} với 1, số ${a + 1} với 2, …, số ${b} với ${gaps()}.` : `Pair ${a} with 1, ${a + 1} with 2, …, ${b} with ${gaps()}.`;
    const twist = keep ? (vi ? ` Lần này 30 − 20 = 10 lại thừa một, vì cả hai tấm ở hai đầu đều còn.` : ` This time 30 − 20 = 10 is one too many, because both ends are still there.`) : a === 1 ? (vi ? ' Khi đếm từ 1, số cuối cùng chính là đáp số.' : ' If you begin at 1, the last number is the answer.') : '';
    if (d === 0) say.textContent = vi ? `Cốc, cốc, cốc. Đủ ${n} tấm, không thừa không thiếu. ${why}${twist} Số lần thử: ${tries}.` : `Tock, tock, tock. ${n} planks, no gap and nothing left over. ${why}${twist} Tries: ${tries}.`;
    else if (d < 0) say.textContent = vi ? `Cây búa gõ vào khoảng không. Còn trống ${-d} chỗ.` : `The hammer knocks on nothing. Gaps left: ${-d}.`;
    else say.textContent = vi ? `Chỗ nào cũng kín, nhưng còn thừa ${d} tấm. Phải đẩy về.` : `Each gap is closed, but ${d === 1 ? 'one plank is' : `${d} planks are`} left over. Somebody has to push them back.`;
  }
  box.append(svg, say, el('div', { class: 'row' }, step(-5, '−5'), step(-1, '−1'), count, step(1, '+1'), step(5, '+5'), lay), el('div', { class: 'row' }, ...tabs)); reset();
});
