Tales.start('odd-lamps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, G = [0, 1, 2, 3, 4, 5, 6], INK = '#3b3a36';
  const ring = G.map(i => [209 + 150 * Math.sin(2 * Math.PI * i / 7), 146 - 108 * Math.cos(2 * Math.PI * i / 7)]);
  const queue = [[40, 70], [96, 190], [152, 70], [209, 190], [266, 70], [322, 190], [378, 70]];
  const rooms = [[48, 60], [150, 146], [48, 232], [260, 60], [376, 78], [268, 228], [374, 212]];
  // the four rooms of sums.py: lit = lamps that burn, can = who can shake hands with whom, why = the reasons for "it cannot be done"
  const JOBS = [
    { at: ring, lit: [1, 4], can: () => true,
      tell: ['Room 1. Two lamps are burning. Touch two guests, and they shake hands.', 'Phòng 1. Có hai ngọn đèn đang cháy. Chạm vào hai người khách để họ bắt tay nhau.'],
      end: ['One handshake is enough.', 'Chỉ cần một cái bắt tay.'] },
    { at: queue, lit: [0, 5], can: (a, b) => Math.abs(a - b) === 1,
      tell: ['Room 2. The guests stand in a queue, and each of them reaches only the next one. Two lamps are burning.', 'Phòng 2. Khách đứng xếp hàng, ai cũng chỉ với tới người đứng ngay cạnh. Có hai ngọn đèn đang cháy.'],
      end: ['The light went from hand to hand until it met the other one.', 'Ánh đèn truyền từ tay này sang tay khác, đến khi gặp ngọn đèn kia.'] },
    { at: ring, lit: [1, 3, 6], can: () => true,
      tell: ['Room 3. Everybody reaches everybody again. Three lamps are burning.', 'Phòng 3. Ai cũng lại với tới được mọi người. Có ba ngọn đèn đang cháy.'],
      why: [['There are too many guests', 'Khách đông quá', 'In room 1 there were just as many guests, and there it worked.', 'Phòng 1 cũng đông như thế mà vẫn làm được.'],
        ['Each handshake switches two lamps', 'Mỗi cái bắt tay bật tắt hai ngọn đèn'],
        ['I have tried for long enough', 'Tôi thử đủ lâu rồi', 'The clerk asks how long is long enough.', 'Người thư ký hỏi: bao lâu mới là đủ lâu?']],
      end: ['That is the reason. The number of burning lamps goes up by two, or down by two, or stays the same. It was three, so it is always odd, and nought is even.', 'Đúng là vì thế. Số đèn cháy tăng hai, giảm hai, hoặc giữ nguyên. Lúc đầu là ba, nên lúc nào cũng lẻ, mà số không thì chẵn.'] },
    { at: rooms, lit: [0, 3, 4, 6], can: (a, b) => (a < 3) === (b < 3), wall: true,
      tell: ['Room 4 is two rooms. Nobody can shake hands through the wall. Four lamps are burning.', 'Phòng 4 thật ra là hai phòng. Không ai bắt tay xuyên tường được. Có bốn ngọn đèn đang cháy.'],
      why: [['The number of burning lamps is odd', 'Số đèn đang cháy là số lẻ', 'Count them once more, in both rooms together.', 'Hãy đếm lại lần nữa, cả hai phòng cộng lại.'],
        ['A wall always spoils it', 'Cứ có tường là hỏng', 'If two lamps were burning on each side, the wall would not matter.', 'Nếu mỗi bên có hai ngọn đèn cháy thì bức tường chẳng hề gì.'],
        ['Each side of the wall has an odd number', 'Mỗi bên tường có một số lẻ đèn cháy']],
      end: ['That is the reason. Four is even, but the rooms do not help each other. One and three are odd, and they stay odd. That was the last room.', 'Đúng là vì thế. Bốn là số chẵn, nhưng hai phòng không giúp nhau được. Một và ba đều lẻ, và cứ lẻ mãi. Đó là phòng cuối cùng.'] }];
  let job = 0, lit, ropes, picked, won, asking, shakes;
  const svg = el('svg', { viewBox: '0 0 418 292', role: 'group', 'aria-label': t('Seven guests, and each of them has a lamp', 'Bảy người khách, mỗi người có một ngọn đèn') });
  const under = el('g', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  svg.append(under);
  const guests = G.map(i => {
    const glow = el('circle', { r: 31, fill: '#e2b320', opacity: .35 }), face = el('circle', { r: 26, fill: '#fffdf7', stroke: '#b08a5b', 'stroke-width': 3 });
    const glass = el('rect', { x: -10, y: -11, width: 20, height: 27, rx: 4, stroke: INK, 'stroke-width': 2.4 });
    const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer' }, glow, face, el('path', { d: 'M-6 -11 q6 -10 12 0', fill: 'none', stroke: INK, 'stroke-width': 2.4 }), glass);
    g.addEventListener('click', () => touch(i));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(i); } });
    svg.append(g); return { g, glow, face, glass };
  });
  const line = (a, b, c, w, dash) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-dasharray': dash || 'none' });
  function draw() {
    const { at, can, wall } = JOBS[job];
    under.replaceChildren();
    if (wall) under.append(el('rect', { x: 196, y: 6, width: 16, height: 280, fill: '#c98f6a', stroke: '#8a5a3b', 'stroke-width': 2 }));
    if (at === queue) G.slice(1).forEach(i => under.append(line(at[i - 1], at[i], '#d8d2c2', 3, '3 8')));
    G.forEach(a => G.forEach(b => { if (a < b && can(a, b) && ropes.has(`${a}${b}`)) under.append(line(at[a], at[b], '#c9a66b', 7)); }));
    guests.forEach(({ g, glow, face, glass }, i) => {
      const on = lit.has(i);
      g.setAttribute('transform', `translate(${at[i][0].toFixed(1)} ${at[i][1].toFixed(1)})`);
      glow.style.display = on ? '' : 'none';
      glass.setAttribute('fill', on ? '#ffdf6b' : '#8b9096');
      face.setAttribute('stroke', picked === i ? '#c2410c' : '#b08a5b');
      face.setAttribute('stroke-width', picked === i ? 6 : 3);
      g.setAttribute('aria-pressed', picked === i ? 'true' : 'false');
      g.setAttribute('aria-label', t(`Guest ${i + 1}, the lamp is ${on ? 'burning' : 'out'}`, `Khách ${i + 1}, đèn ${on ? 'đang cháy' : 'đã tắt'}`));
    });
    next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
    never.style.display = won || asking ? 'none' : '';
    reasons.style.display = asking && !won ? '' : 'none';
  }
  function touch(i) {
    if (won) return;
    if (picked === null) { picked = i; say.textContent = t(`Guest ${i + 1} holds out a hand. Who takes it?`, `Khách ${i + 1} chìa tay ra. Ai bắt nào?`); return draw(); }
    if (picked === i) { picked = null; say.textContent = t('Nobody can shake hands with himself or herself.', 'Không ai tự bắt tay mình được.'); return draw(); }
    const [a, b] = [Math.min(i, picked), Math.max(i, picked)], key = `${a}${b}`;
    picked = null;
    if (!JOBS[job].can(a, b)) { say.textContent = JOBS[job].wall ? t('The wall is between them.', 'Giữa hai người có bức tường.') : t('They are too far apart. Only neighbours in the queue can shake hands.', 'Hai người đứng xa nhau quá. Chỉ người đứng cạnh nhau mới bắt tay được.'); return draw(); }
    [a, b].forEach(p => lit.has(p) ? lit.delete(p) : lit.add(p));
    const again = ropes.has(key);
    if (again) ropes.delete(key); else ropes.add(key);
    shakes += 1;
    if (!lit.size) { won = true; say.textContent = t(`All the lamps are out. Handshakes: ${shakes}. ${JOBS[job].end[0]}`, `Mọi ngọn đèn đều tắt. Số cái bắt tay: ${shakes}. ${JOBS[job].end[1]}`); }
    else say.textContent = (again ? t('The same two once more, and it is as if nothing had happened. ', 'Lại đúng hai người ấy, và coi như chưa có gì xảy ra. ') : '') + t(`Handshakes: ${shakes}. Lamps that burn: ${lit.size}.`, `Số cái bắt tay: ${shakes}. Số đèn đang cháy: ${lit.size}.`);
    draw();
  }
  function giveUp() {
    if (!JOBS[job].why) { say.textContent = t('It can be done here. The lamps of two guests change each time. Where do you want the light to go?', 'Ở đây làm được đấy. Mỗi lần có đèn của hai người đổi. Bạn muốn ánh đèn đi về đâu?'); return; }
    asking = true; picked = null;
    reasons.replaceChildren(...JOBS[job].why.map(w => button(t(w[0], w[1]), () => {
      if (w.length > 2) { say.textContent = t(w[2], w[3]); return; }
      won = true; say.textContent = t(...JOBS[job].end); draw();
    })));
    say.textContent = t('You are right, it cannot be done. "Why not?" asks the clerk, and he dips his pen into the ink.', 'Đúng, không thể được. "Vì sao?" người thư ký hỏi và chấm bút vào lọ mực.');
    draw();
  }
  function begin() {
    lit = new Set(JOBS[job].lit); ropes = new Set(); picked = null; won = false; asking = false; shakes = 0;
    say.textContent = t(...JOBS[job].tell); draw();
  }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const never = button(t('It cannot be done', 'Không thể được'), giveUp), next = button(t('Next room', 'Phòng tiếp theo'), () => { job += 1; begin(); });
  const reasons = el('div', { class: 'row' });
  box.append(svg, say, reasons, el('div', { class: 'row' }, never, next, button(t('This room again', 'Làm lại phòng này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
