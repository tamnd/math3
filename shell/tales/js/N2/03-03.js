Tales.start('one-list', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', num = n => Tales.num(n, 0).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  // three walkers of sums.py with their metres in a minute. The rock hangs at metre 600, the spring is at metre 2,100
  const WHO = [[t('Oliver', 'Oliver'), 40, '#1d4ed8'], [t('Alice', 'Alice'), 30, '#b8860b'], [t('the professor', 'giáo sư'), 20, '#7b4a8f']], ROCK = 600, SPRING = 2100, TOP = 3600;
  const C = [[45, 262], [335, 206], [45, 150], [335, 94], [45, 38]];
  const spot = m => { const k = Math.min(3, Math.floor(m / 900)), q = m / 900 - k; return [C[k][0] + q * (C[k + 1][0] - C[k][0]), C[k][1] + q * (C[k + 1][1] - C[k][1])]; };
  // the place of walker i when the line is carried out. With a hat the professor turns back once, from 900 to 600
  const hat = n => n <= 900 ? n : n <= 1200 ? 1800 - n : n - 600;
  const place = i => Math.min(TOP, JOBS[job].hat ? hat(line) : metres ? line : line * WHO[i][1]);
  const JOBS = [
    { who: [1], goal: ROCK,
      tell: ['Job 1. The rock hangs over metre 600. Alice walks 30 metres in a minute. Write the line so that she ducks at the right place.', 'Việc 1. Tảng đá chìa ra ở mét 600. Mỗi phút Alice đi 30 mét. Bạn viết dòng ấy sao cho cô cúi đầu đúng chỗ.'],
      end: ['Right for Alice. Oliver has had a lump on his head for five minutes, and the professor ducks in front of nothing.', 'Đúng với Alice. Còn Oliver thì đã sưng đầu từ năm phút trước, và giáo sư cúi chào khoảng không.'] },
    { who: [2], goal: ROCK,
      tell: ['Job 2. The same rock, and this time the line must be right for the professor. He walks 20 metres in a minute.', 'Việc 2. Vẫn tảng đá ấy, nhưng lần này dòng viết phải đúng với giáo sư. Mỗi phút ông đi 20 mét.'],
      end: ['Right for the professor. By then Oliver is 600 metres past the rock.', 'Đúng với giáo sư. Lúc ấy Oliver đã qua tảng đá 600 mét rồi.'] },
    { who: [0, 1, 2], goal: ROCK, unit: true, never: ['Not with minutes. But the clock on Oliver\'s leg shows something else. Change the word behind the number.', 'Viết bằng phút thì không được. Nhưng cái đồng hồ ở chân Oliver chỉ một thứ khác. Bạn đổi chữ đứng sau con số xem.'],
      tell: ['Job 3. Now one line for all three.', 'Việc 3. Giờ là một dòng chung cho cả ba người.'],
      end: ['Right. One line, three speeds, and three dry heads.', 'Đúng rồi. Một dòng, ba tốc độ, và không ai sưng đầu.'] },
    { who: [2], goal: SPRING, hat: true,
      tell: ['Job 4. The professor wants to drink at metre 2,100. But at metre 900 he sees that he has lost his hat at the rock. He goes back to metre 600 for it and then on again. His leg clock counts all the time. What does it show at the spring?', 'Việc 4. Giáo sư muốn uống nước ở mét 2.100. Nhưng đến mét 900 ông mới biết mũ rơi ở chỗ tảng đá. Ông quay lại mét 600 lấy mũ rồi đi tiếp. Đồng hồ ở chân ông vẫn đếm suốt. Đến suối thì nó chỉ bao nhiêu?'],
      end: ['Right. The way back counts too. A step clock is only good for a list if nobody turns around.', 'Đúng rồi. Quãng quay lại cũng được đếm. Đồng hồ đếm bước chỉ dùng được cho bản danh sách khi không ai quay lui.'] }];
  let job = 0, line = 0, metres = false, shown = false, won = false;
  const svg = el('svg', { viewBox: '0 0 380 290', role: 'img', 'aria-label': t('The zigzag path with the rock, the spring and the walkers', 'Con đường chữ chi với tảng đá, con suối và những người đi') });
  const note = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), word = (x, y, s, size, c, a = 'middle') => el('text', { x, y, 'font-size': size, fill: c || INK, 'text-anchor': a }, s);
  const text = () => JOBS[job].hat ? t(`When my clock shows ${num(line)}`, `Khi đồng hồ của tôi chỉ ${num(line)}`) : metres ? t(`At metre ${num(line)}`, `Đến mét ${num(line)}`) : t(`After ${line} minutes`, `Sau ${line} phút`);
  function draw() {
    const j = JOBS[job], [rx, ry] = spot(ROCK), [sx, sy] = spot(SPRING), who = j.hat ? [2] : [0, 1, 2];
    svg.replaceChildren(el('rect', { width: 380, height: 290, fill: '#f7fafb' }), el('path', { d: 'M' + C.map(p => p.join(' ')).join(' L'), fill: 'none', stroke: '#b9c6cf', 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }),
      el('path', { d: `M${rx - 24} ${ry - 30} L${rx + 20} ${ry - 34} L${rx + 26} ${ry - 20} L${rx} ${ry - 11} L${rx - 28} ${ry - 18} Z`, fill: '#8b98a3', stroke: INK, 'stroke-width': 1.5 }), word(rx + 22, ry + 28, '600', 14),
      el('circle', { cx: sx, cy: sy - 17, r: 7, fill: '#7fb2d6', stroke: INK }), word(sx + 13, sy - 13, t('spring, 2,100', 'suối, 2.100'), 14, INK, 'start'));
    if (shown) for (const i of who) { const [x, y] = spot(place(i)); svg.append(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 13 - 3 * i, fill: WHO[i][2], stroke: '#fff', 'stroke-width': 1.5 })); }
    note.textContent = shown ? who.map(i => t(`${WHO[i][0]}: metre ${num(place(i))}`, `${WHO[i][0]}: mét ${num(place(i))}`)).join('; ').replace(/^./, c => c.toUpperCase()) + '.' : t('Nobody has left yet.', 'Chưa ai lên đường.');
    move.max = metres ? 3000 : 60; move.step = metres ? 50 : 1; move.value = line; move.setAttribute('aria-valuetext', text()); move.disabled = won;
    label.textContent = `${text()}, ${j.goal === ROCK ? t('duck', 'cúi đầu') : t('drink', 'uống nước')}.`;
    unit.textContent = metres ? t('Write minutes', 'Viết bằng phút') : t('Write metres', 'Viết bằng mét'); unit.style.display = j.unit && !won ? '' : 'none';
    go.style.display = won ? 'none' : ''; never.style.display = won ? 'none' : ''; next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
  }
  const button = (s, act, name) => el('button', { type: 'button', onclick: act, ...(name && { 'aria-label': name }) }, s);
  const set = n => { if (won) return; line = Math.max(0, Math.min(Number(move.max), n)); shown = false; draw(); };
  const label = el('p', { style: 'font-weight:bold' });
  const move = el('input', { type: 'range', name: 'number', min: 0, max: 60, step: 1, value: 0, 'aria-label': t('The number in the line', 'Con số trong dòng viết'), oninput: () => set(Number(move.value)) });
  const go = button(t('Let them walk', 'Cho họ đi'), () => {
    const j = JOBS[job], bad = j.who.filter(i => place(i) !== j.goal); shown = true; won = !bad.length;
    if (won) say.textContent = j.end[vi ? 1 : 0];
    else if (j.hat && line === SPRING) say.textContent = t('He does not drink yet. He is still 600 metres below the spring, and his clock is not to blame.', 'Ông chưa uống được. Ông còn ở dưới suối 600 mét, mà đồng hồ thì không có lỗi gì.');
    else { const i = bad[0], d = place(i) - j.goal; say.textContent = d > 0 ? t(`Too late for ${WHO[i][0]}, by ${num(d)} metres.`, `Với ${WHO[i][0]} thì muộn quá, muộn ${num(d)} mét.`) : t(`Too early for ${WHO[i][0]}, by ${num(-d)} metres.`, `Với ${WHO[i][0]} thì sớm quá, sớm ${num(-d)} mét.`); }
    draw();
  });
  const never = button(t('Nobody can write that line', 'Không ai viết được dòng ấy'), () => { const j = JOBS[job]; say.textContent = j.never && !metres ? j.never[vi ? 1 : 0] : t('It can be written. Try another number.', 'Viết được đấy. Bạn thử con số khác xem.'); });
  const unit = button('', () => { metres = !metres; line = 0; shown = false; draw(); });
  function begin() { won = false; shown = false; metres = Boolean(JOBS[job].hat); line = metres ? SPRING : 10; say.textContent = JOBS[job].tell[vi ? 1 : 0]; draw(); }
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, label,
    el('div', { class: 'row' }, button('←', () => set(line - Number(move.step)), t('a smaller number', 'bớt đi một chút')), move, button('→', () => set(line + Number(move.step)), t('a larger number', 'thêm một chút'))),
    note, el('div', { class: 'row' }, go, unit, never, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
