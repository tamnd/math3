Tales.start('two-wishes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', COL = ['#7a4a3a', '#5b6b4a', '#3f5f8f', '#a5562f', '#6b5b8c'], L = 'ABCDEF';
  // coats, hooks, where they hang at the start. The last job has no solution (sums.py).
  const JOBS = [[4, 6, [0, 0, 0, 0]], [5, 3, [0, 0, 0, 0, 0]], [4, 4, [0, 0, 1, 2]], [4, 4, [0, 1, 2, 3]]];
  const task = vi ? ['Việc 1/4: Bốn áo, sáu móc. Hãy làm ông đội trưởng cứu hỏa vui.', 'Việc 2/4: Năm áo, ba móc. Hãy làm ông giám đốc vui.', 'Việc 3/4: Bốn áo, bốn móc. Chỉ được chuyển một chiếc áo. Hãy làm cả hai ông vui.', 'Việc 4/4: Bốn áo, bốn móc. Hãy làm ông đội trưởng vui mà ông giám đốc không vui.']
    : ['Job 1/4: Four coats, six hooks. Make the officer happy.', 'Job 2/4: Five coats, three hooks. Make the director happy.', 'Job 3/4: Four coats, four hooks. You may move one coat only. Make both of them happy.', 'Job 4/4: Four coats, four hooks. Make the officer happy, but not the director.'];
  let job = 0, place = [], sel = 0, over = false;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Áo trên móc, ông đội trưởng và ông giám đốc' : 'Coats on hooks, the officer and the director' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), head = el('p', {}), coats = el('div', { class: 'row' }), hooks = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, on, off) => { const b = el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t); if (off) b.disabled = true; return b; };
  const count = () => { const c = Array(JOBS[job][1]).fill(0); place.forEach(h => c[h]++); return c; }, officer = () => count().every(n => n < 2), director = () => count().every(n => n > 0), moved = () => place.filter((h, i) => h !== JOBS[job][2][i]).length;
  function face(y, who, glad) {
    const g = [el('circle', { r: 17, fill: '#f3d2b0', stroke: INK, 'stroke-width': 1.8 }), el('circle', { cx: -6, cy: -1, r: 2, fill: INK }), el('circle', { cx: 6, cy: -1, r: 2, fill: INK }), el('path', { d: glad ? 'M-7 5 q7 8 14 0' : 'M-7 10 q7 -8 14 0', fill: 'none', stroke: INK, 'stroke-width': 2.2, 'stroke-linecap': 'round' })];
    if (who === 'o') g.push(el('path', { d: 'M-19 -6 Q-19 -26 0 -26 Q19 -26 19 -6 L23 -4 H-23 Z', fill: '#c99a2b', stroke: INK, 'stroke-width': 1.8 }));
    else g.push(el('path', { d: 'M-17 -6 Q-15 -22 0 -21 Q15 -22 17 -6 Q8 -14 -2 -13 Q-12 -13 -17 -6 Z', fill: '#5a4632', stroke: INK, 'stroke-width': 1.4 }), el('path', { d: 'M-16 14 Q0 26 16 14 L17 22 Q0 34 -17 22 Z M8 24 L12 42 L20 40 L15 21 Z', fill: '#c33c12', stroke: INK, 'stroke-width': 1.6 }));
    return el('g', { transform: `translate(384 ${y}) scale(1.25)` }, ...g);
  }
  function draw() {
    const m = JOBS[job][1], step = 336 / m, c = count(), kids = [el('rect', { width: 420, height: 236, fill: '#e9dcc3' }), el('rect', { x: 10, y: 42, width: 332, height: 11, rx: 3, fill: '#8a5a33', stroke: INK, 'stroke-width': 1.4 })];
    for (let j = 0; j < m; j++) {
      const x = 10 + step * (j + .5), on = place.map((h, i) => i).filter(i => place[i] === j), d = on.length > 1 ? Math.min(34, 92 / (on.length - 1)) : 0;
      kids.push(el('text', { x, y: 32, 'font-size': 18, 'text-anchor': 'middle', fill: INK }, L[j]), el('path', { d: `M${x - 3} 52 v7 q0 6 6 6 q5 0 4 -5`, fill: 'none', stroke: INK, 'stroke-width': 2.6 }));
      if (!c[j]) kids.push(el('circle', { cx: x, cy: 100, r: 21, fill: 'none', stroke: '#a5381a', 'stroke-width': 2.4, 'stroke-dasharray': '6 5' }));
      kids.push(el('rect', { x: x - step / 2, y: 6, width: step, height: 224, fill: 'transparent', style: 'cursor:pointer', onclick: () => put(j) }));
      on.forEach((i, k) => kids.push(el('g', { transform: `translate(${x} ${62 + k * d}) scale(.72)`, style: 'cursor:pointer', onclick: () => choose(i) }, el('path', { d: 'M-9 4 L-24 12 L-31 58 L-20 61 L-15 34 L-19 100 H19 L15 34 L20 61 L31 58 L24 12 L9 4 Q0 12 -9 4 Z', fill: COL[i], stroke: i === sel ? '#f0b429' : INK, 'stroke-width': i === sel ? 6 : 2, 'stroke-linejoin': 'round' }), el('text', { x: 0, y: 34, 'font-size': 22, 'text-anchor': 'middle', fill: '#fff' }, i + 1))));
    }
    kids.push(face(66, 'o', officer()), face(160, 'd', director()));
    svg.replaceChildren(...kids); head.textContent = task[job];
    coats.replaceChildren(...place.map((h, i) => btn(`${vi ? 'Áo' : 'Coat'} ${i + 1}`, () => choose(i), i === sel, over)));
    hooks.replaceChildren(...count().map((n, j) => btn(`${vi ? 'Móc' : 'Hook'} ${L[j]}`, () => put(j), place[sel] === j, over)));
    tools.replaceChildren(btn(vi ? 'Xong' : 'Done', done, false, over), btn(vi ? 'Không thể làm được' : 'It cannot be done', refuse, false, over), btn(vi ? 'Làm lại từ đầu' : 'Again', start));
  }
  const mood = () => { const c = count(), s = c.findIndex(n => n > 1), e = c.findIndex(n => !n); return `${s < 0 ? (vi ? 'Không móc nào chung.' : 'No hook is shared.') : (vi ? `Móc ${L[s]} có ${c[s]} chiếc áo.` : `Hook ${L[s]} has ${c[s]} coats.`)} ${e < 0 ? (vi ? 'Không móc nào trống.' : 'No hook is empty.') : (vi ? `Móc ${L[e]} trống.` : `Hook ${L[e]} is empty.`)}`; };
  function choose(i) { if (over) return; sel = i; draw(); say.textContent = vi ? `Đang cầm áo ${i + 1}, treo ở móc ${L[place[i]]}. Chọn móc mới cho nó.` : `You have coat ${i + 1} from hook ${L[place[i]]}. Choose a hook for it.`; }
  function put(j) {
    if (over) return;
    const old = place[sel]; place[sel] = j;
    if (job === 2 && moved() > 1) { place[sel] = old; say.textContent = vi ? 'Chỉ được chuyển một chiếc áo. Hãy trả chiếc kia về chỗ cũ trước đã.' : 'You may move one coat only. Put the other one back first.'; return; }
    draw(); say.textContent = mood();
  }
  function done() {
    const o = officer(), d = director(), good = [o, d, o && d, o && !d][job];
    if (!good) { say.textContent = `${mood()} ${vi ? ['Ông đội trưởng chưa vui.', 'Ông giám đốc chưa vui.', 'Chưa phải cả hai ông đều vui.', 'Không phải thế này.'][job] : ['The officer is not happy yet.', 'The director is not happy yet.', 'They are not both happy yet.', 'That is not what was asked.'][job]}`; return; }
    job++; place = JOBS[job][2].slice(); sel = 0; draw();
    say.textContent = vi ? ['', 'Ông đội trưởng vui. Ông giám đốc thì vẫn thấy móc trống: bốn chiếc áo không thể kín sáu cái móc.', 'Ông giám đốc vui. Ông đội trưởng thổi còi: năm chiếc áo mà ba cái móc thì phải có móc chung.', 'Cả hai ông đều vui, mỗi móc đúng một chiếc áo.'][job] : ['', 'The officer is happy. The director still sees empty hooks, for four coats cannot fill six of them.', 'The director is happy. The officer blows his whistle: with five coats on three hooks, somebody has to share.', 'Both of them are happy. Each hook has exactly one coat.'][job];
  }
  function refuse() {
    if (job < 3) { say.textContent = vi ? 'Làm được đấy. Hãy thử tiếp.' : 'It can be done. Go on trying.'; return; }
    over = true; draw(); say.textContent = vi ? 'Đúng vậy. Nếu không ai chung móc thì bốn chiếc áo chiếm bốn cái móc, và chẳng còn móc nào trống. Khi hai bên bằng nhau, điều ước này kéo theo điều ước kia.' : 'You are right. If nobody shares, four coats take up four hooks, and none is left empty. With equal numbers, one wish brings the other one along.';
  }
  function start() { job = 0; place = JOBS[0][2].slice(); sel = 0; over = false; draw(); say.textContent = vi ? 'Chọn một chiếc áo, rồi chọn móc cho nó.' : 'Choose a coat, and then a hook for it.'; }
  box.append(head, svg, coats, hooks, say, tools);
  start();
});
