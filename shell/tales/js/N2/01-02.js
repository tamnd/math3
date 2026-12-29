Tales.start('third-hut', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', BLUE = '#1d4ed8';
  const A = 7, B = 9, U = 17, X = 132, Y = 150, num = v => Tales.num(v, 1);
  // the four jobs of sums.py. The angle w is the one at the Second Hut: 0 is folded, 180 is stretched
  const JOBS = [
    { want: 14, w: 40,
      tell: ['Job 1. Alice calculated that the straight way is 14. Turn the rod until the red line says so.', 'Việc 1. Alice tính ra đường thẳng dài 14. Hãy xoay thanh dài cho đến khi vạch đỏ cũng nói thế.'],
      end: ['That is how the three huts lie. The two shadows are 5.9 and 8.1. The rods are 7 and 9.', 'Ba cái lán nằm đúng như thế. Hai cái bóng dài 5,9 và 8,1. Hai thanh dài 7 và 9.'] },
    { want: 16, w: 122,
      tell: ['Job 2. Put the Third Hut as far away as possible.', 'Việc 2. Hãy đặt Lán Ba xa hết mức có thể.'],
      end: ['Sixteen. Both rods lie flat on the red line, and no shadow is shorter than its rod. The Second Hut is on the way.', 'Mười sáu. Cả hai thanh nằm sát vạch đỏ, và chẳng cái bóng nào ngắn hơn thanh của nó. Lán Hai nằm ngay trên đường.'] },
    { want: 2, w: 100,
      tell: ['Job 3. Now put it as near as possible.', 'Việc 3. Giờ hãy đặt nó gần hết mức có thể.'],
      end: ['Two. The long rod goes all the way back over the short one, and 2 is left over. Nearer is not possible.', 'Hai. Thanh dài quay ngược trở lại, trùm qua thanh ngắn, và còn thừa ra 2. Không gần hơn được nữa.'] },
    { want: 17, w: 90,
      tell: ['Job 4. Edmund would like to keep his printed table. Make it 17.', 'Việc 4. Edmund muốn giữ nguyên bảng in của mình. Hãy làm ra 17.'],
      end: ['Right. The red line is two shadows, and they are 7 and 9 long at most. More than 16 is not in there. You know that, and you have not been at the Third Hut.', 'Đúng rồi. Vạch đỏ là hai cái bóng ghép lại, và chúng dài nhất là 7 và 9. Không lấy đâu ra quá 16. Bạn biết điều đó, mà bạn chưa hề đến Lán Ba.'] }];
  let job = 0, w, won, back = false;
  const svg = el('svg', { viewBox: '0 0 418 226', role: 'img', 'aria-label': t('Two rods with a hinge at the Second Hut, and the straight way between their ends', 'Hai thanh có bản lề ở Lán Hai, và đường thẳng nối hai đầu') });
  const facts = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, width, dash) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-dasharray': dash || 'none' });
  const word = (x, y, s, c, anchor) => el('text', { x, y, fill: c, 'font-size': 15, 'font-weight': 'bold', 'text-anchor': anchor || 'middle', 'paint-order': 'stroke', stroke: '#fffefa', 'stroke-width': 4 }, s);
  const straight = () => Math.sqrt(Math.max(0, A * A + B * B - 2 * A * B * Math.cos(w * Math.PI / 180)));
  function draw() {
    const d = straight(), a = (A * A + d * d - B * B) / (2 * d), b = d - a, h = Math.sqrt(Math.max(0, A * A - a * a));
    const sx = X + a * U, sy = Y - h * U, tx = X + d * U;
    svg.replaceChildren(line(sx, sy, sx, Y + 34, INK, 1.3, '4 5'), line(X, Y, tx, Y, RED, 5),
      line(X, Y, sx, sy, GREEN, 6), line(sx, sy, tx, Y, BLUE, 6, '14 9'),
      line(X, Y + 22, sx, Y + 22, GREEN, 8), line(sx, Y + 34, tx, Y + 34, BLUE, 8, '14 9'));
    [[X, Y], [sx, sy], [tx, Y]].forEach(([x, y]) => svg.append(el('circle', { cx: x, cy: y, r: 6, fill: INK })));
    svg.append(word(X - 13, Y + 5, t('First', 'Lán Một'), INK, 'end'), word(...(tx > 340 ? [tx + 6, Y - 14] : [tx + 13, Y + 5]), t('Third', 'Lán Ba'), INK, tx > 340 ? 'end' : 'start'), word(sx < 40 ? 5 : sx, sy - 14, t('Second', 'Lán Hai'), INK, sx < 40 ? 'start' : 'middle'));
    svg.append(word(209, Y + 66, t(`straight way ${num(d)}`, `đường thẳng ${num(d)}`), RED));
    facts.textContent = t(`Shadow of the 7: ${num(a)}. Shadow of the 9: ${num(b)}. Together: ${num(d)}.`, `Bóng của thanh 7: ${num(a)}. Bóng của thanh 9: ${num(b)}. Cộng lại: ${num(d)}.`);
    turn.value = w; turn.disabled = won; test.style.display = never.style.display = won ? 'none' : ''; next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
    if (a < -0.05 && !back && !won) { back = true; say.textContent = t('Look, the 7 now throws its shadow backwards. It counts as less than nought, and the sum is still right.', 'Nhìn kìa, giờ thanh 7 đổ bóng về phía sau. Bóng ấy tính là số âm, mà tổng vẫn đúng.'); }
  }
  const button = (s, f, name) => el('button', { type: 'button', onclick: f, 'aria-label': name || s }, s);
  const set = v => { if (won) return; w = Math.max(0, Math.min(180, v)); draw(); };
  const turn = el('input', { type: 'range', name: 'hinge', min: 0, max: 180, step: 1, value: 40, 'aria-label': t('Open the hinge at the Second Hut', 'Mở bản lề ở Lán Hai'), oninput: () => set(Number(turn.value)) });
  const test = button(t('Look', 'Xem thử'), () => {
    const j = JOBS[job], d = straight();
    if (j.want < 17 && Math.abs(d - j.want) <= 0.1) { won = true; say.textContent = j.end[vi ? 1 : 0]; }
    else if (job === 0) say.textContent = t(`The red line is ${num(d)}. It has to be 14.`, `Vạch đỏ dài ${num(d)}. Phải là 14 cơ.`);
    else if (job === 1) say.textContent = t(`${num(d)}. It can still go farther.`, `${num(d)}. Vẫn còn xa hơn được.`);
    else if (job === 2) say.textContent = t(`${num(d)}. It can still come nearer.`, `${num(d)}. Vẫn còn gần hơn được.`);
    else say.textContent = t(`The red line is ${num(d)}. Edmund still misses ${num(17 - d)}.`, `Vạch đỏ dài ${num(d)}. Edmund vẫn còn thiếu ${num(17 - d)}.`);
    draw();
  });
  const never = button(t('It cannot be done', 'Không thể làm được'), () => {
    if (JOBS[job].want === 17) { won = true; say.textContent = JOBS[job].end[vi ? 1 : 0]; }
    else say.textContent = t('Yes, it can. Go on turning.', 'Làm được đấy. Bạn xoay tiếp đi.');
    draw();
  });
  function begin() { w = JOBS[job].w; won = false; say.textContent = JOBS[job].tell[vi ? 1 : 0]; draw(); }
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, facts, say,
    el('div', { class: 'row' }, el('span', {}, t('hinge', 'bản lề')), button('−', () => set(w - 1), t('close the hinge a little', 'khép bản lề một chút')), turn, button('+', () => set(w + 1), t('open the hinge a little', 'mở bản lề một chút'))),
    el('div', { class: 'row' }, test, never, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; back = false; begin(); })));
  begin();
});
