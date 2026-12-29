Tales.start('sixty-cups', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', TEA = '#f5cf5b', COFFEE = '#8a5a3b';
  // the four rules of the porter; the answers are checked in sums.py: tea has the chance 1/3, 1/2, 3/8 and 0
  const JOBS = [
    { tea: n => n % 2 === 0, best: 'coffee',
      tell: ['The porter wants tea if the first head comes at an even throw. Else he wants coffee. One pot for sixty mornings. Which one?', 'Người khuân vác uống trà nếu mặt ngửa đầu tiên ra ở lần ném chẵn. Còn lại thì uống cà phê. Một ấm cho sáu mươi buổi sáng. Bạn chọn gì?'],
      good: ['Coffee has two thirds: each odd piece of the strip is twice as long as the even piece after it.', 'Cà phê có hai phần ba: mỗi mảnh lẻ của dải giấy dài gấp đôi mảnh chẵn liền sau.'],
      bad: ['Tea has only a third. Lay the even pieces of the strip under the odd ones.', 'Trà chỉ có một phần ba. Hãy đặt các mảnh chẵn xuống dưới các mảnh lẻ mà xem.'] },
    { tea: n => n === 1, best: 'same',
      tell: ['Today he has changed his mind. Tea if the very first throw is a head. Coffee for all the other numbers, and there are endlessly many of them.', 'Hôm nay ông đổi ý. Nếu ngay lần ném đầu đã ngửa thì uống trà. Mọi số còn lại thì uống cà phê, mà số còn lại thì nhiều vô tận.'],
      good: ['Right. One line has a half, and all the others together have the other half.', 'Đúng. Một dòng chiếm một nửa, và tất cả các dòng kia gộp lại chiếm nửa còn lại.'],
      bad: ['This is not wrong, but it is no better than the other pot. The first line has a half, and all the others together have a half.', 'Chọn thế không sai, nhưng cũng chẳng hơn ấm kia. Dòng đầu chiếm một nửa, mọi dòng còn lại gộp lại cũng một nửa.'] },
    { tea: n => n === 2 || n === 3, best: 'coffee',
      tell: ['Tea if it is throw 2 or throw 3. Coffee for the first throw and for everything after the third.', 'Uống trà nếu là lần 2 hoặc lần 3. Uống cà phê nếu là lần đầu hoặc bất cứ lần nào sau lần 3.'],
      good: ['Yes. Tea has a quarter and an eighth, and that is three eighths. Coffee has five.', 'Phải. Trà có một phần tư cộng một phần tám, tức ba phần tám. Cà phê có năm phần tám.'],
      bad: ['Add the pieces 2 and 3: a quarter and an eighth. That is less than a half.', 'Cộng mảnh 2 và mảnh 3: một phần tư với một phần tám. Chưa đến một nửa.'] },
    { tea: () => false, best: 'coffee',
      tell: ['Tea if the coin never shows a head at all. Coffee in all other cases.', 'Uống trà nếu đồng xu không bao giờ ra ngửa. Mọi trường hợp khác thì uống cà phê.'],
      good: ['Right. Never has the weight nought. The cook says that she did not call it impossible.', 'Đúng. Không bao giờ thì có trọng lượng bằng không. Bà đầu bếp nhắc rằng bà không hề nói là không thể.'],
      bad: ['The weight of never is smaller than each piece of the strip. It is nought. The tea is still waiting.', 'Trọng lượng của "không bao giờ" nhỏ hơn mọi mảnh của dải giấy. Nó bằng không. Ấm trà vẫn đang đợi.'] }];
  const M = 60;
  let job = 0, count, days, pot, timer;
  const svg = el('svg', { viewBox: '0 0 418 250', role: 'img', 'aria-label': t('Sixty mornings, sorted by the throw with the first head', 'Sáu mươi buổi sáng, xếp theo lần ném ra mặt ngửa đầu tiên') });
  const bars = el('g', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  svg.append(el('line', { x1: 14, x2: 404, y1: 214, y2: 214, stroke: INK, 'stroke-width': 2 }), bars);
  function draw() {
    const { tea } = JOBS[job], kids = [];
    count.forEach((c, i) => {
      const n = i + 1, x = 22 + i * 48;
      for (let k = 0; k < c; k += 1) kids.push(el('rect', { x: x + (k % 3) * 12, y: 202 - Math.floor(k / 3) * 13, width: 10, height: 11, rx: 2, fill: tea(n) ? TEA : COFFEE, stroke: INK, 'stroke-width': .8 }));
      const label = el('text', { x: x + 17, y: 235, 'text-anchor': 'middle', 'font-size': 16, fill: INK }); label.textContent = n < 8 ? n : '8+'; kids.push(label);
    });
    bars.replaceChildren(...kids);
    [teaB, coffeeB, sameB].forEach(b => { b.style.display = pot ? 'none' : ''; });
    next.style.display = days === M && job < JOBS.length - 1 ? '' : 'none';
  }
  function finish() {
    const { best, good, bad, tea } = JOBS[job], teas = seen.filter(tea).length, cups = pot === 'tea' ? teas : M - teas;
    const result = pot === 'same' ? t(`Tea on ${teas} mornings, coffee on ${M - teas}.`, `Trà ${teas} buổi, cà phê ${M - teas} buổi.`) : t(`${cups} of ${M} cups were right.`, `${cups} trên ${M} tách là đúng ý.`);
    const luck = pot === best && pot !== 'same' && cups * 2 < M ? t(' You had bad luck. The reason was good all the same.', ' Bạn không may. Nhưng lý do của bạn vẫn đúng.') : pot !== best && best !== 'same' && pot !== 'same' && cups * 2 > M ? t(' You had good luck today.', ' Hôm nay bạn gặp may.') : '';
    say.textContent = `${result}${luck} ${t(...(pot === best ? good : bad))}`;
    draw();
  }
  let seen = [];
  function morning() {
    let n = 1; while (Math.random() < .5) n += 1;
    seen.push(n); count[Math.min(n, 8) - 1] += 1; days += 1;
  }
  function brew(p) {
    if (pot) return;
    pot = p; say.textContent = t('The coin is in the air.', 'Đồng xu đang bay.'); draw();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { while (days < M) morning(); finish(); return; }
    timer = setInterval(() => { morning(); if (days === M) { clearInterval(timer); finish(); } else draw(); }, 35);
  }
  function begin() { clearInterval(timer); count = Array(8).fill(0); seen = []; days = 0; pot = null; say.textContent = t(...JOBS[job].tell); draw(); }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const teaB = button(t('Tea', 'Trà'), () => brew('tea')), coffeeB = button(t('Coffee', 'Cà phê'), () => brew('coffee')), sameB = button(t('It is the same', 'Như nhau cả'), () => brew('same'));
  const next = button(t('Next rule', 'Quy định tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, teaB, coffeeB, sameB, next, button(t('These mornings again', 'Làm lại sáu mươi buổi này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
