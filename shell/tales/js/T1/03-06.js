Tales.start('first-silence', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', halls = [23, 43, 71, 311, 479], bets = [2, 3, 5, 7, 11, 13, 17];
  let p = 23, bet = 0, k = 0, quiet = 0;
  const svg = el('svg', { viewBox: '0 0 360 208', role: 'img', 'aria-label': vi ? 'Các cổng đầu tiên của gian hang và những bước nhảy' : 'The first gates of the hall and the leaps' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const put = (x, y, s, size, col) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: col || '#3b3a36' }, s);
  const opens = n => { for (let x = 1; x < p; x++) if (x * x % p === n) return x; return 0; };
  function draw() {
    const kids = [put(180, 20, vi ? `Gian ${p}` : `The hall of ${p}`, 18)];
    for (let i = 1; i <= 22; i++) {
      const x = 30 + (i - 1) % 11 * 30, y = 50 + (i > 11 ? 44 : 0), done = i <= k, shut = i === quiet;
      kids.push(el('rect', { x: x - 12, y: y - 16, width: 24, height: 34, rx: 9, fill: shut ? '#c2410c' : done ? '#e9c86a' : '#c9c2b4', stroke: '#3b3a36', 'stroke-width': i === bet ? 3.2 : 1.2 }), put(x, y + 7, String(i), 15, shut ? '#fff' : ''));
    }
    if (quiet) {
      const m = Math.ceil(p / quiet), w = 300 / (m * quiet), X = v => 24 + v * w;
      for (let i = 0; i < m; i++) kids.push(el('path', { d: `M${X(i * quiet)} 172 Q${X((i + .5) * quiet)} ${172 - Math.min(48, 12 + quiet * w)} ${X((i + 1) * quiet)} 172`, fill: 'none', stroke: '#c2410c', 'stroke-width': 2 }));
      kids.push(el('path', { d: 'M24 172 H324', stroke: '#3b3a36', 'stroke-width': 1.6 }), el('path', { d: `M${X(p)} 136 V180`, stroke: '#c79a2b', 'stroke-width': 4 }), put(X(p) - 6, 198, String(p), 16), put(342, 178, String(m * quiet - p), 18, '#1d4ed8'));
    }
    svg.replaceChildren(...kids);
    hs.forEach((b, i) => b.setAttribute('aria-pressed', halls[i] === p)); bs.forEach((b, i) => b.setAttribute('aria-pressed', bets[i] === bet));
  }
  function hall(q) {
    p = q; bet = k = quiet = 0; draw();
    say.textContent = vi ? `Gian ${p}. Cổng đầu tiên không bao giờ mở là cổng nào? Bạn đoán đi.` : `The hall of ${p}. Which is the first gate that never opens? Make your bet.`;
  }
  function guess(n) {
    if (k) { say.textContent = vi ? 'Đã hỏi cổng rồi thì không đổi được nữa. Chọn lại gian hang để đoán lần khác.' : 'You have begun to ask, so the bet stands. Choose a hall to bet again.'; return; }
    bet = n; draw();
    say.textContent = vi ? `Bạn đoán ${n}. Giờ hỏi lần lượt từng cổng.` : `Your bet is ${n}. Now ask the gates one after the other.`;
  }
  function ask() {
    if (!bet) { say.textContent = vi ? 'Đoán trước đã.' : 'Make your bet first.'; return; }
    if (quiet) { say.textContent = vi ? 'Gian này xong rồi. Chọn gian khác nhé.' : 'This hall is done. Choose another one.'; return; }
    k++; const x = opens(k);
    if (x) { draw(); say.textContent = vi ? `Cổng ${k} mở khi gọi ${x}.` : `Gate ${k} opens for the call ${x}.`; return; }
    quiet = k; draw();
    const m = Math.ceil(p / k), over = m * k - p, right = bet === k;
    say.textContent = vi ? `Cổng ${k} im tiếng. ${right ? 'Bạn đoán đúng!' : `Bạn đoán ${bet}.`} Mỗi bước ${k} cổng thì phải nhảy ${m} bước mới qua vòm, và rơi vào cổng ${over}, là cổng mở được. ${m === k ? 'Ít bước hơn thế thì không được.' : `Vậy cổng ${m} cũng không bao giờ mở, và nó đứng sau cổng ${k}.`}` : `Gate ${k} is silent. ${right ? 'Your bet was right!' : `Your bet was ${bet}.`} Leaps of ${k} need ${m} leaps to pass the arch, and they land on gate ${over}, which opens. ${m === k ? 'It cannot be done with fewer leaps.' : `So gate ${m} never opens either, and it comes after gate ${k}.`}`;
  }
  const hs = halls.map(q => btn(String(q), () => hall(q), vi ? `Gian ${q}` : `Hall ${q}`));
  const bs = bets.map(n => btn(String(n), () => guess(n), vi ? `Đoán ${n}` : `Bet ${n}`));
  const tag = s => el('span', { style: 'align-self:center;font-weight:700' }, s);
  box.append(el('div', { class: 'row' }, tag(vi ? 'Gian' : 'Hall'), ...hs), svg, say, el('div', { class: 'row' }, tag(vi ? 'Đoán' : 'Bet'), ...bs), el('div', { class: 'row' }, btn(vi ? 'Hỏi cổng tiếp theo' : 'Ask the next gate', ask)));
  hall(23);
});
