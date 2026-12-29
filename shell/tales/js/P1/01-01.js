Tales.start('suitcase-squares', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, N = [1, 2, 3, 4, 5, 6];
  const GREY = '#8b8f98', VIOLET = '#7c3aed', INK = '#3b3a36', S = 40, X = 88, Y = 46;
  // the four questions of sums.py; g is the grey die and v the violet one
  const JOBS = [
    { ask: (g, v) => g + v === 7,
      tell: ['Is the sum seven? Touch all the squares with the answer yes.', 'Tổng có bằng bảy không? Hãy chạm vào mọi ô có câu trả lời "có".'],
      end: ['Six squares. They lie on a slope.', 'Sáu ô, nằm chéo như một con dốc.'] },
    { ask: (g, v) => g + v === 7 || v === 6,
      tell: ['Is the sum seven, or does the violet die show a six, or both?', 'Tổng bằng bảy, hoặc con tím ra sáu, hoặc cả hai?'],
      end: ['Eleven, and not twelve. The corner square belongs to both questions, and it is still one square.', 'Mười một chứ không phải mười hai. Ô ở góc thuộc cả hai câu hỏi, nhưng vẫn chỉ là một ô.'] },
    { ask: (g, v) => g + v === 7 && g === v,
      tell: ['Is the sum seven, and do both dice show the same number? Then the cat is searched.', 'Tổng bằng bảy và hai con ra cùng một số? Nếu thế thì khám con mèo.'],
      end: ['Right. This heap is empty, and it is a good question all the same. The cat has known it for years.', 'Đúng. Tập này rỗng, nhưng vẫn là một câu hỏi hợp lệ. Con mèo biết thế từ nhiều năm rồi.'] },
    { ask: (g, v) => Math.max(g, v) === 3,
      tell: ['Is the larger of the two numbers exactly three?', 'Số lớn hơn trong hai số có đúng bằng ba không?'],
      end: ['Five squares, and they lie around a corner. The last form is stamped.', 'Năm ô, nằm vòng quanh một góc. Tờ khai cuối cùng đã được đóng dấu.'] }];
  let job = 0, marked, won, shown, throws, hits;
  const svg = el('svg', { viewBox: '0 0 418 296', role: 'group', 'aria-label': t('Thirty-six squares: rows for the grey die, columns for the violet die', 'Ba mươi sáu ô: hàng cho con xám, cột cho con tím') });
  const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
  const die = (x, y, n, c, s) => el('g', { transform: `translate(${x} ${y})` }, el('rect', { x: -s / 2, y: -s / 2, width: s, height: s, rx: s * .18, fill: c, stroke: INK }),
    ...pips[n].map(([a, b]) => el('circle', { cx: a * s * .26, cy: b * s * .26, r: s * .085, fill: '#fff' })));
  N.forEach(n => svg.append(die(X + S * (n - .5), 24, n, VIOLET, 26), die(66, Y + S * (n - .5), n, GREY, 26)));
  const squares = N.flatMap(g => N.map(v => {
    const r = el('rect', { x: X + S * (v - 1), y: Y + S * (g - 1), width: S, height: S, stroke: INK, role: 'button', tabindex: 0, style: 'cursor:pointer' });
    r.addEventListener('click', () => touch(g, v));
    r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(g, v); } });
    svg.append(r); return { r, g, v, key: `${g}${v}` };
  }));
  const thrown = el('g', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  svg.append(thrown);
  function draw() {
    squares.forEach(({ r, g, v, key }) => {
      const on = marked.has(key), here = shown === key;
      r.setAttribute('fill', on ? '#cdb7f7' : '#fffdf7');
      r.setAttribute('stroke-width', here ? 5 : 1);
      r.setAttribute('stroke', here ? '#c2410c' : INK);
      r.setAttribute('aria-pressed', on ? 'true' : 'false');
      r.setAttribute('aria-label', t(`Grey ${g}, violet ${v}`, `Xám ${g}, tím ${v}`));
      if (here) svg.insertBefore(r, thrown);
    });
    thrown.replaceChildren(...(shown ? [die(372, 120, +shown[0], GREY, 46), die(372, 180, +shown[1], VIOLET, 46)] : []));
    done.style.display = won ? 'none' : '';
    roll.style.display = won ? '' : 'none';
    next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
  }
  function touch(g, v) {
    if (won) return;
    const key = `${g}${v}`;
    if (marked.has(key)) marked.delete(key); else marked.add(key);
    say.textContent = t(`Squares: ${marked.size}. ${JOBS[job].tell[0]}`, `Số ô: ${marked.size}. ${JOBS[job].tell[1]}`);
    draw();
  }
  function check() {
    const wrong = squares.find(q => marked.has(q.key) && !JOBS[job].ask(q.g, q.v)), missing = squares.filter(q => !marked.has(q.key) && JOBS[job].ask(q.g, q.v)).length;
    if (wrong) say.textContent = t(`Look at grey ${wrong.g} and violet ${wrong.v}. There the answer is no.`, `Nhìn ô xám ${wrong.g}, tím ${wrong.v} xem. Ở đó câu trả lời là "không".`);
    else if (missing) say.textContent = marked.size ? t(`All of these are right, but the heap is not complete. Still missing: ${missing}.`, `Các ô này đều đúng, nhưng chưa đủ. Còn thiếu: ${missing}.`) : t('There are squares with the answer yes. Look again.', 'Có những ô trả lời "có" đấy. Nhìn lại xem.');
    else { won = true; say.textContent = t(...JOBS[job].end); }
    draw();
  }
  function cast() {
    const [g, v] = [0, 0].map(() => 1 + Math.floor(Math.random() * 6)), yes = JOBS[job].ask(g, v);
    shown = `${g}${v}`; throws += 1; hits += yes ? 1 : 0;
    say.textContent = t(`Grey ${g}, violet ${v}. ${yes ? 'The square lies in the heap, so it has happened.' : 'The square lies outside, so it has not happened.'} So far ${hits} of ${throws} throws.`,
      `Xám ${g}, tím ${v}. ${yes ? 'Ô này nằm trong tập, vậy là đã xảy ra.' : 'Ô này nằm ngoài, vậy là không xảy ra.'} Đến giờ: ${hits} trên ${throws} lần ném.`);
    draw();
  }
  function begin() { marked = new Set(); won = false; shown = null; throws = 0; hits = 0; say.textContent = t(...JOBS[job].tell); draw(); }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const done = button(t('That is all of them', 'Đủ cả rồi'), check), roll = button(t('Throw the dice', 'Ném xúc xắc'), cast), next = button(t('Next question', 'Câu hỏi tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, done, roll, next, button(t('This question again', 'Làm lại câu này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
