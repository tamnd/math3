Tales.start('kiss-circle', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', num = (n, d = 0) => Tales.num(n, d), U = 24;
  // everything is in metres. The Elbow is y = x*x/10, as in sums.py. The S is y = x*x*x/60
  const ELBOW = { f: x => x * x / 10, d: x => x / 5, dd: () => 1 / 5 }, ESS = { f: x => x ** 3 / 60, d: x => x * x / 20, dd: x => x / 10 };
  const turn = (c, x) => c.dd(x) / (1 + c.d(x) ** 2) ** 1.5, degrees = k => num(k * 180 / Math.PI, 1);
  const JOBS = [
    { c: ELBOW, x: 0, look: [190, 250], ok: r => r === 5,
      tell: ['Job 1. The red dot is the tip of the Elbow. Find the circle that lies in the bend there.', 'Việc 1. Chấm đỏ là mũi của Khuỷu Tay. Bạn tìm vòng tròn nằm khít vào khúc cua ở đó.'],
      end: ['Right. Five metres, and the box needs eight.', 'Đúng rồi. Năm mét, mà cái hộp cần tám.'] },
    { c: ELBOW, x: 5, look: [240, 200], ok: r => r === 14,
      tell: ['Job 2. The same bend, but on the arm, five metres to the side of the tip.', 'Việc 2. Vẫn khúc cua ấy, nhưng ở trên cánh, cách mũi năm mét về một bên.'],
      end: ['Right. Fourteen metres, on the same path. And look closely: here the circle goes across the path where it touches it.', 'Đúng rồi. Mười bốn mét, vẫn trên con đường ấy. Mà bạn nhìn kỹ xem: ở đây vòng tròn chạm vào đường rồi đi chéo hẳn sang bên kia.'] },
    { c: ELBOW, look: [190, 250], move: true,
      tell: ['Job 3. The box holds from eight metres on. The sledge comes down the arm. Which is the last place where you can still sit on it? Now you move the dot.', 'Việc 3. Từ tám mét trở lên thì cái hộp đứng vững. Xe trượt đang chạy xuống theo cánh khuỷu. Đâu là chỗ cuối cùng bạn còn ngồi được trên xe? Lần này bạn di chuyển cái chấm.'],
      end: ['Right. Three and a half metres before the tip you get off, and carry the box around seven metres of path. The rest one can ride.', 'Đúng rồi. Trước mũi ba mét rưỡi thì xuống xe, và khiêng hộp qua chừng bảy mét đường. Phần còn lại cứ ngồi mà đi.'] },
    { c: ESS, x: 0, look: [190, 145], none: true,
      tell: ['Job 4. Behind the Elbow the path makes an S, and the dot is in the middle of it.', 'Việc 4. Sau Khuỷu Tay, con đường uốn thành hình chữ S, và cái chấm nằm ngay giữa chữ S.'],
      end: ['Right. In the middle of the S the path has stopped turning one way and has not begun to turn the other way. Only a straight line lies there.', 'Đúng rồi. Ở giữa chữ S, con đường đã thôi rẽ về bên này mà chưa bắt đầu rẽ về bên kia. Chỉ có đường thẳng mới nằm khít ở đó.'] }];
  let job = 0, radius = 10, away = 8, won = false;
  const svg = el('svg', { viewBox: '0 0 380 290', role: 'img', 'aria-label': t('The path with a dot on it and a circle that touches it there', 'Con đường có một cái chấm và một vòng tròn chạm vào đường ở đó') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), label = el('p', { style: 'font-weight:bold' });
  const here = () => JOBS[job].move ? -away : JOBS[job].x, size = () => JOBS[job].move ? 1 / turn(ELBOW, here()) : radius;
  function draw() {
    const j = JOBS[job], x = here(), y = j.c.f(x), m = j.c.d(x), w = Math.hypot(1, m), r = size(), at = j.move ? 0 : x, [ox, oy] = j.look, X = a => ox + U * (a - at), Y = b => oy - U * (b - (j.move ? 0 : y)), P = [];
    for (let a = at - 18; a <= at + 18; a += .25) P.push(`${X(a).toFixed(1)} ${Y(j.c.f(a)).toFixed(1)}`);
    svg.replaceChildren(el('rect', { width: 380, height: 290, fill: '#f7fafb' }), el('path', { d: 'M' + P.join(' L'), fill: 'none', stroke: '#8b98a3', 'stroke-width': 7 }),
      ...(won && j.none ? [] : [el('circle', { cx: X(x - r * m / w).toFixed(1), cy: Y(y + r / w).toFixed(1), r: (U * r).toFixed(1), fill: 'none', stroke: RED, 'stroke-width': 2.4 })]),
      el('circle', { cx: X(x).toFixed(1), cy: Y(y).toFixed(1), r: 7, fill: RED, stroke: '#fff', 'stroke-width': 2 }),
      el('path', { d: `M14 274 h${5 * U} M14 268 v12 M${14 + 5 * U} 268 v12`, stroke: INK, 'stroke-width': 1.6 }), el('text', { x: 20 + 5 * U, y: 279, 'font-size': 14, fill: INK }, t('5 metres', '5 mét')));
    label.textContent = j.move ? t(`The dot is ${num(away, 1)} metres before the tip.`, `Cái chấm cách mũi ${num(away, 1)} mét.`) : t(`The circle has a radius of ${radius} metres.`, `Vòng tròn có bán kính ${radius} mét.`);
    move.min = j.move ? 0 : 2; move.max = j.move ? 8 : 20; move.step = j.move ? .5 : 1; move.value = j.move ? away : radius; move.disabled = won; move.setAttribute('aria-valuetext', label.textContent);
    go.style.display = won ? 'none' : ''; none.style.display = won ? 'none' : ''; next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
    go.textContent = j.move ? t('Get off here', 'Xuống xe ở đây') : t('This circle fits', 'Vòng tròn này khít');
  }
  const button = (s, act, name) => el('button', { type: 'button', onclick: act, ...(name && { 'aria-label': name }) }, s);
  const set = n => { if (won) return; n = Math.max(Number(move.min), Math.min(Number(move.max), n)); if (JOBS[job].move) away = n; else radius = n; draw(); };
  const move = el('input', { type: 'range', name: 'size', min: 2, max: 20, step: 1, value: 10, 'aria-label': t('The circle or the place', 'Vòng tròn hoặc vị trí'), oninput: () => set(Number(move.value)) });
  const finish = () => { won = true; say.textContent = JOBS[job].end[vi ? 1 : 0]; draw(); };
  const go = button('', () => {
    const j = JOBS[job], r = size(), k = turn(j.c, here());
    if (j.move) {
      if (r < 8) say.textContent = t(`Too late. The bend here has ${num(r, 1)} metres, and the box is gone.`, `Muộn rồi. Khúc cua ở đây chỉ có ${num(r, 1)} mét, và cái hộp đã bay mất.`);
      else if (away > 3.5) say.textContent = t(`The box holds here, for the bend has ${num(r, 1)} metres. But you could ride a little further.`, `Ở đây hộp còn đứng vững, vì khúc cua có ${num(r, 1)} mét. Nhưng bạn còn đi thêm được một chút.`);
      else return finish();
    } else if (j.none) say.textContent = t(`Your circle turns ${degrees(1 / r)} degrees in each metre. On the left the path goes away from it to the other side. A larger circle would be better, and a still larger one better still.`, `Cứ mỗi mét, vòng tròn của bạn rẽ ${degrees(1 / r)} độ. Bên trái, con đường bỏ nó mà đi sang phía kia. Vòng lớn hơn thì đỡ hơn, lớn hơn nữa lại càng đỡ.`);
    else if (j.ok(r)) return finish();
    else say.textContent = 1 / r > k ? t(`Too small. In each metre your circle turns ${degrees(1 / r)} degrees, and the path here only ${degrees(k)}.`, `Nhỏ quá. Cứ mỗi mét, vòng tròn của bạn rẽ ${degrees(1 / r)} độ, còn con đường ở đây chỉ rẽ ${degrees(k)} độ.`) : t(`Too large. In each metre your circle turns only ${degrees(1 / r)} degrees, and the path here ${degrees(k)}.`, `Lớn quá. Cứ mỗi mét, vòng tròn của bạn chỉ rẽ ${degrees(1 / r)} độ, còn con đường ở đây rẽ ${degrees(k)} độ.`);
  });
  const none = button(t('No circle fits here', 'Ở đây không vòng nào khít'), () => { if (JOBS[job].none) finish(); else say.textContent = JOBS[job].move ? t('There is a circle at every place of this bend. Try another place.', 'Ở khúc cua này chỗ nào cũng có một vòng tròn. Bạn thử chỗ khác xem.') : t('There is one that fits. Look close beside the dot.', 'Có một vòng khít đấy. Bạn nhìn sát hai bên cái chấm xem.'); });
  function begin() { won = false; radius = 10; away = 8; say.textContent = JOBS[job].tell[vi ? 1 : 0]; draw(); }
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, label,
    el('div', { class: 'row' }, button('←', () => set(Number(move.value) - Number(move.step)), t('smaller or nearer', 'nhỏ hơn hoặc gần hơn')), move, button('→', () => set(Number(move.value) + Number(move.step)), t('larger or farther', 'lớn hơn hoặc xa hơn'))),
    el('div', { class: 'row' }, go, none, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
