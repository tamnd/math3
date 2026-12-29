Tales.start('whale-stall', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', N = Array.from({ length: 18 }, (_, i) => i + 1), ODD = [1, 3, 5, 7, 9, 11, 13, 15, 17];
  const part = n => { while (n % 2 === 0) n /= 2; return n; }, clash = s => { for (const b of s) for (const a of s) if (a < b && b % a === 0) return [a, b]; return null; };
  let take, home, tries;
  const svg = el('svg', { viewBox: '0 0 418 318', role: 'group', 'aria-label': vi ? 'Quầy cá voi với mười tám thẻ gỗ' : 'The whale stall with eighteen wooden tiles' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const spot = n => { if (!home) return [47 + (n - 1) % 9 * 40.5, n < 10 ? 178 : 232]; const m = part(n); return [47 + ODD.indexOf(m) * 40.5, 252 - Math.log2(n / m) * 44]; };
  function whale() {
    const g = el('g', { transform: 'translate(180 84) scale(.85)' });
    g.append(el('path', { d: 'M-120 6 C-118 -58 -40 -78 40 -58 C84 -48 104 -30 128 -38 C126 -62 144 -76 166 -78 C160 -60 158 -50 150 -42 C164 -40 176 -32 184 -18 C164 -14 146 -16 134 -22 C116 12 60 34 -20 34 C-80 34 -118 30 -120 6 Z', fill: '#6f8aa3', stroke: '#3b3a36', 'stroke-width': 2.4 }),
      el('path', { d: 'M-116 12 C-80 26 -30 24 0 8 C-20 34 -100 40 -116 12 Z', fill: '#dfe6ea' }), el('circle', { cx: -62, cy: -10, r: 6, fill: '#3b3a36' }), el('path', { d: 'M-70 -15 l-8 -7 M-65 -18 l-4 -10 M-58 -18 l3 -10 M-53 -14 l8 -6', stroke: '#3b3a36', 'stroke-width': 2 }));
    return g;
  }
  function draw() {
    const bad = clash(take); svg.replaceChildren(el('rect', { width: 418, height: 318, fill: '#efe4cc' }));
    if (home) ODD.forEach((m, i) => { const x = 47 + i * 40.5; svg.append(el('path', { d: `M${x - 19} 274 V50 C${x - 19} 26 ${x + 19} 26 ${x + 19} 50 V274 Z`, fill: '#3a2c20' })); });
    else svg.append(whale());
    for (const n of N) {
      const [x, y] = spot(n), on = take.includes(n), red = bad?.includes(n);
      const g = el('g', { role: 'button', tabindex: 0, 'aria-pressed': on, 'aria-label': vi ? `Thẻ ${n}` : `Tile ${n}`, style: 'cursor:pointer', onclick: () => tap(n), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(n); } } });
      g.append(el('rect', { x: x - 17, y: y - (home ? 19 : 24), width: 34, height: home ? 38 : 48, rx: 6, fill: red ? '#f5c1ab' : on ? '#f3d88a' : '#fffdf7', stroke: red ? '#c2410c' : on ? '#3b3a36' : '#a98a5c', 'stroke-width': on ? 3 : 1.6 }), el('text', { x, y: y + 7, 'font-size': 20, 'font-weight': on ? 'bold' : 'normal', 'text-anchor': 'middle', fill: '#3b3a36' }, String(n)));
      svg.append(g);
    }
    for (let i = 0; i < 10; i++) svg.append(el('rect', { x: 32 + i * 36, y: 290, width: 28, height: 12, rx: 4, fill: i < take.length ? bad ? '#c2410c' : '#4d7c5a' : '#d8ccb4' }));
    go.textContent = home ? (vi ? 'Trả thẻ về quầy' : 'Back to the stall') : (vi ? 'Cho thẻ về ô của mình' : 'Let them go home');
  }
  function tap(n) {
    take = take.includes(n) ? take.filter(k => k !== n) : [...take, n]; const bad = clash(take), k = take.length; draw();
    if (bad) {
      const [a, b] = bad; if (take.includes(n) && k > 9) tries++;
      const same = part(a) === part(b);
      say.textContent = vi ? `${b} chia hết cho ${a}. ${k > 9 ? 'Mười thẻ, và con cá voi vẫn ở lại.' : 'Phải trả một trong hai thẻ lại.'}` : `${a} divides ${b}. ${k > 9 ? 'Ten tiles, and the whale stays where it is.' : 'One of the two must go back.'}`;
      if (home) say.textContent += same ? (vi ? ` Cả hai ở chung ô số ${part(a)}.` : ` Both of them live in hole ${part(a)}.`) : (vi ? ' Hai thẻ này ở hai ô khác nhau. Chuyện đó cũng xảy ra, nhưng không bắt buộc.' : ' These two live in different holes. That happens too, but it need not.');
      else if (tries > 1) say.textContent += vi ? ' Hay là thử cho các thẻ về ô của mình?' : ' Perhaps you should let the tiles go home.';
    } else if (k === 9) say.textContent = vi ? `Chín thẻ, và không số nào chia hết cho số nào! ${home ? 'Mỗi ô có đúng một thẻ. Thẻ thứ mười sẽ phải ở chung.' : 'Chỉ còn thiếu một thẻ là được con cá voi.'}` : `Nine tiles, and no number divides another! ${home ? 'There is one from each hole. The tenth would have to share.' : 'Only one more for the whale.'}`;
    else say.textContent = vi ? `Bạn đang có ${k} thẻ, chưa số nào chia hết cho số nào.` : `You have ${k} ${k === 1 ? 'tile' : 'tiles'}, and no number divides another.`;
  }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const go = button('', () => {
    home = !home; draw();
    say.textContent = home ? (vi ? 'Mỗi số được chia đôi cho đến khi thành số lẻ, và đó là ô của nó. Có chín ô. Trong một ô, số dưới luôn là ước của số trên.' : 'Each number is halved until it is odd, and that is its hole. There are nine holes. In one hole each number divides all those above it.') : (vi ? 'Các thẻ lại nằm trên quầy.' : 'The tiles are back on the stall.');
  });
  const start = () => { take = []; home = false; tries = 0; draw(); say.textContent = vi ? 'Hãy chạm vào các thẻ. Ai lấy được mười thẻ mà không số nào chia hết cho số nào thì được con cá voi.' : 'Tap the tiles. Whoever takes ten, and no number divides another, gets the whale.'; };
  box.append(svg, say, el('div', { class: 'row' }, go, button(vi ? 'Làm lại từ đầu' : 'Start again', start)));
  start();
});
