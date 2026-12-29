Tales.start('loose-hook', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', BLUE = '#1d4ed8';
  const K = 33, HX = 62, RX = 262, Y = 118, num = v => Tales.num(v, 2);
  const rad = d => d * Math.PI / 180, hook = d => [Math.cos(rad(d)), Math.sin(rad(d))], rope = ([x, y]) => [x + 2 * y, 2 * x + y], size = d => Math.hypot(...rope(hook(d)));
  // the four jobs of sums.py. The angle is counted from along (0, three o'clock) to down (90, six o'clock)
  const JOBS = [
    { from: 0, good: d => size(d) > 2.995, best: 45,
      tell: ['Job 1. The rope is new. Find the direction in which it has to hold the most.', 'Việc 1. Dây còn mới. Hãy tìm hướng mà nó phải chịu nhiều nhất.'],
      end: ['3.00. As much along as down, 0.71 each. With a hundred kilos that is three hundred.', '3,00. Ngang bằng dọc, mỗi bên 0,71. Với một trăm ki-lô-gam thì thành ba trăm.'] },
    { from: 90, good: d => size(d) < 1.005, best: 135,
      tell: ['Job 2. Now find the direction in which the box is as good as asleep: the rope feels least.', 'Việc 2. Giờ hãy tìm hướng mà cái hộp gần như ngủ: dây chịu ít nhất.'],
      end: ['1.00. As much along as down, but this time they work against each other. This is where the egg is thin.', '1,00. Ngang cũng bằng dọc, nhưng lần này chúng chống lại nhau. Đây là chỗ quả trứng hẹp nhất.'] },
    { from: 90, good: d => d === 80 || d === 10 || d === 190 || d === 260,
      tell: ['Job 3. The rope for 250 hangs there, and a hundred kilos hang straight down. Turn degree by degree. Stop at the first one at which the rope tears.', 'Việc 3. Đang mắc sợi dây chịu 250, và một trăm ki-lô-gam treo thẳng xuống. Hãy xoay từng độ một. Dừng lại ở độ đầu tiên làm dây đứt.'],
      end: ['Crack. Ten degrees beside straight down are enough.', 'Phựt. Chỉ cần lệch mười độ so với phương thẳng đứng.'] },
    { from: 45, good: () => false, never: true,
      tell: ['Job 4. Edmund would like to sell the rope for 320. Find him a direction with 3.16.', 'Việc 4. Edmund muốn bán sợi dây chịu 320. Hãy tìm cho ông một hướng có 3,16.'],
      end: ['Right. Nine times the square, minus something that is never below nought: more than 3 is not in there. You know that for all directions, and you have tried only a few.', 'Đúng rồi. Chín lần bình phương, trừ đi một thứ không bao giờ âm: không thể có hơn 3. Bạn biết điều đó cho mọi hướng, mà bạn mới thử có vài hướng.'] }];
  let job = 0, d = 0, won, seen;
  const svg = el('svg', { viewBox: '0 0 380 236', role: 'img', 'aria-label': t('The pull at the hook on a circle, and the pull at the rope beside it', 'Lực kéo ở móc nằm trên một vòng tròn, bên cạnh là lực kéo ở dây') });
  const facts = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const pin = (x, y, p, c, w) => {
    const a = Math.atan2(p[1], p[0]), bx = x + p[0] * K, by = y + p[1] * K, q = s => `${bx - 13 * Math.cos(a + s)} ${by - 13 * Math.sin(a + s)}`;
    svg.append(el('line', { x1: x, y1: y, x2: bx - 9 * Math.cos(a), y2: by - 9 * Math.sin(a), stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }), el('path', { d: `M${bx} ${by} L${q(0.45)} L${q(-0.45)} Z`, fill: c }));
  };
  const word = (x, y, s, c) => svg.append(el('text', { x, y, fill: c, 'font-size': 15, 'font-weight': 'bold', 'text-anchor': 'middle' }, s));
  const load = () => Math.round(size(d) * 100), torn = () => job === 2 && load() > 250;
  function draw() {
    svg.replaceChildren(el('circle', { cx: HX, cy: Y, r: K, fill: '#dcebdf', stroke: GREEN, 'stroke-width': 2.5 }));
    if (job === 2 || job === 3) svg.append(el('circle', { cx: RX, cy: Y, r: K * (job === 2 ? 2.5 : 3.16), fill: 'none', stroke: RED, 'stroke-width': 2.4, 'stroke-dasharray': '8 6' }));
    // the dots stay: whoever goes once around has drawn the egg
    seen.forEach(a => { const p = rope(hook(a)); svg.append(el('circle', { cx: RX + p[0] * K, cy: Y + p[1] * K, r: 2.6, fill: BLUE })); });
    pin(HX, Y, hook(d), GREEN, 5); pin(RX, Y, rope(hook(d)), torn() ? RED : BLUE, 6);
    word(HX, 20, t('at the hook: 1', 'ở móc: 1'), GREEN); word(RX, 14, t(`at the rope: ${num(size(d))}`, `ở dây: ${num(size(d))}`), torn() ? RED : BLUE);
    const [x, y] = hook(d);
    facts.textContent = t(`Hook: ${num(x)} along, ${num(y)} down. Rope: ${num(rope([x, y])[0])} along, ${num(rope([x, y])[1])} down. A hundred kilos make ${load()}.`, `Móc: ${num(x)} ngang, ${num(y)} dọc. Dây: ${num(rope([x, y])[0])} ngang, ${num(rope([x, y])[1])} dọc. Một trăm ki-lô-gam thành ${load()}.`);
    turn.value = d; turn.disabled = won; test.style.display = never.style.display = won ? 'none' : ''; next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
  }
  const button = (s, f, name) => el('button', { type: 'button', onclick: f, 'aria-label': name || s }, s);
  const set = v => { if (won) return; const goal = (v + 360) % 360, way = Math.abs(goal - d) > 180 ? 1 : Math.abs(goal - d); for (let i = 0; i <= way; i += 1) { const a = way ? Math.round(d + (goal - d) * i / way) : goal; if (a % 5 === 0) seen.add((a + 360) % 360); } d = goal; draw(); };
  const turn = el('input', { type: 'range', name: 'direction', min: 0, max: 359, step: 1, value: 0, 'aria-label': t('Direction of the pull at the hook', 'Hướng kéo ở móc'), oninput: () => set(Number(turn.value)) });
  const test = button(t('This direction', 'Hướng này'), () => {
    const j = JOBS[job], s = size(d);
    won = j.good(d);
    if (won && j.best) d = Math.abs(d - j.best) < 9 ? j.best : j.best + 180;
    if (won) say.textContent = j.end[vi ? 1 : 0];
    else if (job === 0) say.textContent = s > 2.95 ? t(`${num(s)}. Close, and there is still a little more.`, `${num(s)}. Gần rồi, nhưng vẫn còn hơn được một chút.`) : t(`${num(s)}. Another direction pulls harder.`, `${num(s)}. Có hướng khác còn kéo mạnh hơn.`);
    else if (job === 1) say.textContent = t(`${num(s)}. Another direction is gentler.`, `${num(s)}. Có hướng khác còn nhẹ hơn.`);
    else if (job === 2) say.textContent = torn() ? t(`At ${load()} it is torn, but it tore before that. Go back.`, `Đến ${load()} thì đứt rồi, nhưng nó đã đứt từ trước đó. Hãy quay lại.`) : t(`${load()}. It still holds.`, `${load()}. Dây vẫn chịu được.`);
    else say.textContent = t(`${num(s)}. The red circle is farther out.`, `${num(s)}. Vòng tròn đỏ còn ở phía ngoài.`);
    draw();
  });
  const never = button(t('There is no such direction', 'Không có hướng nào như thế'), () => {
    if (JOBS[job].never) { won = true; say.textContent = JOBS[job].end[vi ? 1 : 0]; } else say.textContent = t('There is one. Go on turning.', 'Có đấy. Bạn xoay tiếp đi.');
    draw();
  });
  function begin() { won = false; d = JOBS[job].from; seen = job ? seen : new Set(); say.textContent = JOBS[job].tell[vi ? 1 : 0]; draw(); }
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, facts, say,
    el('div', { class: 'row' }, button('−', () => set(d - 1), t('one degree back', 'lùi một độ')), turn, button('+', () => set(d + 1), t('one degree on', 'tiến một độ'))),
    el('div', { class: 'row' }, test, never, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
