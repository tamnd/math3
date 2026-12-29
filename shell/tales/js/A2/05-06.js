Tales.start('which-drawer', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 190, INK = '#3b3a36', TIN = '#c9ced3', PAPER = '#fffdf7', RED = '#c2410c', GREEN = '#15803d', BLUE = '#1d4ed8';
  const m = n => String(n).replace('-', '−'), ROOTS = [-1, 0, 1, 3], NAMES = ['t + 1', 't', 't − 1', 't − 3'], zero = M => M.every(r => r.every(x => !x));
  const JOBS = [
    { name: t('The chairs', 'Hai cái ghế'), A: [[0, 1], [1, 0]], left: true, yes: t('Left. In one room everything stays, in the other everything turns over.', 'Bên trái. Trong một phòng cái gì cũng đứng yên, trong phòng kia cái gì cũng thành ngược lại.') },
    { name: t('Second plate', 'Tấm thứ hai'), A: [[2, 1], [1, 2]], left: true, yes: t('Left. One direction is tripled, and one stays.', 'Bên trái. Một chiều tăng gấp ba, một chiều đứng yên.') },
    { name: t('Third plate', 'Tấm thứ ba'), A: [[1, 1], [0, 1]], left: false, yes: t('Right. The same factor is needed twice, so there is no second single direction. Nobody has to look for it.', 'Bên phải. Phải dùng một nhân tử hai lần, nên không có chiều riêng thứ hai. Khỏi ai phải đi tìm.') },
    { name: t('Once is enough', 'Một lần là đủ'), A: [[-1, 2], [-1, 2]], left: true, yes: t('Left. One room goes dark at once, and in the other one everything stays.', 'Bên trái. Một phòng tắt ngay, còn trong phòng kia cái gì cũng đứng yên.') },
    { name: t('Two lamps', 'Hai cái đèn'), A: [[0, 1], [1, 0]], mod: 2, left: false, yes: t('Right. On a clock with two hours −1 is 1. The factors look different, and still it is one factor twice.', 'Bên phải. Trên đồng hồ hai giờ thì −1 chính là 1. Hai nhân tử trông khác nhau, mà thật ra là một nhân tử lấy hai lần.') }];
  let j = 0, c; const done = JOBS.map(() => false);
  const fix = (x, J) => J.mod ? ((x % J.mod) + J.mod) % J.mod : x;
  function result() { const J = JOBS[j]; let R = [[1, 0], [0, 1]]; c.forEach((k, i) => { for (let s = 0; s < k; s++) { const F = J.A.map((r, a) => r.map((x, b) => x - (a === b ? ROOTS[i] : 0))); R = R.map(r => [0, 1].map(b => fix(r[0] * F[0][b] + r[1] * F[1][b], J))); } }); return R; }
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('The plate of the machine and the plate of the recipe', 'Tấm biển của cỗ máy và tấm biển của công thức') });
  const shows = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), nums = ROOTS.map(() => el('span'));
  const tabs = JOBS.map((x, i) => el('button', { type: 'button', onclick: () => open(i) }, x.name));
  const rows = ROOTS.map((r, i) => el('div', { class: 'row' }, `${NAMES[i]}: `, el('button', { type: 'button', 'aria-label': t(`less of the factor ${NAMES[i]}`, `bớt nhân tử ${NAMES[i]}`), onclick: () => step(i, -1) }, '−'), nums[i], el('button', { type: 'button', 'aria-label': t(`more of the factor ${NAMES[i]}`, `thêm nhân tử ${NAMES[i]}`), onclick: () => step(i, 1) }, '+')));
  const drawers = [el('button', { type: 'button', onclick: () => put(true) }, t('Left: single', 'Bên trái: tách được')), el('button', { type: 'button', onclick: () => put(false) }, t('Right: not single', 'Bên phải: không tách được'))];
  const count = () => c.reduce((a, b) => a + b, 0);
  function step(i, d) {
    c[i] = Math.max(0, Math.min(2, c[i] + d)); const R = result(), n = count();
    if (!zero(R)) { const z = [].concat(...R).filter(x => !x).length; say.textContent = n ? t(`${z} of 4 windows show nought. All four must.`, `${z} trong 4 ô bằng không. Phải đủ cả bốn.`) : t('No factor at all is standing still, and that is not quiet.', 'Không lấy nhân tử nào thì chỉ là đứng yên, mà đứng yên đâu phải là im.'); }
    else if (n > 2) say.textContent = t('Quiet. But it can be done with fewer factors, and only the shortest recipe tells the truth.', 'Im rồi. Nhưng còn làm được với ít nhân tử hơn, và chỉ công thức ngắn nhất mới nói thật.');
    else say.textContent = t('Quiet, and shorter is not possible. Which drawer?', 'Im rồi, và không thể ngắn hơn. Ngăn nào đây?');
    draw();
  }
  function put(left) {
    const J = JOBS[j];
    if (!zero(result()) || count() > 2) say.textContent = t('First find the shortest recipe that makes the plate quiet. Before that it is a guess.', 'Trước hết hãy tìm công thức ngắn nhất làm tấm biển im. Chưa có nó thì chỉ là đoán.');
    else if (left === J.left) { done[j] = true; say.textContent = J.yes; }
    else say.textContent = J.mod ? t('Read it again. This board only knows 0 and 1. What is −1 there?', 'Đọc lại đi. Tấm bảng này chỉ biết 0 và 1. Ở đó −1 là gì?') : J.left ? t('Look at your factors. Is any of them there twice?', 'Nhìn lại các nhân tử của bạn. Có cái nào lấy hai lần không?') : t('Look at your factors. If everything were single directions, once would be enough.', 'Nhìn lại các nhân tử của bạn. Nếu mọi thứ đều là chiều riêng thì một lần đã đủ.');
    draw();
  }
  function open(i) { j = i; c = [0, 0, 0, 0]; say.textContent = JOBS[i].mod ? t('Here one counts on a clock with two hours. Take factors until all windows show nought.', 'Ở đây người ta đếm bằng đồng hồ hai giờ. Hãy lấy các nhân tử cho đến khi mọi ô đều bằng không.') : t('Take factors until all four windows on the right show nought. Take as few as you can.', 'Hãy lấy các nhân tử cho đến khi cả bốn ô bên phải đều bằng không. Càng ít càng tốt.'); draw(); }
  function draw() {
    const J = JOBS[j], R = result(), g = [el('rect', { width: W, height: H, fill: J.mod ? '#dfe3e6' : '#f6f1e3' })];
    const tx = (x, y, s, z, f) => el('text', { x, y, 'font-size': z, 'font-weight': 700, 'text-anchor': 'middle', fill: f }, s);
    const pane = (x, M, f) => { g.push(el('rect', { x, y: 26, width: 140, height: 140, rx: 6, fill: TIN, stroke: INK, 'stroke-width': 2.4 })); M.forEach((r, i) => r.forEach((v, k) => g.push(el('rect', { x: x + 6 + k * 67, y: 32 + i * 67, width: 61, height: 61, fill: PAPER, stroke: INK, 'stroke-width': 1.4 }), tx(x + 36 + k * 67, 70 + i * 67, m(v), 24, f(v))))); };
    pane(24, J.A, () => BLUE); g.push(el('path', { d: 'M184 96 H262 M250 88 L264 96 L250 104', fill: 'none', stroke: INK, 'stroke-width': 3 })); pane(290, R, v => v ? RED : GREEN);
    svg.replaceChildren(...g); nums.forEach((n, i) => { n.textContent = ` ${c[i]} `; });
    const rec = c.map((k, i) => k ? (ROOTS[i] ? `(${NAMES[i]})` : 't') + (k > 1 ? '²' : '') : '').join('') || '1';
    shows.textContent = t(`Your recipe is ${rec}. The windows show `, `Công thức của bạn là ${rec}. Các ô là `) + [].concat(...R).map(m).join(', ') + '.';
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = JOBS[i].name + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, shows, ...rows, el('div', { class: 'row' }, ...drawers), say); open(0);
});
