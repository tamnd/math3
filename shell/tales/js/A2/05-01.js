Tales.start('recipe-division', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 262, INK = '#3b3a36', IRON = '#6d7680', PAPER = '#fffdf7', RED = '#c2410c', BLUE = '#1d4ed8', GREEN = '#15803d';
  const m = n => String(n).replace('-', '−'), JAR = ['1', 'x', 'x²', 'x³', 'x⁴'];
  const deg = p => { let k = p.length - 1; while (k >= 0 && !p[k]) k--; return k; };
  const show = p => { const d = deg(p); if (d < 0) return '0'; let s = ''; for (let k = d; k >= 0; k--) if (p[k]) { const a = Math.abs(p[k]); s += (s ? (p[k] < 0 ? ' − ' : ' + ') : p[k] < 0 ? '−' : '') + (a === 1 && k ? '' : a) + (k ? JAR[k] : ''); } return s; };
  const JOBS = [
    { name: t('Cake by sheet', 'Bánh chia tấm'), a: [-1, 0, 0, 1], b: [-1, 0, 1] },
    { name: t('Gingerbread by bar', 'Bánh gừng chia thanh'), a: [1, 0, 1], b: [1, 1] },
    { name: t('Largest common part', 'Phần chung lớn nhất'), a: [-1, 1, -1, 1], b: [-2, 1, 1], chain: true }];
  let j = 0, r, b, q, c = 1, k = 0, over = false; const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('The rest, the piece that is taken away, and the divisor, in columns of jars', 'Phần dư, phần đem bớt đi và số chia, xếp theo cột lọ') });
  const shows = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const tabs = JOBS.map((x, i) => el('button', { type: 'button', onclick: () => open(i) }, x.name));
  const rowA = el('div', { class: 'row' }), rowB = el('div', { class: 'row' }), num = el('span', { style: 'white-space:nowrap' });
  const powers = [0, 1, 2].map(i => el('button', { type: 'button', 'aria-label': t(`jar ${JAR[i]}`, `lọ ${JAR[i]}`), onclick: () => { k = i; draw(); } }, JAR[i]));
  const step = d => { c += d; if (!c) c += d; c = Math.max(-5, Math.min(5, c)); draw(); };
  const minus = el('button', { type: 'button', 'aria-label': t('number less', 'bớt số'), onclick: () => step(-1) }, '−'), plus = el('button', { type: 'button', 'aria-label': t('number more', 'thêm số'), onclick: () => step(1) }, '+');
  const take = el('button', { type: 'button', onclick: away }, t('Take away', 'Bớt đi')), next = el('button', { type: 'button', onclick: turn }, t('The rest divides now', 'Giờ lấy phần dư làm số chia')), again = el('button', { type: 'button', onclick: () => open(j) }, t('From the start', 'Làm lại'));
  const piece = () => { const p = [0, 0, 0, 0, 0]; b.forEach((v, i) => { if (v && i + k < 5) p[i + k] = v * c; }); return p; };
  function away() {
    const p = piece(), d0 = deg(r); if (deg(b) + k > 4) return;
    r = r.map((v, i) => v - p[i]); q[k] += c; const d = deg(r), n = deg(b);
    if (d > d0) say.textContent = t('Now the rest is longer than before. That piece was too long. You can take it back with the opposite number.', 'Phần dư lại dài hơn lúc trước. Phần vừa bớt dài quá. Bạn có thể trả lại bằng số đối của nó.');
    else if (d >= n) say.textContent = d < d0 ? t(`The highest jar is gone. The rest still reaches the jar ${JAR[d]}, so the divisor goes in again.`, `Lọ cao nhất đã hết. Phần dư vẫn còn tới lọ ${JAR[d]}, nên số chia vẫn vào được nữa.`) : t('The highest jar is still there. Which piece empties it?', 'Lọ cao nhất vẫn còn. Phần nào thì làm nó hết?');
    else { over = true; end(d); }
    draw();
  }
  function end(d) {
    if (!JOBS[j].chain) { done[j] = true; say.textContent = j ? t(`The rest is ${show(r)}, a plain number. So the two share nothing with an x in it. With odd tins both are even, and that is all.`, `Phần dư là ${show(r)}, chỉ là một con số. Vậy hai công thức chẳng có phần chung nào chứa x. Khuôn lẻ thì cả hai đều chẵn, thế thôi.`) : t('It goes in x times, and x − 1 is left. The rest is shorter than the sheet, so you stop. That is the finger.', 'Vào được x lần, còn dư x − 1. Phần dư ngắn hơn tấm hạnh nhân nên dừng ở đây. Đó chính là thanh bánh.'); return; }
    if (d < 0) { done[2] = true; say.textContent = t(`Nothing is left. The last divisor, ${show(b)}, goes into both recipes, and nothing longer does.`, `Không còn dư. Số chia cuối cùng, ${show(b)}, vào được cả hai công thức, và không có gì dài hơn vào được.`); }
    else say.textContent = t(`The rest is ${show(r)}, and it is shorter than the divisor. Whatever goes into both recipes goes into it. Now let the rest divide.`, `Phần dư là ${show(r)}, ngắn hơn số chia. Cái gì vào được cả hai công thức thì vào được nó. Giờ hãy lấy phần dư làm số chia.`);
  }
  function turn() {
    const l = r[deg(r)], old = r; [r, b] = [[0, 1, 2, 3, 4].map(i => b[i] || 0), r.slice(0, deg(r) + 1).map(v => v / l)]; q = [0, 0, 0, 0, 0]; over = false; c = 1; k = 0;
    say.textContent = (l !== 1 ? t(`A number in front does not count, so ${show(old)} becomes ${show(b)}. `, `Con số đứng trước không quan trọng, nên ${show(old)} thành ${show(b)}. `) : '') + t('How often does it go into the old divisor?', 'Nó vào số chia cũ được mấy lần?'); draw();
  }
  function open(i) {
    j = i; r = [0, 1, 2, 3, 4].map(x => JOBS[i].a[x] || 0); b = [...JOBS[i].b]; q = [0, 0, 0, 0, 0]; c = 1; k = 0; over = false;
    say.textContent = t(`Divide ${show(r)} by ${show(b)}. Choose a number and a jar for the piece, and look at the blue row.`, `Chia ${show(r)} cho ${show(b)}. Hãy chọn một số và một lọ cho phần đem bớt, rồi nhìn hàng màu xanh.`); draw();
  }
  function draw() {
    const g = [el('rect', { width: W, height: H, fill: '#f6f1e3' })], X = i => 418 - i * 72, p = piece(), left = r.map((v, i) => v - p[i]);
    const tx = (x, y, s, z, f = INK, a = 'middle') => el('text', { x, y, 'font-size': z, 'font-weight': 700, 'text-anchor': a, fill: f }, s);
    const row = (y, v, f) => v.forEach((n, i) => g.push(el('rect', { x: X(i) - 30, y: y - 20, width: 60, height: 38, rx: 5, fill: PAPER, stroke: f, 'stroke-width': n ? 2.6 : .8 }), tx(X(i), y + 6, m(n), 20, n ? f : '#a8a293')));
    JAR.forEach((s, i) => g.push(tx(X(i), 26, s, 19, IRON)));
    row(62, r, INK);
    if (over) g.push(tx(230, 150, show(r) === '0' ? t('no rest', 'không còn dư') : t('the rest', 'phần dư') + ': ' + show(r), 24, GREEN));
    else { row(118, p, BLUE); g.push(tx(60, 125, '−', 26, BLUE), el('line', { x1: 40, y1: 148, x2: 452, y2: 148, stroke: INK, 'stroke-width': 2.2 })); row(180, left, deg(left) < deg(r) ? GREEN : RED); }
    g.push(tx(230, 240, t('divisor', 'số chia') + ' ' + show(b) + ', ' + t('so far', 'đã bớt') + ' ' + show(q) + ' ' + t('times', 'lần'), 17, IRON));
    svg.replaceChildren(...g);
    shows.textContent = over ? t(`It went in ${show(q)} times.`, `Đã vào được ${show(q)} lần.`) : t(`Rest ${show(r)}. The piece is ${show([0, 1, 2].map(i => i === k ? c : 0))} times ${show(b)}, that is ${show(p)}. Then ${show(left)} would be left.`, `Phần dư ${show(r)}. Phần đem bớt là ${show([0, 1, 2].map(i => i === k ? c : 0))} lần ${show(b)}, tức là ${show(p)}. Bớt rồi sẽ còn ${show(left)}.`);
    num.replaceChildren(t('number ', 'số '), minus, ` ${m(c)} `, plus);
    powers.forEach((x, i) => { x.setAttribute('aria-pressed', i === k); x.disabled = deg(b) + i > 4; });
    rowA.replaceChildren(...(over ? [] : [num, ...powers, take])); rowB.replaceChildren(...(over && JOBS[j].chain && deg(r) >= 0 ? [next] : []), again);
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = JOBS[i].name + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, shows, rowA, rowB, say); open(0);
});
