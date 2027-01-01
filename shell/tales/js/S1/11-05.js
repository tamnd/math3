// Carla's clock: only the long hand can be pushed, and the short one creeps along.
Tales.start('carlas-clock', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RUST = '#c2410c', CX = 320, CY = 165, R = 150, DAY = 720, GOAL = 270;
  const WORDS = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
  let now = 120, end = 120, timer = 0, told = false;
  const turn = m => (m % DAY + DAY) % DAY;
  const at = (part, far) => [CX + R * far * Math.sin(2 * Math.PI * part), CY - R * far * Math.cos(2 * Math.PI * part)];
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Đồng hồ của bác Carla có mười hai số, kim ngắn và kim dài' : 'Carla\'s clock with twelve numbers, a short hand and a long hand' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function hand(part, far, width, colour) {
    const [x, y] = at(part, far);
    return el('line', { x1: CX, y1: CY, x2: x, y2: y, stroke: colour, 'stroke-width': width, 'stroke-linecap': 'round' });
  }
  function draw() {
    const m = turn(now), hour = Math.floor(m / 60), kids = [el('circle', { cx: CX, cy: CY, r: R, fill: '#fffaf0', stroke: '#8a6238', 'stroke-width': 13 })];
    if (told && m % 60 === 30) {
      const [a, b] = at(hour / 12, 0.95), [c, d] = at((hour + 1) / 12, 0.95);
      kids.push(el('path', { d: `M${CX} ${CY} L${a} ${b} A${R * 0.95} ${R * 0.95} 0 0 1 ${c} ${d} Z`, fill: '#f2c230', opacity: 0.35 }));
    }
    for (let n = 1; n <= 12; n++) {
      const [x, y] = at(n / 12, 0.7), [a, b] = at(n / 12, 0.93), [c, d] = at(n / 12, 0.86);
      kids.push(el('line', { x1: a, y1: b, x2: c, y2: d, stroke: INK, 'stroke-width': 4 }), el('text', { x, y: y + 12, 'font-size': 35, 'font-weight': 600, 'text-anchor': 'middle', fill: INK }, String(n)));
    }
    kids.push(hand(m / DAY, 0.38, 13, RUST), hand(m % 60 / 60, 0.56, 7, INK), el('circle', { cx: CX, cy: CY, r: 10, fill: INK }));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const m = turn(now), full = m % 60 === 0, half = m % 60 === 30, h = Math.floor(m / 60), n = h || 12;
    let s;
    if (told && full) s = vi ? `Kim ngắn chỉ số ${n}. Bây giờ là ${n} giờ đúng.` : `The short hand is on the ${n}. It is ${WORDS[h]} o'clock.`;
    else if (told && half) s = (vi ? `Kim ngắn vừa qua số ${n}. Bây giờ là ${n} giờ rưỡi.` : `The short hand has just passed the ${n}. It is half past ${WORDS[h]}.`) + (m === GOAL ? (vi ? ' Em làm được rồi!' : ' You have done it!') : '');
    else if (told) s = vi ? 'Em đẩy tiếp cho kim dài tới số 6 hoặc số 12 đã.' : 'First push on until the long hand is at the 6 or at the 12.';
    else if (full) s = vi ? 'Kim dài ở số 12. Kim ngắn chỉ số mấy?' : 'The long hand is at the 12. Which number is the short hand on?';
    else if (half) s = vi ? 'Kim dài ở số 6. Kim ngắn vừa qua số mấy?' : 'The long hand is at the 6. Which number has the short hand just passed?';
    else s = vi ? `Kim dài ở số ${m % 60 / 5}. Kim ngắn thì mới nhích một chút.` : `The long hand is at the ${m % 60 / 5}. The short hand has crept a little.`;
    say.textContent = s;
  }
  const stop = () => { clearInterval(timer); timer = 0; now = end = turn(end); draw(); tell(); };
  function push(minutes) {
    told = false;
    end += minutes;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return stop();
    draw();
    if (!timer) timer = setInterval(() => { now += Math.sign(end - now); if (now === end) stop(); else draw(); }, 30);
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  box.append(svg, say,
    el('div', { class: 'row' },
      button(vi ? 'Lùi một chút' : 'A little back', vi ? 'Đẩy kim dài lùi một số' : 'Push the long hand back by one number', () => push(-5)),
      button(vi ? 'Tới một chút' : 'A little further', vi ? 'Đẩy kim dài tới một số' : 'Push the long hand on by one number', () => push(5)),
      button(vi ? 'Tới nửa vòng' : 'Half a round', vi ? 'Đẩy kim dài tới nửa vòng' : 'Push the long hand on by half a round', () => push(30))),
    el('div', { class: 'row' },
      button(vi ? 'Mấy giờ rồi?' : 'What time is it?', vi ? 'Nghe trả lời xem mấy giờ' : 'Hear what time it is', () => { told = true; stop(); })));
  draw(); tell();
});
