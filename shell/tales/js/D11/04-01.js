Tales.start('halfway-heads', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36';
  const START = [4, 2, 5, 5, 8, 7], WHO = 'LSPTFO', BEST = [17, 8], U = 13, SEAT = 212, TOP = 12;       // heights and fewest cushions of sums.py
  // one of the ten: radius of the head, colour of the coat, and shapes [path, fill, stroke, width]
  const FOLK = {
    F: [20, '#5f8f6b', ['M0 8 C-5 4 -11 7 -14 12 C-8 14 -3 13 0 10 C3 13 8 14 14 12 C11 7 5 4 0 8 Z', '#5a4632'], ['M-20 -4 C-18 -9 -16 -12 -14 -14 M20 -4 C18 -9 16 -12 14 -14', 'none', '#5a4632', 4]],
    E: [16, '#b0543a', ['M-16 -2 C-18 -22 14 -24 16 -3 C8 -8 0 -9 -5 -10 C-8 -6 -12 -3 -16 -2 Z', '#8a4a2b']],
    S: [13, '#c2410c', ['M-13 -4 A13 13 0 0 1 13 -4 H21', '#c2410c', INK, 1.6]],
    C: [16, '#8b9096', ['M-17 -6 C-16 -20 14 -20 17 -6 Z M-19 -5 H21', '#5a5f66', INK, 2], ['M10 27 L13 43 H25 L28 27 Z', '#fffdf4', INK, 1.4], ['M14 27 V20 M19 27 V18 M24 27 V21', 'none', '#c79a2b', 3.4]],
    M: [16, '#35506e', ['M-15 -7 H15 L17 -15 C8 -20 -8 -20 -17 -15 Z', '#fff', INK, 1.4], ['M-13 5 C-10 17 10 17 13 5 C6 9 -6 9 -13 5 Z', '#a9873a']],
    P: [15, '#8c5a78', ['M-12 -6 C-22 2 -17 14 -20 26 M12 -6 C22 2 17 14 20 26', 'none', '#7a5230', 6], ['M-15 0 C-16 -20 16 -20 15 0 C10 -7 4 -10 0 -12 C-4 -10 -10 -7 -15 0 Z', '#7a5230']],
    H: [15, '#c79a2b', ['M-9 -9 C-9 -19 9 -19 9 -9 Z M-22 -8 H22', '#7a2f52', '#7a2f52', 4], ['M8 -12 C14 -34 34 -34 36 -22 C28 -26 18 -18 8 -12 Z', '#4f9bb0', INK, 1.1]],
    O: [15, '#6b6aa0', ['M-7 -17 a7 7 0 1 1 14 0 Z M-15 -1 C-16 -19 16 -19 15 -1 C8 -9 -8 -9 -15 -1 Z', '#b9b4a6'], ['M-9 1 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M1 1 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0', 'none', INK, 1.2]],
    T: [16, '#7a5230', ['M-14 -6 C-22 -8 -22 8 -15 8 Z M14 -6 C22 -8 22 8 15 8 Z', '#e9e6de', INK, 1]],
    L: [14, '#3f7a4c', ['M-15 8 C-20 -20 20 -20 15 8 C12 -6 -12 -6 -15 8 Z', '#3f7a4c', INK, 1.4], ['M12 19 C20 11 27 17 24 24 C22 32 28 34 26 40', 'none', '#a8202e', 5]],
  };
  function face(w, x, y, body, cross) {
    const [r, c, ...shapes] = FOLK[w], p = (d, fill, stroke = 'none', width = 1) => el('path', { d, fill, stroke, 'stroke-width': width, 'stroke-linecap': 'round' });
    return el('g', { transform: `translate(${x} ${y})` }, p(`M${-r - 7} ${r + body} V${r + 14} C${-r - 7} ${r - 1} ${r + 7} ${r - 1} ${r + 7} ${r + 14} V${r + body} Z`, c, INK, 1.6), el('circle', { r, fill: '#f0cba8', stroke: INK, 'stroke-width': 1.4 }), ...shapes.map(s => p(...s)),
      el('circle', { cx: -5, cy: 1, r: 1.8, fill: INK }), el('circle', { cx: 5, cy: 1, r: 1.8, fill: INK }), cross ? p('M-9 -5 L-2 -1 M9 -5 L2 -1 M-6 10 q3 -5 6 0 q3 5 6 0', 'none', INK, 2) : 'FM'.includes(w) ? '' : p(`M-4 ${r / 2} q4 3 8 0`, 'none', INK, 1.5));
  }
  let job = 0, more, take = false;                       // job 0: the ring, job 1: the straight bench
  const svg = el('svg', { viewBox: '0 0 418 270', role: 'group', 'aria-label': t('Six people on a bench', 'Sáu người ngồi trên ghế') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s), tall = i => START[i] + more[i], used = () => more.reduce((a, b) => a + b, 0);
  const free = i => job === 1 && (i === 0 || i === 5), right = i => free(i) || 2 * tall(i) === tall((i + 5) % 6) + tall((i + 1) % 6), done = () => WHO.split('').every((_, i) => right(i));
  function draw() {
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 262, rx: 8, fill: '#efe3c6', stroke: '#8a5a2b', 'stroke-width': 3 }));
    for (let i = -1; i < 7; i++) {
      const k = (i + 6) % 6, x = 65 + 57.6 * i, pale = i !== k, r = FOLK[WHO[k]][0], top = SEAT - U * (tall(k) + 3), seat = SEAT - U * more[k];
      if (pale && job === 1) continue;
      const g = el('g', pale ? { opacity: .3 } : { role: 'button', tabindex: 0, style: 'cursor:pointer', 'data-n': i + 1, 'aria-label': t(`Person ${i + 1}, height ${tall(k)}`, `Người thứ ${i + 1}, cao ${tall(k)}`) },
        pale ? '' : el('rect', { x: x - 28, y: 8, width: 56, height: 250, fill: 'transparent' }), face(WHO[k], x, top + r, seat - top - 2 * r),
        ...Array.from({ length: more[k] }, (_, j) => el('rect', { x: x - 24, y: SEAT - U * (j + 1) + .6, width: 48, height: U - 1.2, rx: 5, fill: j % 2 ? '#d98b8b' : '#c96f6f', stroke: '#7d3b3b' })));
      if (!pale) {
        g.append(el('text', { x, y: 250, 'text-anchor': 'middle', 'font-size': 20, fill: INK }, String(tall(k))), right(k) && !free(k) ? el('path', { d: `M${x - 8} ${top - 20} l6 7 l11 -14`, fill: 'none', stroke: '#4d7c5a', 'stroke-width': 5, 'stroke-linecap': 'round' }) : '');
        g.addEventListener('click', () => touch(k));
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(k); box.querySelector(`[data-n="${k + 1}"]`)?.focus(); } });
      }
      svg.append(g);
    }
    svg.append(el('rect', { x: job ? 34 : 4, y: SEAT, width: job ? 350 : 410, height: 12, fill: '#8a5a2b' }));
    mode.textContent = take ? t('Now: take a cushion away', 'Đang: bớt một cái đệm') : t('Now: give a cushion', 'Đang: thêm một cái đệm'); mode.setAttribute('aria-pressed', take);
    next.style.display = job === 0 && done() ? '' : 'none';
  }
  function touch(i) {
    if (take && !more[i]) { say.textContent = t('There is no cushion under this one, and one cannot make people smaller.', 'Người này không có đệm, và không ai làm cho người ta thấp đi được.'); return; }
    if (!take && tall(i) >= TOP) { say.textContent = t('Higher than that the camera does not see.', 'Cao hơn nữa thì máy ảnh không nhìn thấy.'); return; }
    more[i] += take ? -1 : 1;
    const n = used(), ok = START.filter((_, k) => right(k) && !free(k)).length, all = job ? 4 : 6;
    say.textContent = t(`Cushions: ${n}. Exactly halfway: ${ok} of ${all}.`, `Số đệm: ${n}. Đúng ở giữa: ${ok} trên ${all}.`);
    if (done()) {
      say.textContent += n === BEST[job] ? t(' All of them are right, and nobody can do it with fewer cushions.', ' Tất cả đều đúng, và không ai làm được với ít đệm hơn.') : t(` All of them are right. But it also works with ${BEST[job]} cushions.`, ` Tất cả đều đúng. Nhưng ${BEST[job]} cái đệm cũng đủ.`);
      say.textContent += job ? n === BEST[1] ? t(' On a bench with two ends a stair is smooth too. The tallest sits at the end, and there nobody asks.', ' Trên cái ghế có hai đầu thì một bậc thang cũng êm. Người cao nhất ngồi ở đầu ghế, và ở đó chẳng ai hỏi gì.') : t(' Must all heads be equal here?', ' Ở đây có cần mọi cái đầu cao bằng nhau không?') : t(' In a ring there is no other way: all are as tall as the tallest.', ' Trên vòng tròn thì không có cách nào khác: ai cũng cao bằng người cao nhất.');
    }
    draw();
  }
  function begin() {
    more = Array(6).fill(0); take = false;
    say.textContent = job ? t('A straight bench. The two at the ends may be as they like. Put the four between them exactly halfway.', 'Một cái ghế thẳng. Hai người ở hai đầu thế nào cũng được. Hãy đặt bốn người ở giữa vào đúng chính giữa.') : t('A ring. Put each head exactly halfway between its two neighbours.', 'Một vòng tròn. Hãy đặt mỗi cái đầu đúng ở giữa hai cái đầu bên cạnh.');
    draw();
  }
  const mode = button('', () => { take = !take; draw(); }), next = button(t('Now the straight bench', 'Bây giờ đến cái ghế thẳng'), () => { job = 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, mode, next, button(t('This bench again', 'Làm lại ghế này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
