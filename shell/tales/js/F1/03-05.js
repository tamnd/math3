Tales.start('fork-signs', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 286, INK = '#3b3a36', RED = '#c2410c', T = (en, v) => vi ? v : en, mod = (n, m) => ((n % m) + m) % m;
  const prime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  // signs: [words, who may go]. rest: the sign that was missing, or the reason why none is missing. low: the smallest number that may come
  const S = [
    { signs: [['x > 0', n => n > 0], ['x < 0', n => n < 0]], come: [3, -2, 7, -9, 1], low: -99, rest: 'x = 0' },
    { signs: [['2 · k', n => mod(n, 2) === 0], ['2 · k + 1', n => mod(n, 2) === 1]], come: [4, 7, 0, -3, 10], low: -99, why: T('Right. Each whole number is even or odd. That is the plank in front of the fork.', 'Đúng. Số nguyên nào cũng chẵn hoặc lẻ. Đó là tấm ván trước ngã ba.') },
    { signs: [[T('ends in 0 2 4 6 8', 'cuối: 0 2 4 6 8'), n => n % 2 === 0], [T('ends in 1 3 7 9', 'cuối: 1 3 7 9'), n => [1, 3, 7, 9].includes(n % 10)]], come: [12, 7, 20, 33, 8, 41], low: 0, rest: T('ends in 5', 'cuối: 5') },
    { signs: [['x ≥ 0', n => n >= 0], ['x ≤ 0', n => n <= 0]], come: [5, -4, 0, 8], low: -99, why: T('Right. Only 0 has two roads, and that does no harm. A gap would do harm.', 'Đúng. Chỉ có số 0 có hai lối, và điều đó chẳng sao cả. Để hở mới là có sao.') },
    { signs: [[T('prime', 'số nguyên tố'), prime], [T('a · b, both > 1', 'a · b, cả hai > 1'), n => n > 3 && !prime(n)]], come: [7, 12, 5, 9, 2, 15], low: 0, rest: T('0 or 1', '0 hoặc 1') },
    { signs: [['3 · k', n => mod(n, 3) === 0], ['3 · k + 1', n => mod(n, 3) === 1]], come: [6, 4, 9, 10, -2], low: -99, rest: '3 · k + 2' },
    { signs: [['n · n < 50', n => n * n < 50], ['n > 7', n => n > 7]], come: [3, 9, -5, 7, 20, -7], low: -99, rest: 'n < −7' }];
  const st = S.map(() => ({ next: 0, gone: [], left: [], fixed: false, done: false })); let at = 0, own = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), menu = el('div', { class: 'row' }), go = el('div', { class: 'row' }), mine = el('div', { class: 'row' }), end = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), notes = el('p', {});
  const btn = (name, f, on) => { const b = el('button', { type: 'button', onclick: f }, name); if (on !== undefined) b.setAttribute('aria-pressed', on); return b; };
  const num = n => String(n).replace('-', '−'), txt = (x, y, s, n = 16, c = INK) => el('text', { x, y, 'font-size': n, 'text-anchor': 'middle', fill: c }, s);
  const roads = () => { const q = S[at], s = st[at]; return s.fixed ? [...q.signs, [q.rest, n => !q.signs.some(z => z[1](n))]] : q.signs; };
  function send(n) {
    const s = st[at], R = roads(), ok = R.map((r, i) => r[1](n) ? i : -1).filter(i => i >= 0);
    if (s.gone.some(g => g[0] === n)) return T(`${num(n)} has already gone.`, `${num(n)} đã đi rồi.`);
    if (s.left.includes(n)) return T(`${num(n)} is still standing there.`, `${num(n)} vẫn đang đứng đó.`);
    if (!ok.length) { s.left.push(n); return T(`${num(n)} reads both signs, and stays where it is.`, `${num(n)} đọc cả hai tấm biển, rồi đứng yên tại chỗ.`); }
    s.gone.push([n, ok[0]]); return ok.length > 1 ? T(`${num(n)} may take both roads. It takes the first one.`, `${num(n)} đi lối nào cũng được. Nó chọn lối đầu.`) : T(`${num(n)} goes to "${R[ok[0]][0]}".`, `${num(n)} đi về phía "${R[ok[0]][0]}".`);
  }
  function draw(words) {
    const q = S[at], s = st[at], R = roads(), kids = [el('rect', { width: W, height: H, fill: '#c9d3da' }), el('path', { d: `M0 0 H70 L78 ${H} H0 Z`, fill: '#8a9a5b' })], Y = [26, 120, 214];
    for (const [c, w] of [[INK, 25], ['#bd9058', 22]]) R.forEach((r, i) => kids.push(el('path', { d: `M30 143 H92 Q140 ${Y[i] + 16} 236 ${Y[i] + 16}`, fill: 'none', stroke: c, 'stroke-width': w })));
    const dot = (x, y, n, r, bad) => kids.push(el('circle', { cx: x, cy: y, r, fill: '#fffdf4', stroke: bad ? RED : INK, 'stroke-width': bad ? 3 : 1.3 }), txt(x, y + 5, num(n), r > 14 ? 17 : 14, bad ? RED : INK));
    R.forEach((r, i) => {
      kids.push(el('rect', { x: 236, y: Y[i], width: 176, height: 30, rx: 4, fill: i === 2 ? '#ffe9a8' : '#fffdf4', stroke: INK, 'stroke-width': 1.6 }), txt(324, Y[i] + 21, r[0], 18));
      const g = s.gone.filter(z => z[1] === i).slice(-6); g.forEach((z, k) => dot(250 + k * 29, Y[i] + 47, z[0], 13.5));
    });
    s.left.slice(-4).forEach((n, k) => dot(92 - k * 6, 143 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 36, n, 17, true));
    svg.replaceChildren(...kids); svg.setAttribute('aria-label', T(`A fork with ${R.length} signs. ${s.gone.length} travellers have gone, and ${s.left.length} stand in the middle`, `Ngã ba có ${R.length} tấm biển. ${s.gone.length} lữ khách đã đi, còn ${s.left.length} đứng ở giữa`));
    menu.replaceChildren(...S.map((z, i) => { const b = btn(String(i + 1) + (st[i].done ? ' ✓' : ''), () => { at = i; own = 0; draw(ask()); }, i === at); b.setAttribute('aria-label', T(`Fork ${i + 1}`, `Ngã ba ${i + 1}`)); return b; }));
    const next = btn(T('Send the next one', 'Cho người tiếp theo đi'), () => { const n = q.come[s.next++]; draw(send(n)); }); next.disabled = s.next >= q.come.length;
    go.replaceChildren(next, el('span', {}, T('Waiting: ', 'Đang đợi: ') + (q.come.slice(s.next).map(num).join(', ') || T('nobody', 'không ai'))));
    const step = d => btn(d < 0 ? '−' : '+', () => { own = Math.max(q.low, Math.min(99, own + d)); draw(''); });
    const a = step(-1), b = step(1); a.setAttribute('aria-label', T('My number, one less', 'Số của tôi, bớt một')); b.setAttribute('aria-label', T('My number, one more', 'Số của tôi, thêm một'));
    mine.replaceChildren(a, btn(T(`Send ${num(own)}`, `Cho ${num(own)} đi`), () => draw(send(own))), b);
    end.replaceChildren(btn(T('Everybody has a road', 'Ai cũng có lối'), () => {
      if (s.left.length) return draw(T('Somebody is standing in the middle and looks at you.', 'Có người đang đứng ở giữa và nhìn bạn.'));
      if (s.fixed || q.why) { s.done = true; return draw(q.why || T('Yes, now everybody has one.', 'Phải, bây giờ thì ai cũng có.')); }
      draw(T('Nobody in the picture is left standing. But I know one who is not in the picture. Look for a number of your own.', 'Trong hình thì không ai bị đứng lại. Nhưng tôi biết một người không có trong hình. Hãy tự tìm một số.'));
    }), btn(T('Put up the missing sign', 'Dựng tấm biển còn thiếu'), () => {
      if (s.fixed) return draw(T('It stands there already.', 'Nó đứng đó rồi.'));
      if (!s.left.length) return draw(T('For whom? First show me somebody who has no road.', 'Cho ai? Trước hết hãy chỉ cho tôi một người không có lối.'));
      s.fixed = s.done = true; const w = s.left; s.left = []; w.forEach(send); draw(T(`Now there is a road for ${w.map(num).join(', ')} too. No gap is left.`, `Bây giờ ${w.map(num).join(', ')} cũng có lối. Không còn chỗ hở nào.`));
    }));
    say.textContent = words; notes.textContent = T(`Forks without a gap: ${st.filter(z => z.done).length} of ${S.length}.`, `Số ngã ba không còn chỗ hở: ${st.filter(z => z.done).length} trên ${S.length}.`);
  }
  const ask = () => S[at].low < 0 ? T('All whole numbers may come, also those below 0. Is anybody left standing?', 'Mọi số nguyên đều có thể đến, cả số nhỏ hơn 0. Có ai bị đứng lại không?') : T('The numbers 0, 1, 2, 3 and so on may come. Is anybody left standing?', 'Các số 0, 1, 2, 3, cứ thế, đều có thể đến. Có ai bị đứng lại không?');
  box.append(menu, svg, go, mine, end, say, notes);
  draw(ask());
});
