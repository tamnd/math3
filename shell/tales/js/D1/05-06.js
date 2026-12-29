Tales.start('last-two', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', RED = '#c2410c', BLUE = '#1d4ed8', W = 440, H = 96;
  const letters = [1]; for (let k = 1; k < 9; k++) letters.push(-letters[k - 1] / k);
  const SUMS = {
    letters: { p: letters, name: vi ? '160 lá thư' : '160 letters', all: 161, digits: 5 },
    square: { p: [360, -372, 120, -12], name: vi ? '360 người trên sân' : '360 people', all: 4, digits: 0 },
    thousand: { p: [1000, -1175, 478, -79, 4], name: vi ? 'các số đến 1.000' : 'numbers to 1,000', all: 5, digits: 0 },
  };
  let key = 'letters', runs = [], ask = false, right = 0;
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), info = el('p', {}), quiz = el('div', { class: 'row' });
  const pic = el('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', style: 'max-width:520px', 'aria-hidden': 'true' });
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const num = v => { const t = Math.abs(v).toFixed(SUMS[key].digits); return (v < 0 && +t ? '\u2212' : '') + (vi ? t.replace('.', ',') : t); };
  const done = () => runs.length === SUMS[key].all;
  function reset(k) {
    key = k; runs = []; right = 0; ask = false; step();
    say.textContent = vi ? `Tổng này có ${SUMS[key].all} số hạng. Số hạng đầu đã ở đó: ta đếm tất cả. Bây giờ đang thừa hay thiếu?` : `This sum has ${SUMS[key].all} pieces. The first one is there: everything is counted. Is this too much or too little?`;
  }
  function step() {
    const p = SUMS[key].p; runs.push((runs.at(-1) ?? 0) + p[runs.length]);
    ask = !done(); draw();
    const a = p[runs.length - 1];
    say.textContent = done()
      ? (vi ? `${a < 0 ? 'Bớt' : 'Trả lại'} ${num(Math.abs(a))}. Hết tổng. Số đúng là ${num(runs.at(-1))}. Bạn trả lời đúng ${right} trên ${runs.length - 1} lần.` : `${a < 0 ? 'Take away' : 'Put back'} ${num(Math.abs(a))}. The sum is complete. The true number is ${num(runs.at(-1))}. You were right ${right} of ${runs.length - 1} times.`)
      : (vi ? `${a < 0 ? 'Bớt' : 'Trả lại'} ${num(Math.abs(a))}, còn ${num(runs.at(-1))}. Thừa hay thiếu?` : `${a < 0 ? 'Take away' : 'Put back'} ${num(Math.abs(a))}, and there is ${num(runs.at(-1))}. Too much or too little?`);
  }
  function answer(high) {
    const is = runs.length % 2 === 1, ok = high === is; ask = false; if (ok) right++;
    let m = vi ? `${ok ? 'Đúng' : 'Không phải'}. ${is ? 'Số hạng cuối là đếm thêm, nên đang thừa' : 'Số hạng cuối là bớt đi, nên đang thiếu'}. ` : `${ok ? 'Right' : 'No'}. The last piece was ${is ? 'put in, so it is too much' : 'taken away, so it is too little'}. `;
    if (runs.length > 1) {
      const [a, b] = runs.slice(-2).sort((x, y) => x - y);
      m += vi ? `Số đúng nằm giữa ${num(a)} và ${num(b)}.` : `The true number is between ${num(a)} and ${num(b)}.`;
      if (key === 'letters' && a.toFixed(3) === b.toFixed(3)) m += vi ? ` Ba chữ số đã chắc: ${a.toFixed(3).replace('.', ',')}. Có thể ký rồi.` : ` Three digits are certain: ${a.toFixed(3)}. You may sign.`;
    }
    say.textContent = m; draw();
  }
  function draw() {
    const two = runs.slice(-2), shown = runs.slice(-4), lo = Math.min(...shown, runs.length < 5 ? 0 : Infinity), hi = Math.max(...shown), X = v => 34 + (v - lo) / (hi - lo || 1) * (W - 68);
    pic.replaceChildren(el('line', { x1: 14, y1: 46, x2: W - 14, y2: 46, stroke: '#6b665c', 'stroke-width': 1.5 }));
    if (runs.length > 1 && !done()) { const a = X(Math.min(...two)), b = X(Math.max(...two)); pic.append(el('rect', { x: a, y: 34, width: Math.max(b - a, 2), height: 24, fill: '#ffe08a', stroke: '#a88a2c' })); }
    shown.forEach((v, i) => {
      const n = runs.length - shown.length + i, last = i === shown.length - 1, x = X(v), c = n % 2 ? RED : BLUE;
      pic.append(el('circle', { cx: x, cy: 46, r: last ? 8 : 5, fill: done() && last ? '#4d7c5a' : c, opacity: i < shown.length - 2 ? .4 : 1 }));
      if (i >= shown.length - 2) pic.append(el('text', { x, y: last ? 24 : 80, 'text-anchor': 'middle', 'font-size': 15, fill: 'currentColor' }, num(v)));
    });
    info.textContent = vi ? `Đã dùng ${runs.length} trên ${SUMS[key].all} số hạng.` : `${runs.length} of ${SUMS[key].all} pieces used.`;
    quiz.replaceChildren();
    if (ask) quiz.append(button(vi ? 'thừa' : 'too much', () => answer(true)), button(vi ? 'thiếu' : 'too little', () => answer(false)));
    else if (runs.length < SUMS[key].p.length) quiz.append(button(vi ? 'số hạng tiếp theo' : 'next piece', step));
    else if (!done()) quiz.append(el('span', {}, vi ? 'Hai ông bà thư ký còn cộng tiếp. Bạn thì về ăn tối được rồi.' : 'The two clerks go on. You may go to dinner.'));
    sums.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(SUMS)[i] === key)));
  }
  const sums = Object.keys(SUMS).map(k => button(SUMS[k].name, () => reset(k)));
  box.append(el('div', { class: 'row' }, ...sums), say, quiz, pic, info);
  reset('letters');
});
