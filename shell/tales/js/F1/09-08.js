Tales.start('second-key', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2f5d8a', PALE = '#fbf6e9', EDGE = '#b08d4f', W = 37, H = 36, X0 = 24, Y0 = 30, N = 55, SHUT = 3;
  // a times a, `times` times, on a clock with n hours
  const turns = (a, times, n) => { let h = 1; for (let i = 0; i < times; i++) h = h * a % n; return h; };
  const back = (d, n) => Array.from({ length: n }, (_, m) => m).filter(m => turns(turns(m, SHUT, n), d, n) === m);
  const found = new Set(), tried = new Set(); let d = 1;
  const svg = el('svg', { viewBox: '0 0 436 214', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), keys = el('p', {});
  const text = (x, y, s, c = INK, size = 15, w = 400) => el('text', { x, y, fill: c, 'font-size': size, 'font-weight': w, 'text-anchor': 'middle' }, String(s));
  const slide = el('input', { type: 'range', min: 1, max: 40, step: 1, value: 1, 'aria-label': vi ? 'Số vòng quay để mở' : 'Turns for opening', oninput: () => set(Number(slide.value)) });
  const step = (name, k, label) => el('button', { type: 'button', 'aria-label': label, onclick: () => set(d + k) }, name);
  function set(v) { d = Math.min(40, Math.max(1, v)); slide.value = d; draw(); }
  function draw() {
    const good = new Set(back(d, N)), five = back(d, 5).length, eleven = back(d, 11).length, parts = [];
    tried.add(d); if (good.size === N) found.add(d);
    for (let c = 0; c < 11; c++) parts.push(text(X0 + W * (c + .5), 20, c, INK, 13));
    for (let r = 0; r < 5; r++) parts.push(text(12, Y0 + H * (r + .5) + 5, r, INK, 13));
    for (let m = 0; m < N; m++) {
      const x = X0 + W * (m % 11), y = Y0 + H * (m % 5), yes = good.has(m);
      parts.push(el('rect', { x: x + 2, y: y + 2, width: W - 4, height: H - 4, rx: 4, fill: yes ? BLUE : PALE, stroke: yes ? INK : EDGE, 'stroke-width': yes ? 3 : 1 }),
                 text(x + W / 2, y + H / 2 + 5, m, yes ? '#fff' : INK, 15, yes ? 700 : 400));
    }
    svg.setAttribute('aria-label', vi ? `Bảng 55 lời nhắn. Trở lại được: ${[...good].join(', ')}.` : `The table of the 55 messages. These come back: ${[...good].join(', ')}.`);
    svg.replaceChildren(...parts);
    say.textContent = vi
      ? `Mở bằng ${d} vòng, tổng cộng 3 · ${d} = ${3 * d} vòng. Đồng hồ 5 giờ: ${five} trong 5 trở lại. Đồng hồ 11 giờ: ${eleven} trong 11. Lời nhắn trở lại: ${good.size} trong 55.`
      : `Opened with ${d} ${d === 1 ? 'turn' : 'turns'}, in all 3 · ${d} = ${3 * d} turns. Clock with 5 hours: ${five} of 5 come back. Clock with 11 hours: ${eleven} of 11. Messages that come back: ${good.size} of 55.`;
    const list = [...found].sort((a, b) => a - b).join(', ');
    keys.textContent = (vi ? `Đã thử ${tried.size} trong 40 số. Chìa khóa bạn đã tìm được: ` : `You have tried ${tried.size} of 40 numbers. Keys you have found: `) + (list || (vi ? 'chưa có' : 'none yet')) + '.';
  }
  box.append(svg, say, keys, el('div', { class: 'row' }, step('−1', -1, vi ? 'Bớt một vòng' : 'One turn less'), slide, step('+1', 1, vi ? 'Thêm một vòng' : 'One turn more')));
  draw();
});
