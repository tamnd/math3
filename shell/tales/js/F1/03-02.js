Tales.start('two-piles', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 260, INK = '#3b3a36', OL = '#7fa8cc', AL = '#efc75e', MAX = 11;
  let a = 7, b = 7, mode = 0, joined = false; const seen = [new Set(), new Set()];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), menu = el('div', { class: 'row' }), size = el('div', { class: 'row' }), tools = el('div', { class: 'row' }), notes = el('p', {});
  const btn = (name, f, on) => { const x = el('button', { type: 'button', onclick: f }, name); if (on !== undefined) x.setAttribute('aria-pressed', on); return x; };
  const word = n => n % 2 ? (vi ? 'lẻ' : 'odd') : (vi ? 'chẵn' : 'even'), txt = (x, y, s, n = 20, c = INK) => el('text', { x, y, 'font-size': n, 'text-anchor': 'middle', fill: c }, s);
  const bar = (x, y, c) => el('rect', { x, y, width: 11, height: 50, rx: 2, fill: c, stroke: INK });
  const pairs = n => n === 1 ? (vi ? '1 cặp' : '1 pair') : (vi ? `${n} cặp` : `${n} pairs`), half = n => pairs(n >> 1) + (n % 2 ? (vi ? ' và 1 tấm' : ' and 1') : '');
  function sum() {
    const k = a >> 1, m = b >> 1, s = a + b, r = vi ? `${a} + ${b} = ${s}, tức là ${half(s)}. ` : `${a} + ${b} = ${s}, and this is ${half(s)}. `;
    if (a % 2 && b % 2) return r + (a === b ? (vi ? `Tấm ván buổi sáng ghi 4k+2. Với k = ${k} thì được ${4 * k + 2}. Nó chịu được.` : `The plank of the morning says 4k+2. With k = ${k} this is ${4 * k + 2}. It holds.`)
      : (vi ? `Tấm ván buổi sáng ghi 4k+2. Với k = ${k} thì được ${4 * k + 2}, với k = ${m} thì được ${4 * m + 2}. Nó gãy. Tấm buổi chiều ghi 2(k+m+1) = 2 · ${k + m + 1}. Tấm này chịu được.` : `The plank of the morning says 4k+2. With k = ${k} this is ${4 * k + 2}, and with k = ${m} it is ${4 * m + 2}. It breaks. The plank of the afternoon says 2(k+m+1) = 2 · ${k + m + 1}, and it holds.`));
    return r + (a % 2 || b % 2 ? (vi ? 'Chỉ có một tấm lẻ loi, nên nó vẫn lẻ loi.' : 'Only one plank was alone, and it stays alone.') : (vi ? 'Không có tấm nào lẻ loi từ đầu.' : 'Nobody was alone to begin with.'));
  }
  function tray() {
    const s = a * b, r = vi ? `${a} hàng, mỗi hàng ${b} cái: ${s}, tức là ${pairs(s >> 1)}${s % 2 ? ' và 1 cái' : ''}. ` : `${a} rows of ${b}: ${s}, and this is ${half(s)}. `;
    return r + (s % 2 ? (vi ? 'Cột cuối gồm những cái lẻ loi, và cột ấy cũng lẻ.' : 'The last column is made of the lonely ones, and it is odd too.') : b % 2 ? (vi ? 'Cột cuối gồm những cái lẻ loi, và chúng đi thành cặp.' : 'The last column is made of the lonely ones, and they come out in pairs.') : (vi ? 'Hàng nào cũng đi thành cặp rồi.' : 'Each row comes out in pairs already.'));
  }
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#e4ecef' })];
    if (mode === 0 && !joined) [[a, OL, 26], [b, AL, 142]].forEach(([n, c, y]) => { for (let i = 0; i < n; i++) kids.push(bar(24 + (i >> 1) * 40 + i % 2 * 14, y, c)); kids.push(txt(330, y + 34, n, 28)); });
    else if (mode === 0) {
      const all = []; for (let i = 0; i < a - a % 2; i++) all.push(OL); for (let i = 0; i < b - b % 2; i++) all.push(AL); if (a % 2) all.push(OL); if (b % 2) all.push(AL);
      all.forEach((c, i) => kids.push(bar(24 + (i >> 1) % 6 * 40 + i % 2 * 14, 22 + Math.floor(i / 12) * 66, c))); kids.push(txt(330, 60, `${a} + ${b}`, 24), txt(330, 100, a + b, 30));
      if (a % 2 || b % 2) { const i = (a + b - 1) >> 1, both = a % 2 && b % 2; kids.push(el('rect', { x: 20 + i % 6 * 40, y: 17 + Math.floor(i / 6) * 66, width: both ? 33 : 19, height: 60, rx: 5, fill: 'none', stroke: '#c2410c', 'stroke-width': 2.6 })); }
    } else {
      const d = 22, X = 36, Y = 14;
      if (joined) { for (let r = 0; r < a; r++) for (let c = 0; c + 1 < b; c += 2) kids.push(el('rect', { x: X + c * d - 9, y: Y + r * d - 9 + 5, width: d + 18, height: 18, rx: 9, fill: OL, opacity: .7 })); if (b % 2) for (let r = 0; r + 1 < a; r += 2) kids.push(el('rect', { x: X + (b - 1) * d - 9, y: Y + r * d - 4, width: 18, height: d + 18, rx: 9, fill: AL })); }
      for (let r = 0; r < a; r++) for (let c = 0; c < b; c++) kids.push(el('circle', { cx: X + c * d, cy: Y + r * d + 5, r: 6.5, fill: '#d9a15f', stroke: INK }));
      if (joined && a * b % 2) kids.push(el('circle', { cx: X + (b - 1) * d, cy: Y + (a - 1) * d + 5, r: 10, fill: 'none', stroke: '#c2410c', 'stroke-width': 2.6 })); kids.push(txt(340, 60, `${a} · ${b}`, 24)); if (joined) kids.push(txt(340, 100, a * b, 30));
    }
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', (mode ? (vi ? `Khay có ${a} hàng, mỗi hàng ${b} cái` : `A tray with ${a} rows of ${b}`) : (vi ? `Hai chồng ván, ${a} tấm và ${b} tấm` : `Two piles, ${a} planks and ${b} planks`)) + (joined ? ', ' + (vi ? 'đã xếp thành cặp' : 'laid in pairs') : ''));
    menu.replaceChildren(btn(vi ? 'Hai chồng' : 'Two piles', () => go(0), mode === 0), btn(vi ? 'Cái khay' : 'The tray', () => go(1), mode === 1));
    const step = (name, n, set) => { const s = el('span', {}, `${name}: ${n}`), less = btn('−', () => set(Math.max(1, n - 1))), more = btn('+', () => set(Math.min(MAX, n + 1))); less.setAttribute('aria-label', `${name} −`); more.setAttribute('aria-label', `${name} +`); return [less, s, more]; };
    size.replaceChildren(...step(mode ? (vi ? 'Hàng' : 'Rows') : 'Oliver', a, v => { a = v; reset(); }), ...step(mode ? (vi ? 'Mỗi hàng' : 'In a row') : 'Alice', b, v => { b = v; reset(); }));
    tools.replaceChildren(btn(mode ? (vi ? 'Xếp thành cặp' : 'Lay in pairs') : (vi ? 'Dồn lại' : 'Push together'), join));
    const s = seen[mode], key = [[0, 0], [0, 1], [1, 0], [1, 1]], o = mode ? '·' : '+';
    notes.textContent = (vi ? 'Bạn đã thấy: ' : 'You have seen: ') + (s.size ? key.filter(([x, y]) => s.has(`${x}${y}`)).map(([x, y]) => `${word(x)} ${o} ${word(y)} = ${word(mode ? x * y : x + y)}`).join('; ') : '...') + (s.size === 4 ? (vi ? '. Đủ cả bốn.' : '. These are all four.') : '');
  }
  const ask = () => mode ? (vi ? 'Xếp hết thành cặp thì có còn một cái nào không?' : 'Is there one left when you lay them all in pairs?') : (vi ? `Oliver có ${half(a)}, Alice có ${half(b)}. Dồn lại thì sao?` : `Oliver has ${half(a)}, and Alice has ${half(b)}. And together?`);
  function reset() { joined = false; draw(); say.textContent = ask(); }
  function go(m) { mode = m; [a, b] = m ? [5, 7] : [7, 7]; reset(); }
  function join() { joined = true; seen[mode].add(`${a % 2}${b % 2}`); draw(); say.textContent = mode ? tray() : sum(); }
  box.append(menu, svg, size, tools, say, notes);
  go(0);
});
