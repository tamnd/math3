Tales.start('heavy-board', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', SAND = '#e3c27a', WOOD = '#b08a5a';
  // r: each bag weighs r times the bag before; rooms: how many keys there are (0 means no last key)
  const JOBS = [
    { r: 1 / 2, best: '1/2', tell: ['Each bag weighs half of the bag before. How heavy is the first?', 'Mỗi túi nặng bằng một nửa túi trước. Túi đầu nặng bao nhiêu?'], end: ['One half. Then a half is left for all the others, and they use it up.', 'Một nửa. Khi ấy còn một nửa cho tất cả các túi sau, và chúng dùng vừa hết.'] },
    { r: 1 / 3, best: '2/3', tell: ['Each bag weighs a third of the bag before.', 'Mỗi túi nặng bằng một phần ba túi trước.'], end: ['Two thirds. The bags fall faster now, so the first one must be heavier.', 'Hai phần ba. Lần này các túi nhẹ đi nhanh hơn, nên túi đầu phải nặng hơn.'] },
    { r: 4 / 5, best: '1/5', tell: ['Each bag weighs four fifths of the bag before. Do you remember the mist on the window?', 'Mỗi túi nặng bằng bốn phần năm túi trước. Bạn còn nhớ lớp hơi nước trên ô cửa không?'], end: ['One fifth. These are the rings on the window, one bag for each night.', 'Một phần năm. Đây chính là các vòng trên ô cửa, mỗi đêm một túi.'] },
    { r: 1, rooms: 4, best: '1/4', tell: ['This is a small hotel with four rooms, and all bags are alike.', 'Đây là một khách sạn nhỏ có bốn phòng, và các túi nặng như nhau.'], end: ['One quarter each. With four rooms the council is right.', 'Mỗi túi một phần tư. Với bốn phòng thì hội đồng nói đúng.'] },
    { r: 1, best: '', tell: ['Now it is the hotel of Bodmur. There is no last key, and all bags are alike.', 'Giờ là khách sạn của Bodmur. Không có chìa cuối cùng, và các túi nặng như nhau.'], end: ['Right. If each bag weighs something, the chain breaks at some key. If each weighs nought, the board weighs nought.', 'Đúng. Nếu mỗi túi có nặng chút gì đó, thì đến một chìa nào đó dây xích sẽ đứt. Nếu mỗi túi nặng bằng không, thì cả tấm bảng nặng bằng không.'] }];
  const SMALL = [['0', 0], ['1/1000', 1 / 1000], ['1/100', 1 / 100]], CHOICES = [['1/6', 1 / 6], ['1/5', 1 / 5], ['1/4', 1 / 4], ['1/3', 1 / 3], ['1/2', 1 / 2], ['2/3', 2 / 3], ['3/4', 3 / 4]];
  let job = 0, first, name, done;
  const svg = el('svg', { viewBox: '0 0 520 256', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s), num = v => { const s = v.toFixed(3).replace(/\.?0+$/, ''); return vi ? s.replace('.', ',') : s; };
  function total() { const { r, rooms } = JOBS[job]; return first === 0 ? 0 : rooms ? first * rooms : r === 1 ? Infinity : first / (1 - r); }
  function draw() {
    const { r, rooms } = JOBS[job], all = total(), heavy = all > 1 + 1e-9, dy = heavy ? 16 : 0; svg.replaceChildren();
    for (let k = 0; k < 4; k += 1) if (!heavy || k !== 2) svg.append(el('ellipse', { cx: 260, cy: 5 + 9 * k, rx: k % 2 ? 4.4 : 2.2, ry: 6.4, fill: 'none', stroke: '#4d5159', 'stroke-width': 2.4 }));
    const g = el('g', { transform: heavy ? `translate(0 ${dy}) rotate(1.6 260 46)` : '' }); svg.append(g);
    g.append(el('rect', { x: 20, y: 34, width: rooms ? 296 : 500, height: 26, fill: WOOD, stroke: INK, 'stroke-width': 1.6 }));
    for (let k = 0; k < (rooms || 8); k += 1) {
      const x = 58 + 66 * k, s = 34 * Math.sqrt((first || 0) * r ** k) / 20;
      g.append(el('text', { x, y: 47, 'text-anchor': 'middle', 'font-size': 11, fill: INK }, `${k + 1}`), el('circle', { cx: x, cy: 53, r: 3, fill: INK }));
      if (s > 0) g.append(el('path', { transform: `translate(${x} 58) scale(${s})`, d: 'M-5 0 C-6 6 -20 14 -19 28 C-18 42 18 42 19 28 C20 14 6 6 5 0 L9 -6 L0 -4 L-9 -6 Z', fill: SAND, stroke: INK, 'stroke-width': 1.4 / Math.max(s, .5) }));
    }
    const part = Math.min(all, 1.12);
    svg.append(el('rect', { x: 40, y: 190, width: 392, height: 26, fill: '#f4f5f7', stroke: INK }), el('rect', { x: 40, y: 190, width: 392 * part, height: 26, fill: heavy ? '#e8a58c' : SAND, stroke: INK }));
    svg.append(el('path', { d: 'M432 178 V228', stroke: RED, 'stroke-width': 3 }), el('text', { x: 432, y: 244, 'text-anchor': 'middle', 'font-size': 14, fill: RED }, '1'));
    const words = first === null ? t('No bag hangs yet.', 'Chưa treo túi nào.') : all === Infinity ? t('Too much on the chain.', 'Quá nặng cho dây xích.') : t(`On the chain: ${num(all)}.`, `Trên dây xích: ${num(all)}.`);
    svg.append(el('text', { x: 40, y: 180, 'font-size': 14, fill: INK }, words));
    svg.setAttribute('aria-label', t(`A board with bags. ${words}`, `Tấm bảng treo túi. ${words}`));
    small.style.display = job === JOBS.length - 1 ? '' : 'none'; next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
    [...small.children, ...normal.children, noneB].forEach(x => { x.disabled = done; });
  }
  function win() { done = true; say.textContent = t(...JOBS[job].end); draw(); }
  function hang(s, v) {
    first = v; name = s; const { best, rooms } = JOBS[job], all = total();
    if (s === best) { win(); return; }
    if (all === Infinity) { const n = Math.round(1 / v) + 1; say.textContent = t(`With ${name} on each key the chain breaks at key ${n}, and there are still as many keys behind it.`, `Mỗi chìa ${name} thì đến chìa số ${n} dây xích đứt, mà phía sau vẫn còn bấy nhiêu chìa.`); }
    else if (all === 0) say.textContent = t('The board holds. But all together weigh nought, and nobody ever gets a bed.', 'Tấm bảng không rơi. Nhưng tất cả gộp lại nặng bằng không, và chẳng ai được giường bao giờ.');
    else if (all > 1) say.textContent = t(`All together would weigh ${num(all)}. The chain bears one.${rooms ? '' : ' Take a lighter first bag.'}`, `Tất cả gộp lại sẽ nặng ${num(all)}. Dây xích chỉ chịu được một.${rooms ? '' : ' Hãy lấy túi đầu nhẹ hơn.'}`);
    else say.textContent = t(`All together weigh only ${num(all)}. The rest stays in the jar, and nobody knows who gets it.`, `Tất cả gộp lại chỉ nặng ${num(all)}. Phần còn lại nằm trong lọ, và không ai biết nó thuộc về ai.`);
    draw();
  }
  function none() {
    if (!JOBS[job].best) { first = null; win(); return; }
    say.textContent = t('It can be done. Hang up a first bag and see how much is on the chain.', 'Làm được đấy. Hãy treo túi đầu lên rồi xem dây xích chịu bao nhiêu.');
  }
  function begin() { first = null; done = false; say.textContent = t(...JOBS[job].tell); draw(); }
  const small = el('span', {}, ...SMALL.map(([s, v]) => button(s, () => hang(s, v)))), normal = el('span', {}, ...CHOICES.map(([s, v]) => button(s, () => hang(s, v))));
  const noneB = button(t('No number is right', 'Không số nào đúng cả'), none), next = button(t('Next rule', 'Quy tắc tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, t('First bag: ', 'Túi đầu: '), small, normal), el('div', { class: 'row' }, noneB, next, button(t('This rule again', 'Làm lại quy tắc này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
