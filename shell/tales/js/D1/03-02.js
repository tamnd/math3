Tales.start('hockey-stick', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', LAST = 9, X0 = 209, Y0 = 20, W = 41, H = 31;
  const many = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - i + 1) / i; return c; };
  const at = (n, k) => [X0 + (k - n / 2) * W, Y0 + n * H];
  let k = 2, n = 5, open = false, old = null;
  const svg = el('svg', { viewBox: '0 0 418 320', role: 'group', 'aria-label': vi ? 'Bậc thang với cây gậy khúc côn cầu' : 'The stair with the hockey stick' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), stones = el('g'), wood = el('g'), nums = el('g');
  svg.append(el('rect', { width: 418, height: 320, fill: '#e6f1f5' }), stones, wood, nums);
  const list = () => Array.from({ length: n - k + 1 }, (_, i) => many(k + i, k));
  function draw() {
    stones.replaceChildren(); wood.replaceChildren(); nums.replaceChildren();
    for (let i = 0; i <= LAST; i++) for (let j = 0; j <= i; j++) {
      const [x, y] = at(i, j), on = j === k && i >= k && i <= n, blade = i === n + 1 && j === k + 1;
      stones.append(el('rect', { x: x - W / 2 + 1, y: y - 14, width: W - 2, height: 28, rx: 5, fill: blade ? '#f3dfa6' : on ? '#f4d3c4' : '#ded5c2', stroke: '#8c8274', 'stroke-width': 1.2 }));
      nums.append(el('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': blade ? 17 : 14, 'font-weight': on || blade ? 'bold' : 'normal', fill: blade && !open ? '#c2410c' : on || blade ? '#3b3a36' : '#8a8172' }, blade && !open ? '?' : String(many(i, j))));
    }
    const [x1, y1] = at(k, k), [x2, y2] = at(n, k), [x3, y3] = at(n + 1, k + 1);
    wood.append(el('path', { d: `M${x1 + 7} ${y1 - 10} L${x2 - 3} ${y2 + 4} Q${x2 - 8} ${y2 + 15} ${x2 + 5} ${y3 - 3} L${x3 + 8} ${y3 + 1}`, fill: 'none', stroke: '#b08a5b', 'stroke-width': 20, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .55 }));
    longer.disabled = n + 1 >= LAST; shorter.disabled = n <= k; lift.disabled = open; row.disabled = false;
  }
  const ask = () => { say.textContent = vi ? `Cán gậy nằm trên ${list().join(', ')}. Dưới lưỡi gậy là số nào?` : `The handle lies on ${list().join(', ')}. What is under the blade?`; };
  function put(k2, n2) {
    old = open && k2 === k && n2 === n + 1 ? many(n + 1, k + 1) : null; k = k2; n = n2; open = false; draw();
    if (old !== null) say.textContent = vi ? `Lưỡi gậy vừa nằm trên ${old}. Bây giờ cán gậy che thêm số ${many(n, k)}. Dưới lưỡi gậy là số nào?` : `The blade was on ${old}. Now the handle also covers the ${many(n, k)}. What is under the blade?`;
    else ask();
  }
  function show() {
    open = true; draw(); const b = many(n + 1, k + 1), l = list();
    let t = l.length > 1 ? `${l.join(' + ')} = ${b}. ` : `${b}. `;
    if (n > k) t += vi ? `Ngay trên số ${b} là hai số ${many(n, k)} và ${many(n, k + 1)}: viên cuối của cán gậy, và chỗ lưỡi gậy nằm khi gậy ngắn hơn một viên.` : `Just above the ${b} lie ${many(n, k)} and ${many(n, k + 1)}: the last stone of the handle, and the place of the blade when the stick was one stone shorter.`;
    else t += vi ? 'Cán gậy chỉ có một viên đá thì lưỡi gậy cũng ghi 1.' : 'With only one stone under the handle, the blade says 1 as well.';
    say.textContent = t;
  }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const lift = button(vi ? 'Nhấc lưỡi gậy' : 'Lift the blade', show), longer = button(vi ? 'Dài thêm một viên' : 'One stone longer', () => put(k, n + 1)), shorter = button(vi ? 'Ngắn đi một viên' : 'One stone shorter', () => put(k, n - 1));
  const row = button(vi ? 'Đường khác' : 'Another line', () => { const k2 = k % 4 + 1; put(k2, Math.min(k2 + 3, LAST - 1)); });
  box.append(svg, say, el('div', { class: 'row' }, lift, longer, shorter, row));
  put(2, 5);
});
