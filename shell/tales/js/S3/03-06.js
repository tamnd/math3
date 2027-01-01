// The Hundred Tray: the child chooses the steps, says how many stripes will come, and then the eggs lie on the numbers.
Tales.start('hundred-nests', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  const W = vi ? {
    tray: 'Khay một trăm', empty: 'chưa có trứng', eggs: list => `trứng ở các số ${list}`, steps: 'Chọn bước đếm', picks: 'Có mấy vạch?',
    step: { 2: 'Bước 2', 5: 'Bước 5', 10: 'Bước 10', 3: 'Bước 3' }, pick: { 0: 'Không có', 1: 'Một vạch', 2: 'Hai vạch', 5: 'Năm vạch' },
    begin: 'Khay chưa có quả trứng nào. Chú Rufus đếm theo bước mấy? Đếm đến số nào, chú đặt trứng vào ổ số ấy.',
    ask: list => `Chú Rufus sẽ đếm ${list}, cứ thế cho đến hết khay. Có mấy vạch trứng chạy suốt từ hàng trên cùng xuống hàng dưới cùng?`,
    yes: 'Đúng như em nói.', no: 'Lần này khác với em nói.',
    is: { 2: 'Có năm vạch. Đuôi của các số là 2, 4, 6, 8 hoặc 0.', 5: 'Có hai vạch. Đuôi của các số là 5 hoặc 0.', 10: 'Có một vạch. Số nào cũng có đuôi là 0.',
      3: 'Không có vạch nào chạy suốt, trứng nằm chéo cả. Ngay dưới số 3 là số 13, lớn hơn mười đơn vị. Mà đếm 3, 6, 9, 12, 15 thì không gặp 13.' }, next: 'Em chọn bước khác nhé?',
  } : {
    tray: 'The Hundred Tray', empty: 'no eggs', eggs: list => `eggs on the numbers ${list}`, steps: 'Choose the steps', picks: 'How many stripes?',
    step: { 2: 'In twos', 5: 'In fives', 10: 'In tens', 3: 'In threes' }, pick: { 0: 'None', 1: 'One stripe', 2: 'Two stripes', 5: 'Five stripes' },
    begin: 'The tray is empty. In which steps shall Rufus count? On each number that he says, he lays an egg.',
    ask: list => `Rufus will count ${list} and so on, until the tray ends. How many stripes of eggs will go all the way from the top row to the bottom row?`,
    yes: 'It is as you said.', no: 'This time it is not as you said.',
    is: { 2: 'There are five stripes. The numbers end in 2, 4, 6, 8 or 0.', 5: 'There are two stripes. The numbers end in 5 or 0.', 10: 'There is one stripe. All the numbers end in 0.',
      3: 'No stripe goes all the way. The eggs lie aslant. Right below the 3 is the 13, which is ten more. But 13 does not come if you count 3, 6, 9, 12, 15.' }, next: 'Which steps now?',
  };
  const count = { 2: 5, 5: 2, 10: 1, 3: 0 };
  let step = 0, shown = false;
  const svg = el('svg', { viewBox: '0 0 420 420', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const numbers = () => Array.from({ length: Math.floor(100 / step) }, (_, i) => step * (i + 1));

  const draw = () => {
    svg.replaceChildren(el('rect', { x: 2, y: 2, width: 416, height: 416, rx: 10, fill: '#edd2a4', stroke: '#8a6238', 'stroke-width': 3 }));
    for (let n = 1; n <= 100; n++) {
      const x = 30 + 40 * ((n - 1) % 10), y = 30 + 40 * Math.floor((n - 1) / 10), egg = shown && n % step === 0;
      svg.append(el('circle', { cx: x, cy: y, r: 18.5, fill: egg ? '#8a5f33' : '#c99b62', stroke: '#8a6238', 'stroke-width': 1.2 }));
      if (egg) svg.append(el('ellipse', { cx: x, cy: y, rx: 15, ry: 17.5, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 1.4 }));
      const t = el('text', { x, y: y + 5.5, 'font-family': 'Helvetica, Arial, sans-serif', 'font-size': n === 100 ? 14 : 16, 'font-weight': 700, 'text-anchor': 'middle', fill: '#2c2a26' });
      t.textContent = n; svg.append(t);
    }
    svg.setAttribute('aria-label', `${W.tray}: ${shown ? W.eggs(numbers().join(', ')) : W.empty}`);
  };
  const button = (words, f) => el('button', { type: 'button', onclick: f }, words);
  const steps = el('div', { class: 'row', role: 'group', 'aria-label': W.steps }, ...[2, 5, 10, 3].map(n => button(W.step[n], () => choose(n))));
  const picks = el('div', { class: 'row', role: 'group', 'aria-label': W.picks }, ...[0, 1, 2, 5].map(n => button(W.pick[n], () => lay(n))));
  const show = (words, asking, first) => {
    draw(); say.textContent = words;
    steps.hidden = asking; picks.hidden = !asking;
    steps.style.display = asking ? 'none' : ''; picks.style.display = asking ? '' : 'none';
    if (first) first.focus({ preventScroll: true });
  };
  const choose = n => { step = n; shown = false; show(W.ask(numbers().slice(0, 4).join(', ')), true, picks.firstChild); };
  const lay = pick => { shown = true; show([pick === count[step] ? W.yes : W.no, W.is[step], W.next].join(' '), false, steps.children[[2, 5, 10, 3].indexOf(step)]); };
  show(W.begin, false);
  box.append(svg, say, steps, picks);
});
