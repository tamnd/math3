Tales.start('two-stacks', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 262, INK = '#3b3a36', RED = '#c2410c', GOLD = '#c79a2b', BLUE = '#1d4ed8', SHOW = 32;
  const bills = [                                                             // slip number i of each stack, and what all the slips from number i on come to together
    { name: vi ? 'Tờ của các năm' : 'The sheet of the years', up: i => 100 / (2 * i - 1), down: i => 50 / i, rest: () => Infinity },
    { name: vi ? 'Tờ một nửa' : 'The sheet of halves', up: i => 100 / 4 ** (i - 1), down: i => 50 / 4 ** (i - 1), rest: () => 1 / .75 }];
  const goals = [0, 50, 150], big = x => x.toLocaleString(vi ? 'vi-VN' : 'en-US'), worth = x => x < .005 ? (vi ? 'gần 0' : 'nearly 0') : num(x, 2);
  let bill = bills[0], goal = 150, total = 0, ups = 0, downs = 0, path = [0];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Tổng sau từng mẩu giấy, đường đứt là số đã chọn' : 'The total after each slip, and the dashed line is the number that you chose' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const t = (x, y, s, size = 15, a = 'middle', fill = INK) => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill }, s);
  const left = () => [bill.up(ups + 1) * bill.rest(), bill.down(downs + 1) * bill.rest()];               // what is still in the two stacks
  const lost = () => total + left()[0] <= goal || total - left()[1] > goal;                              // the slips that are left cannot reach the number any more
  function draw() {
    const lo = Math.min(-20, ...path), hi = Math.max(170, ...path), Y = v => 14 + (hi - v) / (hi - lo) * 168, X = i => 46 + i * 11.6;
    const c = [0, 50, 100, 150].map(v => t(38, Y(v) + 5, String(v), 14, 'end', v === goal ? BLUE : INK));
    c.push(el('line', { x1: 44, x2: W - 6, y1: Y(goal), y2: Y(goal), stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '7 5' }));
    c.push(el('path', { d: 'M' + path.map((v, i) => `${X(i)} ${Y(v)}`).join(' L'), fill: 'none', stroke: '#a9a59a', 'stroke-width': 1.6 }));
    path.forEach((v, i) => { if (i) c.push(el('circle', { cx: X(i), cy: Y(v), r: 4.4, fill: v > path[i - 1] ? GOLD : RED })); });
    c.push(t(10, 208, (vi ? 'Tổng: ' : 'Total: ') + num(total, 2), 18, 'start'));
    c.push(t(10, 232, vi ? `Chồng lên: đã dùng ${big(ups)}, mẩu tới ${worth(bill.up(ups + 1))}` : `Up: ${big(ups)} used, the next is ${worth(bill.up(ups + 1))}`, 15, 'start'));
    c.push(t(10, 254, vi ? `Chồng xuống: đã dùng ${big(downs)}, mẩu tới ${worth(bill.down(downs + 1))}` : `Down: ${big(downs)} used, the next is ${worth(bill.down(downs + 1))}`, 15, 'start', RED));
    svg.replaceChildren(...c);
  }
  function lay(up) {
    if (up) total += bill.up(++ups); else total -= bill.down(++downs);
    path.push(total); if (path.length > SHOW) path.shift();
  }
  function word() {
    const off = num(Math.abs(total - goal), 2), [a, b] = left();
    if (Math.abs(total - goal) < 1e-9 && path.length > 1) say.textContent = vi ? 'Đúng chỗ rồi. Nhưng các mẩu còn lại cũng đòi đến lượt.' : 'You are on it. But the slips that are left want their turn too.';
    else if (bill === bills[0]) say.textContent = vi ? `Còn lệch ${off}. Hai chồng không bao giờ hết, mà các mẩu thì cứ nhỏ dần.` : `You miss it by ${off}. The two stacks never give out, and the slips get smaller and smaller.`;
    else if (lost()) say.textContent = total > goal ? (vi ? `Còn cao hơn ${off}. Mà mọi mẩu còn lại trong chồng xuống gộp vào cũng chỉ được ${worth(b)}. Không tới được nữa.` : `You are ${off} above it. But all the slips that are left in the second stack come to ${worth(b)} together. You cannot get there any more.`)
      : (vi ? `Còn thiếu ${off}. Mà mọi mẩu còn lại trong chồng lên gộp vào cũng chỉ được ${worth(a)}. Không tới được nữa.` : `You are ${off} below it. But all the slips that are left in the first stack come to ${worth(a)} together. You cannot get there any more.`);
    else say.textContent = vi ? `Còn lệch ${off}.` : `You miss it by ${off}.`;
  }
  function oliver(k) { for (let i = 0; i < k; i++) lay(total <= goal); draw(); word(); }
  function never() {
    if (bill === bills[0]) say.textContent = vi ? 'Với tờ này thì số nào cũng tới được. Cứ để Oliver đặt thêm.' : 'On this sheet each number can be reached. Let Oliver go on.';
    else say.textContent = vi ? 'Đúng. Các mẩu của tờ này gộp cả lại chỉ được 200. Mẩu nào cũng dùng đến thì thứ tự nào cũng ra 66,67.' : 'Right. All the slips of this sheet are worth only 200 together. When each of them gets its turn, each order comes to 66.67.';
  }
  const top = bills.map(b => button(b.name, () => start(b, goal)));
  const mid = goals.map(g => button((vi ? 'Số ' : 'Number ') + g, () => start(bill, g)));
  function start(b, g) {
    bill = b; goal = g; total = ups = downs = 0; path = [0]; draw();
    top.forEach((x, i) => x.setAttribute('aria-pressed', bills[i] === b)); mid.forEach((x, i) => x.setAttribute('aria-pressed', goals[i] === g));
    say.textContent = vi ? `Hãy đi tới ${g}. Mẩu nào cũng chỉ dùng được một lần.` : `Try to get to ${g}. You can use each slip only once.`;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...top), el('div', { class: 'row' }, ...mid),
    el('div', { class: 'row' }, button(vi ? 'Một mẩu lên' : 'One up', () => { lay(true); draw(); word(); }), button(vi ? 'Một mẩu xuống' : 'One down', () => { lay(false); draw(); word(); })),
    el('div', { class: 'row' }, ...[10, 1000].map(k => button(vi ? `Oliver, ${big(k)} mẩu` : `Oliver, ${big(k)} slips`, () => oliver(k))), button(vi ? 'Không thể được' : 'It can’t be done', never)));
  start(bills[0], 150);
});
