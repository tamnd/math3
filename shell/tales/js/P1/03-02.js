Tales.start('covered-roll', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', VIOLET = '#7c3aed', LIGHT = '#c9b7ee';
  const CARDS = [0, 1, 1, 1, 2, 2, 2, 3], NEED = 5, ORDER = ['two', 'one', 'cat', 'noon'];
  const make = { one: (x, y) => 2 * x, two: (x, y) => x + y, cat: () => 3, noon: x => x };
  const why = { one: ['One ticket always gives an even number of bowls.', 'Một vé thì số bát lúc nào cũng chẵn.'], cat: ['Guests and cat always make three.', 'Khách và mèo thì lúc nào cũng thành ba.'] };
  let job = 0, days, done;
  const svg = el('svg', { viewBox: '0 0 520 200', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const list = () => days.join(', '), fits = { one: () => days.every(d => d % 2 === 0), cat: () => days.every(d => d === 3), two: () => true };
  function draw() {
    svg.replaceChildren(el('path', { d: 'M20 170 H500', stroke: INK, 'stroke-width': 2 }));
    const count = Array(7).fill(0);
    days.forEach(d => { count[d] += 1; });
    const high = Math.max(8, ...count), step = 150 / high;
    count.forEach((n, k) => {
      svg.append(el('text', { x: 50 + 70 * k, y: 190, 'text-anchor': 'middle', 'font-size': 16, fill: INK }, String(k)));
      for (let i = 0; i < n; i += 1) svg.append(el('ellipse', { cx: 50 + 70 * k, cy: 170 - step * (i + .5), rx: 18, ry: step * .42, fill: LIGHT, stroke: VIOLET, 'stroke-width': 1.4 }));
      if (n) svg.append(el('text', { x: 76 + 70 * k, y: 164, 'text-anchor': 'middle', 'font-size': 13, fill: RED }, String(n)));
    });
    svg.setAttribute('aria-label', days.length ? t(`Days so far: ${list()}.`, `Các ngày đã qua: ${list()}.`) : t('No day yet.', 'Chưa có ngày nào.'));
    [one, two, cat, nobody, day, five].forEach(b => { b.disabled = done; });
    next.style.display = done && job < ORDER.length - 1 ? '' : 'none';
  }
  function pull(n) {
    for (let i = 0; i < n; i += 1) { const [x, y] = [0, 1].map(() => CARDS[Math.floor(8 * Math.random())]); days.push(make[ORDER[job]](x, y)); }
    say.textContent = ORDER[job] === 'noon' ? t(`At noon: ${list()}.`, `Buổi trưa: ${list()}.`) : t(`Bowls in the whole day: ${list()}.`, `Số bát cả ngày: ${list()}.`); draw();
  }
  function guess(g) {
    const real = ORDER[job], n = days.length;
    if (!n) { say.textContent = t('Listen to a day first.', 'Hãy nghe thử một ngày đã.'); return; }
    if (real === 'noon') {
      if (g !== 'none') say.textContent = t('How do you know? You hear only the noon. The noon has the same table in all three ways.', 'Sao bạn biết? Bạn chỉ nghe thấy buổi trưa. Mà cả ba cách thì buổi trưa đều có cùng một bảng.');
      else { done = true; say.textContent = t('Right. A hundred days would not help you. One row of numbers does not show what it has to do with another one.', 'Đúng. Nghe thêm một trăm ngày cũng vậy thôi. Một dãy số không cho biết nó liên quan thế nào đến dãy số khác.'); }
    } else if (g === 'none') say.textContent = t('One can find it out here. Listen to a few more days.', 'Ở đây thì tìm ra được. Hãy nghe thêm vài ngày.');
    else if (g !== 'two' && !fits[g]()) say.textContent = `${t(...why[g])} ${t(`But you have heard: ${list()}.`, `Nhưng bạn đã nghe thấy: ${list()}.`)}`;
    else if (g === 'two' && real !== 'two') say.textContent = n < NEED ? t('That could be. Listen to some more days.', 'Có thể lắm. Hãy nghe thêm vài ngày nữa.') : real === 'one' ? t(`Possible, but strange. ${n} days, and each number is even. With two tickets that happens one time in ${2 ** n}.`, `Cũng có thể, nhưng lạ quá. ${n} ngày mà số nào cũng chẵn. Với hai vé thì chuyện đó ${2 ** n} lần mới có một.`) : t(`Possible, but strange. ${n} days, and it was always three. With two tickets a three comes on 5 days of 16.`, `Cũng có thể, nhưng lạ quá. ${n} ngày mà lúc nào cũng ba. Với hai vé thì 16 ngày mới có 5 ngày ra ba.`);
    else if (g !== real) say.textContent = t('Nothing speaks against it so far. But listen to some more days.', 'Đến giờ chưa có gì chống lại điều đó. Nhưng hãy nghe thêm vài ngày nữa.');
    else if (g === 'two' && (fits.one() || fits.cat())) say.textContent = t('It could be. But so far another way fits as well. Listen to some more days.', 'Có thể lắm. Nhưng đến giờ còn một cách khác cũng khớp. Hãy nghe thêm vài ngày nữa.');
    else if (g !== 'two' && n < NEED) say.textContent = t('It could be. But two tickets can do that too. Listen to five days at least.', 'Có thể lắm. Nhưng hai vé cũng làm được như thế. Hãy nghe ít nhất năm ngày.');
    else { done = true; say.textContent = g === 'two' ? t(`Right, and you can be quite sure. ${list()}: neither one ticket nor the cat can do that.`, `Đúng, và bạn có thể chắc hẳn. ${list()}: một vé hay con mèo đều không làm được như thế.`) : g === 'one' ? t(`Right. ${n} even numbers. With two tickets that happens only one time in ${2 ** n}.`, `Đúng. ${n} số chẵn liền. Với hai vé thì ${2 ** n} lần mới có một lần như thế.`) : t('Right. It was always three. The cat does not draw, it looks at the stools.', 'Đúng. Lúc nào cũng ba. Con mèo không rút vé, nó nhìn ghế.'); }
    draw();
  }
  function begin() {
    days = []; done = false;
    say.textContent = ORDER[job] === 'noon' ? t('The last round. Now you hear only how many guests there were at noon. Listen, and decide.', 'Vòng cuối. Giờ bạn chỉ nghe được buổi trưa có bao nhiêu khách. Hãy nghe rồi quyết định.') : t(`Round ${job + 1}. Behind the cloth somebody practises whole days. You hear the bowls of noon and evening together.`, `Vòng ${job + 1}. Sau tấm vải có người đang tập dượt cả ngày. Bạn nghe được số bát của trưa và chiều cộng lại.`); draw();
  }
  const day = button(t('One day', 'Một ngày'), () => pull(1)), five = button(t('Five days', 'Năm ngày'), () => pull(5));
  const one = button(t('One ticket for both', 'Một vé cho cả hai'), () => guess('one')), two = button(t('Two tickets', 'Hai vé'), () => guess('two')), cat = button(t('Guests and cat', 'Khách và mèo'), () => guess('cat')), nobody = button(t('Nobody can know', 'Không ai biết được'), () => guess('none'));
  const next = button(t('Next round', 'Vòng tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, day, five), el('div', { class: 'row' }, one, two, cat, nobody), el('div', { class: 'row' }, next, button(t('This round again', 'Làm lại vòng này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
