// Two plays: the stairs behind the closed curtain, and the bell of the neighbour below.
Tales.start('closed-curtain', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#7d7a72', RED = '#c2410c', WOOD = '#e3cfa8', DARK = '#5a4632', N = 8;
  const MACHINES = [[3, 3, 2], [4, 2, 1, 1], [5, 3], [7, 1], [2, 2, 2, 2]];
  const left = (set, k) => set.reduce((s, c) => s + Math.max(c - k, 0), 0);
  const all = (n, most) => n === 0 ? [[]] : Array.from({ length: Math.min(n, most) }, (_, i) => Math.min(n, most) - i).flatMap(k => all(n - k, k).map(p => [k, ...p]));
  const SETS = all(N, N), words = set => set.join(vi ? ' và ' : ' and ');
  let which = 0, beats = 0, mine = [1], told = false, open = false, note = '';
  const sorted = () => [...mine].sort((a, b) => b - a), sum = () => mine.reduce((a, b) => a + b, 0);
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Trên là dãy hạng đã đọc. Dưới bên trái là tấm màn, dưới bên phải là bộ cầu thang bạn xếp.' : 'Above, the calls so far. Below on the left a curtain, on the right the set of stairs that you build.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18, more = {}) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill: INK, ...more }, String(s));
  function stairs(set, x, y) {
    const kids = [], w = 30, h = 22;
    for (const k of set) {
      let p = `M${x} ${y}`;
      for (let j = 1; j <= k; j++) p += `V${y - j * h}H${x + j * w}`;
      kids.push(el('path', { d: p + `V${y}Z`, fill: WOOD, stroke: DARK, 'stroke-width': 2 }));
      x += k * w + 6;
    }
    return kids;
  }
  function draw() {
    const kids = [el('text', { x: 6, y: 22, 'font-size': 16, fill: GREY }, vi ? 'số nhịp' : 'beats'), el('text', { x: 6, y: 58, 'font-size': 16, fill: GREY }, vi ? 'còn lại' : 'left')];
    for (let k = 0; k <= N; k++) {
      const x = 74 + k * 62, heard = k <= beats;
      kids.push(text(x + 26, 22, k, 16, { fill: GREY }), el('rect', { x, y: 32, width: 52, height: 38, rx: 6, fill: heard ? '#f5f1e8' : '#fff', stroke: heard ? INK : '#d8d5cc', 'stroke-width': 2 }));
      if (heard) kids.push(text(x + 26, 58, left(MACHINES[which], k), 20, { 'font-weight': 700 }));
      if (told && heard) { const a = left(sorted(), k), ok = a === left(MACHINES[which], k); kids.push(text(x + 26, 90, a, 17, { fill: ok ? GREY : RED, 'font-weight': ok ? 400 : 700 })); }
    }
    if (told) kids.push(el('text', { x: 6, y: 90, 'font-size': 16, fill: GREY }, vi ? 'bộ bạn' : 'yours'));
    if (open) kids.push(...stairs(MACHINES[which], 24, 292));
    else for (let i = 0; i < 12; i++) { const a = 20 + i * 24; kids.push(el('path', { d: `M${a} 112V285Q${a + 12} 298 ${a + 24} 285V112Z`, fill: i % 2 ? '#b5483a' : '#c9604f' })); }
    kids.push(el('rect', { x: 14, y: 104, width: 306, height: 9, rx: 4, fill: DARK }), el('line', { x1: 14, x2: 320, y1: 293, y2: 293, stroke: DARK, 'stroke-width': 2 }),
      el('line', { x1: 336, x2: 630, y1: 293, y2: 293, stroke: DARK, 'stroke-width': 2 }), ...stairs(mine, 340, 292),
      text(166, 318, (vi ? 'màn ' : 'curtain ') + 'ABCDE'[which], 17), text(483, 318, vi ? 'bộ của bạn' : 'your set', 17));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const calls = Array.from({ length: beats + 1 }, (_, k) => left(MACHINES[which], k)).join(', ');
    const state = vi ? `Màn ${'ABCDE'[which]}, sau ${beats} nhịp. Đã đọc: ${calls}. Bộ của bạn: ${words(sorted())}, tất cả ${sum()} bậc. `
      : `Curtain ${'ABCDE'[which]}, after ${beats} ${beats === 1 ? 'beat' : 'beats'}. Called: ${calls}. Your set: ${words(sorted())}, ${sum()} ${sum() === 1 ? 'step' : 'steps'} in all. `;
    say.textContent = state + note;
  }
  const show = () => { draw(); tell(); };
  const change = f => () => { if (open) return; told = false; note = ''; f(); show(); };
  function name() {
    if (open) return;
    const set = sorted(), real = MACHINES[which];
    if (sum() !== N) { told = false; note = vi ? `Sau màn có ${N} bậc. Bộ của bạn phải có đủ ${N} bậc.` : `Behind the curtain there are ${N} steps. Your set needs ${N} too.`; return show(); }
    told = true;
    const bad = Array.from({ length: beats + 1 }, (_, k) => k).find(k => left(set, k) !== left(real, k));
    const fit = SETS.filter(p => Array.from({ length: beats + 1 }, (_, k) => k).every(k => left(p, k) === left(real, k))).length;
    if (bad !== undefined) note = vi ? `Không phải. Bộ của bạn sau ${bad} nhịp còn ${left(set, bad)}, mà máy còn ${left(real, bad)}.` : `No. After ${bad} ${bad === 1 ? 'beat' : 'beats'} your set has ${left(set, bad)} left, and the machine has ${left(real, bad)}.`;
    else if (String(set) !== String(real)) note = vi ? `Bộ của bạn khớp với mọi con số đã đọc, nhưng sau màn là bộ khác. Hãy nghe thêm một nhịp.` : 'Your set agrees with every number so far, but another one stands behind the curtain. Listen to one more beat.';
    else {
      open = true;
      note = fit === 1 ? (vi ? 'Đúng! Chỉ một bộ khớp với các con số này, nên bạn đã biết chắc.' : 'Right! Only one set fits these numbers, so you knew it.')
        : (vi ? `Đúng, nhưng có ${fit} bộ khớp với các con số này. Bạn đã gặp may.` : `Right, but ${fit} sets fit these numbers. You were lucky.`);
    }
    show();
  }
  const button = (label, hint, f) => el('button', { type: 'button', 'aria-label': hint, onclick: f }, label);
  box.append(svg, say,
    el('div', { class: 'row' },
      button(vi ? 'Một nhịp' : 'One beat', vi ? 'Cho máy chạy một nhịp và đọc số còn lại' : 'Let the machine beat once and hear what is left', change(() => { beats = Math.min(beats + 1, N); })),
      button(vi ? 'Gọi tên!' : 'Name it!', vi ? 'So bộ của bạn với bộ sau màn' : 'Compare your set with the one behind the curtain', name),
      button(vi ? 'Màn khác' : 'Another curtain', vi ? 'Sang màn kế tiếp' : 'Go to the next curtain', () => { which = (which + 1) % MACHINES.length; beats = 0; mine = [1]; told = open = false; note = ''; show(); })),
    el('div', { class: 'row' },
      button(vi ? 'Thêm cầu thang' : 'New stair', vi ? 'Đặt thêm một cầu thang một bậc' : 'Put one more stair of one step beside the others', change(() => { if (sum() < N) mine.push(1); else note = vi ? 'Đã đủ tám bậc.' : 'All eight steps are used.'; })),
      button(vi ? 'Cao thêm một bậc' : 'One step higher', vi ? 'Thêm một bậc vào cầu thang cuối' : 'Add a step to the last stair', change(() => { if (sum() < N) mine[mine.length - 1]++; else note = vi ? 'Đã đủ tám bậc.' : 'All eight steps are used.'; })),
      button(vi ? 'Xếp lại' : 'Build again', vi ? 'Bỏ bộ của bạn và xếp lại từ một bậc' : 'Clear your set and begin with one step', change(() => { mine = [1]; }))));
  show();
});

