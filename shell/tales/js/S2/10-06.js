// The things and the pieces of money are the ones of shop.py and lane.py. A thing stands at (0, 0), a piece of money has its middle there.
Tales.start('fewer-pieces', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', FULL = 24;
  const DRAWN = {
    top: '<g transform="translate(0 0) rotate(8) scale(1.5)" stroke="#3b3a36" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M-3 -74 H3 V-50 H-3 Z" fill="#c79a62"/><path d="M-30 -40 Q-28 -52 0 -52 Q28 -52 30 -40 Q24 -18 0 0 Q-24 -18 -30 -40 Z" fill="#cf4a3c"/><path d="M-27 -30 Q0 -22 27 -30 Q20 -18 12 -9 Q0 -5 -12 -9 Q-20 -18 -27 -30 Z" fill="#e98a78"/></g>',
    cap: '<g transform="translate(0 0) rotate(0) scale(1.45)" stroke="#3b3a36" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M-32 -6 Q-34 -42 2 -42 Q34 -42 32 -6 Z" fill="#f0c536"/><path d="M28 -12 Q46 -12 52 0 Q34 -2 14 -3 Z" fill="#cf9a1e"/><path d="M-32 -6 Q0 2 32 -6" fill="none"/><circle cx="1" cy="-43" r="4" fill="#cf9a1e"/></g>',
    kite: '<g transform="translate(0 -68) rotate(0) scale(1.05)" stroke="#3b3a36" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M0 -50 L42 -8 L0 66 L-42 -8 Z" fill="#cf4a3c"/><path d="M0 -50 L42 -8 H0 Z M0 66 L-42 -8 H0 Z" fill="#e98a78"/><path d="M0 -50 V66 M-42 -8 H42" stroke-width="1.8"/></g>',
    book: '<g transform="translate(0 0) rotate(0) scale(1.5)" stroke="#3b3a36" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M-30 -76 H24 L30 -70 V0 H-24 L-30 -6 Z" fill="#f3ecd9"/><path d="M-30 -76 H24 V-6 H-30 Z" fill="#3f8f5b"/><path d="M-22 -76 V-6" stroke-width="1.6"/><path d="M-12 -28 H14 L8 -18 H-6 Z M1 -28 V-58 L14 -32 H1" fill="#fff" stroke-width="1.8"/></g>',
    ball: '<g transform="translate(0 0) rotate(0) scale(1.5)" stroke="#3b3a36" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><circle cy="-34" r="34" fill="#fff"/><path d="M-10 -66.5 Q-36 -34 -10 -1.5 Q14 -34 -10 -66.5 Z M15 -64.5 Q26 -34 15 -3.5 A34 34 0 0 0 15 -64.5 Z" fill="#2f66ad"/><circle cy="-34" r="34" fill="none"/></g>',
    lamp: '<g transform="translate(0 0) rotate(0) scale(1.25)" stroke="#3b3a36" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M-22 -72 Q-24 -104 0 -104 Q24 -104 22 -72" fill="none" stroke-width="4"/><path d="M-26 -60 L-14 -82 H14 L26 -60 Z" fill="#2f66ad"/><path d="M-22 -60 H22 V-12 H-22 Z" fill="#fff3c4"/><path d="M-8 -60 V-12 M8 -60 V-12" stroke-width="1.6"/><path d="M0 -20 Q-9 -30 0 -46 Q9 -30 0 -20 Z" fill="#f0a93a" stroke-width="1.4"/><path d="M-28 -12 H28 V0 H-28 Z" fill="#2f66ad"/></g>',
    bucket: '<g transform="translate(0 0) rotate(0) scale(1.05)" stroke="#3b3a36" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M-50 -84 Q-46 -132 0 -132 Q46 -132 50 -84" fill="none" stroke-width="4"/><ellipse cy="-84" rx="52" ry="14" fill="#8f999f"/></g><g transform="translate(0 0) rotate(0) scale(1.05)" stroke="#3b3a36" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M-52 -84 Q0 -58 52 -84 L40 -3 Q0 8 -40 -3 Z" fill="#c3ccd1"/><path d="M-48 -56 Q0 -32 48 -56" fill="none" stroke-width="1.8"/><path d="M-36 -60 L-29 -10" stroke="#fff" stroke-width="5" stroke-opacity=".6"/></g>',
  };
  const MONEY = {
    1: '<g transform="translate(0 0) rotate(0) scale(1)" stroke-linejoin="round"><circle r="33" fill="#a8683a" stroke="#5b3216" stroke-width="2.6"/><circle r="28" fill="none" stroke="#5b3216" stroke-width="1.4"/><text x="0" y="12" font-size="34" font-weight="600" text-anchor="middle" fill="#fff">1</text></g>',
    2: '<g transform="translate(0 0) rotate(0) scale(1)" stroke-linejoin="round"><circle r="28" fill="#dba286" stroke="#7c452c" stroke-width="2.6"/><circle cy="14" r="7" fill="#fffaf0" stroke="#7c452c" stroke-width="2.4"/><text x="0" y="3" font-size="28" font-weight="600" text-anchor="middle" fill="#3b3a36">2</text></g>',
    5: '<g transform="translate(0 0) rotate(0) scale(0.88)" stroke-linejoin="round"><path d="M26.9 0 L26.6 1.2 L25.9 2.3 L24.8 3.3 L23.7 4.2 L22.8 5.1 L22.3 6 L22.3 7 L22.6 8.2 L23.1 9.6 L23.5 11 L23.6 12.3 L23.3 13.4 L22.5 14.3 L21.3 14.9 L19.8 15.2 L18.4 15.5 L17.2 15.8 L16.3 16.3 L15.8 17.2 L15.5 18.4 L15.2 19.8 L14.9 21.3 L14.3 22.5 L13.5 23.3 L12.3 23.6 L11 23.5 L9.6 23.1 L8.2 22.6 L7 22.3 L6 22.3 L5.1 22.8 L4.2 23.7 L3.3 24.8 L2.3 25.9 L1.2 26.6 L0 26.9 L-1.2 26.6 L-2.3 25.9 L-3.3 24.8 L-4.2 23.7 L-5.1 22.8 L-6 22.3 L-7 22.3 L-8.2 22.6 L-9.6 23.1 L-11 23.5 L-12.3 23.6 L-13.4 23.3 L-14.3 22.5 L-14.9 21.3 L-15.2 19.8 L-15.5 18.4 L-15.8 17.2 L-16.3 16.3 L-17.2 15.8 L-18.4 15.5 L-19.8 15.2 L-21.3 14.9 L-22.5 14.3 L-23.3 13.5 L-23.6 12.3 L-23.5 11 L-23.1 9.6 L-22.6 8.2 L-22.3 7 L-22.3 6 L-22.8 5.1 L-23.7 4.2 L-24.8 3.3 L-25.9 2.3 L-26.6 1.2 L-26.9 0 L-26.6 -1.2 L-25.9 -2.3 L-24.8 -3.3 L-23.7 -4.2 L-22.8 -5.1 L-22.3 -6 L-22.3 -7 L-22.6 -8.2 L-23.1 -9.6 L-23.5 -11 L-23.6 -12.3 L-23.3 -13.5 L-22.5 -14.3 L-21.3 -14.9 L-19.8 -15.2 L-18.4 -15.5 L-17.2 -15.8 L-16.3 -16.3 L-15.8 -17.2 L-15.5 -18.4 L-15.2 -19.8 L-14.9 -21.3 L-14.3 -22.5 L-13.5 -23.3 L-12.3 -23.6 L-11 -23.5 L-9.6 -23.1 L-8.2 -22.6 L-7 -22.3 L-6 -22.3 L-5.1 -22.8 L-4.2 -23.7 L-3.3 -24.8 L-2.3 -25.9 L-1.2 -26.6 L-0 -26.9 L1.2 -26.6 L2.3 -25.9 L3.3 -24.8 L4.2 -23.7 L5.1 -22.8 L6 -22.3 L7 -22.3 L8.2 -22.6 L9.6 -23.1 L11 -23.5 L12.3 -23.6 L13.4 -23.3 L14.3 -22.5 L14.9 -21.3 L15.2 -19.8 L15.5 -18.4 L15.8 -17.2 L16.3 -16.3 L17.2 -15.8 L18.4 -15.5 L19.8 -15.2 L21.3 -14.9 L22.5 -14.3 L23.3 -13.4 L23.6 -12.3 L23.5 -11 L23.1 -9.6 L22.6 -8.2 L22.3 -7 L22.3 -6 L22.8 -5.1 L23.7 -4.2 L24.8 -3.3 L25.9 -2.3 L26.6 -1.2 Z" fill="#d5dbdf" stroke="#5d6a72" stroke-width="2.6"/><circle r="20" fill="none" stroke="#5d6a72" stroke-width="1.4"/><text x="0" y="11" font-size="30" font-weight="600" text-anchor="middle" fill="#3b3a36">5</text></g>',
    10: '<g transform="translate(0 0) rotate(0) scale(1)" stroke-linejoin="round"><circle r="19" fill="#f0c536" stroke="#7d5c0c" stroke-width="2.6"/><text x="0" y="8" font-size="22" font-weight="600" text-anchor="middle" fill="#3b3a36">10</text></g>',
    20: '<g transform="translate(0 0) rotate(0) scale(1)" stroke-linejoin="round"><rect x="-66" y="-35" width="132" height="70" rx="5" fill="#a9cf9b" stroke="#2f6a35" stroke-width="3"/><rect x="-60" y="-29" width="120" height="58" rx="3" fill="#fff" fill-opacity=".45" stroke="#2f6a35" stroke-width="1.4"/><path d="M4 17 q6 -5 12 0 t12 0 t12 0 t12 0" fill="none" stroke="#2f6a35" stroke-width="2.6"/><path d="M14 8 H46 L40 17 H20 Z M30 8 V-24 M33 -22 L44 2 H33 Z M27 -16 L17 2 H27 Z" fill="#2f6a35" stroke="#2f6a35" stroke-width="2"/><text x="-28" y="12" font-size="34" font-weight="600" text-anchor="middle" fill="#3b3a36">20</text></g>',
    50: '<g transform="translate(0 0) rotate(0) scale(1)" stroke-linejoin="round"><rect x="-66" y="-35" width="132" height="70" rx="5" fill="#a3c4e8" stroke="#234f86" stroke-width="3"/><rect x="-60" y="-29" width="120" height="58" rx="3" fill="#fff" fill-opacity=".45" stroke="#234f86" stroke-width="1.4"/><path d="M20 22 L24 -10 H36 L40 22 Z" fill="#fff" stroke="#234f86" stroke-width="2.4"/><path d="M23 0 H37 L38.5 11 H21.5 Z M21 -19 L30 -27 L39 -19 Z" fill="#234f86"/><rect x="24" y="-19" width="12" height="9" fill="#f2c230" stroke="#234f86" stroke-width="2"/><path d="M18 -15 L8 -19 M18 -12 L8 -8 M42 -15 L52 -19 M42 -12 L52 -8" stroke="#234f86" stroke-width="2.4" stroke-linecap="round"/><text x="-28" y="12" font-size="34" font-weight="600" text-anchor="middle" fill="#3b3a36">50</text></g>',
    100: '<g transform="translate(0 0) rotate(0) scale(1)" stroke-linejoin="round"><rect x="-66" y="-35" width="132" height="70" rx="5" fill="#eda79c" stroke="#8f2d22" stroke-width="3"/><rect x="-60" y="-29" width="120" height="58" rx="3" fill="#fff" fill-opacity=".45" stroke="#8f2d22" stroke-width="1.4"/><path d="M31 22 Q35 6 31 -4 H41 Q37 6 41 22 Z" fill="#8f2d22"/><g fill="#8f2d22"><circle cx="26" cy="-4" r="9"/><circle cx="46" cy="-4" r="9"/><circle cx="36" cy="-14" r="11"/></g><text x="-28" y="12" font-size="31" font-weight="600" text-anchor="middle" fill="#3b3a36">100</text></g>',
  };
  const SHELL = '<g transform="translate(0 0) scale(1)" stroke="#8a6238" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M-5 13 L-15 -2 Q-13 -13 -5 -11 Q0 -17 5 -11 Q13 -13 15 -2 L5 13 Z" fill="#f3c9a8"/><path d="M-2 10 L-7 -7 M0 10 V-10 M2 10 L7 -7" fill="none" stroke-width="1.6"/></g>';
  const PRICES = { top: 10, cap: 29, kite: 36, book: 38, ball: 46, lamp: 87, bucket: 100 }, PIECES = [100, 50, 20, 10, 5, 2, 1];
  const NAMES = vi
    ? { top: 'con quay', cap: 'cái mũ', kite: 'cái diều', book: 'quyển sách', ball: 'quả bóng', lamp: 'cái đèn', bucket: 'cái xô' }
    : { top: 'the top', cap: 'the cap', kite: 'the kite', book: 'the book', ball: 'the ball', lamp: 'the lamp', bucket: 'the bucket' };
  const WIDTH = { 1: 69, 2: 59, 5: 51, 10: 41, 20: 135, 50: 135, 100: 135 }, HEIGHT = 74;
  let thing = 'kite', heap = [], guess = null, full = false;

  const sum = () => heap.reduce((a, b) => a + b, 0), capital = s => s[0].toUpperCase() + s.slice(1);
  // With this money the biggest number that still fits, each time, gives the fewest pieces: shop.py tries all ways up to 300.
  function fewest(n) { let k = 0; for (const p of PIECES) while (n >= p) { n -= p; k++; } return k; }
  function pick(html, x, y, k, more = {}) { const g = el('g', { transform: `translate(${x} ${y}) scale(${k})`, ...more }); g.innerHTML = html; return g; }

  // Rows from left to right, as large as the counter allows.
  function places() {
    for (let k = 1.1; k > .3; k -= .05) {
      const gap = 12, rows = [[]];
      let x = 0;
      heap.forEach((v, i) => {
        if (x + WIDTH[v] * k > 384) { rows.push([]); x = 0; }
        rows.at(-1).push([i, x + WIDTH[v] * k / 2]);
        x += WIDTH[v] * k + gap;
      });
      const step = HEIGHT * k + gap;
      if (rows.length * step <= 356) return { k, at: rows.flatMap((row, r) => row.map(([i, x]) => [i, 232 + x, 26 + step * (r + .5)])) };
    }
  }

  const svg = el('svg', { viewBox: '0 0 640 400', role: 'img', style: 'touch-action:auto;border-radius:10px' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), label = s => el('span', { style: 'flex:1 0 100%' }, s);
  const things = Object.keys(PRICES).map(k => el('button', { type: 'button', 'data-key': k, onclick: () => { thing = k; heap = []; change(); } }, NAMES[k]));
  const pieces = PIECES.map(v => {
    const face = el('svg', { viewBox: v > 10 ? '-69 -38 138 76' : '-36 -36 72 72', 'aria-hidden': 'true', style: `width:${v > 10 ? 76 : 44}px;height:44px;margin:0;touch-action:auto;background:none;pointer-events:none` });
    face.innerHTML = MONEY[v];
    return el('button', { type: 'button', 'aria-label': vi ? `đặt xuống mảnh ${v}` : `lay down a ${v}`, style: 'padding:4px 6px;line-height:0', onclick: () => { if (heap.length < FULL) { heap.push(v); change(); } else { full = true; show(); } } }, face);
  });
  const back = el('button', { type: 'button', onclick: () => { heap.pop(); change(); } }, vi ? 'Lấy lại mảnh vừa đặt' : 'Take the last one back');
  const clear = el('button', { type: 'button', onclick: () => { heap = []; change(); } }, vi ? 'Lấy lại hết' : 'Take all back');
  const answers = [[true, vi ? 'Có, trả ít mảnh hơn được' : 'Yes, fewer will do'], [false, vi ? 'Không, thế này là ít nhất rồi' : 'No, this is the fewest']].map(([v, words]) => el('button', { type: 'button', onclick: () => { guess = v; show(); } }, words));
  const ask = el('div', { class: 'row' }, label(vi ? 'Trả bằng ít mảnh tiền hơn được không?' : 'Can you pay it with fewer pieces?'), ...answers);

  function change() { guess = null; full = false; show(); }

  function words() {
    const n = PRICES[thing], m = sum(), k = heap.length, least = fewest(n), it = NAMES[thing];
    if (full) return vi ? 'Quầy chật kín rồi. Em lấy lại mấy mảnh, rồi thử những mảnh ghi số lớn hơn.' : 'The counter is full. Take some pieces back, and try pieces with bigger numbers.';
    if (!k) return vi ? `${capital(it)} giá ${n} vỏ sò. Em đặt mảnh tiền nào xuống quầy?` : `${capital(it)} costs ${n} shells. Which piece of money do you lay down?`;
    const here = vi ? (k === 1 ? `Trên quầy có một mảnh tiền: ${m} vỏ sò. ` : `Trên quầy có ${k} mảnh tiền, tất cả là ${m} vỏ sò. `) : k === 1 ? `One piece lies on the counter: ${m} ${m === 1 ? 'shell' : 'shells'}. ` : `${k} pieces lie on the counter, together ${m} shells. `;
    if (m < n) return here + (vi ? 'Chưa đủ.' : 'That is not enough yet.');
    if (m > n) return here + (vi ? 'Thế là quá giá rồi. Em lấy lại một ít đi.' : 'That is more than the price. Take something back.');
    if (k === 1) return here + (vi ? 'Đúng giá rồi! Một mảnh thôi, không thể ít hơn được nữa. Còn trả bằng nhiều mảnh hơn thì sao?' : 'That is exactly the price, with a single piece. Nobody can do it with fewer. And with more?');
    if (guess === null) return here + (vi ? 'Đúng giá rồi!' : 'That is exactly the price!');
    if (k > least) return here + (guess ? (vi ? 'Đúng thế, có cách ít mảnh hơn. Em lấy lại mấy mảnh, rồi thử một mảnh ghi số lớn hơn xem.' : 'You are right, there is a way with fewer. Which pieces can make room for a bigger number? Take some back and try.')
      : (vi ? 'Em xem lại nhé. Vẫn còn cách ít mảnh hơn.' : 'Look once more. There is a way with fewer.'));
    return here + (guess ? (vi ? `Em cứ thử xem. Nhưng giá này thì không ai trả được bằng ít hơn ${k} mảnh.` : `You may try. But nobody can pay this price with fewer than ${k} pieces.`)
      : (vi ? `Đúng thế. Không ai trả được giá này bằng ít hơn ${k} mảnh.` : `You are right. Nobody can pay this price with fewer than ${k} pieces.`));
  }

  function show() {
    const n = PRICES[thing], wide = n > 99 ? 22 : 0, { k, at } = places();
    const tag = el('g', { transform: `translate(${44 - wide / 2} 300)` }, el('path', { d: `M-8 0 L14 -28 H${122 + wide} V28 H14 Z`, fill: '#fffaf0', stroke: '#6b4a2b', 'stroke-width': 3, 'stroke-linejoin': 'round' }), el('circle', { cx: 8, r: 4, fill: '#6b4a2b' }),
      el('text', { x: 50 + wide / 2, y: 13, 'font-size': 37, 'font-weight': 600, 'text-anchor': 'middle', fill: '#3b3a36' }, String(n)), pick(SHELL, 99 + wide, 0, 1));
    svg.replaceChildren(el('rect', { width: 640, height: 400, fill: '#efd9ab' }), el('rect', { x: 4, y: 4, width: 632, height: 392, fill: 'none', stroke: '#a97c45', 'stroke-width': 8 }),
      el('line', { x1: 208, y1: 26, x2: 208, y2: 374, stroke: '#c9a464', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': '2 11' }), pick(DRAWN[thing], 104, 246, 1), tag,
      ...at.map(([i, x, y]) => pick(MONEY[heap[i]], x, y, k, { style: 'cursor:pointer', onclick: () => { heap.splice(i, 1); change(); } })));
    say.textContent = words();
    svg.setAttribute('aria-label', vi ? `${capital(NAMES[thing])}, giá ${n} vỏ sò. Trên quầy: ${heap.join(', ') || 'chưa có tiền'}` : `${capital(NAMES[thing])}, price ${n} shells. On the counter: ${heap.join(', ') || 'no money yet'}`);
    things.forEach(b => b.setAttribute('aria-pressed', b.dataset.key === thing));
    answers.forEach((b, i) => b.setAttribute('aria-pressed', guess === (i === 0)));
    back.disabled = clear.disabled = !heap.length;
    ask.style.display = sum() === n && heap.length > 1 ? '' : 'none';
  }

  box.append(svg, say, ask,
    el('div', { class: 'row' }, label(vi ? 'Đặt tiền xuống quầy. Chạm vào một mảnh trên quầy thì lấy lại được mảnh ấy.' : 'Lay down money. Touch a piece on the counter to take it back.'), ...pieces, back, clear),
    el('div', { class: 'row' }, label(vi ? 'Em mua món nào?' : 'What do you buy?'), ...things));
  show();
});
