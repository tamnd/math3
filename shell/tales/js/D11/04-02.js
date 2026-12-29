Tales.start('friendly-rope', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', GREEN = '#4d7c5a';
  const PEOPLE = 'FESCMPHOTL', QUARRELS = 'FC FP FH FL ES EH EO ET SO ST SL CM CP CL MP MO MT PH HL OT'.split(' ');       // as in sums.py
  const NAMES = {
    F: ['the fat man', 'ông béo'], E: ['the elder son', 'cậu con lớn'], S: ['the small son', 'cậu con nhỏ'], C: ['the man with the chips', 'ông khoai rán'], M: ['the sailor', 'anh thủy thủ'],
    P: ['the woman with the plaits', 'cô tết bím'], H: ['the woman with the feather hat', 'bà đội mũ'], O: ['the old lady', 'bà cụ'], T: ['the cup turner', 'ông cụ lật cốc'], L: ['the lizard keeper', 'bà nuôi thằn lằn'],
  };
  // one of the ten: radius of the head, colour of the coat, and shapes [path, fill, stroke, width]
  const FOLK = {
    F: [20, '#5f8f6b', ['M0 8 C-5 4 -11 7 -14 12 C-8 14 -3 13 0 10 C3 13 8 14 14 12 C11 7 5 4 0 8 Z', '#5a4632'], ['M-20 -4 C-18 -9 -16 -12 -14 -14 M20 -4 C18 -9 16 -12 14 -14', 'none', '#5a4632', 4]],
    E: [16, '#b0543a', ['M-16 -2 C-18 -22 14 -24 16 -3 C8 -8 0 -9 -5 -10 C-8 -6 -12 -3 -16 -2 Z', '#8a4a2b']],
    S: [13, '#c2410c', ['M-13 -4 A13 13 0 0 1 13 -4 H21', '#c2410c', INK, 1.6]],
    C: [16, '#8b9096', ['M-17 -6 C-16 -20 14 -20 17 -6 Z M-19 -5 H21', '#5a5f66', INK, 2], ['M10 27 L13 43 H25 L28 27 Z', '#fffdf4', INK, 1.4], ['M14 27 V20 M19 27 V18 M24 27 V21', 'none', '#c79a2b', 3.4]],
    M: [16, '#35506e', ['M-15 -7 H15 L17 -15 C8 -20 -8 -20 -17 -15 Z', '#fff', INK, 1.4], ['M-13 5 C-10 17 10 17 13 5 C6 9 -6 9 -13 5 Z', '#a9873a']],
    P: [15, '#8c5a78', ['M-12 -6 C-22 2 -17 14 -20 26 M12 -6 C22 2 17 14 20 26', 'none', '#7a5230', 6], ['M-15 0 C-16 -20 16 -20 15 0 C10 -7 4 -10 0 -12 C-4 -10 -10 -7 -15 0 Z', '#7a5230']],
    H: [15, '#c79a2b', ['M-9 -9 C-9 -19 9 -19 9 -9 Z M-22 -8 H22', '#7a2f52', '#7a2f52', 4], ['M8 -12 C14 -34 34 -34 36 -22 C28 -26 18 -18 8 -12 Z', '#4f9bb0', INK, 1.1]],
    O: [15, '#6b6aa0', ['M-7 -17 a7 7 0 1 1 14 0 Z M-15 -1 C-16 -19 16 -19 15 -1 C8 -9 -8 -9 -15 -1 Z', '#b9b4a6'], ['M-9 1 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M1 1 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0', 'none', INK, 1.2]],
    T: [16, '#7a5230', ['M-14 -6 C-22 -8 -22 8 -15 8 Z M14 -6 C22 -8 22 8 15 8 Z', '#e9e6de', INK, 1]],
    L: [14, '#3f7a4c', ['M-15 8 C-20 -20 20 -20 15 8 C12 -6 -12 -6 -15 8 Z', '#3f7a4c', INK, 1.4], ['M12 19 C20 11 27 17 24 24 C22 32 28 34 26 40', 'none', '#a8202e', 5]],
  };
  function face(w, x, y, body, cross) {
    const [r, c, ...shapes] = FOLK[w], p = (d, fill, stroke = 'none', width = 1) => el('path', { d, fill, stroke, 'stroke-width': width, 'stroke-linecap': 'round' });
    return el('g', { transform: `translate(${x} ${y})` }, p(`M${-r - 7} ${r + body} V${r + 14} C${-r - 7} ${r - 1} ${r + 7} ${r - 1} ${r + 7} ${r + 14} V${r + body} Z`, c, INK, 1.6), el('circle', { r, fill: '#f0cba8', stroke: INK, 'stroke-width': 1.4 }), ...shapes.map(s => p(...s)),
      el('circle', { cx: -5, cy: 1, r: 1.8, fill: INK }), el('circle', { cx: 5, cy: 1, r: 1.8, fill: INK }), cross ? p('M-9 -5 L-2 -1 M9 -5 L2 -1 M-6 10 q3 -5 6 0 q3 5 6 0', 'none', INK, 2) : 'FM'.includes(w) ? '' : p(`M-4 ${r / 2} q4 3 8 0`, 'none', INK, 1.5));
  }
  const name = w => NAMES[w][vi ? 1 : 0], big = s => s[0].toUpperCase()+s.slice(1), friends = (a, b) => a !== b && !QUARRELS.includes(a+b) && !QUARRELS.includes(b+a);
  const at = w => { const a = PEOPLE.indexOf(w) * Math.PI / 5; return [209 + 152 * Math.sin(a), 178 - 128 * Math.cos(a)]; };
  let rope = [], ring = false, best = 0, least = 0;
  const svg = el('svg', { viewBox: '0 0 418 380', role: 'group', 'aria-label': t('Ten people round a mast', 'Mười người quanh cột buồm') }), say = el('p', { class: 'say', 'aria-live': 'polite' }), record = el('p', { class: 'say' });
  const end = () => rope[rope.length - 1], next = () => [...PEOPLE].filter(w => friends(w, end()) && !rope.includes(w)), back = () => [...rope].filter(w => friends(w, end()) && rope.indexOf(w) < rope.length - 2);
  function draw() {
    const open = rope.length && !ring, on = open ? next() : [], old = open && !on.length ? back() : [];
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 372, rx: 8, fill: '#efe3c6', stroke: '#8a5a2b', 'stroke-width': 3 }), el('circle', { cx: 209, cy: 190, r: 12, fill: '#a97c4b', stroke: INK, 'stroke-width': 2 }));
    if (rope.length > 1) {
      const d = 'M' + rope.map(w => { const [x, y] = at(w); return `${x.toFixed(1)} ${(y + 14).toFixed(1)}`; }).join(' L') + (ring ? ' Z' : '');
      for (const [stroke, w, dash] of [[INK, 9, ''], ['#b98a45', 7, ''], ['#e8d3a0', 2.4, '5 6']]) svg.append(el('path', { d, fill: 'none', stroke, 'stroke-width': w, 'stroke-dasharray': dash, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    }
    for (const w of PEOPLE) {
      const [x, y] = at(w), has = rope.includes(w), mark = on.includes(w) ? GREEN : old.includes(w) ? '#c2410c' : open && w === end() ? INK : '';
      const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'data-w': w, 'aria-label': big(name(w)) + (has ? t(', has the rope', ', đang cầm dây') : '') + (mark === GREEN ? t(', may get it next', ', có thể nhận dây') : '') },
        mark ? el('circle', { cx: x, cy: y + 8, r: 35, fill: 'none', stroke: mark, 'stroke-width': 4, 'stroke-dasharray': mark === INK ? '3 6' : '' }) : '', face(w, x, y, 24, false), el('circle', { cx: x, cy: y + 8, r: 35, fill: 'transparent' }));
      g.addEventListener('click', () => touch(w));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(w); box.querySelector(`[data-w="${w}"]`)?.focus(); } });
      if (ring && !has) g.setAttribute('opacity', .4);
      svg.append(g);
    }
    record.textContent = t(`Fewest people on a rope that was stuck: ${least || 'none yet'}. Largest ring: ${best || 'none yet'}.`, `Dây kẹt với ít người nhất: ${least || 'chưa có'}. Vòng lớn nhất: ${best || 'chưa có'}.`);
  }
  function touch(w) {
    if (ring) { rope = []; ring = false; }
    if (!rope.length) { rope = [w]; say.textContent = t(`${big(name(w))} holds the beginning. Who gets the end?`, `${big(name(w))} cầm đầu dây. Đưa đầu kia cho ai?`); draw(); return; }
    const last = end();
    if (rope.includes(w)) {
      const i = rope.indexOf(w), n = rope.length - i;
      if (w === last) say.textContent = t('That is the one who has the end now.', 'Người này đang cầm đầu dây rồi.');
      else if (!friends(w, last)) say.textContent = t(`${big(name(w))} and ${name(last)} have quarrelled.`, `${big(name(w))} và ${name(last)} đang giận nhau.`);
      else if (n < 3) say.textContent = t('Two people are not a ring.', 'Hai người thì chưa thành vòng.');
      else {
        const wasStuck = !next().length, far = back()[0] === w, over = 10 - n;
        rope = rope.slice(i); ring = true; best = Math.max(best, n);
        say.textContent = n === 10 ? t('A ring of ten, and nobody beside an enemy! Please tell nobody before eleven o\'clock.', 'Vòng mười người, và không ai cạnh người mình giận! Xin đừng nói với ai trước mười một giờ.') : t(`A ring of ${n}. ${over} ${over === 1 ? 'is' : 'are'} left over.`, `Một vòng ${n} người. Còn thừa ${over} người.`);
        if (n < 10 && wasStuck && far) say.textContent += t(' If you take the farthest friend of a rope that is stuck, you always get at least six.', ' Dây đã kẹt mà nối vào người bạn xa nhất thì lúc nào cũng được ít nhất sáu người.');
        else if (n < 6) say.textContent += t(' Was there no friend farther back?', ' Phía sau không còn người bạn nào xa hơn à?');
      }
    } else if (!friends(w, last)) say.textContent = t(`${big(name(last))} does not give it to ${name(w)}. The two have quarrelled.`, `${big(name(last))} không đưa cho ${name(w)}. Hai người đang giận nhau.`);
    else {
      rope.push(w); const k = rope.length;
      if (next().length) say.textContent = t(`${k} people on the rope.`, `Trên dây có ${k} người.`);
      else {
        least = least ? Math.min(least, k) : k;
        say.textContent = t(`Stuck, with ${k} people. All five friends of ${name(w)} hold the rope already. Touch one of them with a red ring, and the rope closes.`, `Kẹt rồi, với ${k} người. Cả năm người bạn của ${name(w)} đều đang cầm dây. Chạm vào một người có vòng đỏ thì dây khép lại.`);
      }
    }
    draw();
  }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  function begin() { rope = []; ring = false; say.textContent = t('Touch the one who shall begin.', 'Hãy chạm vào người cầm đầu dây.'); draw(); }
  box.append(svg, say, record, el('div', { class: 'row' }, button(t('One step back', 'Lùi một bước'), () => { if (ring || rope.length < 2) return begin(); rope.pop(); say.textContent = t(`${big(name(end()))} has the end.`, `${big(name(end()))} đang cầm đầu dây.`); draw(); }), button(t('New rope', 'Dây mới'), begin)));
  begin();
});
