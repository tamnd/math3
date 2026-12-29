Tales.start('twenty-evenings', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', LAMP = '#f5cf5b', ROPE = '#a9773c';
  const STAIRS = [1, 9, 37, 93, 163, 219, 247, 255, 256].map(k => k / 256), GONG = 290;   // minutes from 4.10 to nine o'clock
  const ship = u => Math.max(0, 240 * u - 60), people = u => STAIRS.findIndex(h => h >= u), rope = m => m < 0 ? 0 : Math.min(1, (60 + m) / 240), trips = (n, room) => Math.max(1, Math.ceil(n / room));
  const clock = m => { const k = 250 + Math.round(m); return `${Math.floor(k / 60)}.${String(k % 60).padStart(2, '0')}`; };
  const JOBS = [
    { u: .55, at: 6, yes: ['5.22. You went to the right, you met the rope, and you looked down.', '5.22. Bạn đi sang phải, chạm sợi dây rồi nhìn xuống.'] },
    { u: .8, at: 11, yes: ['6.22. The needle threw only a height, and the rope made a time out of it.', '6.22. Cây kim chỉ tung ra một độ cao, còn sợi dây biến nó thành giờ.'] },
    { u: .15, at: 0, yes: ['4.10. This height meets the piece that goes straight up. So does each height up to 25.', '4.10. Độ cao này chạm vào đoạn dựng đứng. Mọi độ cao đến 25 đều thế.'] },
    { u: .7, at: 5, people: true, yes: ['Five people. It is the same needle and the same way, only with a staircase.', 'Năm người. Vẫn cây kim ấy, vẫn đường đi ấy, chỉ khác là lần này có cầu thang.'] }];
  let job = 0, at = 3, done = false, list = null;
  const svg = el('svg', { viewBox: '0 0 520 270', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const word = (x, y, s, c = INK, where = 'middle', size = 15) => el('text', { x, y, 'text-anchor': where, 'font-size': size, fill: c }, s);
  const slider = el('input', { type: 'range', min: 0, max: 15, step: 1, value: 3, 'aria-label': t('Your answer', 'Câu trả lời của bạn'), style: 'width:100%;min-height:44px' }), sliderText = el('span'), label = el('label', {}, sliderText, slider);
  const Y = p => 226 - 196 * p, XT = m => 100 + 2.1 * m, XN = n => 84 + 48 * n, path = (d, stroke, width, more = {}) => el('path', { d, stroke, 'stroke-width': width, fill: 'none', 'stroke-linejoin': 'round', ...more });
  const ropePath = () => `M56 ${Y(0)} H${XT(0)} V${Y(.25)} L${XT(180)} ${Y(1)} H510`, stairPath = () => `M56 ${Y(0)}` + STAIRS.map((h, n) => ` H${XN(n)} V${Y(h).toFixed(1)}`).join('') + ' H510';
  function draw() {
    const J = JOBS[job], x = J.people ? XN(at) : XT(12 * at);
    svg.replaceChildren(path(`M56 ${Y(0)} H510 M56 ${Y(0)} V${Y(1)}`, INK, 1.2), ...[25, 50, 75, 100].map(k => word(50, Y(k / 100) + 5, k, INK, 'end')));
    if (list) {
      const xs = list.map(e => e.ship).sort((a, b) => a - b), step = xs.map((m, i) => ` H${XT(m).toFixed(1)} V${Y((i + 1) / xs.length).toFixed(1)}`).join('');
      svg.append(path(ropePath(), ROPE, 9, { opacity: .45 }), path(`M56 ${Y(0)}${step} H510`, BLUE, 2.6), ...[0, 60, 120, 180].map(m => word(XT(m), 250, clock(m))));
      svg.setAttribute('aria-label', t('Blue stairs of the ships that were thrown, and the rope behind them.', 'Cầu thang xanh của những con tàu đã tung ra, và sợi dây ở phía sau.'));
    } else {
      svg.append(path(J.people ? stairPath() : ropePath(), ROPE, 5), ...(J.people ? STAIRS.map((_, n) => word(XN(n), 250, n)) : [0, 60, 120, 180].map(m => word(XT(m), 250, clock(m)))));
      svg.append(path(`M58 ${Y(J.u)} H${done ? x : 510}`, RED, 2.4, done ? {} : { 'stroke-dasharray': '7 6' }), path(`M${x} ${Y(done ? J.u : 0) + (done ? 0 : 6)} V${done ? Y(0) : 28}`, done ? RED : BLUE, 2.4), el('circle', { cx: 57, cy: Y(J.u), r: 6, fill: LAMP, stroke: INK, 'stroke-width': 1.6 }));
      svg.setAttribute('aria-label', t(`The height is ${Math.round(100 * J.u)} of 100. Your mark is at ${J.people ? at : clock(12 * at)}.`, `Độ cao là ${Math.round(100 * J.u)} trên 100. Vạch của bạn ở ${J.people ? at : clock(12 * at)}.`));
    }
    slider.max = J.people ? 8 : 15; slider.value = at; slider.disabled = here.disabled = done;
    sliderText.textContent = J.people ? t(`Number of people: ${at}`, `Số người: ${at}`) : t(`The ship comes at ${clock(12 * at)}`, `Tàu đến lúc ${clock(12 * at)}`);
    label.style.display = here.style.display = list ? 'none' : ''; next.style.display = done && !list && job < JOBS.length - 1 ? '' : 'none';
    run.style.display = done && job === JOBS.length - 1 ? '' : 'none'; run.textContent = list ? t('Twenty more', 'Thêm hai mươi lần') : t('Let twenty Sundays run', 'Cho chạy hai mươi Chủ nhật');
  }
  function begin() {
    const J = JOBS[job], h = Math.round(100 * J.u); at = J.people ? 2 : 3; done = false; list = null;
    say.textContent = J.people ? t(`The second throw is for the people, and it gives the height ${h}. How many come?`, `Lần tung thứ hai dành cho số người, và nó cho độ cao ${h}. Có bao nhiêu người đến?`) : t(`The needle stops at ${h}. When does the ship come?`, `Cây kim dừng ở ${h}. Tàu đến lúc nào?`);
    draw();
  }
  function check() {
    const J = JOBS[job];
    if (at === J.at) { done = true; say.textContent = t(...J.yes); }
    else if (at < J.at) say.textContent = J.people ? t('Here the stairs are still lower than the needle. Go on to the right.', 'Ở đây cầu thang còn thấp hơn cây kim. Hãy đi tiếp sang phải.') : t('Here the rope is still lower than the needle. Go on to the right.', 'Ở đây sợi dây còn thấp hơn cây kim. Hãy đi tiếp sang phải.');
    else say.textContent = t('Here it is high enough, but it was high enough before. Look for the first place.', 'Ở đây đủ cao rồi, nhưng trước đó cũng đã đủ cao. Hãy tìm chỗ đầu tiên.');
    draw();
  }
  function twenty() {
    list = list || [];
    for (let i = 0; i < 20; i++) { const s = ship(1 - Math.random()), n = people(1 - Math.random()); list.push({ ship: s, one: s + 60 * trips(n, 2) > GONG, two: s + 60 * trips(n, 4) > GONG }); }
    const N = list.length, one = list.filter(e => e.one).length, two = list.filter(e => e.two).length;
    const xs = list.map(e => e.ship).sort((a, b) => a - b), gap = Math.max(...xs.map((m, i) => Math.max(Math.abs((xs.filter(v => v <= m).length) / N - rope(m)), m > 0 ? Math.abs(i / N - rope(m)) : 0)));
    const far = gap.toFixed(2).replace('.', vi ? ',' : '.');
    say.textContent = t(`Sundays: ${N}. Late with the ferry alone: ${one}. Late with the barge: ${two}. The largest distance between the stairs and the rope is ${far}.`, `Số Chủ nhật: ${N}. Muộn khi chỉ có đò: ${one}. Muộn khi có sà lan: ${two}. Chỗ cầu thang cách sợi dây xa nhất là ${far}.`);
    draw();
  }
  slider.addEventListener('input', () => { at = Number(slider.value); draw(); });
  const here = button(t('Here', 'Ở đây'), check), next = button(t('Next throw', 'Lần tung tiếp theo'), () => { job += 1; begin(); }), run = button('', twenty);
  box.append(svg, say, label, el('div', { class: 'row' }, here, next, run, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
