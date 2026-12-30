Tales.start('night-coins', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', N = 30;
  let gone = new Set(), next = 1;
  const svg = el('svg', { viewBox: '0 0 640 262', role: 'img', 'aria-label': vi ? 'Ba mươi đồng xu trong ba hàng. Dòng chữ bên dưới cho biết đồng nào ngửa mặt trăng.' : 'Thirty coins in three rows. The line below says which ones show the moon.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  // a coin shows the moon if an odd number of its divisors have gone past
  const moon = n => [...gone].filter(d => n % d === 0).length % 2 === 1;
  const send = d => { gone.has(d) ? gone.delete(d) : gone.add(d); while (gone.has(next)) next++; draw(d); };
  const button = (name, f) => el('button', { type: 'button', onclick: f }, name);
  const step = button('', () => { if (next <= N) { const d = next; gone.add(d); while (gone.has(next)) next++; draw(d); } });
  const all = button(vi ? 'Cho mọi người còn lại đi' : 'All the others go', () => { for (let d = 1; d <= N; d++) gone.add(d); next = N + 1; draw(0); });
  const again = button(vi ? 'Làm lại từ đầu' : 'Start again', () => { gone = new Set(); next = 1; draw(0); });
  const walkers = Array.from({ length: N }, (_, i) => el('button', { type: 'button', 'aria-label': (vi ? 'Người số ' : 'Walker ') + (i + 1), onclick: () => { next = 1; send(i + 1); } }, String(i + 1)));
  function coin(n, last) {
    const x = 38 + 62 * ((n - 1) % 10), y = 30 + 84 * Math.floor((n - 1) / 10), g = el('g'), up = moon(n);
    if (last && n % last === 0) g.append(el('circle', { cx: x, cy: y, r: 25, fill: 'none', stroke: '#c2410c', 'stroke-width': 3, 'stroke-dasharray': '5 4' }));
    g.append(el('circle', { cx: x, cy: y, r: 20, fill: up ? '#2f3f63' : '#ffd36b', stroke: INK, 'stroke-width': 1.4 }));
    if (up) g.append(el('path', { d: `M${x + 3} ${y - 12}a12 12 0 1 0 9 16a10 10 0 0 1 -9 -16z`, fill: '#fff6d8' }));
    else {
      for (let k = 0; k < 8; k++) { const a = Math.PI * k / 4, c = Math.cos(a), s = Math.sin(a); g.append(el('line', { x1: x + 9 * c, y1: y + 9 * s, x2: x + 14 * c, y2: y + 14 * s, stroke: '#a85a00', 'stroke-width': 2 })); }
      g.append(el('circle', { cx: x, cy: y, r: 6, fill: '#c25a00' }));
    }
    g.append(el('text', { x, y: y + 43, fill: INK, 'font-size': 17, 'text-anchor': 'middle' }, String(n)));
    return g;
  }
  function draw(last) {
    const up = []; for (let n = 1; n <= N; n++) if (moon(n)) up.push(n);
    svg.replaceChildren(...Array.from({ length: N }, (_, i) => coin(i + 1, last)));
    walkers.forEach((b, i) => b.setAttribute('aria-pressed', String(gone.has(i + 1))));
    step.textContent = next <= N ? (vi ? `Người số ${next} đi` : `Walker ${next} goes`) : (vi ? 'Mọi người đã đi' : 'All have gone');
    step.disabled = next > N;
    const list = up.join(', ');
    let words = !up.length ? (vi ? 'Đồng xu nào cũng ngửa mặt trời.' : 'All coins show the sun.')
      : up.length === N ? (vi ? 'Đồng xu nào cũng ngửa mặt trăng.' : 'All coins show the moon.')
      : (vi ? `Ngửa mặt trăng: ${list}.` : `The moon is on: ${list}.`);
    if (!gone.size) words += vi ? ' Chưa ai đi qua.' : ' Nobody has gone past yet.';
    else if (gone.size === N) words += vi ? ' Cả ba mươi người đã đi. Những số này có gì chung?' : ' All thirty have gone. What have these numbers in common?';
    else if (up.length === 1 && up[0] === 1) words += vi ? ` Đúng rồi, chỉ còn đồng số 1. Có ${gone.size} người đã đi. Ai phải ở nhà?` : ` Done, only the coin 1. This took ${gone.size} walkers. Who had to stay at home?`;
    else if (gone.has(1)) { let bad = 2; while (!moon(bad)) bad++; words += vi ? ` Với câu hỏi thứ hai, đồng sai đầu tiên là đồng ${bad}.` : ` For the second question, the first wrong coin is ${bad}.`; }
    else words += vi ? ' Với câu hỏi thứ hai, đồng số 1 còn chưa đúng.' : ' For the second question, the coin 1 is not right yet.';
    say.textContent = words;
  }
  box.append(svg, say, el('div', { class: 'row' }, step, all, again),
    el('p', {}, vi ? 'Hoặc tự chọn ai đi. Bấm lần nữa thì người ấy quay về.' : 'Or choose yourself who goes. Press again, and the walker comes back.'),
    el('div', { class: 'row' }, ...walkers));
  draw(0);
});
