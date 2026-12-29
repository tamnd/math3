Tales.start('how-low', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36';
  const half = k => k ? '1/' + 2 ** k : '1';
  // show(k) is the k-th token from above, or null when the bag has no more; `least` is the smallest one, null when there is none
  const BAGS = [
    { name: T('the natural numbers whose square is greater than 50', 'các số tự nhiên có bình phương lớn hơn 50'), show: k => k < 13 ? String(20 - k) : null, least: '8', why: T('7 times 7 is only 49, and 8 times 8 is 64.', '7 nhân 7 mới được 49, còn 8 nhân 8 được 64.') },
    { name: T('1, and with each number also half of it', 'số 1, và có số nào thì có cả một nửa của nó'), show: half, least: null, next: s => half(Math.log2(Number(s.split('/')[1] || 1)) + 1), why: T('With each number half of it is in the bag, too. This bag has no ground.', 'Có số nào thì một nửa của nó cũng nằm trong túi. Cái túi này không có đáy.') },
    { name: T('the natural numbers whose square is 3', 'các số tự nhiên có bình phương bằng 3'), show: () => null, least: null, why: T('1 times 1 is too little, and 2 times 2 is too much. The bag is empty, and an empty bag has no smallest number.', '1 nhân 1 thì thiếu, 2 nhân 2 thì thừa. Túi rỗng, mà túi rỗng thì không có số nhỏ nhất.') },
    { name: T('all whole numbers, also those below zero', 'mọi số nguyên, kể cả số âm'), show: k => String(4 - k).replace('-', '\u2212'), least: null, next: s => String(Number(s.replace('\u2212', '-')) - 1).replace('-', '\u2212'), why: T('From each whole number one can go down one more.', 'Từ số nguyên nào cũng xuống thêm được một bậc.') },
    { name: T('1, and with each number also half of it, and besides these the number 0', 'số 1, có số nào thì có cả một nửa của nó, và thêm số 0'), show: half, extra: '0', least: '0', next: s => half(Math.log2(Number(s.split('/')[1] || 1)) + 1), why: T('The search from top to bottom never gets to the 0, and still it is there, and nothing in the bag is smaller. For a smallest number it is enough that it is there.', 'Đi tìm từ trên xuống thì không bao giờ gặp số 0. Vậy mà nó vẫn ở đó, và trong túi không có gì nhỏ hơn. Muốn có số nhỏ nhất thì chỉ cần nó nằm trong túi.') },
  ];
  let i = 0, open = 4, note = '', solved = false, wrong = 0;
  const title = el('p', {}), svg = el('svg', { viewBox: '0 0 420 230', role: 'group' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), r1 = el('div', { class: 'row' }), r2 = el('div', { class: 'row' });
  const btn = (name, f, off) => { const b = el('button', { type: 'button', onclick: f }, name); b.disabled = !!off; return b; };
  const bag = () => BAGS[i];
  function seen() { const out = []; for (let k = 0; k < open; k++) { const s = bag().show(k); if (s === null) break; out.push(s); } return out; }
  function draw() {
    const all = seen(), kids = [el('rect', { x: 0, y: 0, width: 420, height: 230, fill: '#fffdf7' }), el('path', { d: 'M20 14 Q6 120 16 206 Q210 232 404 206 Q414 120 400 14 Q210 34 20 14 Z', fill: '#e6d2a8', stroke: INK, 'stroke-width': 2 })];
    const token = (s, x, y) => {
      const g = el('g', { tabindex: solved ? '-1' : '0', role: 'button', 'aria-label': T(`${s} is the smallest`, `${s} là số nhỏ nhất`) }), best = solved && s === bag().least;
      const t = el('text', { x, y: y + 6, 'font-size': s.length > 5 ? 13 : s.length > 4 ? 15 : 19, 'text-anchor': 'middle', fill: INK }); t.textContent = s;
      g.append(el('circle', { cx: x, cy: y, r: 24, fill: best ? '#ffd36b' : '#fff', stroke: best ? '#c2410c' : INK, 'stroke-width': best ? 4 : 1.8 }), t);
      g.style.cursor = 'pointer';
      const f = () => { if (!solved) point(s); };
      g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
      kids.push(g);
    };
    all.forEach((s, k) => token(s, 52 + (k % 6) * 58, 52 + Math.floor(k / 6) * 56));
    if (bag().extra) token(bag().extra, 366, 180);
    if (!all.length && !bag().extra && open > 4) { const t = el('text', { x: 210, y: 120, 'font-size': 18, 'text-anchor': 'middle', fill: '#6d6a62' }); t.textContent = T('nothing comes out', 'chẳng có gì trong đó'); kids.push(t); }
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', T('The bag. These numbers can be seen: ', 'Cái túi. Nhìn thấy các số: ') + ([...all, ...(bag().extra ? [bag().extra] : [])].join(', ') || T('none', 'không có số nào')));
    title.replaceChildren(el('strong', {}, T(`Bag ${i + 1} of ${BAGS.length}: `, `Túi ${i + 1} trên ${BAGS.length}: `)), bag().name + '.');
    const more = bag().show(open) !== null;
    r1.replaceChildren(btn(T('Look further down', 'Tìm xuống nữa'), () => {
      const was = seen().length; open = Math.min(open + 4, 16);
      if (seen().length === was) note = bag().show(0) === null ? T('You reach in up to the elbow. Nothing comes out.', 'Bạn thò tay vào đến khuỷu. Chẳng có gì trong đó.') : T('No further number comes out.', 'Không còn số nào nữa.');
      else note = open === 16 && more ? T('The table is full, and the bag is not empty yet. You can stop looking now and think.', 'Bàn đã đầy mà túi chưa hết. Thôi đừng tìm nữa, hãy nghĩ xem.') : '';
      draw();
    }, solved || open >= 16), btn(T('There is no smallest one', 'Không có số nhỏ nhất'), none, solved));
    r2.replaceChildren(...(solved ? [btn(i + 1 < BAGS.length ? T('Next bag', 'Túi tiếp theo') : T('Begin again', 'Làm lại'), () => { if (i + 1 < BAGS.length) i++; else { i = 0; wrong = 0; } open = 4; note = ''; solved = false; draw(); })] : []));
    say.textContent = note || T('Tap the smallest number, look further down, or say that there is none.', 'Hãy chạm vào số nhỏ nhất, tìm xuống nữa, hoặc nói là không có.');
  }
  function win() {
    solved = true; note = T('Right. ', 'Đúng rồi. ') + bag().why;
    if (i === BAGS.length - 1) note += ' ' + T(`That was the last bag. Wrong answers: ${wrong}. Three bags had no smallest number. Of those, only the empty one was a bag of natural numbers.`, `Đó là túi cuối cùng. Số lần trả lời sai: ${wrong}. Có ba túi không có số nhỏ nhất. Trong ba túi ấy, chỉ cái túi rỗng là túi các số tự nhiên.`);
    draw();
  }
  function point(s) {
    if (s === bag().least) return win();
    wrong++;
    const all = seen(), k = all.indexOf(s), low = k + 1 < all.length ? all[k + 1] : bag().next ? bag().next(s) : bag().show(k + 1);
    note = T(`No, ${low} is in the bag, too, and it is smaller than ${s}.`, `Không phải, trong túi còn có ${low}, nhỏ hơn ${s}.`);
    draw();
  }
  function none() {
    if (bag().least === null) return win();
    wrong++;
    note = bag().extra ? T('There is one. Look at the whole bag, and not only at the way down.', 'Có đấy. Hãy nhìn cả cái túi, đừng chỉ nhìn đường đi xuống.') : T('There is one. These are natural numbers, and the bag is not empty. Look further down.', 'Có đấy. Đây là các số tự nhiên, mà túi thì không rỗng. Hãy tìm xuống nữa.');
    draw();
  }
  box.append(title, svg, say, r1, r2);
  draw();
});
