// Cut the floor: two cuts are pulled with two sliders, the child says what the four parts make together, and then the four numbers appear. The whole never changes.
Tales.start('cut-the-floor', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  const big = n => n > 9999 ? String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1 ') : String(n);
  const W = vi ? {
    title: 'Sàn nhà với hai đường cắt', floors: 'Chọn sàn', floor: (a, b) => `${a} nhân ${b}`, across: 'Cắt cạnh dài sau ô thứ', down: 'Cắt cạnh ngắn sau ô thứ',
    picks: n => [`Nhiều hơn ${n}`, `Đúng ${n}`, `Ít hơn ${n}`], ask: n => `Cả sàn có ${n} viên gạch. Em kéo hai đường cắt đến chỗ nào cũng được. Cộng bốn mảnh lại thì được bao nhiêu viên?`,
    yes: 'Đúng như em nói.', no: 'Lần này khác với em nói.', sum: (parts, n) => `${parts.join(' + ')} = ${n}. Cắt ra thì chẳng viên gạch nào mất đi.`,
    tens: (low, high) => `Em cắt đúng ở chỗ tròn chục. Hai mảnh dưới là ${low}, hai mảnh trên là ${high}, tức là ${high / 10} chục. Đó là hai dòng khi đặt tính.`, more: 'Cắt ở đâu thì cả bốn số đều dễ nhẩm trong đầu?', parts: 'Bốn mảnh',
  } : {
    title: 'A floor with two cuts', floors: 'Take a floor', floor: (a, b) => `${a} by ${b}`, across: 'Cut the long side after tile', down: 'Cut the short side after tile',
    picks: n => [`More than ${n}`, `Exactly ${n}`, `Fewer than ${n}`], ask: n => `The whole floor has ${n} tiles. Pull the two cuts wherever you like. How many tiles do the four parts have together?`,
    yes: 'It is as you said.', no: 'This time it is not as you said.', sum: (parts, n) => `${parts.join(' + ')} = ${n}. A cut takes no tile away.`,
    tens: (low, high) => `You have cut at the tens. The two lower parts make ${low}, and the two upper parts make ${high}. These are the two lines of the written sum.`, more: 'Where must you cut so that all four numbers are easy in your head?', parts: 'The four parts',
  };
  const FLOORS = [{ a: 24, b: 15, cut: [14, 5], tens: [20, 10] }, { a: 37, b: 24, cut: [17, 9], tens: [30, 20] }, { a: 46, b: 25, cut: [23, 12], tens: [40, 20] }];
  const TINTS = ['#f3d9a4', '#a9cfe0', '#bcd8a4', '#eab9a4'], INK = '#2b2b2b', WIDE = 400, LEFT = 50, TOP = 50;
  let floor = FLOORS[0], shown = false;
  const svg = el('svg', { viewBox: '0 0 470 440', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const range = words => el('input', { type: 'range', min: 1, 'aria-label': words, oninput: () => { shown = false; draw(); say.textContent = W.ask(big(floor.a * floor.b)); } });
  const across = range(W.across), down = range(W.down), at = [el('output'), el('output')];
  const row = (words, ...things) => el('div', { class: 'row', role: 'group', 'aria-label': words }, el('span', {}, words), ...things);
  const button = (words, f) => el('button', { type: 'button', onclick: f }, words);
  const text = (x, y, words, size, anchor = 'middle') => el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-weight': 'bold', fill: INK }, words);
  const parts = () => {                                       // the four parts: column, row, how many columns, how many rows
    const x = Number(across.value), y = Number(down.value), { a, b } = floor;
    return [[0, 0, x, y], [x, 0, a - x, y], [0, y, x, b - y], [x, y, a - x, b - y]];
  };
  const draw = () => {
    const { a, b } = floor, u = WIDE / a, x = Number(across.value), y = Number(down.value), all = [];
    parts().forEach(([c, r, w, h], i) => all.push(el('rect', { x: LEFT + c * u, y: TOP + r * u, width: w * u, height: h * u, fill: TINTS[i] })));
    let d = '';
    for (let i = 1; i < a; i++) d += `M${LEFT + i * u} ${TOP}v${b * u}`;
    for (let i = 1; i < b; i++) d += `M${LEFT} ${TOP + i * u}h${WIDE}`;
    all.push(el('path', { d, stroke: '#8a6a3c', 'stroke-width': .7, fill: 'none' }), el('rect', { x: LEFT, y: TOP, width: WIDE, height: b * u, fill: 'none', stroke: INK, 'stroke-width': 3 }));
    all.push(el('path', { d: `M${LEFT + x * u} ${TOP - 6}v${b * u + 14}M${LEFT - 8} ${TOP + y * u}h${WIDE + 16}`, stroke: '#b3261e', 'stroke-width': 4, fill: 'none' }));
    all.push(el('path', { d: `M${LEFT + 1} ${TOP - 9}v-8h${WIDE - 2}v8`, stroke: '#6b4a2b', 'stroke-width': 2.5, fill: 'none' }), text(LEFT + WIDE / 2, 27, a, 24), text(LEFT - 14, TOP + b * u / 2 + 8, b, 24, 'end'));
    parts().forEach(([, , w, h], i) => {                      // the four labels lie as the parts lie
      const px = LEFT + (i % 2) * 204, py = 326 + (i > 1 ? 54 : 0);
      all.push(el('rect', { x: px, y: py, width: 196, height: 44, rx: 6, fill: TINTS[i], stroke: '#6b4a2b', 'stroke-width': 1.5 }), text(px + 98, py + 30, shown ? `${w} × ${h} = ${w * h}` : `${w} × ${h}`, 22));
    });
    svg.replaceChildren(...all);
    svg.setAttribute('aria-label', `${W.title}: ${W.floor(a, b)}. ${W.parts}: ${parts().map(([, , w, h]) => shown ? `${w} × ${h} = ${w * h}` : `${w} × ${h}`).join(', ')}.`);
    at[0].textContent = x; at[1].textContent = y;
  };
  const picks = el('div', { class: 'row', role: 'group' });
  const answer = i => {
    shown = true; draw();
    const n = parts().map(([, , w, h]) => w * h), whole = n.reduce((p, q) => p + q, 0), { tens } = floor;
    const exact = Number(across.value) === tens[0] && Number(down.value) === tens[1];
    say.textContent = [i === 1 ? W.yes : W.no, W.sum(n, big(whole)), exact ? W.tens(n[2] + n[3], n[0] + n[1]) : W.more].join(' ');
  };
  const take = next => {
    floor = next; shown = false;
    across.max = floor.a - 1; down.max = floor.b - 1; [across.value, down.value] = floor.cut;
    const n = big(floor.a * floor.b);
    picks.replaceChildren(...W.picks(n).map((words, i) => button(words, () => answer(i))));
    say.textContent = W.ask(n); draw();
  };
  box.append(svg, say, row(W.across, at[0], across), row(W.down, at[1], down), picks, row(W.floors, ...FLOORS.map(f => button(W.floor(f.a, f.b), () => take(f)))));
  take(FLOORS[0]);
});
