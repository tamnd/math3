Tales.start('put-it-in', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, INK = '#3b3a36', IRON = '#6d7680', PAPER = '#fffdf7', RED = '#c2410c', GREEN = '#15803d', BLUE = '#1d4ed8';
  const m = n => String(n).replace('-', '−'), JAR = ['1', 'x', 'x²', 'x³'], two = v => `${m(v[0])}, ${m(v[1])}`;
  const beat = (A, v) => A.map(r => r[0] * v[0] + r[1] * v[1]), same = (a, b) => a.every((x, i) => x === b[i]);
  const slips = (A, v) => { const s = [v]; for (let k = 0; k < 3; k++) s.push(beat(A, s[k])); return s; }, mix = (p, s) => [0, 1].map(i => p.reduce((a, c, k) => a + c * s[k][i], 0));
  const show = p => { let s = ''; for (let k = 3; k >= 0; k--) if (p[k]) { const a = Math.abs(p[k]); s += (s ? (p[k] < 0 ? ' − ' : ' + ') : p[k] < 0 ? '−' : '') + (a === 1 && k ? '' : a) + (k ? JAR[k] : ''); } return s || '0'; };
  const FIB = [[1, 1], [1, 0]], SYM = [[2, 1], [1, 2]];
  const JOBS = [
    { name: t('What is the one?', 'Số một là gì?'), A: FIB, starts: [[1, 0], [2, 0], [0, 0]] },
    { name: t('A shorter one', 'Ngắn hơn'), A: FIB, starts: [[1, 0], [0, 1]], goal: [[3, 3], [3, 0]], jars: 2 },
    { name: t('One stays, one turns', 'Một đứng, một quay'), A: SYM, starts: [[1, 1], [1, -1]], goal: [[1, 1], [-1, 1]], jars: 3 }];
  let j = 0, p, way = -1; const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} 300`, role: 'img', 'aria-label': t('The slips for each start, and what the recipe makes of them', 'Các mảnh giấy của từng khởi đầu, và kết quả của công thức') });
  const shows = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div'), again = el('button', { type: 'button', onclick: () => open(j) }, t('From the start', 'Làm lại'));
  const tabs = JOBS.map((x, i) => el('button', { type: 'button', onclick: () => open(i) }, x.name));
  const WAYS = [t('1 off each dial', 'Bớt 1 ở mỗi mặt số'), t('slip 1 once more', 'Bớt mảnh số 1'), t('slip 0', 'Bớt mảnh số 0')];
  const ways = WAYS.map((s, i) => el('button', { type: 'button', onclick: () => { way = i; judge(); draw(); } }, s));
  const step = (k, d) => { p[k] = Math.max(-5, Math.min(5, p[k] + d)); judge(); draw(); };
  const out = s => { if (j) return mix(p, s); const v = mix([0, 1, 0, 1], s); return way < 0 ? null : way === 0 ? v.map(x => x - 1) : mix(way === 1 ? [0, 0, 0, 1] : [-1, 1, 0, 1], s); };
  function judge() {
    const J = JOBS[j];
    if (!j) {
      if (way === 0) say.textContent = t('Look at the third row. Out of nought and nought this makes −1, −1. And the second row is not twice the first. No plate can do that.', 'Nhìn hàng thứ ba. Từ không và không mà ra −1, −1. Còn hàng thứ hai không gấp đôi hàng đầu. Chẳng tấm biển nào làm được thế.');
      else if (way === 1) say.textContent = t('This is a machine: nothing out of nothing, and twice as much out of twice as much. But slip 1 is one beat, so you have taken away an x and not a one.', 'Đây đúng là một cỗ máy: không thì ra không, gấp đôi thì ra gấp đôi. Nhưng mảnh số 1 là một nhịp, nên bạn đã bớt x chứ không phải bớt một.');
      else { done[0] = true; say.textContent = t('That is it. Slip 0 is the beat of nought turns, the start itself. Nothing comes out of nothing, and twice as much out of twice as much.', 'Đúng rồi. Mảnh số 0 là nhịp có không vòng quay, tức là chính khởi đầu. Không thì ra không, gấp đôi thì ra gấp đôi.'); }
      return;
    }
    const ok = J.starts.map((v, i) => same(mix(p, slips(J.A, v)), J.goal[i])), n = ok.filter(Boolean).length;
    if (n === 2) { done[j] = true; say.textContent = j === 1 ? t('Both starts agree, so the two recipes are the same machine. One beat three times over does the work of three turns.', 'Cả hai khởi đầu đều khớp, nên hai công thức là cùng một cỗ máy. Một nhịp lấy ba lần làm thay ba vòng quay.') : t(`The recipe ${show(p)} is a mirror. The first arrow has the number 3, and 3 in the recipe gives 1. The second has the number 1, and 1 in the recipe gives −1.`, `Công thức ${show(p)} là một tấm gương. Mũi tên thứ nhất mang số 3, thay 3 vào công thức được 1. Mũi tên thứ hai mang số 1, thay 1 vào thì được −1.`); }
    else say.textContent = n ? t('One of the two starts is right. A recipe must be right for both.', 'Một trong hai khởi đầu đã đúng. Công thức phải đúng với cả hai.') : t('Not yet. Put other numbers in front of the slips.', 'Chưa được. Hãy đổi các số đứng trước mảnh giấy.');
  }
  function open(i) {
    j = i; p = [0, 0, 0, 0]; way = -1;
    say.textContent = [t('Three beats plus one beat, less one. Choose what the one is, and look at all three starts.', 'Ba nhịp cộng một nhịp, trừ một. Hãy chọn xem số một là gì, và nhìn cả ba khởi đầu.'), t('Make 3, 3 and 3, 0 with slips 0 and 1 only. Then you have saved two turns.', 'Hãy làm ra 3, 3 và 3, 0 mà chỉ dùng mảnh số 0 và số 1. Thế là bạn bớt được hai vòng quay.'), t('A new plate. Make a recipe that leaves the start 1, 1 as it is and turns 1, −1 round to −1, 1.', 'Tấm biển mới. Hãy tìm công thức để khởi đầu 1, 1 giữ nguyên, còn 1, −1 quay ngược thành −1, 1.')][i]; draw();
  }
  function draw() {
    const J = JOBS[j], n = J.starts.length, H = 44 + n * 82, g = [el('rect', { width: W, height: H, fill: '#f6f1e3' })];
    const tx = (x, y, s, z, f = INK) => el('text', { x, y, 'font-size': z, 'font-weight': 700, 'text-anchor': 'middle', fill: f }, s);
    const card = (x, y, v, f) => g.push(el('rect', { x: x - 27, y, width: 54, height: 66, rx: 4, fill: PAPER, stroke: f, 'stroke-width': 2 }), ...(v ? v.map((a, i) => tx(x, y + 27 + i * 27, m(a), 21, f)) : [tx(x, y + 42, '?', 24, f)]));
    const use = j ? p : [way === 2 ? -1 : 0, way === 1 ? 0 : 1, 0, 1];
    [0, 1, 2, 3].forEach(k => g.push(tx(46 + k * 74, 26, `${k}`, 18, IRON)));
    J.starts.forEach((v, i) => { const s = slips(J.A, v), r = out(s), y = 38 + i * 82; s.forEach((a, k) => card(46 + k * 74, y, a, use[k] ? BLUE : '#a8a293')); g.push(tx(328, y + 40, '→', 24, IRON)); card(374, y, r, !r ? IRON : j ? (same(r, J.goal[i]) ? GREEN : RED) : way === 0 && i ? RED : way ? GREEN : INK); if (j) g.push(tx(430, y + 26, m(J.goal[i][0]), 17, IRON), tx(430, y + 53, m(J.goal[i][1]), 17, IRON)); });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren(...g);
    shows.textContent = j ? t(`Your recipe is ${show(p)}. `, `Công thức của bạn là ${show(p)}. `) + J.starts.map((v, i) => t(`From ${two(v)} comes ${two(out(slips(J.A, v)))}, and it should be ${two(J.goal[i])}.`, `Từ ${two(v)} ra ${two(out(slips(J.A, v)))}, cần ra ${two(J.goal[i])}.`)).join(' ') : way < 0 ? '' : J.starts.map(v => t(`From ${two(v)} comes ${two(out(slips(J.A, v)))}.`, `Từ ${two(v)} ra ${two(out(slips(J.A, v)))}.`)).join(' ');
    rows.replaceChildren(...(j ? JAR.slice(0, J.jars).map((s, k) => el('div', { class: 'row' }, t(`slip ${k}, jar ${s} `, `mảnh số ${k}, lọ ${s} `), el('button', { type: 'button', 'aria-label': t(`less of slip ${k}`, `bớt mảnh số ${k}`), onclick: () => step(k, -1) }, '−'), ` ${m(p[k])} `, el('button', { type: 'button', 'aria-label': t(`more of slip ${k}`, `thêm mảnh số ${k}`), onclick: () => step(k, 1) }, '+'))) : [el('div', { class: 'row' }, ...ways)]));
    ways.forEach((x, i) => x.setAttribute('aria-pressed', i === way)); tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = JOBS[i].name + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, shows, rows, el('div', { class: 'row' }, again), say); open(0);
});
