Tales.start('half-heaps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', SHELL = '#5d6b8a', RED = '#c2410c';
  const WHO = [
    { part: 2, ask: ['The baker comes one time in two. Pour half of a bowl one bowl to the right.', 'Bác thợ bánh hai lần thì đến một lần. Hãy trút một nửa số vỏ trong bát sang bát bên phải.'], end: ['32 and 32. Next, please.', '32 và 32. Mời người tiếp theo.'] },
    { part: 2, ask: ['Corlod comes one time in two, and she does not care about the baker. With which bowl do you begin?', 'Bà Corlod hai lần thì đến một lần, bà chẳng để ý đến bác thợ bánh. Bạn bắt đầu từ bát nào?'], end: ['16, 32, 16. Each shell has counted Corlod at most once.', '16, 32, 16. Mỗi vỏ sò chỉ đếm bà Corlod nhiều nhất một lần.'] },
    { part: 4, ask: ['The postman comes only one time in four. So only a quarter of each bowl goes to the right.', 'Ông đưa thư bốn lần mới đến một lần. Vậy mỗi bát chỉ trút một phần tư sang phải.'], end: ['12, 28, 20, 4. The row is no longer the same from both ends.', '12, 28, 20, 4. Giờ nhìn từ hai đầu dãy số không còn giống nhau nữa.'] },
    { part: 1, ask: ['The last one is Alice, and she comes for certain. So the whole bowl goes to the right. What will the row look like?', 'Người cuối cùng là Alice, cô chắc chắn đến. Vậy cả bát trút hết sang phải. Dãy số sẽ trông thế nào?'], end: ['0, 12, 28, 20, 4. The same row, one bowl further. Who comes for certain does not change the heap, but only pushes it.', '0, 12, 28, 20, 4. Vẫn dãy số ấy, dịch đi một bát. Người chắc chắn đến không làm dãy số đổi hình, chỉ đẩy nó đi thôi.'] }];
  let who = 0, heap = [64, 0, 0, 0, 0], before = [...heap], done = [], over = false;
  const svg = el('svg', { viewBox: '0 0 520 210', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const word = (x, y, s, c = INK) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': 17, fill: c }, String(s));
  function draw() {
    svg.replaceChildren(el('path', { d: 'M10 178 H510', stroke: INK, 'stroke-width': 2 }));
    heap.forEach((n, k) => {
      const x = 60 + 100 * k, h = 1.9 * n, c = done.includes(k) ? RED : INK;
      if (n) svg.append(el('rect', { x: x - 24, y: 158 - h, width: 48, height: h, fill: SHELL, stroke: INK, 'stroke-width': 1.4 }));
      svg.append(el('path', { d: `M${x - 34} 156 C${x - 28} 182 ${x + 28} 182 ${x + 34} 156 Z`, fill: '#fff', stroke: INK, 'stroke-width': 2 }), word(x, 150 - h, n), word(x, 200, done.includes(k) ? `${k} ✓` : k, c));
    });
    svg.setAttribute('aria-label', t(`The bowls 0 to 4 hold ${heap.join(', ')} shells.`, `Các bát từ 0 đến 4 có ${heap.join(', ')} vỏ sò.`));
    bowls.forEach((b, k) => { b.disabled = over || k > who || done.includes(k); });
    next.style.display = over && who < WHO.length - 1 ? '' : 'none';
  }
  function pour(k) {
    if (done.includes(k - 1)) {
      say.textContent = t(`Stop! In bowl ${k} there are shells that came from bowl ${k - 1} just now. They have counted this person already, and they would count the same person twice. Everything goes back.`, `Dừng lại! Trong bát ${k} có những vỏ vừa từ bát ${k - 1} sang. Chúng đã đếm người này rồi, trút nữa là đếm một người hai lần. Tất cả trở về chỗ cũ.`);
      heap = [...before]; done = []; draw(); return;
    }
    const n = heap[k] / WHO[who].part; heap[k] -= n; heap[k + 1] += n; done.push(k);
    if (done.length === who + 1) { over = true; say.textContent = t(...WHO[who].end); }
    else say.textContent = t(`${n} shells go from bowl ${k} to bowl ${k + 1}.`, `${n} vỏ sò đi từ bát ${k} sang bát ${k + 1}.`);
    draw();
  }
  function begin() { before = [...heap]; done = []; over = false; say.textContent = t(...WHO[who].ask); draw(); }
  const bowls = [0, 1, 2, 3].map(k => button(t(`Bowl ${k}`, `Bát ${k}`), () => pour(k)));
  const next = button(t('Next person', 'Người tiếp theo'), () => { who += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, ...bowls), el('div', { class: 'row' }, next, button(t('This person again', 'Làm lại người này'), () => { heap = [...before]; begin(); }), button(t('Start again', 'Chơi lại từ đầu'), () => { who = 0; heap = [64, 0, 0, 0, 0]; begin(); })));
  begin();
});
