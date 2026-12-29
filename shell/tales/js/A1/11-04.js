Tales.start('counting-place', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', FIRST = 10957, LAST = 10959, LIGHT = [1.5, 4.5, 5, 5.5, 8.5];
  let finger = 0;
  // the machine keeps the first eight figures of each result
  const eight = x => { const s = String(Math.floor(x)); return +(s.slice(0, 8) + '0'.repeat(Math.max(0, s.length - 8))); };
  function machine(c) {
    const n = LIGHT.map((_, i) => FIRST + i - c), sum = n.reduce((s, v) => s + v, 0), exact = n.reduce((s, v) => s + v * v, 0);
    const squares = n.reduce((s, v) => eight(s + eight(v * v)), 0), away = eight(eight(sum * sum) / 5);
    return { squares, away, left: squares - away, lost: squares !== exact || away !== sum * sum / 5 };
  }
  const svg = el('svg', { viewBox: '0 0 360 262', role: 'img', 'aria-label': T('Thirty years of nights with a finger on one of them, and below it the subtraction on the machine', 'Ba mươi năm toàn những đêm, một ngón tay đặt ở một đêm, bên dưới là phép trừ trên cỗ máy') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), X = c => 22 + 312 * c / LAST;
  const write = (x, y, s, size, c, a = 'middle') => el('text', { x, y, 'font-size': size, fill: c, 'text-anchor': a }, s);
  function wheels(y, value, c) {
    const s = String(Math.abs(value)), full = s.length > 8, out = [];
    for (let k = 0; k < 9; k++) {
      if (!k && !full) continue;
      const gone = full && k === 8, d = gone ? '?' : (s[k - 9 + s.length] ?? '0'), x = 46 + 32 * k;
      out.push(el('rect', { x, y, width: 28, height: 36, rx: 3, fill: gone ? 'none' : '#fff', stroke: gone ? RED : INK, 'stroke-width': 1.5, 'stroke-dasharray': gone ? '4 3' : 'none' }), write(x + 14, y + 26, d, 21, gone ? RED : c));
    }
    return out;
  }
  function draw() {
    const m = machine(finger), step = m.left ? 15 / m.left : null, right = m.left === 10, sat = right ? 20 : m.left ? 5 + 10 * step : null;
    svg.replaceChildren(el('line', { x1: 22, x2: 338, y1: 40, y2: 40, stroke: INK, 'stroke-width': 3 }), ...[...Array(11).keys()].map(k => el('line', { x1: X(LAST * k / 10), x2: X(LAST * k / 10), y1: 34, y2: 46, stroke: INK })),
      el('rect', { x: 330, y: 28, width: 8, height: 24, fill: '#c79a2b' }), el('circle', { cx: X(finger), cy: 40, r: 10, fill: GREEN, stroke: '#fff', 'stroke-width': 2 }), write(Math.min(334, Math.max(22, X(finger))), 20, '0', 18, GREEN),
      ...wheels(72, m.squares, INK), write(28, 144, '−', 24, INK), ...wheels(118, m.away, INK), el('line', { x1: 14, x2: 334, y1: 164, y2: 164, stroke: INK, 'stroke-width': 2 }),
      ...(m.left < 0 ? [write(28, 198, '−', 24, RED)] : []), ...wheels(174, m.left, right ? GREEN : RED), write(180, 244, m.left ? `15 : ${num(m.left, 0)} = ${num(step, 2)}` : '15 : 0 = ?', 23, right ? GREEN : RED));
    slider.value = finger; slider.setAttribute('aria-valuetext', T(`night ${num(finger, 0)}`, `đêm ${num(finger, 0)}`));
    const at = finger === LAST ? T('The finger is on the middle night.', 'Ngón tay ở đêm chính giữa.') : T(`The finger is on night ${num(finger, 0)}.`, `Ngón tay ở đêm ${num(finger, 0)}.`);
    const what = !m.left ? T('Nothing is left, so there is no step and no answer.', 'Không còn lại gì, nên không có Bước và không có câu trả lời.')
      : right ? (m.lost ? T('Ten is left, and that is right. But figures were lost on the way, so it was luck.', 'Còn lại mười, và đúng. Nhưng dọc đường đã rơi mất chữ số, nên đó là nhờ may.') : T('Ten is left and nothing was lost. The light will stand at 20 on Saturday.', 'Còn lại mười và không rơi mất gì. Thứ Bảy ánh sáng sẽ ở chỗ 20.'))
        : T(`This is wrong. The step would be ${num(step, 2)}, and Saturday at ${num(sat, 1)}.`, `Sai rồi. Bước sẽ là ${num(step, 2)}, và thứ Bảy ở chỗ ${num(sat, 1)}.`);
    say.textContent = `${at} ${what}`;
  }
  const go = c => { finger = Math.max(0, Math.min(LAST, c)); draw(); };
  const slider = el('input', { type: 'range', min: 0, max: LAST, step: 1, value: 0, style: 'width:100%', 'aria-label': T('The night with the number nought', 'Đêm mang số không'), oninput: () => go(+slider.value) });
  const button = (label, act) => el('button', { type: 'button', onclick: act }, label);
  box.append(svg, say, slider, el('div', { class: 'row' }, button(T('First night of the dome', 'Đêm đầu tiên của mái vòm'), () => go(0)), button(T('A year on', 'Thêm một năm'), () => go(finger + 365)), button(T('One night back', 'Lùi một đêm'), () => go(finger - 1)), button(T('One night on', 'Thêm một đêm'), () => go(finger + 1)), button(T('Middle night', 'Đêm chính giữa'), () => go(LAST)))); draw();
});
