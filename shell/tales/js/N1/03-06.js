Tales.start('keepers-fork', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1d4ed8', ORANGE = '#c2410c', BRASS = '#c79a3b', GREY = '#8a857a', LAST = 120, FAR = 100, FURTHEST = 21000; // bell 99 of lock one needs a partner near bell 20 000
  const locks = [
    { name: vi ? 'âu thứ nhất' : 'lock one', piece: k => 1 / k ** 2 },
    { name: vi ? 'âu thứ tám' : 'lock eight', piece: k => (k % 2 ? 1 : -1) / k },
    { name: vi ? 'âu thứ chín' : 'lock nine', piece: k => 1 / k }];
  for (const lock of locks) { lock.marks = [0]; for (let k = 1; k <= FURTHEST; k++) lock.marks.push(lock.marks[k - 1] + lock.piece(k)); }
  const forks = [[0.5, '50 cm', 2], [0.1, '10 cm', 3], [0.01, '1 cm', 4]];
  let lock = 0, fork = 1, bell = 4;
  // how far apart two marks can be from bell n on: known by reasoning, not by trying
  const spread = (l, n) => l === 0 ? Math.PI ** 2 / 6 - locks[0].marks[n] : l === 1 ? 1 / (n + 1) : Infinity;
  const fits = (l, n, w) => spread(l, n) < w;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Các vạch từ hồi chuông đã chọn trở đi, và một cái nĩa đặt vào các vạch ấy.' : 'The marks from the chosen bell on, and a fork that is held against them.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('output', {}), LOW = 262, HIGH = 112;
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 17, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const press = (list, name, act) => list.map((s, i) => el('button', { type: 'button', 'aria-label': name + ' ' + s, onclick: () => { act(i); draw(); } }, s));
  const lockButtons = press(locks.map(l => l.name), vi ? 'chọn' : 'choose', i => { lock = i; });
  const forkButtons = press(forks.map(f => f[1]), vi ? 'nĩa rộng' : 'fork of', i => { fork = i; });
  const slider = el('input', { type: 'range', name: 'bell', min: 1, max: LAST, step: 1, value: bell, 'aria-label': vi ? 'hồi chuông' : 'bell', oninput: () => { bell = +slider.value; draw(); } });
  const step = d => () => { bell = Math.min(LAST, Math.max(1, bell + d)); slider.value = bell; draw(); };
  const less = el('button', { type: 'button', 'aria-label': vi ? 'sớm hơn một hồi' : 'one bell earlier', onclick: step(-1) }, '−1');
  const more = el('button', { type: 'button', 'aria-label': vi ? 'muộn hơn một hồi' : 'one bell later', onclick: step(1) }, '+1');
  function draw() {
    const row = locks[lock].marks, [wide, name, digits] = forks[fork], ok = fits(lock, bell, wide), kids = [];
    const low = lock === 1 ? Math.min(row[bell], row[bell + 1]) : row[bell];
    const X = m => 104 + 490 * Math.log(m / bell) / Math.log(FAR), Y = v => LOW - (v - low) * (LOW - HIGH) / wide;
    kids.push(el('rect', { x: 92, y: HIGH, width: 530, height: LOW - HIGH, fill: BRASS, opacity: 0.16 }));
    kids.push(line(60, HIGH, 622, HIGH, BRASS, 6), line(60, LOW, 622, LOW, BRASS, 6), line(60, HIGH, 60, LOW, BRASS, 6), line(16, (LOW + HIGH) / 2, 60, (LOW + HIGH) / 2, BRASS, 10));
    kids.push(text(54, (LOW + HIGH) / 2 - 14, name, INK, 17, 'end'));
    const seen = new Set();
    for (let i = 0; i <= 44; i++) { const m = Math.round(bell * FAR ** (i / 44)); seen.add(m); seen.add(m + 1); }
    let above = false;
    for (const m of [...seen].sort((a, b) => a - b)) {
      if (m > bell * FAR) continue;
      const y = Y(row[m]); if (y < 24) { above = true; continue; }
      const out = y <= HIGH + 1e-6 && !ok; kids.push(el('circle', { cx: X(m).toFixed(1), cy: y.toFixed(1), r: 5, fill: out ? ORANGE : BLUE }));
    }
    if (above) kids.push(text(560, 30, vi ? 'còn lên nữa ↑' : 'and higher ↑', ORANGE, 17));
    for (const k of [1, 2, 10, 100]) kids.push(line(X(k * bell), LOW + 12, X(k * bell), LOW + 20, GREY, 1.5), text(X(k * bell), LOW + 40, String(k * bell), INK, 16));
    kids.push(text(350, 326, vi ? 'hồi chuông' : 'bells', GREY, 16));
    svg.replaceChildren(...kids);
    out.textContent = String(bell);
    lockButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === lock)));
    forkButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === fork)));
    if (ok) {
      const early = bell > 1 && fits(lock, bell - 1, wide);
      say.textContent = (vi ? `Từ hồi ${bell} trở đi, nĩa ${name} vừa với hai vạch bất kỳ. ` : `From bell ${bell} on the fork of ${name} fits on any two marks. `)
        + (early ? (vi ? 'Có hồi nào sớm hơn mà cũng được không?' : 'Would an earlier bell do as well?') : (vi ? 'Đây là hồi sớm nhất.' : 'This is the first such bell.'));
    } else {
      let m = bell + 1; while (Math.abs(row[m] - row[bell]) < wide - 1e-12) m++;
      const gap = num(Math.abs(row[m] - row[bell]), digits);
      say.textContent = (vi ? `Nĩa ${name} không vừa: vạch ${bell} và vạch ${m} cách nhau ${gap} m.` : `The fork of ${name} does not fit: mark ${bell} and mark ${m} are ${gap} m apart.`)
        + (lock === 2 && bell === LAST ? (vi ? ' Thanh trượt hết rồi. Thanh dài hơn có giúp được không?' : ' The slider ends here. Would a longer one help?') : '');
    }
  }
  box.append(svg, say, el('div', { class: 'row' }, ...lockButtons), el('div', { class: 'row' }, ...forkButtons),
    el('div', { class: 'row' }, less, el('label', {}, vi ? 'hồi ' : 'bell ', slider, ' ', out), more)); draw();
});
