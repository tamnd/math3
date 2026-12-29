Tales.start('crown-debt', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 190;
  const days = [2, 3, 5, 10, 100, 1000], done = {};
  let n = 3, own = true;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Thanh nợ chia bốn màu và vạch số tiền phải đạt' : 'A bar of the debt in four colours, and a line for the sum that it has to reach' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), found = el('p', {}), partOut = el('b', {});
  const slider = el('input', { type: 'range', min: 0, max: 1000, step: 1, value: 300, 'aria-label': vi ? 'Phần cộng thêm mỗi ngày' : 'Daily part' });
  const t = (a, b, s, size = 13, fill = '#3b3a36', anchor = 'middle') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': anchor, fill }, s);
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const goal = () => own ? n : 100;
  const right = () => Math.pow(goal(), 1 / n) - 1;
  const top = () => right() * 2;
  const part = () => top() * slider.value / 1000;
  const dayButtons = days.map(d => button(num(d, 0), () => { n = d; start(); }));
  const kind = [button(vi ? 'Nợ bằng số ngày' : 'As many as the days', () => { own = true; start(); }), button(vi ? 'Luôn là 100' : 'Always 100', () => { own = false; start(); })];
  const digits = x => x >= 100 ? 0 : x >= 10 ? 1 : 2;
  function start() { slider.value = 300; draw(); }
  function step(k) { slider.value = Math.max(0, Math.min(1000, +slider.value + k)); draw(); }
  function draw() {
    const h = part(), g = goal(), sum = Math.pow(1 + h, n), a = 1, b = n * h, c = n * (n - 1) / 2 * h * h, d = Math.max(0, sum - a - b - c), x0 = 14, w = 300, s = v => v / g * w, shapes = [];
    let x = x0;
    const colours = [['#c99a3a', a], ['#1d4ed8', b], ['#3f7d5a', c], ['#c2410c', d]];
    for (const [col, v] of colours) { const long = Math.min(s(v), W - 8 - x); if (long > 0) shapes.push(el('rect', { x, y: 34, width: long, height: 40, fill: col })); x = Math.min(W - 8, x + s(v)); }
    if (sum > g * 1.33) shapes.push(t(W - 16, 60, '→', 18, '#fffdf7'));
    shapes.push(el('line', { x1: x0 + w, x2: x0 + w, y1: 24, y2: 84, stroke: '#3b3a36', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }), t(x0 + w, 18, num(g, 0), 15));
    const words = vi ? ['đồng đầu tiên', 'từng ngày', 'từng cặp ngày', 'phần còn lại'] : ['the crown', 'single days', 'pairs of days', 'the rest'];
    colours.forEach(([col, v], i) => { const y = 108 + i * 21; shapes.push(el('rect', { x: 14, y: y - 11, width: 13, height: 13, fill: col }), t(34, y, words[i], 14, '#3b3a36', 'start'), t(300, y, num(v, digits(v)), 14, '#3b3a36', 'end')); });
    svg.replaceChildren(...shapes); partOut.textContent = `${num(h * 100, h < .1 ? 2 : 1)} %`;
    const near = Math.abs(sum / g - 1) < .02, pairs = n * (n - 1) / 2;
    if (near) done[`${own ? 'n' : 'c'}${n}`] = [n, h, own];
    say.textContent = near ? (vi ? `Đúng rồi. Sau ${num(n, 0)} ngày là ${num(sum, digits(sum))} đồng. Ngọn đèn số ${num(n, 0)} treo ở vạch ${num(1 + right(), 3)}.` : `That fits. After ${num(n, 0)} days it is ${num(sum, digits(sum))} crowns. Lamp ${num(n, 0)} hangs at mark ${num(1 + right(), 3)}.`)
      : (vi ? `Sau ${num(n, 0)} ngày là ${num(sum, digits(sum))} đồng, mà phải là ${num(g, 0)}. ${sum < g ? 'Còn ít quá.' : 'Nhiều quá rồi.'} Có ${num(pairs, 0)} cặp ngày.` : `After ${num(n, 0)} days it is ${num(sum, digits(sum))} crowns, and it should be ${num(g, 0)}. That is too ${sum < g ? 'little' : 'much'}. There are ${num(pairs, 0)} pairs of days.`);
    const list = Object.values(done).filter(q => q[2] === own).sort((p, q) => p[0] - q[0]).map(q => `${num(q[0], 0)}: ${num((Math.pow(own ? q[0] : 100, 1 / q[0]) - 1) * 100, 1)} %`);
    found.textContent = list.length ? (vi ? 'Đã tìm được, theo số ngày: ' : 'Found so far, by days: ') + list.join('; ') : '';
    dayButtons.forEach((q, i) => q.setAttribute('aria-pressed', String(days[i] === n)));
    kind.forEach((q, i) => q.setAttribute('aria-pressed', String((i === 0) === own)));
  }
  slider.addEventListener('input', draw);
  box.append(el('div', { class: 'row' }, ...kind), el('div', { class: 'row' }, el('span', {}, vi ? 'Số ngày:' : 'Days:'), ...dayButtons), svg,
    el('div', { class: 'row' }, el('label', {}, vi ? 'Phần mỗi ngày ' : 'Daily part ', slider, ' ', partOut), button('−', () => step(-4)), button('+', () => step(4))), say, found);
  start();
});
