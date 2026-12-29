Tales.start('lamp-rows', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 268, top = 40;
  const rows = [
    { f: n => n % 2 ? 10 : 30, to: null, rule: vi ? 'Thừng lẻ: 10. Thừng chẵn: 30.' : 'Odd ropes: 10. Even ropes: 30.' },
    { f: n => n === 1 ? 10 : 30, to: 30, rule: vi ? 'Đèn đầu tiên ở 10, mọi đèn sau ở 30.' : 'The first lamp at 10, all the others at 30.' },
    { f: n => 20 + (n % 2 ? 20 : -20) / n, to: 20, rule: vi ? 'Thừng lẻ: 20 + 20/n. Thừng chẵn: 20 − 20/n.' : 'Odd ropes: 20 + 20/n. Even ropes: 20 − 20/n.' },
    { f: n => n % 6 ? 12 : 35, to: null, rule: vi ? 'Cứ đến ngọn thứ sáu thì ở 35, còn lại ở 12.' : 'Each sixth lamp at 35, all the others at 12.' },
    { f: n => [5, 38, 22, 9, 31][n - 1] ?? 25, to: 25, rule: vi ? 'Năm ngọn đầu lộn xộn, mọi đèn sau ở 25.' : 'Five lamps in disorder, all the others at 25.' },
    { f: n => 8 + 32 / 2 ** (n - 1), to: 8, rule: vi ? 'Bắt đầu ở 40. Mỗi đèn sau bằng nửa đèn trước, cộng 4.' : 'It begins at 40. Each lamp is half of the one before, and 4 more.' }];
  let r = 0, n = 1, mark = 20, storm = false;
  const X = m => 24 + m * 9.3, Y = m => 238 - m * 3.5;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Trên: các ngọn đèn nhìn từ cầu tàu. Dưới: hàng đèn theo số thừng' : 'Above: the lamps as one sees them from the jetty. Below: the row by the number of the rope' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('span', {}, '20');
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const modes = rows.map((q, i) => button(String(i + 1), () => pick(i)));
  const wind = button(vi ? 'Bão tắt năm ngọn đầu' : 'Storm: first five out', () => { storm = !storm; wind.setAttribute('aria-pressed', storm); draw(); tell(); });
  const slide = el('input', { type: 'range', min: 0, max: top, step: 1, value: 20, 'aria-label': vi ? 'Vạch đỏ, tính bằng mét' : 'The red mark, in metres', oninput: e => { mark = +e.target.value; out.textContent = e.target.value; draw(); } });
  const t = (x, y, s, size = 13, a = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill: '#3b3a36' }, s);
  const show = x => num(x, Number.isInteger(x) ? 0 : 2);
  function tell() {
    const seen = []; for (let i = Math.max(1, n - 3); i <= n; i++) seen.push(show(rows[r].f(i)));
    say.textContent = vi ? `Đã thắp ${n} thừng. Những đèn cuối: ${seen.join('; ')}.` : `Ropes that are lit: ${n}. The last lamps: ${seen.join(', ')}.`;
  }
  function draw() {
    const q = rows[r], k = [], from = Math.max(1, n - 13), dead = i => storm && i <= 5;
    k.push(el('rect', { width: W, height: 66, fill: '#26304a' }), el('line', { x1: X(0), x2: X(top), y1: 30, y2: 30, stroke: '#b08a5b', 'stroke-width': 4 }));
    for (let i = 1; i <= n; i++) if (!dead(i)) k.push(el('circle', { cx: X(q.f(i)), cy: 34, r: 7, fill: '#f2b632', stroke: '#fffdf7' }));
    for (let m = 0; m <= top; m += 10) k.push(el('text', { x: X(m), y: 60, 'font-size': 13, 'text-anchor': 'middle', fill: '#fffdf7' }, String(m)), el('line', { x1: 34, x2: 412, y1: Y(m), y2: Y(m), stroke: '#d8d2c2' }), t(28, Y(m) + 4, String(m), 13, 'end'));
    k.push(el('line', { x1: X(mark), x2: X(mark), y1: 8, y2: 46, stroke: '#ff7a45', 'stroke-width': 2.5 }), el('line', { x1: 34, x2: 412, y1: Y(mark), y2: Y(mark), stroke: '#c2410c', 'stroke-width': 1.8, 'stroke-dasharray': '6 5' }));
    for (let i = from; i <= n; i++) {
      const x = 52 + (i - from) * 26.5;
      k.push(el('line', { x1: x, x2: x, y1: Y(0), y2: Y(top), stroke: '#b08a5b', opacity: .6 }), t(x, 258, String(i), 12));
      k.push(el('circle', { cx: x, cy: Y(q.f(i)), r: 5.5, fill: dead(i) ? '#fffdf7' : '#f2b632', stroke: '#3b3a36' }));
    }
    svg.replaceChildren(...k);
  }
  function more(d) { n = Math.min(400, n + d); draw(); tell(); }
  function pick(i) { r = i; n = 1; storm = false; wind.setAttribute('aria-pressed', false); modes.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); draw(); tell(); }
  function judge(here) {
    const q = rows[r];
    if (n < 8) { say.textContent = vi ? `Bạn mới thấy ${n} ngọn đèn. Hãy thắp thêm.` : `You have seen only ${n}. Light more ropes.`; return; }
    if (here ? q.to === mark : q.to === null) {
      say.textContent = here ? (vi ? `Đúng, hàng này đi về ${mark}. ${q.rule}` : `Yes, this row goes to ${mark}. ${q.rule}`) : (vi ? `Đúng, hàng này chẳng đi về đâu. ${q.rule}` : `Yes, this row goes nowhere. ${q.rule}`);
    } else if (here && q.to === null) say.textContent = vi ? `Không. Đi xa bao nhiêu cũng vẫn gặp những ngọn đèn cách vạch ${mark} rất xa.` : `No. However far you go, there are still lamps a long way from ${mark}.`;
    else if (here) say.textContent = vi ? `Không. Hãy thắp thêm mười thừng, rồi nhìn những ngọn cuối.` : `No. Light ten more ropes and look at the last lamps.`;
    else say.textContent = vi ? 'Có đấy. Đừng nhìn những ngọn đầu tiên.' : 'It does go somewhere. Do not look at the first lamps.';
  }
  box.append(svg, say,
    el('div', { class: 'row' }, button(vi ? 'Thắp một thừng' : 'One more rope', () => more(1)), button(vi ? 'Mười thừng' : 'Ten more', () => more(10)), wind),
    el('div', { class: 'row' }, el('span', {}, vi ? 'Vạch đỏ' : 'Red mark'), slide, out),
    el('div', { class: 'row' }, button(vi ? 'Hàng đi về đây' : 'The row goes here', () => judge(true)), button(vi ? 'Chẳng đi về đâu' : 'It goes nowhere', () => judge(false))),
    el('div', { class: 'row' }, el('span', {}, vi ? 'Hàng' : 'Row'), ...modes));
  pick(0);
});
