// The stairs beside the slide: after each step two marks hold the endless sum, and the reader presses them together.
Tales.start('caught-sum', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#8a8a8a', ORANGE = '#d9730d', BLUE = '#2a6fbb';
  const X0 = 70, X1 = 620, LOW = 270, HIGH = 25, SHOW = 40, GOAL = 0.001;
  let p = 2, sums = [1];
  const text = (x, y, s, at, fill = INK) => el('text', { x, y, 'text-anchor': at, 'font-size': 16, fill }, s);
  const rest = n => 1 / ((p - 1) * n ** (p - 1));
  const count = () => sums.length, total = () => sums[sums.length - 1];
  const marks = n => [sums[n - 1] + rest(n + 1), sums[n - 1] + rest(n)];
  const step = () => sums.push(total() + 1 / (count() + 1) ** p);
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Sau mỗi bậc có một chấm cho tổng riêng và một vạch đứng giữa hai mốc' : 'After each step a dot for the sum and an upright stroke between the two marks' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function draw() {
    const n = count(), first = Math.max(1, n - SHOW + 1), low = first === 1 ? 0.9 : p === 1 ? sums[first - 1] - 0.05 : sums[first - 1] - 0.02;
    const high = p === 1 ? Math.max(2.1, total() + 0.2) : first === 1 ? (p === 2 ? 2.1 : 1.6) : marks(first)[1] + 0.01;
    const y = v => LOW - (v - low) / (high - low) * (LOW - HIGH), x = k => X0 + 14 + (k - first) * (X1 - X0 - 20) / SHOW;
    const kids = [el('line', { x1: X0, x2: X1, y1: LOW, y2: LOW, stroke: INK, 'stroke-width': 1.5 })];
    const grid = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1].find(d => (high - low) / d <= 7);
    for (let i = Math.ceil(low / grid); i * grid < high; i++) kids.push(el('line', { x1: X0, x2: X1, y1: y(i * grid), y2: y(i * grid), stroke: '#dddddd', 'stroke-width': 1.2 }), text(X0 - 8, y(i * grid) + 5, num(i * grid, grid < 0.1 ? 2 : 1), 'end'));
    for (let k = first; k <= n; k++) {
      if (p > 1) {
        const [a, b] = marks(k);
        kids.push(el('line', { x1: x(k), x2: x(k), y1: y(a), y2: Math.min(y(b), y(a) - 1.5), stroke: ORANGE, 'stroke-width': k === n ? 8 : 5 }));
      }
      kids.push(el('circle', { cx: x(k), cy: y(sums[k - 1]), r: k === n ? 6 : 4, fill: BLUE }));
    }
    kids.push(text(X0 + 4, 300, vi ? `từ bậc ${first}` : `from step ${first}`, 'start', GREY), text(X1, 300, vi ? `đến bậc ${n}` : `to step ${n}`, 'end', GREY));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const n = count(), t = total();
    let s = vi ? `Sau ${n} bậc: tổng riêng ${num(t, 4)}. ` : n === 1 ? `After 1 step: the sum is ${num(t, 4)}. ` : `After ${n} steps: the sum is ${num(t, 4)}. `;
    if (p === 1) {
      s += vi ? 'Cầu trượt 1/x không có tổng, nên không có mốc nào ở trên. ' : 'The slide 1/x has no total, so there is no mark above. ';
      s += n < 32 ? (vi ? 'Đi tiếp vài chục bậc xem tổng có đứng lại không.' : 'Go on for some tens of steps. Does the sum come to rest?') : (vi ? 'Tổng không đứng lại, và cũng không có gì giữ lại từ phía trên.' : 'The sum does not come to rest, and nothing holds it from above.');
    } else {
      const [a, b] = marks(n), d = b - a;
      s += vi ? `Hai mốc: ${num(a, 5)} và ${num(b, 5)}, cách nhau ${num(d, 5)}. ` : `The marks: ${num(a, 5)} and ${num(b, 5)}, that is ${num(d, 5)} apart. `;
      const best = p === 2 ? 32 : 10, truth = p === 2 ? Math.PI ** 2 / 6 : 1.2020569031595942;
      if (d >= GOAL) s += vi ? 'Đích là chưa tới 0,001.' : 'The goal is less than 0.001.';
      else if (n === best) s += vi ? `Tới đích rồi, và ít bậc nhất có thể. Điểm giữa hai mốc là ${num((a + b) / 2, 5)}, giá trị đúng là ${num(truth, 5)}.` : `You are there, with as few steps as possible. The middle of the marks is ${num((a + b) / 2, 5)}, the true value is ${num(truth, 5)}.`;
      else s += vi ? `Tới đích rồi. Thật ra ${best} bậc đã đủ.` : `You are there. But ${best} steps were enough.`;
    }
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const button = (label, title, f) => el('button', { type: 'button', 'aria-label': title, onclick: () => { f(); show(); } }, label);
  const price = el('select', { 'aria-label': vi ? 'Giá của bậc thứ k' : 'The price of step k', onchange: () => { p = Number(price.value); sums = [1]; show(); } },
    ...[[2, '1/k²'], [3, '1/k³'], [1, '1/k']].map(([v, s]) => el('option', { value: v }, s)));
  box.append(svg, say, el('div', { class: 'row' },
    button(vi ? 'Thêm 1 bậc' : '1 step', vi ? 'Đi thêm một bậc' : 'Go down one step', step),
    button(vi ? 'Thêm 10 bậc' : '10 steps', vi ? 'Đi thêm mười bậc' : 'Go down ten steps', () => { for (let i = 0; i < 10; i++) step(); }),
    button(vi ? 'Làm lại' : 'Begin again', vi ? 'Trở về bậc đầu tiên' : 'Go back to the first step', () => { sums = [1]; }),
    el('label', {}, vi ? 'Giá của bậc k: ' : 'Price of step k: ', price)));
  show();
});
