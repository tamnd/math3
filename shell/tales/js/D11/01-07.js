Tales.start('third-coin', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#2b2b2b', GREY = '#8a8a8a', COIN = '#e9c46a', MINE = '#a9cbea', RED = '#d9730d';
  let n = 8, mine = 1, ring, at, count, gone; const played = new Map();
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Một vòng đồng xu có đánh số. Cứ đếm ba thì một đồng ra khỏi vòng.' : 'A ring of coins with numbers. At each count of three one coin leaves the ring.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, c = INK, size = 18) => el('text', { x, y, fill: c, 'font-size': size, 'font-weight': 600, 'text-anchor': 'middle' }, s);
  function begin() { ring = Array.from({ length: n }, (_, i) => i + 1); at = 0; count = []; gone = []; mine = Math.min(mine, n); guess.max = n; guess.value = mine; draw(); }
  // one count of three: two coins are passed, the third one goes
  function step() {
    if (ring.length < 2) return;
    count = [0, 1, 2].map(k => ring[(at + k) % ring.length]); at = (at + 2) % ring.length;
    gone.push(ring.splice(at, 1)[0]); if (ring.length) at %= ring.length;
    if (ring.length === 1) played.set(n, ring[0]);
  }
  const size = el('input', { type: 'range', name: 'coins', min: 3, max: 12, step: 1, value: n, 'aria-label': vi ? 'số đồng xu' : 'number of coins', oninput: () => { n = +size.value; begin(); } });
  const guess = el('input', { type: 'range', name: 'mine', min: 1, max: n, step: 1, value: mine, 'aria-label': vi ? 'đồng xu bạn chọn' : 'your coin', oninput: () => { mine = +guess.value; begin(); } });
  const sizeWords = el('span'), mineWords = el('span');
  const one = el('button', { type: 'button', onclick: () => { step(); draw(); } }, vi ? 'Đếm 1, 2, ra' : 'Count 1, 2, away');
  const all = el('button', { type: 'button', onclick: () => { while (ring.length > 1) step(); draw(); } }, vi ? 'Chơi đến hết' : 'Play to the end');
  const again = el('button', { type: 'button', onclick: begin }, vi ? 'Xếp lại' : 'Lay them again');
  function draw() {
    const kids = [], over = ring.length === 1;
    for (let c = 1; c <= n; c++) {
      const u = 2 * Math.PI * (c - 1) / n - Math.PI / 2, x = 320 + 205 * Math.cos(u), y = 175 + 118 * Math.sin(u), here = ring.includes(c);
      kids.push(el('circle', { cx: x, cy: y, r: 23, fill: here ? (c === mine ? MINE : COIN) : '#fff', stroke: over && here ? RED : here ? INK : GREY, 'stroke-width': over && here ? 5 : 2, 'stroke-dasharray': here ? 'none' : '5 4' }), text(x, y + 6, String(c), here ? INK : GREY));
      const marks = count.map((v, k) => v === c ? k + 1 : 0).filter(Boolean).join(', ');
      if (marks && !over) kids.push(text(320 + 252 * Math.cos(u), 181 + 158 * Math.sin(u), marks, INK, 16));
    }
    const last = gone[gone.length - 1], left = ring.length;
    kids.push(text(320, 181, over ? (vi ? `đồng ${ring[0]} ở lại` : `coin ${ring[0]} stays`) : gone.length ? (vi ? `đồng ${last} ra` : `coin ${last} goes`) : (vi ? '1, 2, ra' : '1, 2, away'), INK, 22));
    svg.replaceChildren(...kids);
    sizeWords.textContent = vi ? `${n} đồng xu ` : `${n} coins `; mineWords.textContent = vi ? `Tôi chọn đồng ${mine} ` : `I choose coin ${mine} `;
    one.disabled = all.disabled = over;
    let s;
    if (over) {
      const turn = gone.indexOf(mine) + 1;
      s = vi ? `Đồng ${ring[0]} ở lại. ` + (turn ? `Đồng ${mine} của bạn ra ${turn === 1 ? 'đầu tiên' : 'thứ ' + turn}.` : 'Bạn đã chọn đúng đồng ấy.') : `Coin ${ring[0]} stays. ` + (turn ? (turn === 1 ? `Your coin ${mine} was the first to go.` : `Your coin ${mine} was number ${turn} to go.`) : 'That is the coin you chose.');
      s += (vi ? ' Các ván đã chơi (số đồng xu → đồng ở lại): ' : ' Played so far (coins → the one that stays): ') + [...played].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k} → ${v}`).join(', ') + '.';
      if (played.size > 3 && played.size < 10) s += vi ? ' Ván tiếp theo bạn nói trước được không?' : ' Can you tell the next one before you play it?';
    } else if (gone.length) {
      s = vi ? `Đồng ${last} ra, còn lại ${left} đồng. Đếm tiếp từ đồng ${ring[at]}.` : `Coin ${last} goes, and ${left} are left. The count goes on at coin ${ring[at]}.`;
    } else s = vi ? `Có ${n} đồng xu. Bạn nói đồng ${mine} sẽ ở lại. Đếm bắt đầu từ đồng 1.` : `There are ${n} coins. You say that coin ${mine} stays. The count begins at coin 1.`;
    say.textContent = s;
  }
  box.append(svg, say, el('div', { class: 'row' }, el('label', {}, sizeWords, size), el('label', {}, mineWords, guess)), el('div', { class: 'row' }, one, all, again)); begin();
});
