Tales.start('two-numbers', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, INK = '#3b3a36', TIN = '#c9ced3', PAPER = '#fffdf7', RED = '#c2410c', GREEN = '#15803d', BLUE = '#1d4ed8';
  const m = n => String(n).replace('-', '−'), I = [[1, 0], [0, 1]], mm = (A, B) => A.map(r => [0, 1].map(j => r[0] * B[0][j] + r[1] * B[1][j]));
  const add = (...L) => [0, 1].map(i => [0, 1].map(j => L.reduce((s, [c, M]) => s + c * M[i][j], 0))), flat = M => [].concat(...M), zero = M => flat(M).every(x => !x);
  const signed = (n, s) => (n < 0 ? ' − ' : ' + ') + (Math.abs(n) === 1 && s ? '' : Math.abs(n)) + s;
  const JOBS = [
    { name: t('The trainer', 'Cỗ máy tập'), A: [[2, 1], [1, 1]] }, { name: t('Another plate', 'Tấm biển khác'), A: [[1, 2], [-1, 3]] },
    { name: t('Straight ahead', 'Đi thẳng'), A: [[3, 0], [0, 3]] }, { name: t('Ten turns', 'Mười vòng'), A: [[1, 1], [0, 1]], ten: true }];
  let j = 0, p, q; const done = JOBS.map(() => false);
  const svg = el('svg', { viewBox: `0 0 ${W} 190`, role: 'img', 'aria-label': t('The plate of the machine and the plate of the recipe', 'Tấm biển của cỗ máy và tấm biển của công thức') });
  const shows = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), np = el('span'), nq = el('span'), lp = el('span'), lq = el('span');
  const tabs = JOBS.map((x, i) => el('button', { type: 'button', onclick: () => open(i) }, x.name));
  const row = (label, num, name, f) => el('div', { class: 'row' }, label, el('button', { type: 'button', 'aria-label': t(`less of the ${name[0]} number`, `bớt số thứ ${name[1]}`), onclick: () => f(-1) }, '−'), num, el('button', { type: 'button', 'aria-label': t(`more of the ${name[0]} number`, `thêm số thứ ${name[1]}`), onclick: () => f(1) }, '+'));
  const rows = [row(lp, np, ['first', 'nhất'], d => step(d, 0)), row(lq, nq, ['second', 'hai'], d => step(0, d))], lim = n => Math.max(-12, Math.min(12, n));
  const result = () => { const J = JOBS[j]; return J.ten ? add([p, J.A], [q, I]) : add([1, mm(J.A, J.A)], [-p, J.A], [q, I]); };
  function step(a, b) {
    p = lim(p + a); q = lim(q + b); const J = JOBS[j], R = result(), [[a1, b1], [c1, d1]] = J.A;
    if (J.ten) {
      const v = flat(R), w = [1, 10, 0, 1], n = v.filter((x, i) => x === w[i]).length;
      if (n === 4) { done[j] = true; say.textContent = t('Ten beats out of a single one. The recipe t² − 2t + 1 leaves the rest 10t − 9 from t¹⁰, and the rest does all the work.', 'Mười nhịp làm từ một nhịp. Đem t¹⁰ chia cho công thức t² − 2t + 1 thì dư 10t − 9, và phần dư làm hết mọi việc.'); }
      else say.textContent = v[1] === 10 ? t('The corner is right. Now the slope: it must show 1 and 1.', 'Góc trên đã đúng. Còn đường dốc: nó phải là 1 và 1.') : t('The windows must show 1, 10, 0, 1. Look at the corner at the top right first.', 'Các ô phải là 1, 10, 0, 1. Hãy nhìn góc trên bên phải trước.');
    } else if (zero(R)) {
      done[j] = true; const own = p === a1 + d1 && q === a1 * d1 - b1 * c1;
      say.textContent = own ? t(`All four windows show nought. ${m(p)} is the sum on the slope, and ${m(q)} is the size of the square.`, `Cả bốn ô đều bằng không. ${m(p)} là tổng trên đường dốc, còn ${m(q)} là độ lớn của ô vuông.`) + (j === 2 ? t(' But this plate has other answers too. Can you find one?', ' Nhưng tấm biển này còn những đáp số khác. Bạn tìm được không?') : '')
        : t('That works too, though these are not the numbers from the slope and the square. For this plate t − 3 alone is enough, and each multiple of it is quiet.', 'Thế này cũng được, dù đây không phải các số lấy từ đường dốc và ô vuông. Với tấm biển này chỉ riêng t − 3 đã đủ, và bội nào của nó cũng cho ra không.');
    } else { const n = flat(R).filter(x => !x).length; say.textContent = n ? t(`${n} of 4 windows show nought. All four must.`, `${n} trong 4 ô bằng không. Phải đủ cả bốn.`) : t('No window shows nought. Look first at the windows beside the slope: only the first number changes them.', 'Chưa ô nào bằng không. Hãy nhìn trước hai ô nằm ngoài đường dốc: chỉ số thứ nhất làm chúng thay đổi.'); }
    draw();
  }
  function open(i) {
    j = i; p = 0; q = 0; say.textContent = JOBS[i].ten ? t('After ten turns this plate has become 1, 10, 0, 1. Make it from one turn and standing still.', 'Sau mười vòng, tấm biển này thành 1, 10, 0, 1. Hãy làm ra nó từ một vòng và đứng yên.') : t('Choose the two numbers so that all four windows on the right show nought.', 'Hãy chọn hai số sao cho cả bốn ô bên phải đều bằng không.'); draw();
  }
  function draw() {
    const J = JOBS[j], R = result(), g = [el('rect', { width: W, height: 190, fill: '#f6f1e3' })];
    const tx = (x, y, s, z, f) => el('text', { x, y, 'font-size': z, 'font-weight': 700, 'text-anchor': 'middle', fill: f }, s);
    const pane = (x, M, f) => { g.push(el('rect', { x, y: 26, width: 140, height: 140, rx: 6, fill: TIN, stroke: INK, 'stroke-width': 2.4 })); M.forEach((r, i) => r.forEach((v, k) => g.push(el('rect', { x: x + 6 + k * 67, y: 32 + i * 67, width: 61, height: 61, fill: PAPER, stroke: INK, 'stroke-width': 1.4 }), tx(x + 36 + k * 67, 70 + i * 67, m(v), 24, f(v, i, k))))); };
    pane(24, J.A, () => BLUE); g.push(el('path', { d: 'M184 96 H262 M250 88 L264 96 L250 104', fill: 'none', stroke: INK, 'stroke-width': 3 }));
    pane(290, R, (v, i, k) => v === (J.ten ? [[1, 10], [0, 1]][i][k] : 0) ? GREEN : RED);
    svg.replaceChildren(...g); np.textContent = ` ${m(p)} `; nq.textContent = ` ${m(q)} `; lp.textContent = J.ten ? t('How many t? ', 'Mấy lần t? ') : t('Take away how many t? ', 'Bớt mấy lần t? '); lq.textContent = J.ten ? t('How much standing still? ', 'Mấy lần đứng yên? ') : t('Add how much standing still? ', 'Thêm mấy lần đứng yên? ');
    const rec = J.ten ? (p ? (p < 0 ? '−' : '') + (Math.abs(p) === 1 ? '' : Math.abs(p)) + 't' + (q ? signed(q, '') : '') : m(q)) : 't²' + (p ? signed(-p, 't') : '') + (q ? signed(q, '') : '');
    shows.textContent = t(`Your recipe is ${rec}. The windows show `, `Công thức của bạn là ${rec}. Các ô là `) + flat(R).map(m).join(', ') + '.';
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = JOBS[i].name + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, shows, ...rows, say); open(0);
});
