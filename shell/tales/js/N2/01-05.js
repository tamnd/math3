Tales.start('clack-pole', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', K = 60;
  // the slope of sums.py from the side. at is the place in the snow in centimetres, counted along the slope from the right place
  const SIN = Math.sqrt(17) / 9, COS = 8 / 9, num = v => Tales.num(v, 2);
  const JOBS = [
    { deep: 200, pole: 210, from: 103, up: 1,
      tell: ['Job 1. The pole of Oliver, 2.10 metres. It stands where he made his first hole. Find a place from which it reaches the stone.', 'Việc 1. Cây cọc của Oliver, dài 2,10 mét. Nó đang đứng ở lỗ đầu tiên của cậu. Hãy tìm một chỗ mà từ đó nó chạm tới cột đá.'],
      end: ['Clack. There is some room on both sides: 2.10 is a little more than one needs.', 'Cạch. Dịch sang bên nào một chút cũng vẫn được: 2,10 hơi dài hơn mức cần.'] },
    { deep: 200, pole: 200, from: -190, up: 1,
      tell: ['Job 2. A piece has broken off. The pole is 2.00 metres now. Find the place.', 'Việc 2. Cọc gãy mất một mẩu. Giờ nó dài 2,00 mét. Hãy tìm đúng chỗ.'],
      end: ['Clack. Only here, and here the angle is a right angle.', 'Cạch. Chỉ ở đây thôi, và ở đây góc là góc vuông.'] },
    { deep: 150, pole: 151, from: 140, up: -1, blind: true,
      tell: ['Job 3. Another slope, another stone, and the numbers are in the fog. You have only the corner of the book. The pole is exactly long enough.', 'Việc 3. Sườn dốc khác, cột đá khác, còn các con số thì chìm trong sương mù. Bạn chỉ có góc quyển sổ. Cây cọc dài vừa đủ.'],
      end: ['Clack. The pole lay against the book, and that was enough. Nobody needed a number.', 'Cạch. Cọc áp sát vào quyển sổ, thế là đủ. Chẳng cần con số nào.'] },
    { deep: 200, pole: 190, from: 60, up: 1, never: true,
      tell: ['Job 4. Edmund sells a light pole of 1.90 metres. The stone lies two metres deep, as in the first job. Where does this pole reach it?', 'Việc 4. Edmund bán một cây cọc nhẹ dài 1,90 mét. Cột đá nằm sâu hai mét, như ở việc đầu. Cọc này chạm tới nó từ chỗ nào?'],
      end: ['Right. The square way is 2, and each other way is the long side of a triangle with a right angle. So nothing is below 2, wherever you try.', 'Đúng rồi. Đường vuông góc dài 2, còn mọi đường khác đều là cạnh dài của một tam giác vuông. Vậy thử ở đâu cũng không có gì dưới 2.'] }];
  let job = 0, at = 0, won;
  const svg = el('svg', { viewBox: '0 0 380 262', role: 'img', 'aria-label': t('A slope of snow from the side, a stone below it and a pole', 'Một sườn tuyết nhìn từ bên cạnh, bên dưới có cột đá và một cây cọc') });
  const facts = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const way = () => Math.hypot(JOBS[job].deep, at), fits = () => Math.round(way()) <= JOBS[job].pole;
  function draw() {
    const j = JOBS[job], u = [COS * j.up, -SIN], n = [-SIN * j.up, -COS], X = 190, Y = 104;
    const snow = a => [X + a / 100 * K * u[0], Y + a / 100 * K * u[1]], stone = [X - j.deep / 100 * K * n[0], Y - j.deep / 100 * K * n[1]], here = snow(at), P = p => p.map(v => v.toFixed(1)).join(' ');
    const far = Math.hypot(stone[0] - here[0], stone[1] - here[1]), d = [(stone[0] - here[0]) / far, (stone[1] - here[1]) / far], hidden = j.blind && !won, long = j.pole / 100 * K;
    // the pole: it sticks out if it is long enough, and it stops above the stone if it is not
    const out = hidden ? 46 : Math.max(0, long - far), tip = hidden ? 0 : Math.min(long, far);
    const book = [here, [here[0] + 26 * u[0], here[1] + 26 * u[1]], [here[0] + 26 * u[0] + 40 * n[0], here[1] + 26 * u[1] + 40 * n[1]], [here[0] + 40 * n[0], here[1] + 40 * n[1]]];
    svg.replaceChildren(el('rect', { width: 380, height: 262, fill: '#cfe3ee' }), el('path', { d: `M${P(snow(-520))} L${P(snow(520))} V262 H${snow(-520)[0].toFixed(1)} Z`, fill: '#f7fafb', stroke: '#9fb2be', 'stroke-width': 3 }),
      el('path', { d: `M${stone[0] - 12} ${stone[1]} h24 V262 h-24 Z`, fill: '#8b98a3', stroke: INK, 'stroke-width': 2 }),
      el('path', { d: `M${book.map(P).join(' L')} Z`, fill: '#b98f62', stroke: INK, 'stroke-width': 1.6 }),
      el('line', { x1: here[0] - out * d[0], y1: here[1] - out * d[1], x2: here[0] + tip * d[0], y2: here[1] + tip * d[1], stroke: won ? BLUE : RED, 'stroke-width': 6, 'stroke-linecap': 'round' }));
    facts.textContent = hidden ? t('Does the pole lie against the edge of the book?', 'Cây cọc có áp sát mép quyển sổ không?')
      : t(`From here to the stone: ${num(way() / 100)} m. Angle with the snow: ${Math.round(Math.atan2(j.deep, Math.abs(at)) * 180 / Math.PI)} degrees. The pole: ${num(j.pole / 100)} m.`, `Từ đây đến cột đá: ${num(way() / 100)} m. Góc với mặt tuyết: ${Math.round(Math.atan2(j.deep, Math.abs(at)) * 180 / Math.PI)} độ. Cây cọc: ${num(j.pole / 100)} m.`);
    move.value = at * j.up; move.disabled = won; push.style.display = never.style.display = won ? 'none' : ''; next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
  }
  const button = (s, f, name) => el('button', { type: 'button', onclick: f, 'aria-label': name || s }, s);
  const go = v => { if (won) return; at = Math.max(-250, Math.min(250, v * JOBS[job].up)); draw(); };
  const move = el('input', { type: 'range', name: 'place', min: -250, max: 250, step: 1, value: 0, 'aria-label': t('Place of the pole in the snow', 'Chỗ cắm cọc trên tuyết'), oninput: () => go(Number(move.value)) });
  const push = button(t('Push', 'Ấn xuống'), () => {
    const j = JOBS[job], short = Math.round(way()) - j.pole;
    won = !j.never && fits();
    if (won && job) at = 0;
    say.textContent = won ? j.end[vi ? 1 : 0] : j.blind ? t('Nothing. The pole is not square to the snow yet.', 'Không thấy gì. Cọc chưa vuông góc với mặt tuyết.')
      : t(`Nothing. The pole is ${short} centimetres short.`, `Không thấy gì. Cọc còn thiếu ${short} xăng-ti-mét.`);
    draw();
  });
  const never = button(t('There is no such place', 'Không có chỗ nào như thế'), () => {
    won = Boolean(JOBS[job].never);
    say.textContent = won ? JOBS[job].end[vi ? 1 : 0] : t('There is one. Try farther along the slope.', 'Có đấy. Bạn thử chỗ khác trên sườn dốc xem.');
    draw();
  });
  function begin() { won = false; at = JOBS[job].from; say.textContent = JOBS[job].tell[vi ? 1 : 0]; draw(); }
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, facts, say,
    el('div', { class: 'row' }, button('←', () => go(at * JOBS[job].up - 5), t('five centimetres to the left', 'năm xăng-ti-mét sang trái')), move, button('→', () => go(at * JOBS[job].up + 5), t('five centimetres to the right', 'năm xăng-ti-mét sang phải'))),
    el('div', { class: 'row' }, push, never, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
