Tales.start('hay-bale', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', BLUE = '#1d4ed8';
  const U = 34, C = 205, at = ([a, b]) => [C + a * U, C - b * U], num = v => Tales.num(v, Number.isInteger(v) ? 0 : 1);
  const mule = ([a, b]) => Math.abs(a) + Math.abs(b), crow = ([a, b]) => Math.sqrt(a * a + b * b), clear = ([a, b]) => Math.max(Math.abs(a), Math.abs(b));
  // the four jobs of sums.py. After each job one of the three shapes stays on the snow
  const JOBS = [
    { good: p => mule(p) === 5,
      tell: ['Job 1. Put the bale where Perhaps arrives with her last step. The mule has to say 5.', 'Việc 1. Hãy đặt bó cỏ ở chỗ Có Lẽ vừa đến nơi thì hết sức. Con la phải nói 5.'],
      end: ['She eats. There are 20 such squares, and all of them lie on a square that stands on its corner.', 'Nó ăn. Có 20 chỗ như thế, và tất cả nằm trên một hình vuông đứng bằng góc.'] },
    { good: p => crow(p) === 5 && mule(p) > 5,
      tell: ['Job 2. Make the mistake of Oliver: the crow says 5, and Perhaps does not get there.', 'Việc 2. Hãy lặp lại lỗi của Oliver: con quạ nói 5, mà Có Lẽ không đến được.'],
      end: ['The crow says 5 and the mule says 7. She sits down two lengths before the hay. For the crow, five is a circle.', 'Quạ nói 5 còn la nói 7. Nó ngồi xuống khi còn cách cỏ hai đoạn. Với quạ, năm là một vòng tròn.'] },
    { good: p => clear(p) === 5 && mule(p) === 10,
      tell: ['Job 3. The clearers have to say 5, and the mule as much as she can.', 'Việc 3. Hai người dọn tuyết phải nói 5, còn con la phải nói số lớn nhất có thể.'],
      end: ['Ten, and that is twice five. More than twice is not possible. For the clearers, five is a big square.', 'Mười, gấp đôi năm. Hơn gấp đôi thì không thể. Với hai người dọn tuyết, năm là một hình vuông to.'] },
    { good: () => false, never: true,
      tell: ['Job 4. Edmund wants a place that is nearer for the mule than for the crow.', 'Việc 4. Edmund muốn một chỗ mà số của con la nhỏ hơn số của con quạ.'],
      end: ['Right. Along and up is a detour or just as long, and it is never shorter than straight.', 'Đúng rồi. Đi ngang rồi đi lên thì hoặc là đường vòng, hoặc dài bằng, chứ không bao giờ ngắn hơn đường thẳng.'] }];
  let job = 0, at0 = [0, 0], won;
  const svg = el('svg', { viewBox: '0 0 410 410', role: 'img', 'aria-label': t('Squares of snow with the hut in the middle and a bale of hay', 'Tuyết chia ô, cái lán ở giữa và một bó cỏ khô') });
  const facts = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (a, b, c, w, dash) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-dasharray': dash || 'none' });
  function draw() {
    const [x, y] = at(at0), bend = at([at0[0], 0]), o = at([0, 0]), R = 5 * U, done = won ? job + 1 : job;
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 410, height: 410, fill: '#f7fafb' }));
    for (let i = -5; i < 6; i += 1) svg.append(line(at([i, -5.6]), at([i, 5.6]), '#d8d2c2', 1), line(at([-5.6, i]), at([5.6, i]), '#d8d2c2', 1));
    if (done > 2) svg.append(el('rect', { x: C - R, y: C - R, width: 2 * R, height: 2 * R, fill: 'none', stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '12 7' }));
    if (done > 1) svg.append(el('circle', { cx: C, cy: C, r: R, fill: 'none', stroke: BLUE, 'stroke-width': 3 }));
    if (done > 0) svg.append(el('path', { d: `M${C + R} ${C} L${C} ${C - R} L${C - R} ${C} L${C} ${C + R} Z`, fill: GREEN, 'fill-opacity': 0.13, stroke: GREEN, 'stroke-width': 3 }));
    svg.append(line(o, bend, GREEN, 5, '1 8'), line(bend, [x, y], GREEN, 5, '1 8'), line(o, [x, y], BLUE, 3, '9 6'));
    svg.append(el('path', { d: `M${C - 16} ${C + 9} L${C} ${C - 8} L${C + 16} ${C + 9} Z`, fill: '#fff', stroke: INK, 'stroke-width': 2.4 }), el('rect', { x: C - 4, y: C - 15, width: 9, height: 13, fill: '#a5533a', stroke: INK }));
    svg.append(el('rect', { x: x - 14, y: y - 9, width: 28, height: 18, rx: 3, fill: '#e3b84c', stroke: INK, 'stroke-width': 1.5 }), line([x - 5, y - 9], [x - 5, y + 9], RED, 2), line([x + 5, y - 9], [x + 5, y + 9], RED, 2));
    facts.textContent = t(`The mule says ${num(mule(at0))}. The crow says ${num(crow(at0))}. The clearers say ${num(clear(at0))}.`, `Con la nói ${num(mule(at0))}. Con quạ nói ${num(crow(at0))}. Hai người dọn tuyết nói ${num(clear(at0))}.`);
    test.style.display = never.style.display = won ? 'none' : ''; next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
  }
  const button = (s, f, name) => el('button', { type: 'button', onclick: f, 'aria-label': name || s }, s);
  const push = (a, b) => () => { if (won) return; at0 = [Math.max(-5, Math.min(5, at0[0] + a)), Math.max(-5, Math.min(5, at0[1] + b))]; draw(); };
  svg.addEventListener('pointerdown', e => {
    if (won) return;
    const r = svg.getBoundingClientRect(), k = 410 / r.width, p = [Math.round(((e.clientX - r.left) * k - C) / U), Math.round((C - (e.clientY - r.top) * k) / U)];
    if (clear(p) <= 5) { at0 = p.map(v => v + 0); draw(); }
  });
  const test = button(t('Leave it here', 'Để ở đây'), () => {
    const j = JOBS[job], m = mule(at0), c = crow(at0), s = clear(at0);
    won = j.good(at0);
    if (won) say.textContent = j.end[vi ? 1 : 0];
    else if (m === 0) say.textContent = t('Here it lies in front of the door. That does not help.', 'Đặt ở đây là ngay trước cửa. Chẳng giúp được gì.');
    else if (job === 0) say.textContent = m > 5 ? t(`Perhaps goes 5 and sits down. ${m - 5} more would be needed.`, `Có Lẽ đi 5 đoạn rồi ngồi xuống. Còn thiếu ${m - 5}.`) : t(`She gets there, but she still has strength for ${5 - m}. Push it farther.`, `Nó đến được, nhưng vẫn còn sức đi thêm ${5 - m}. Hãy đẩy ra xa hơn.`);
    else if (job === 1) say.textContent = c === 5 ? t('Here the way is straight for the mule too, and she arrives. Oliver did not have that luck.', 'Ở đây đường của con la cũng thẳng, nên nó đến nơi. Oliver đâu có may như thế.') : t(`The crow says ${num(c)}. It has to be exactly 5.`, `Con quạ nói ${num(c)}. Phải đúng 5 cơ.`);
    else if (job === 2) say.textContent = s === 5 ? t(`The clearers say 5, good. The mule says ${m}, and she can say more.`, `Hai người dọn tuyết nói 5, được rồi. Con la nói ${m}, và nó còn nói được số lớn hơn.`) : t(`The clearers say ${s}. It has to be 5.`, `Hai người dọn tuyết nói ${s}. Phải là 5 cơ.`);
    else say.textContent = Math.abs(m - c) < 1e-9 ? t(`Both say ${m}. Edmund wants less for the mule.`, `Cả hai đều nói ${m}. Edmund muốn số của con la nhỏ hơn.`) : t(`The mule says ${m}, the crow says ${num(c)}. That is the wrong way round.`, `Con la nói ${m}, con quạ nói ${num(c)}. Thế là ngược rồi.`);
    draw();
  });
  const never = button(t('There is no such place', 'Không có chỗ nào như thế'), () => {
    if (JOBS[job].never) { won = true; say.textContent = JOBS[job].end[vi ? 1 : 0]; } else say.textContent = t('There is one. Go on pushing.', 'Có đấy. Bạn đẩy tiếp đi.');
    draw();
  });
  function begin() { won = false; say.textContent = JOBS[job].tell[vi ? 1 : 0]; draw(); }
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, facts, say,
    el('div', { class: 'row' }, button('←', push(-1, 0), t('one to the west', 'một ô về tây')), button('→', push(1, 0), t('one to the east', 'một ô về đông')), button('↑', push(0, 1), t('one to the north', 'một ô về bắc')), button('↓', push(0, -1), t('one to the south', 'một ô về nam'))),
    el('div', { class: 'row' }, test, never, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; at0 = [0, 0]; begin(); })));
  begin();
});
