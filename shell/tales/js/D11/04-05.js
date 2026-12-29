Tales.start('turn-bench', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', GREEN = '#4d7c5a', RED = '#c2410c';
  const QUARRELS = 'FC FP FH FL ES EH EO ET SO ST SL CM CP CL MP MO MT PH HL OT'.split(' ');       // as in sums.py
  const BENCHES = [['EMSPOFTCHL', t('ten o\'clock', 'lúc mười giờ')], ['FESCMPHOTL', t('six o\'clock', 'lúc sáu giờ')], ['', t('nobody knows when', 'chẳng biết lúc nào')]];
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
  const name = w => NAMES[w][vi ? 1 : 0], big = s => s[0].toUpperCase()+s.slice(1), enemies = (a, b) => QUARRELS.includes(a+b) || QUARRELS.includes(b+a);
  const at = i => { const a = i * Math.PI / 5; return [209 + 150 * Math.sin(a), 186 - 128 * Math.cos(a)]; }, seat = a => `${(209 + 150 * Math.sin(a)).toFixed(1)} ${(200 - 128 * Math.cos(a)).toFixed(1)}`;
  let which = 0, order = [], old = [], first = -1, part = [], fresh = [];
  const svg = el('svg', { viewBox: '0 0 418 380', role: 'group', 'aria-label': t('Ten people on a round bench', 'Mười người trên băng ghế tròn') }), say = el('p', { class: 'say', 'aria-live': 'polite' }), record = el('p', { class: 'say' }), table = el('p', { class: 'say' });
  const next = i => (i + 1) % 10, bad = i => enemies(order[i], order[next(i)]), count = () => order.filter((w, i) => bad(i)).length;
  const p = (d, fill, stroke = 'none', width = 1, more = {}) => el('path', { d, fill, stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...more });
  function draw(message) {
    if (message) say.textContent = message;
    const n = count(), k = old.length;
    record.textContent = t(`Quarrels: ${n}. Turns: ${k}.`, `Số đôi giận nhau: ${n}. Số lần quay: ${k}.`);
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 372, rx: 8, fill: '#efe3c6', stroke: '#8a5a2b', 'stroke-width': 3 }), ...[['#8a5a2b', 30], ['#c99a5b', 24]].map(([stroke, w]) => el('ellipse', { cx: 209, cy: 200, rx: 150, ry: 128, fill: 'none', stroke, 'stroke-width': w })));
    if (part.length) { const a = part[0] * 36 - 12, s = []; for (let v = a; v <= a + 24 + 36 * (part.length - 1); v += 4) s.push(seat(v * Math.PI / 180)); svg.append(p('M' + s.join(' L'), 'none', RED, 24, { opacity: .7 })); }
    svg.append(el('circle', { cx: 209, cy: 200, r: 13, fill: '#a97c4b', stroke: INK, 'stroke-width': 2 }));
    order.forEach((w, i) => {
      const [x, y] = at(i), pick = i === first;
      const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'data-i': i, 'aria-label': big(name(w)) + (pick ? t(', first of the part', ', đầu đoạn') : '') + (bad(i) ? t(`, beside an enemy, ${name(order[next(i)])}`, `, ngồi cạnh người mình giận là ${name(order[next(i)])}`) : '') },
        pick ? el('circle', { cx: x, cy: y + 6, r: 34, fill: '#fffdf4', stroke: INK, 'stroke-width': 4, 'stroke-dasharray': '3 6' }) : '', face(w, x, y, 22, bad(i) || bad((i + 9) % 10)), el('circle', { cx: x, cy: y + 6, r: 34, fill: 'transparent' }));
      g.addEventListener('click', () => touch(i));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(i); box.querySelector(`[data-i="${i}"]`)?.focus(); } });
      svg.append(g);
    });
    order.forEach((w, i) => {
      const a = (36 * i + 18) * Math.PI / 180, x = 209 + 178 * Math.sin(a), y = 192 - 160 * Math.cos(a);
      if (bad(i)) svg.append(p('M4 -17 L-9 3 H0 L-5 17 L10 -4 H1 Z', RED, INK, 1.6, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }));
      else if (fresh.includes(i)) svg.append(p(`M${(x - 10).toFixed(1)} ${y.toFixed(1)} l7 9 l14 -18`, 'none', GREEN, 6));
    });
  }
  const pair = i => t(`${name(order[i])} and ${name(order[next(i)])}: ${bad(i) ? 'a quarrel' : 'good'}`, `${name(order[i])} và ${name(order[next(i)])}: ${bad(i) ? 'giận nhau' : 'êm'}`);
  function touch(i) {
    if (first < 0) { first = i; part = [i]; fresh = []; return draw(t(`The part begins with ${name(order[i])}. Now touch the last one, going round with the clock.`, `Đoạn bắt đầu từ ${name(order[i])}. Giờ hãy chạm vào người cuối đoạn, đi theo chiều kim đồng hồ.`)); }
    if (i === first) { first = -1; part = []; return draw(t('Choose again. Who is the first one of the part?', 'Chọn lại nhé. Ai là người đầu đoạn?')); }
    const n = (i - first + 10) % 10 + 1, places = Array.from({ length: n }, (_, k) => (first + k) % 10), who = places.map(k => order[k]).reverse(), before = count();
    old.push(order); order = [...order]; places.forEach((k, j) => { order[k] = who[j]; });
    const start = (first + 9) % 10; part = Array.from({ length: n }, (_, k) => first + k); first = -1; table.textContent = '';
    if (n > 8) { fresh = []; return draw(t('That was nearly everybody. If the whole ring turns round, nobody gets a new neighbour.', 'Gần như cả vòng rồi còn gì. Cả vòng cùng quay thì chẳng ai có người ngồi cạnh mới.')); }
    fresh = [start, i];
    const now = count(), end = now ? now < before ? t('That is better.', 'Đỡ rồi.') : now > before ? t('That is worse.', 'Tệ hơn rồi.') : t('That is as many as before.', 'Vẫn chừng ấy.') : t('Nobody sits beside an enemy. Hold still for the photograph!', 'Không ai ngồi cạnh người mình giận. Đứng yên để chụp ảnh nào!');
    draw(t(`Only two places are new. ${big(pair(start))}. ${big(pair(i))}. ${end}`, `Chỉ có hai chỗ mới. ${big(pair(start))}. ${big(pair(i))}. ${end}`));
  }
  function help() {
    const i = order.findIndex((w, k) => bad(k));
    if (i < 0) { table.textContent = t('There is no quarrel left.', 'Không còn đôi nào giận nhau.'); return; }
    const a = order[i], b = order[next(i)], rows = order.flatMap((x, k) => x !== a && !enemies(x, a) ? [`${name(x)} → ${name(order[next(k)])}`] : []);
    table.textContent = t(`${big(name(a))} sits just before ${name(b)}. The friends of ${name(a)}, and who comes next: ${rows.join('; ')}. Who of those on the right gets on with ${name(b)}? Turn the part from ${name(b)} to the friend on the left.`, `${big(name(a))} ngồi ngay trước ${name(b)}. Bạn của ${name(a)}, và người ngồi kế sau: ${rows.join('; ')}. Ai ở bên phải mũi tên không giận ${name(b)}? Hãy quay đoạn từ ${name(b)} đến người bạn ở bên trái mũi tên ấy.`);
  }
  function begin() {
    order = [...BENCHES[which][0]]; old = []; first = -1; part = []; fresh = []; table.textContent = '';
    if (!order.length) do { order = Object.keys(FOLK); for (let i = 9; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } } while (!count());
    draw(t(`The bench of ${BENCHES[which][1]}. Who is the first one of the part?`, `Băng ghế ${BENCHES[which][1]}. Ai là người đầu đoạn?`));
  }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  function undo() { if (first < 0 && old.length) order = old.pop(); first = -1; part = []; fresh = []; table.textContent = ''; draw(t('Back again. Who is the first one of the part?', 'Lùi lại rồi. Ai là người đầu đoạn?')); }
  box.append(svg, say, record, table, el('div', { class: 'row' }, button(t('Who comes next?', 'Ai ngồi kế sau?'), help), button(t('One turn back', 'Lùi một lần'), undo), button(t('Start again', 'Làm lại'), begin), button(t('Other bench', 'Băng ghế khác'), () => { which = (which + 1) % 3; begin(); })));
  begin();
});
