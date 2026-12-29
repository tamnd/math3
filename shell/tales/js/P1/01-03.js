Tales.start('sixteen-drawers', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', ON = '#7c3aed', OPEN = '#f5cf5b', SHUT = '#caa777';
  // the bit of a field: 1 for ship and bread, 2 for bread without a ship, 4 for a ship without bread, 8 for neither
  const NAMES = [t('ship and bread', 'có tàu, có bánh'), t('no ship, but bread', 'không tàu, có bánh'), t('a ship, but no bread', 'có tàu, không bánh'), t('no ship and no bread', 'không tàu, không bánh')];
  const JOBS = [
    { want: 4, tell: ['Is there a ship, but no bread? Touch the fields that say yes.', 'Có tàu mà không có bánh phải không? Hãy chạm vào những ô trả lời "có".'], end: ['One field. The large bell rings and the small one is silent.', 'Một ô. Chuông lớn kêu, chuông nhỏ im.'] },
    { want: 7, tell: ['Is at least one of the two things there, a ship or bread?', 'Có ít nhất một trong hai thứ, tàu hoặc bánh, phải không?'], end: ['Three fields. Its opposite is the drawer with the one field that is left.', 'Ba ô. Câu ngược lại nằm ở ngăn chỉ có một ô còn lại.'] },
    { want: 9, tell: ['Do the two bells do the same?', 'Hai cái chuông có làm giống nhau không?'], end: ['Two fields: both ring, or both are silent. You have built this from "and", "or" and "not".', 'Hai ô: cùng kêu, hoặc cùng im. Bạn vừa dựng câu này từ "và", "hoặc" và "không".'] },
    { want: 15, tell: ['Is there a ship, or is there no ship?', 'Có tàu, hoặc không có tàu, phải không?'], end: ['All four. In this drawer lies the brass one. One can be sure of this question without a bell.', 'Cả bốn ô. Trong ngăn này có quả cân số 1. Câu này thì chẳng cần chuông cũng chắc.'] },
    { want: -1, tell: ['Is it raining?', 'Trời có mưa không?'], end: ['Right. No bell tells you about the rain, so no heap of fields is this question. You put no weight on it, and that is honest.', 'Đúng. Không chuông nào báo mưa, nên chẳng nhúm ô nào là câu hỏi ấy cả. Bạn không đặt quả cân nào lên đó, và thế là thành thật.'] }];
  const ORDER = [...Array(16).keys()].sort((a, b) => bits(a) - bits(b) || a - b);
  function bits(m) { let n = 0; for (let k = 0; k < 4; k += 1) n += m >> k & 1; return n; }
  let job = 0, mask, done, opened = new Set();
  const svg = el('svg', { viewBox: '0 0 520 222', role: 'group', 'aria-label': t('Four fields on the left and sixteen drawers on the right', 'Bốn ô bên trái và mười sáu ngăn kéo bên phải') });
  const ship = (x, y, faint) => el('path', { d: `M${x - 16} ${y + 3} H${x + 16} L${x + 10} ${y + 12} H${x - 10} Z M${x} ${y + 3} V${y - 14} L${x + 11} ${y}`, fill: faint ? 'none' : '#5a4a42', stroke: INK, 'stroke-width': 1.6, opacity: faint ? .35 : 1 });
  const bread = (x, y, faint) => el('path', { d: `M${x - 16} ${y + 8} C${x - 19} ${y - 10} ${x + 19} ${y - 10} ${x + 16} ${y + 8} Z`, fill: faint ? 'none' : '#c98f4a', stroke: INK, 'stroke-width': 1.6, opacity: faint ? .35 : 1 });
  const no = (x, y) => el('line', { x1: x - 17, y1: y + 14, x2: x + 17, y2: y - 14, stroke: '#c2410c', 'stroke-width': 3 });
  svg.append(ship(112, 30), ship(188, 30, true), no(188, 30), bread(44, 92), bread(44, 164, true), no(44, 164));
  const cells = NAMES.map((name, k) => {
    const c = el('rect', { x: 76 + (k % 2) * 72, y: 56 + (k >> 1) * 72, width: 72, height: 72, stroke: INK, 'stroke-width': 2, role: 'button', tabindex: 0, 'aria-label': name });
    const flip = () => { if (done) return; mask ^= 1 << k; say.textContent = t(...JOBS[job].tell); draw(); };
    c.addEventListener('click', flip); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    svg.append(c); return c;
  });
  const drawers = ORDER.map((m, i) => {
    const x = 270 + (i % 4) * 58, y = 14 + (i >> 2) * 50, r = el('rect', { x, y, width: 52, height: 44, rx: 3, stroke: INK });
    svg.append(r); for (let k = 0; k < 4; k += 1) svg.append(el('rect', { x: x + 12 + (k % 2) * 14, y: y + 8 + (k >> 1) * 14, width: 14, height: 14, fill: m >> k & 1 ? ON : '#fff', stroke: INK, 'stroke-width': .9, 'pointer-events': 'none' }));
    return r;
  });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function draw() {
    cells.forEach((c, k) => { c.setAttribute('fill', mask >> k & 1 ? ON : '#fff'); c.setAttribute('aria-pressed', String(Boolean(mask >> k & 1))); });
    drawers.forEach((r, i) => { r.setAttribute('fill', opened.has(ORDER[i]) ? OPEN : SHUT); r.setAttribute('stroke-width', ORDER[i] === mask && !done ? 3 : 1.2); });
    openB.disabled = noneB.disabled = done; next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
  }
  function win() { done = true; say.textContent = t(...JOBS[job].end); draw(); }
  function open() {
    const { want } = JOBS[job];
    if (mask === want) { opened.add(mask); win(); return; }
    if (want < 0) { say.textContent = t('This drawer answers a question about the bells. Listen again. Do you hear rain on them?', 'Ngăn này trả lời một câu về hai cái chuông. Nghe lại xem. Bạn có nghe thấy mưa trong tiếng chuông không?'); return; }
    const k = [0, 1, 2, 3].find(i => (mask ^ want) >> i & 1);
    say.textContent = want >> k & 1 ? t(`Think of this evening: ${NAMES[k]}. Is the answer yes then?`, `Hãy nghĩ đến buổi tối ${NAMES[k]}. Khi ấy câu trả lời có phải là "có" không?`) : t(`You have marked: ${NAMES[k]}. Would you say yes then?`, `Bạn đã đánh dấu ô "${NAMES[k]}". Khi ấy bạn có trả lời "có" không?`);
  }
  function none() {
    if (JOBS[job].want < 0) { mask = 0; win(); return; }
    say.textContent = t('There is one. The two bells are enough for this question.', 'Có ngăn đấy. Hai cái chuông là đủ cho câu hỏi này.');
  }
  function begin() { mask = 0; done = false; say.textContent = t(...JOBS[job].tell); draw(); }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const openB = button(t('Open the drawer', 'Mở ngăn kéo'), open), noneB = button(t('There is no such drawer', 'Không có ngăn ấy'), none);
  const next = button(t('Next question', 'Câu hỏi tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, openB, noneB, next, button(t('This question again', 'Làm lại câu này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; opened = new Set(); begin(); })));
  begin();
});
