Tales.start('thrifty-wardrobe', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', TOP = 5;
  const kinds = vi ? ['Áo khoác', 'Mũ', 'Khăn', 'Găng tay'] : ['Coats', 'Hats', 'Scarves', 'Gloves'];
  const one = vi ? ['áo khoác', 'mũ', 'khăn', 'đôi găng'] : ['coat', 'hat', 'scarf', 'pair of gloves'];
  const many = vi ? one : ['coats', 'hats', 'scarves', 'pairs of gloves'];
  const jobs = [{ buy: 8, need: 12 }, { buy: 9, need: 24 }, { buy: 12, need: 81 }];
  const COAT = ['#b8372e', '#2f5f9e', '#e2b320', '#4d7c5a', '#7a5aa0'], SCARF = ['#c2410c', '#4d7c5a', '#1d4ed8', '#c79a2b', '#be185d'], GLOVE = ['#3b3a36', '#be185d', '#1d4ed8', '#c79a2b', '#4d7c5a'];
  const HAT = [
    () => [el('path', { d: 'M-16 -4 C-17 -23 14 -24 15 -5 Z', fill: '#5f6b52' }), el('path', { d: 'M4 -5 L26 -3', stroke: '#3b3a36', 'stroke-width': 5 })],
    () => [el('ellipse', { cx: 0, cy: -7, rx: 28, ry: 6, fill: '#ecd07c', stroke: '#8a6a2c', 'stroke-width': 1.5 }), el('path', { d: 'M-14 -8 C-14 -28 14 -28 14 -8 Z', fill: '#ecd07c', stroke: '#8a6a2c', 'stroke-width': 1.5 })],
    () => [el('rect', { x: -21, y: -28, width: 42, height: 24, rx: 11, fill: '#7a4f33' })],
    () => [el('path', { d: 'M-13 -8 L-15 -44 H15 L13 -8 Z', fill: '#2b2a2e' }), el('path', { d: 'M-23 -7 H23', stroke: '#2b2a2e', 'stroke-width': 6 })],
    () => [el('path', { d: 'M-15 -5 L2 -42 L15 -5 Z', fill: '#be185d' }), el('circle', { cx: 2, cy: -42, r: 6, fill: '#fffdf7', stroke: '#be185d', 'stroke-width': 2 })],
  ];
  let job = 0, own = [1, 1, 1, 1], won = false;
  const total = () => own.reduce((a, b) => a + b, 0), looks = () => own.reduce((a, b) => a * b, 1);
  const svg = el('svg', { viewBox: '0 0 418 300', role: 'img' }), crowd = el('g');
  svg.append(el('rect', { x: 4, y: 4, width: 410, height: 292, rx: 8, fill: '#fff', stroke: '#d8d2c2', 'stroke-width': 2 }), crowd);
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), sum = el('p', { class: 'say' });
  function man(c, h, s, g, x, y, k) {
    return el('g', { transform: `translate(${x} ${y}) scale(${k})` },
      el('path', { d: 'M-7 -26 V-3 H0 M7 -26 V-3 H14', fill: 'none', stroke: '#3b3a36', 'stroke-width': 7 }),
      el('path', { d: 'M-12 -102 H12 L22 -20 H-22 Z', fill: COAT[c] }), el('circle', { cx: 0, cy: -119, r: 14, fill: '#f0cba8' }),
      el('path', { d: 'M-12 -102 H12 M7 -100 V-74', fill: 'none', stroke: SCARF[s], 'stroke-width': 10 }),
      el('circle', { cx: -22, cy: -58, r: 8, fill: GLOVE[g] }), el('circle', { cx: 22, cy: -58, r: 8, fill: GLOVE[g] }),
      el('g', { transform: 'translate(0 -119)' }, ...HAT[h]()));
  }
  const need = () => jobs[job], rows = kinds.map((name, i) => {
    const n = el('b', {}, '1');
    const step = (d, t) => el('button', { type: 'button', 'aria-label': vi ? `${name}: ${d > 0 ? 'thêm' : 'bớt'} một` : `${name}: one ${d > 0 ? 'more' : 'less'}`, onclick: () => change(i, d) }, t);
    const less = step(-1, '−'), more = step(1, '+');
    return { n, less, more, box: el('span', { style: 'display:inline-flex;align-items:center;gap:.4em;margin:.15em .7em .15em 0' }, less, n, more, el('span', {}, name)) };
  });
  const next = el('button', { type: 'button', onclick: () => { job += 1; start(); } }, vi ? 'Việc tiếp theo' : 'Next job');
  function draw() {
    const N = looks(), all = [];
    for (let c = 0; c < own[0]; c++) for (let h = 0; h < own[1]; h++) for (let s = 0; s < own[2]; s++) for (let g = 0; g < own[3]; g++) all.push([c, h, s, g]);
    const [per, k] = N <= 16 ? [8, .7] : N <= 40 ? [12, .42] : [18, .3], w = 400 / per, dy = 172 * k, lines = Math.ceil(N / per);
    const y0 = 150 - dy * lines / 2 + dy * .96;
    crowd.replaceChildren(...all.map((a, i) => man(...a, 9 + w * (i % per + .5), y0 + dy * Math.floor(i / per), k)));
    svg.setAttribute('aria-label', vi ? `${N} người gác đêm, không ai ăn mặc giống ai` : `${N} night watchmen, no two dressed alike`);
    const left = need().buy - total();
    rows.forEach((r, i) => { r.n.textContent = own[i]; r.less.disabled = own[i] === 1; r.more.disabled = own[i] === TOP || left === 0; });
    sum.textContent = own.map((n, i) => `${n} ${n === 1 ? one[i] : many[i]}`).join(' · ') + ` = ${N} ` + (vi ? 'bộ. ' : (N === 1 ? 'outfit. ' : 'outfits. ')) + (vi ? `Đã mua ${total()} trong ${need().buy} món.` : `Things: ${total()} of ${need().buy}.`);
    next.hidden = !won || job === jobs.length - 1;
  }
  function change(i, d) {
    const n = own[i] + d; if (n < 1 || n > TOP || total() + d > need().buy) return;
    own[i] = n; const N = looks(), full = total() === need().buy; let t;
    won = won || N >= need().need;
    if (N >= need().need) {
      t = job === 0 ? (vi ? `${N} bộ, đủ cho mười hai giờ. Xong việc này rồi.` : `${N} outfits. That is enough for twelve hours. The job is done.`)
        : job === 1 ? (vi ? '24 bộ. Bây giờ ông ấy đi được cả ban ngày. Ông ấy phải ngồi xuống nghỉ.' : '24 outfits. Now he could do the day as well. He has to sit down.')
          : (vi ? '81 bộ từ mười hai món. Không có cách nào nhiều hơn. Lấy bớt một món ở bất cứ đâu, chuyển sang chỗ khác, thì ba thành bốn và ba thành hai: 4 · 2 nhỏ hơn 3 · 3.' : '81 outfits from twelve things, and there is no way to get more. If you move one thing to another kind, then 3 and 3 become 4 and 2, and 4 · 2 is less than 3 · 3.');
    } else if (!full) t = d > 0 ? (vi ? `Thêm một ${one[i]}: từ ${N / own[i] * (n - 1)} thành ${N} bộ. Có ${N / own[i]} bộ mới.` : `One more ${one[i]}: from ${N / own[i] * (n - 1)} to ${N}. New outfits: ${N / own[i]}.`) : (vi ? `Trả lại một ${one[i]}. Còn ${N} bộ.` : `One ${one[i]} goes back to the shop. Outfits left: ${N}.`);
    else if (Math.max(...own) - Math.min(...own) > 2) t = vi ? `Hết tiền, mà chỉ có ${N} bộ. Mỗi ${one[own.indexOf(Math.max(...own))]} chỉ gặp được rất ít thứ khác. Hãy trả lại một món và mua thứ khác.` : `The money is gone, and there are only ${N}. You have many of one kind, and they have little to go with. Give one back and buy something else.`;
    else t = job === 2 ? (vi ? `${N} bộ. Vẫn còn cách mua tốt hơn.` : `${N} outfits. There is a better way to buy.`) : (vi ? `${N} bộ, mà cần ${need().need}. Hãy trả lại một món và thử cách khác.` : `${N} outfits, and he needs ${need().need}. Give one thing back and try another way.`);
    say.textContent = t; draw();
  }
  function start() {
    own = [1, 1, 1, 1]; won = false; draw();
    say.textContent = job === 0 ? (vi ? 'Việc 1. Chỉ đủ tiền mua tám món, và cần mười hai bộ khác nhau. Bốn món đã có sẵn. Bạn mua gì thêm?' : 'Job 1. He can pay for eight things, and he needs twelve outfits. Four things are there. What do you buy?')
      : job === 1 ? (vi ? 'Việc 2. Chín món, và lần này cần 24 bộ, cho cả ngày lẫn đêm.' : 'Job 2. Nine things, and this time he needs 24 outfits, for the night and the day.')
        : (vi ? 'Việc 3. Mười hai món. Nhiều nhất được bao nhiêu bộ? Hãy đoán một con số trước đã.' : 'Job 3. Twelve things. How many outfits can you get at most? Guess a number first.');
  }
  box.append(svg, say, sum, el('div', { class: 'row' }, ...rows.map(r => r.box)), el('div', { class: 'row' }, next, el('button', { type: 'button', onclick: start }, vi ? 'Trả lại hết' : 'Give all back'), el('button', { type: 'button', onclick: () => { job = 0; start(); } }, vi ? 'Làm lại từ đầu' : 'Start again')));
  start();
});
