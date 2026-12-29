Tales.start('two-slips', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36', TOP = 200;
  // a slip is either a list of first lamps, or a rule from lamp k to other lamps
  const SLIP = {
    0: { f: [0], s: T('Lamp 0 burns.', 'Đèn số 0 cháy.') }, 1: { f: [1], s: T('Lamp 1 burns.', 'Đèn số 1 cháy.') }, 5: { f: [5], s: T('Lamp 5 burns.', 'Đèn số 5 cháy.') },
    S: { f: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], s: T('I have seen lamps 0 to 9 burning.', 'Tôi đã thấy các đèn từ 0 đến 9 cháy.') },
    n: { r: k => [k + 1], s: T('If lamp k burns, then lamp k + 1 burns.', 'Nếu đèn số k cháy thì đèn số k + 1 cháy.') },
    t: { r: k => [k + 2], s: T('If lamp k burns, then lamp k + 2 burns.', 'Nếu đèn số k cháy thì đèn số k + 2 cháy.') },
    d: { r: k => [k - 1], s: T('If lamp k + 1 burns, then lamp k burns.', 'Nếu đèn số k + 1 cháy thì đèn số k cháy.') },
    w: { r: k => [2 * k], s: T('If lamp k burns, then lamp 2k burns.', 'Nếu đèn số k cháy thì đèn số 2k cháy.') },
    b: { r: k => [2 * k, 2 * k + 1], s: T('If lamp k burns, then lamps 2k and 2k + 1 burn.', 'Nếu đèn số k cháy thì các đèn số 2k và 2k + 1 cháy.') },
  };
  const ROUND = [['S', '0', 'n'], ['0', '1', 't', 'w'], ['5', 'n', 'd'], ['S', '0', 'w', 'b']], BEST = [2, 3, 3, 2];
  const END = [
    T('Your slips speak about the first lamp and about the next one, and so about all of them.', 'Các mẩu giấy của bạn nói về ngọn đầu và về ngọn kế tiếp, thế là về tất cả.'),
    T('A hand that reaches two steps up needs two matches.', 'Bàn tay với lên hai bậc thì cần hai que diêm.'),
    T('The light starts in the middle, goes up with one slip and down with the other.', 'Ánh sáng bắt đầu ở giữa, đi lên nhờ một mẩu và đi xuống nhờ mẩu kia.'),
    T('No slip says "the next one" here. Still each lamp gets its light from an earlier one: lamp 13 from 6, 6 from 3, 3 from 1, and 1 from 0.', 'Ở đây không mẩu nào nói "ngọn kế tiếp". Vậy mà ngọn nào cũng nhận lửa từ một ngọn đứng trước: 13 từ 6, 6 từ 3, 3 từ 1, và 1 từ 0.'),
  ];
  let q = 0, on = [], answer = null, done = [false, false, false, false];
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), r0 = el('div', { class: 'row' }), r1 = el('div', { class: 'row' }), r2 = el('div', { class: 'row' });
  const btn = (name, f, off, down) => { const b = el('button', { type: 'button', onclick: f }, name); b.disabled = !!off; if (down !== undefined) b.setAttribute('aria-pressed', String(down)); return b; };
  const txt = (x, y, s, size, fill) => { const t = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: fill || INK }); t.textContent = s; return t; };
  function burning() { // the lamps that the chosen slips force to burn, and no others
    const lit = new Set(on.flatMap(c => SLIP[c].f || [])), todo = [...lit];
    while (todo.length) { const k = todo.pop(); for (const c of on) for (const m of SLIP[c].r ? SLIP[c].r(k) : []) if (m >= 0 && m <= TOP && !lit.has(m)) { lit.add(m); todo.push(m); } }
    return lit;
  }
  const allLit = lit => Array.from({ length: TOP + 1 }, (_, k) => k).every(k => lit.has(k));
  function push() {
    const lit = burning();
    answer = allLit(lit) ? 'yes' : 'no';
    if (answer === 'yes' && on.length === BEST[q]) done[q] = true;
    draw();
  }
  function words() {
    if (!answer) return on.length ? T(`${on.length === 1 ? 'One slip is' : on.length + ' slips are'} ready. Push them in, or change your choice.`, `Đã chọn ${on.length} mẩu. Hãy đẩy vào, hoặc đổi lựa chọn.`) : T('Reason for "each step is lit": which slips do you hand in? Take as few as you can.', 'Lý do cho câu "bậc nào cũng sáng đèn": bạn nộp những mẩu nào? Hãy lấy càng ít càng tốt.');
    if (answer === 'yes') return on.length > BEST[q] ? T('Yes. But one slip could have stayed in your pocket. Can you do it with fewer?', 'Có. Nhưng có một mẩu đáng lẽ cứ để trong túi. Bạn làm với ít mẩu hơn được không?') : T('Yes. ', 'Có. ') + END[q] + (done.every(Boolean) ? T(' The clerk has no more forms for you.', ' Người thư ký hết đơn cho bạn rồi.') : '');
    const lit = burning(), dark = [...Array(12).keys()].find(k => !lit.has(k));
    return T(`No. On this staircase ${on.length ? 'all your slips are true' : 'nobody has promised anything'}, and lamp ${dark} is dark.`, `Không. Trên cầu thang này ${on.length ? 'mọi mẩu giấy của bạn đều đúng' : 'chưa ai hứa điều gì'}, thế mà đèn số ${dark} tối.`);
  }
  function draw() {
    const lit = answer ? burning() : new Set(), kids = [el('rect', { x: 0, y: 0, width: 420, height: 236, fill: '#2f3a55' })];
    for (let k = 0; k < 12; k++) {
      const x = 8 + k * 32, y = 200 - k * 9, l = lit.has(k);
      kids.push(el('rect', { x, y, width: 32.5, height: 236 - y, fill: '#8a8394' }), el('path', { d: `M${x} ${y} h32`, stroke: '#f4f8fb', 'stroke-width': 2.4 }));
      if (l) kids.push(el('circle', { cx: x + 16, cy: y - 19, r: 17, fill: '#ffd36b', 'fill-opacity': .3 }));
      kids.push(el('path', { d: `M${x + 16} ${y} v-10 m-6 0 l-1.5 -15 h15 l-1.5 15 Z`, fill: l ? '#ffd36b' : '#4a4a4c', stroke: '#17181d', 'stroke-width': 1.8 }), el('path', { d: `M${x + 6} ${y - 25} l10 -8 l10 8 Z`, fill: '#17181d' }));
      kids.push(answer ? txt(x + 16, 228, String(k), 15, '#fff') : txt(x + 16, y - 13, '?', 14, '#fff'));
    }
    kids.push(txt(406, 118, '...', 20, '#fff'));
    kids.push(el('rect', { x: 14, y: 14, width: 132, height: 62, rx: 6, fill: '#1e2a24', stroke: '#17181d', 'stroke-width': 3 }), el('path', { d: 'M66 18 h28 l12 14 h-52 Z', fill: '#4b7f57', stroke: '#17181d', 'stroke-width': 1.4 }));
    kids.push(txt(80, 62, answer ? (answer === 'yes' ? T('Yes', 'Có') : T('No', 'Không')) : '...', 25, '#fff7d8'));
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', answer ? T('Lamps 0 to 11 on the staircase. Burning: ', 'Các đèn từ 0 đến 11 trên cầu thang. Đang cháy: ') + ([...lit].filter(k => k < 12).sort((a, b) => a - b).join(', ') || T('none', 'không ngọn nào')) : T('A staircase with twelve lamps, and nobody knows which ones burn', 'Một cầu thang với mười hai ngọn đèn, chưa biết ngọn nào cháy'));
    r0.replaceChildren(...ROUND.map((_, i) => btn(T('Pile ', 'Chồng ') + (i + 1) + (done[i] ? ' ✓' : ''), () => { q = i; on = []; answer = null; draw(); }, false, i === q)));
    r1.replaceChildren(...ROUND[q].map(c => btn(SLIP[c].s, () => { on = on.includes(c) ? on.filter(d => d !== c) : [...on, c]; answer = null; draw(); }, false, on.includes(c))));
    r2.replaceChildren(btn(T('Push the slips in', 'Đẩy các mẩu giấy vào'), push, answer !== null));
    say.textContent = words();
  }
  box.append(r0, svg, say, r1, r2);
  draw();
});
