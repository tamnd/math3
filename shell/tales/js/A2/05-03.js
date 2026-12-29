Tales.start('add-the-slips', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, INK = '#3b3a36', IRON = '#6d7680', PAPER = '#fffdf7', RED = '#c2410c', GREEN = '#15803d', BLUE = '#1d4ed8';
  const m = n => String(n).replace('-', '−'), JAR = ['1', 'x', 'x²', 'x³'], list = v => v.map(m).join(', ');
  const beat = (A, v) => A.map(r => r.reduce((s, a, i) => s + a * v[i], 0)), slips = (A, v) => { const s = [v]; for (let k = 0; k < 3; k++) s.push(beat(A, s[k])); return s; };
  const mix = (p, s) => s[0].map((_, i) => p.reduce((a, c, k) => a + c * s[k][i], 0)), quiet = v => v.every(x => !x);
  const show = p => { let s = ''; for (let k = 3; k >= 0; k--) if (p[k]) { const a = Math.abs(p[k]); s += (s ? (p[k] < 0 ? ' − ' : ' + ') : p[k] < 0 ? '−' : '') + (a === 1 && k ? '' : a) + (k ? JAR[k] : ''); } return s || '0'; };
  const deg = p => { let k = 3; while (k >= 0 && !p[k]) k--; return k; };
  const JOBS = [
    { name: t('Two dials', 'Hai mặt số'), A: [[1, 1], [1, 0]], starts: [[1, 0]], d: 2, win: t('The last slip is the sum of the two before it. So three slips are enough for two dials, and nothing shorter does it.', 'Mảnh cuối là tổng của hai mảnh trước. Vậy hai mặt số thì ba mảnh là đủ, và không gì ngắn hơn làm được.') },
    { name: t('Three dials', 'Ba mặt số'), A: [[0, -1, 0], [1, 0, 0], [0, 0, 0]], starts: [[1, 0, 1]], d: 3, win: t('Everything cancels, and the machine still turns. This is the recipe of the tale.', 'Tất cả triệt tiêu, mà cỗ máy vẫn quay. Đây là công thức trong truyện.') },
    { name: t('Two starts', 'Hai khởi đầu'), A: [[0, 1, 0], [1, 0, 0], [0, 0, 2]], starts: [[1, 0, 0], [0, 0, 1]], d: 3, win: t('Both are quiet. The first start wants x² − 1 and the second wants x − 2. Your recipe is the product of the two, not the sum.', 'Cả hai đều im. Khởi đầu thứ nhất cần x² − 1, khởi đầu thứ hai cần x − 2. Công thức của bạn là tích của hai cái ấy, không phải tổng.') }];
  let j = 0, p; const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} 200`, role: 'img', 'aria-label': t('The slips of each start and their sum', 'Các mảnh giấy của từng khởi đầu và tổng của chúng') });
  const shows = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), again = el('button', { type: 'button', onclick: () => open(j) }, t('From the start', 'Làm lại'));
  const tabs = JOBS.map((x, i) => el('button', { type: 'button', onclick: () => open(i) }, x.name)), nums = JAR.map(() => el('span'));
  const rows = JAR.map((s, k) => el('div', { class: 'row' }, t(`slip ${k}, jar ${s} `, `mảnh số ${k}, lọ ${s} `), el('button', { type: 'button', 'aria-label': t(`less of slip ${k}`, `bớt mảnh số ${k}`), onclick: () => step(k, -1) }, '−'), nums[k], el('button', { type: 'button', 'aria-label': t(`more of slip ${k}`, `thêm mảnh số ${k}`), onclick: () => step(k, 1) }, '+')));
  function step(k, d) {
    p[k] = Math.max(-5, Math.min(5, p[k] + d)); const J = JOBS[j], S = J.starts.map(v => mix(p, slips(J.A, v))), n = S.filter(quiet).length, all = n === S.length;
    if (deg(p) < 0) say.textContent = t('Nothing of everything gives nothing. That does not count.', 'Chẳng lấy gì thì chẳng ra gì. Thế không tính.');
    else if (all && deg(p) === J.d) { done[j] = true; say.textContent = J.win + (Math.abs(p[J.d]) !== 1 ? t(` You have taken it ${Math.abs(p[J.d])} times.`, ` Bạn đã lấy nó ${Math.abs(p[J.d])} lần.`) : ''); }
    else if (all) say.textContent = t('That is nought. But there is a shorter recipe, and yours is a multiple of it. Can you do it without the last slip?', 'Được số không rồi. Nhưng còn công thức ngắn hơn, và công thức của bạn là bội của nó. Bỏ mảnh cuối thì có làm được không?');
    else if (n) say.textContent = t('One start is quiet, and the other is not. The same recipe must work for both.', 'Một khởi đầu đã im, khởi đầu kia thì chưa. Cùng một công thức phải dùng được cho cả hai.');
    else say.textContent = t('Something is still left. Look at the dial that is not nought.', 'Vẫn còn sót. Hãy nhìn mặt số nào chưa bằng không.');
    draw();
  }
  function open(i) {
    j = i; p = [0, 0, 0, 0];
    say.textContent = i < 2 ? t('Choose the numbers so that the sum of the slips is nought on each dial.', 'Hãy chọn các số sao cho tổng các mảnh giấy bằng không ở mọi mặt số.') : t('Two starts on one machine. Find one recipe that makes both quiet.', 'Hai khởi đầu trên cùng một cỗ máy. Hãy tìm một công thức làm im cả hai.'); draw();
  }
  function draw() {
    const J = JOBS[j], n = J.A.length, h = n * 26 + 12, H = 36 + J.starts.length * (h + 14), g = [el('rect', { width: W, height: H, fill: '#f6f1e3' })];
    const tx = (x, y, s, z, f = INK) => el('text', { x, y, 'font-size': z, 'font-weight': 700, 'text-anchor': 'middle', fill: f }, s);
    const card = (x, y, v, f) => g.push(el('rect', { x: x - 27, y, width: 54, height: h, rx: 4, fill: PAPER, stroke: f, 'stroke-width': 2 }), ...v.map((a, i) => tx(x, y + 25 + i * 26, m(a), 20, f)));
    [0, 1, 2, 3].forEach(k => g.push(tx(48 + k * 80, 24, k, 18, IRON)));
    J.starts.forEach((v, i) => { const s = slips(J.A, v), r = mix(p, s), y = 34 + i * (h + 14); s.forEach((a, k) => card(48 + k * 80, y, a, p[k] ? BLUE : '#a8a293')); g.push(tx(350, y + h / 2 + 8, '=', 24, IRON)); card(408, y, r, quiet(r) ? (deg(p) < 0 ? IRON : GREEN) : RED); });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren(...g); nums.forEach((x, k) => { x.textContent = ` ${m(p[k])} `; });
    shows.textContent = t(`Your recipe is ${show(p)}. The sum is `, `Công thức của bạn là ${show(p)}. Tổng là `) + J.starts.map(v => list(mix(p, slips(J.A, v)))).join(t(' for the first start and ', ' với khởi đầu thứ nhất và ')) + (J.starts.length > 1 ? t(' for the second.', ' với khởi đầu thứ hai.') : '.');
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = JOBS[i].name + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, shows, ...rows, el('div', { class: 'row' }, again), say); open(0);
});
