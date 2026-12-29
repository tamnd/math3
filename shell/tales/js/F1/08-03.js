Tales.start('carts-and-rest', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a';
  const JOBS = [[20, 6], [47, 6], [-47, 6], [5, 6], [-30, 6], [-7, 5]];
  let job = 0, q = 0, done = [], note = '';
  const svg = el('svg', { viewBox: '0 0 420 300', role: 'img', tabindex: '0' }), tools = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (name, f, more = {}) => el('button', { type: 'button', onclick: f, ...more }, name);
  const n = v => String(v).replace('-', '−'), txt = (x, y, s, size, fill = INK, anchor = 'middle') => { const e = el('text', { x, y, 'text-anchor': anchor, 'font-size': size, fill }); e.textContent = s; return e; };
  const ln = (x1, y1, x2, y2, c, w) => el('path', { d: `M${x1} ${y1} L${x2} ${y2}`, stroke: c, 'stroke-width': w, fill: 'none' });
  const fine = () => { const [a, b] = JOBS[job], r = a - q * b; return r >= 0 && r < b; };
  function draw() {
    const kids = [];
    if (job === JOBS.length) { finish(); return; }
    const [a, b] = JOBS[job], r = a - q * b, mark = q * b, lo = Math.min(a, mark, 0) - b, hi = Math.max(a, mark, 0) + b, X = v => 22 + (v - lo) / (hi - lo) * 376, y = 92;
    kids.push(ln(10, y, 410, y, INK, 2));
    const step = Math.max(1, Math.ceil((hi - lo) / b / 11));
    for (let k = Math.ceil(lo / b); k * b <= hi; k++) { kids.push(ln(X(k * b), y - 11, X(k * b), y + 11, INK, k === 0 ? 4 : 2)); if (k % step === 0) kids.push(txt(X(k * b), y + 28, n(k * b), 13)); }
    kids.push(el('path', { d: `M${X(mark)} ${y - 14} Q${(X(mark) + X(a)) / 2} ${y - 50} ${X(a)} ${y - 12}`, fill: 'none', stroke: r >= 0 && r < b ? GREEN : RED, 'stroke-width': 2.6 }), el('circle', { cx: X(mark), cy: y, r: 5, fill: '#1d4ed8' }), el('circle', { cx: X(a), cy: y, r: 7, fill: '#c79a2b', stroke: INK, 'stroke-width': 1.6 }), txt(X(a), 20, n(a), 17), txt((X(mark) + X(a)) / 2, y - 38 < 30 ? 44 : y - 38, r ? n(r) : '', 15, r >= 0 && r < b ? GREEN : RED));
    // the grass: r stones, or r stones that are missing
    kids.push(el('rect', { x: 0, y: 190, width: 420, height: 110, fill: '#dfe5cc' }));
    const m = Math.min(Math.abs(r), 48), per = m > 24 ? 16 : 12, w = 384 / per;
    for (let k = 0; k < m; k++) kids.push(el('rect', { x: 18 + (k % per) * w, y: 200 + Math.floor(k / per) * 24, width: w - 4, height: 18, rx: 2.5, fill: r > 0 ? '#c9c5ba' : 'none', stroke: r > 0 ? INK : RED, 'stroke-width': 1.5, 'stroke-dasharray': r > 0 ? 'none' : '4 3' }));
    kids.push(txt(210, 162, `${n(a)} = ${q < 0 ? `(${n(q)})` : q} · ${b} ${r < 0 ? '−' : '+'} ${Math.abs(r)}`, 23, r >= 0 && r < b ? GREEN : INK));
    svg.replaceChildren(...kids);
    const carts = q === 0 ? T('no cart', 'không xe nào') : q > 0 ? T(`${q} ${q === 1 ? 'cart' : 'carts'} brought`, `chở đến ${q} xe`) : T(`${-q} ${q === -1 ? 'cart' : 'carts'} sent away`, `chở đi ${-q} xe`);
    const rest = r === 0 ? T('nothing lies in the grass', 'trên cỏ không còn hòn nào') : r > 0 ? T(`${r} ${r === 1 ? 'stone lies' : 'stones lie'} in the grass`, `trên cỏ có ${r} hòn`) : T(`${-r} ${r === -1 ? 'stone is' : 'stones are'} missing`, `còn thiếu ${-r} hòn`);
    const line = T(`Job ${job + 1} of ${JOBS.length}: ${a < 0 ? `${-a} stones are owed` : `${a} stones are to come`}, ${b} on a cart. Now: ${carts}, and ${rest}.`, `Việc ${job + 1} trên ${JOBS.length}: ${a < 0 ? `đang nợ ${-a} hòn` : `cần chở đến ${a} hòn`}, mỗi xe ${b} hòn. Bây giờ: ${carts}, và ${rest}.`);
    svg.setAttribute('aria-label', line); say.textContent = note ? `${note} ${line}` : line;
    tools.replaceChildren(btn(T('One cart away', 'Một xe đi'), () => move(-1)), btn(T('One cart here', 'Một xe đến'), () => move(1)), btn(T('Write it down', 'Ghi vào sổ'), write));
  }
  function move(d) { const b = JOBS[job][1], a = JOBS[job][0], k = q + d; if (Math.abs(a - k * b) > 48 + b) return; q = k; note = ''; draw(); }
  function write() {
    const [a, b] = JOBS[job], r = a - q * b;
    if (!fine()) { note = r < 0 ? T('"I cannot put missing stones down in the grass," says the carter.', '"Hòn còn thiếu thì tôi đặt xuống cỏ thế nào được," bác đánh xe nói.') : T('"There is a full cart in that rest," says the carter. "The donkey can still walk."', '"Chỗ thừa ấy còn đủ một xe đầy," bác đánh xe nói. "Con lừa vẫn đi được."'); draw(); return; }
    done.push(`${n(a)} = ${q < 0 ? `(${n(q)})` : q} · ${b} + ${r}`);
    note = a === 47 ? T('Written. Look at the next one before you put a minus in front of it.', 'Ghi rồi. Hãy nhìn kỹ việc tiếp theo trước khi thêm dấu trừ vào đằng trước.') : a === -47 ? T('Written. Rest 5 before, and rest 1 now: together that is a full cart.', 'Ghi rồi. Lúc nãy thừa 5, bây giờ thừa 1: gộp lại đúng một xe đầy.') : T('Written.', 'Ghi rồi.');
    job++; q = 0; draw();
  }
  function finish() {
    svg.replaceChildren(el('rect', { x: 60, y: 14, width: 300, height: 272, rx: 4, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.6 }), ...done.map((s, i) => txt(210, 58 + i * 40, s, 20)));
    svg.setAttribute('aria-label', done.join('; '));
    say.textContent = T('Six jobs, six lines. No other line would have been right for any of them. The donkey is having supper.', 'Sáu việc, sáu dòng. Với mỗi việc, không còn dòng nào khác được chấp nhận. Con lừa đang ăn tối.');
    tools.replaceChildren(btn(T('Begin again', 'Làm lại'), () => { job = 0; q = 0; done = []; note = ''; draw(); }));
  }
  svg.addEventListener('keydown', e => {
    if (job === JOBS.length) return;
    if (e.key === 'ArrowLeft') move(-1); else if (e.key === 'ArrowRight') move(1); else if (e.key === 'Enter' || e.key === ' ') write(); else return;
    e.preventDefault();
  });
  box.append(svg, say, tools);
  draw();
});
