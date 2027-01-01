// One play: n passengers sit under an awning, and the reader says how many of the ten seats are free before the awning comes off.
Tales.start('fill-ferry', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', DARK = '#8a6238';
  const HATS = ['#cf4a3c', '#3f78b5', '#edc03e', '#8161ab', '#4f9a5b', '#d98a4a', '#4a5560', '#cf4a3c', '#3f78b5', '#edc03e'];
  let n = 7, guess = null;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  // seat 1 to 5: the front bench from the left, nearer to the reader; 6 to 10: the bench behind
  const seat = k => [146 + 84 * ((k - 1) % 5), k <= 5 ? 220 : 120];
  const hat = k => {
    const [x, y] = seat(k), c = HATS[k - 1];
    return el('g', {}, el('circle', { cx: x, cy: y, r: 27, fill: c, stroke: INK, 'stroke-width': 2.4 }), el('circle', { cx: x, cy: y, r: 15, fill: c, stroke: INK, 'stroke-width': 2 }));
  };
  function draw() {
    const kids = [el('rect', { x: 0, y: 0, width: 640, height: 330, fill: '#9dcbd8' }),
      el('path', { d: 'M78 44 Q78 32 92 32 H504 Q600 56 600 170 Q600 284 504 308 H92 Q78 308 78 296 Z', fill: '#d6b384', stroke: DARK, 'stroke-width': 7 })];
    for (const y of [120, 220]) kids.push(el('rect', { x: 98, y: y - 42, width: 432, height: 84, rx: 14, fill: '#c9a06c', stroke: DARK, 'stroke-width': 2.4 }));
    for (let k = 1; k <= 10; k++) {
      const [x, y] = seat(k);
      kids.push(el('circle', { cx: x, cy: y, r: 30, fill: '#a97f4c', stroke: DARK, 'stroke-width': 3 }));
      if (k <= n && guess !== null) kids.push(hat(k));
    }
    if (guess === null) for (let i = 0; i < 18; i++) {
      const a = 90 + 25 * i;
      kids.push(el('path', { d: `M${a} 38 H${a + 25} V296 Q${a + 12.5} 314 ${a} 296 Z`, fill: i % 2 ? '#cf4a3c' : '#f7f3e8', stroke: DARK, 'stroke-width': 1.8 }));
    }
    svg.replaceChildren(...kids);
  }
  const people = k => vi ? `${k} người khách` : k === 1 ? '1 passenger' : `${k} passengers`;
  const free = k => vi ? `${k} chỗ trống` : k === 1 ? '1 seat is free' : `${k} seats are free`;
  function tell() {
    if (guess === null) return vi ? `Dưới tấm bạt có ${people(n)}. Còn mấy chỗ trống? Em nói một số, rồi bạt mới mở.` : `${people(n)} under the awning. How many seats are free? Say a number, and then the awning comes off.`;
    const rest = 10 - n;
    let s = vi ? `Em nói ${guess}. Bạt mở rồi: có ${people(n)}, còn ${free(rest)}. ` : `You said ${guess}. The awning is off: ${people(n)}, and ${free(rest)}. `;
    if (n === 0) s += vi ? 'Bác Carla che mưa cho mười cái ghế.' : 'Carla has kept ten seats dry.';
    else if (n === 10) s += vi ? 'Cả hai hàng ghế đều kín.' : 'Both benches are full.';
    else if (n === 5) s += vi ? 'Kín hàng trước, hàng sau chẳng có ai.' : 'The front bench is full, and behind it nobody sits.';
    else s += vi ? `Đổi lại, nếu có ${people(rest)} thì còn ${free(n)}.` : `The other way round, with ${people(rest)}, ${n === 1 ? '1 seat would be' : n + ' seats would be'} free.`;
    return s;
  }
  const numbers = (name, f) => Array.from({ length: 11 }, (_, k) => el('button', { type: 'button', style: 'min-width:48px;font-size:1.15rem', 'aria-label': name(k), onclick: () => { f(k); show(); } }, String(k)));
  const sit = numbers(people, k => { n = k; guess = null; });
  const say10 = numbers(free, k => { guess = k; });
  function show() {
    draw();
    say.textContent = tell();
    svg.setAttribute('aria-label', guess === null ? (vi ? 'Con đò có tấm bạt che kín mười chỗ ngồi' : 'A ferry with an awning over its ten seats') : (vi ? `Con đò mười chỗ, có ${people(n)}` : `A ferry with ten seats and ${people(n)}`));
    sit.forEach((b, k) => b.setAttribute('aria-pressed', k === n));
    say10.forEach((b, k) => b.setAttribute('aria-pressed', k === guess));
  }
  box.append(svg, say,
    el('p', {}, vi ? 'Mấy người khách lên đò?' : 'How many passengers get on?'), el('div', { class: 'row' }, ...sit),
    el('p', {}, vi ? 'Còn mấy chỗ trống?' : 'How many seats are free?'), el('div', { class: 'row' }, ...say10));
  show();
});