Tales.start('neighbours-bell', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#7d7a72', RED = '#c2410c', BLUE = '#2a6fbb', BELL = 10;
  const X = m => 50 + 9.4 * m, Y = v => 276 - 16 * v;
  let c = 90, steps = 2;
  const noise = m => steps === 2 ? m * (c / 100) ** (m - 1) : m < 2 ? 0 : m * (m - 1) / 2 * (c / 100) ** (m - 2);
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Mỗi chấm là tiếng ồn sau một nhịp. Đường nét đứt ở mức 10 là nơi treo chuông.' : 'Each dot is the noise after one beat. The bell hangs at the dashed line at 10.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function show() {
    const kids = [], text = (x, y, s, more = {}) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': 16, fill: GREY, ...more }, String(s));
    for (let v = 0; v <= 15; v += 5) kids.push(el('line', { x1: X(0), x2: X(60), y1: Y(v), y2: Y(v), stroke: v ? '#e3e0d8' : INK, 'stroke-width': v ? 1 : 2 }), text(X(0) - 18, Y(v) + 6, v));
    for (let m = 0; m <= 60; m += 10) kids.push(text(X(m), 298, m));
    kids.push(text(X(30), 322, vi ? 'số nhịp' : 'beats'), el('line', { x1: X(0), x2: X(60), y1: Y(BELL), y2: Y(BELL), stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '8 6' }));
    let top = 0, at = 0, first = 0;
    for (let m = 1; m <= 2000; m++) { const v = noise(m); if (v > top + 1e-9) { top = v; at = m; } if (!first && v >= BELL) first = m; }
    for (let m = 1; m <= 60; m++) if (noise(m) <= 16.5) kids.push(el('circle', { cx: X(m), cy: Y(noise(m)), r: 4, fill: noise(m) >= BELL ? RED : BLUE }));
    kids.push(el('path', { d: 'M590 70C604 70 605 86 606 98L613 108H567L574 98C575 86 576 70 590 70Z', fill: first ? '#e0b040' : '#efece2', stroke: INK, 'stroke-width': 2, transform: first ? 'rotate(18 590 70)' : '' }));
    svg.replaceChildren(...kids);
    const r = num(c / 100, 2), set = vi ? `Cầu thang ${steps} bậc, số ${r}. ` : `A stair with ${steps} steps and the number ${r}. `;
    const high = c === 100 ? (vi ? 'Tiếng ồn tăng mãi, không có nhịp nào ồn nhất. ' : 'The noise grows for ever, and no beat is the loudest. ')
      : (vi ? `Ồn nhất là ${num(top, 2)}, ở nhịp ${at}. ` : `The loudest beat is ${at}, with ${num(top, 2)}. `);
    const ring = first ? (vi ? `Chuông kêu từ nhịp ${first}. Có số nào nhỏ hơn mà chuông vẫn kêu không?` : `The bell rings from beat ${first} on. Is there a smaller number at which it still rings?`)
      : (vi ? 'Chuông không kêu.' : 'The bell stays silent.');
    say.textContent = set + high + ring;
    value.textContent = r;
    slider.setAttribute('aria-valuetext', r);
    pick.forEach((b, i) => b.setAttribute('aria-pressed', String(steps === i + 2)));
  }
  const value = el('span', {}, ''), slider = el('input', { type: 'range', name: 'number', min: 50, max: 100, step: 1, value: c, 'aria-label': vi ? 'Số của cầu thang, tính bằng phần trăm' : 'The number of the stair, in hundredths', oninput: e => { c = +e.target.value; show(); } });
  const pick = [2, 3].map(k => el('button', { type: 'button', onclick: () => { steps = k; show(); } }, vi ? `${k} bậc` : `${k} steps`));
  box.append(svg, say, el('div', { class: 'row' }, el('label', {}, 'λ ', slider, ' ', value)), el('div', { class: 'row' }, ...pick));
  show();
});
