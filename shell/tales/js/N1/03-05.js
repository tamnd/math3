Tales.start('two-habits', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 620, H = 290, SHOW = 24, FAR = 5000;
  const pow2 = n => { let p = 1; while (p < n) p *= 2; return p; };
  const even = n => n % 2 ? n + 1 : n, odd = n => n % 2 ? n : n + 1;
  // each lock: the mark at bell n, and the highest and the lowest of all marks from bell n on
  const LOCKS = [
    { name: vi ? 'Âu 11' : 'Lock eleven', a: n => 3 + (n % 2 ? -1 : 1) * (1 + 1 / n), hi: n => 4 + 1 / even(n), lo: n => 2 - 1 / odd(n) },
    { name: vi ? 'Âu hay ngủ' : 'The sleeper', a: n => pow2(n) === n ? 3 : 1 + 1 / n, hi: () => 3, lo: () => 1 },
    { name: vi ? 'Âu sẽ dừng' : 'The quiet one', a: n => 2 + (n % 2 ? -2 : 2) / n, hi: n => 2 + 2 / even(n), lo: n => 2 - 2 / odd(n) }
  ];
  let k = 0, hand = 1;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Các vạch nước, bàn tay che đoạn đầu, và hai đường: cao nhất và thấp nhất trong phần còn lại' : 'The marks of the water, a hand over the first ones, and two lines: the highest and the lowest of the rest' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (x, y, s, fill = '#3b3a36', anchor = 'middle') => el('text', { x, y, 'font-size': 15, 'text-anchor': anchor, fill }, s);
  const button = (s, f) => { const b = el('button', { type: 'button' }, s); b.addEventListener('click', () => { f(); draw(); tell(); }); return b; };
  function draw() {
    const L = LOCKS[k], from = Math.max(1, hand - 7), x = n => 62 + (n - from) * 23.5, y = v => 254 - v * 50, o = [];
    o.push(el('rect', { x: 0, y: 0, width: W, height: H, fill: '#fffdf7' }));
    for (const v of [0, 1, 2, 3, 4]) o.push(el('line', { x1: 36, x2: W - 8, y1: y(v), y2: y(v), stroke: '#d8d2c2', 'stroke-width': 1 }), t(20, y(v) + 5, num(v, 0)));
    let d = '', up = '', down = '';
    for (let n = from; n < from + SHOW; n++) {
      d += `${d ? 'L' : 'M'}${x(n)} ${y(L.a(n)).toFixed(1)} `;
      if (n <= hand) { up += `${up ? `H${x(n) - 10} V` : `M${x(n) - 10} `}${y(L.hi(n)).toFixed(1)} `; down += `${down ? `H${x(n) - 10} V` : `M${x(n) - 10} `}${y(L.lo(n)).toFixed(1)} `; }
    }
    o.push(el('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 1.2, opacity: .5 }));
    for (let n = from; n < from + SHOW; n++) o.push(el('circle', { cx: x(n), cy: y(L.a(n)), r: 4.5, fill: '#1d4ed8' }));
    if (hand > 1) o.push(el('rect', { x: 36, y: 8, width: x(hand) - 12 - 36, height: 254, rx: 14, fill: '#f0cba8', opacity: .86, stroke: '#3b3a36' }));
    o.push(el('path', { d: `${up}H${W - 8}`, fill: 'none', stroke: '#c2410c', 'stroke-width': 3.5 }), el('path', { d: `${down}H${W - 8}`, fill: 'none', stroke: '#4d7c5a', 'stroke-width': 3.5 }));
    for (const n of new Set([hand, hand + 5, hand + 10, hand + 15])) if (n < from + SHOW) o.push(t(x(n), 280, num(n, 0)));
    svg.replaceChildren(...o);
  }
  function tell() {
    const L = LOCKS[k], hi = L.hi(hand), lo = L.lo(hand), places = hand > 400 ? 5 : 3, f = v => num(v, places);
    let s = hand === 1 ? (vi ? 'Bàn tay chưa che gì. ' : 'The hand does not cover anything yet. ') : (vi ? `Bàn tay che mọi thứ trước hồi chuông ${num(hand, 0)}. ` : `The hand covers all before bell ${num(hand, 0)}. `);
    s += vi ? `Cao nhất trong phần còn lại: ${f(hi)} m. ` : `Highest of the rest: ${f(hi)} m. `;
    if (k === 1) s += vi ? 'Phía dưới: 1 m, không vạch nào thấp đến thế, nhưng chúng đến gần bao nhiêu cũng được. ' : 'Below: 1 m. No mark is as low as that, but they come as near to it as you like. ';
    else s += vi ? `Thấp nhất: ${f(lo)} m. ` : `Lowest: ${f(lo)} m. `;
    if (k === 0) {
      const high = hi + 4.2 > 8.3 - 1e-9, shallow = lo < 1.86;
      s += high ? (vi ? `Ống khói lên đến ${f(hi + 4.2)} m, mà sàn bếp ở ${num(8.3, 1)} m. Tàu phải đợi.` : `The funnel gets to ${f(hi + 4.2)} m, and the kitchen floor is at ${num(8.3, 1)} m. The ship must wait.`)
        : (vi ? `Ống khói chỉ lên đến ${f(hi + 4.2)} m, dưới sàn bếp ${num(8.3, 1)} m. Tàu vào được.` : `The funnel gets only to ${f(hi + 4.2)} m, below the kitchen floor at ${num(8.3, 1)} m. The ship can go in.`);
      if (shallow) s += vi ? ` Ngoài ra nước còn quá nông: tàu cần ${num(1.86, 2)} m.` : ` And the water is still too low: she needs ${num(1.86, 2)} m.`;
    } else if (k === 1) s += vi ? `Lần tới nước lên 3 m là ở hồi chuông ${num(pow2(hand), 0)}. Dù bàn tay ở đâu, vẫn luôn có một lần tới.` : `The next time at 3 m is bell ${num(pow2(hand), 0)}. Wherever the hand is, there is always a next time.`;
    else s += vi ? `Hai đường cách nhau ${f(hi - lo)} m. Chúng khép lại về 2, nên nước dừng ở 2.` : `The two lines are ${f(hi - lo)} m apart. They close in on 2, and so the water comes to rest at 2.`;
    say.textContent = s;
  }
  const row = (...b) => el('div', { class: 'row' }, ...b);
  box.append(svg, row(...LOCKS.map((L, i) => button(L.name, () => { k = i; hand = 1; }))),
    row(button(vi ? 'Đẩy bàn tay thêm một hồi chuông' : 'Push the hand one bell on', () => { hand = Math.min(FAR, hand + 1); }), button(vi ? 'Đẩy xa gấp đôi' : 'Push it twice as far', () => { hand = Math.min(FAR, hand * 2); }), button(vi ? 'Bỏ tay ra' : 'Take the hand away', () => { hand = 1; })), say);
  draw(); tell();
});
