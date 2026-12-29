Tales.start('first-shift', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', COL = ['#3f5f8f', '#9b2f3f', '#2f6b5e', '#b9975b', '#6b5b8c'];
  const name = vi ? ['áo xanh lam', 'áo đỏ', 'áo xanh lá', 'áo vàng', 'áo tím'] : ['the blue coat', 'the red coat', 'the green coat', 'the yellow coat', 'the purple coat'];
  // The four jobs. test looks at the hooks of the five coats after the bell has found exactly one for each. The last job has no solution: five coats, four hooks (sums.py).
  const jobs = [[vi ? 'Khách nào cũng phải được trả lời, và chỉ một câu trả lời.' : 'Each guest must get an answer, and only one.', () => true, [[0, 1], [1, 0], [1, 2], [3, 3], [4, 2]], ''],
    [vi ? 'Chỉ dùng một cái móc cho cả năm chiếc áo.' : 'Use one hook only, for all five coats.', h => new Set(h).size === 1, [], vi ? 'Có áo treo ở móc khác.' : 'Some coat hangs on another hook.'],
    [vi ? 'Không để trống cái móc nào.' : 'Leave no hook empty.', h => new Set(h).size === 4, [], vi ? 'Vẫn còn móc trống.' : 'A hook is still empty.'],
    [vi ? 'Không có hai chiếc áo nào chung một móc.' : 'No two coats share a hook.', h => new Set(h).size === 5, [], vi ? 'Có hai chiếc áo chung một móc.' : 'Two coats share a hook.']];
  let job = 0, arrows = [], coat = 0, over = false;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Năm chiếc áo, bốn cái móc và các mũi tên' : 'Five coats, four hooks and the arrows' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), coats = el('div', { class: 'row' }), hooks = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t);
  const cx = i => 50 + 80 * i, hx = j => 90 + 80 * j, has = (i, j) => arrows.some(a => a[0] === i && a[1] === j);
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#e9dcc3' }), el('rect', { x: 40, y: 170, width: 340, height: 10, rx: 3, fill: '#8a5a33', stroke: INK })];
    for (let i = 0; i < 5; i++) {
      if (i === coat) kids.push(el('rect', { x: cx(i) - 32, y: 8, width: 64, height: 88, rx: 8, fill: '#fff6d8', stroke: '#c79a2b', 'stroke-width': 2.4 }));
      kids.push(el('g', { transform: `translate(${cx(i)} 14) scale(.72)`, style: 'cursor:pointer', onclick: () => pick(i) }, el('path', { d: 'M-9 4 L-24 12 L-31 58 L-20 61 L-15 34 L-19 100 H19 L15 34 L20 61 L31 58 L24 12 L9 4 Q0 12 -9 4 Z', fill: COL[i], stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }), el('path', { d: 'M0 10 V100', stroke: INK })));
    }
    for (let j = 0; j < 4; j++) kids.push(el('path', { d: `M${hx(j) - 2} 180 v7 q0 7 6 7 q6 0 5 -6`, fill: 'none', stroke: INK, 'stroke-width': 3 }), el('text', { x: hx(j), y: 224, 'font-size': 18, 'text-anchor': 'middle', fill: INK }, 'ABCD'[j]), el('rect', { x: hx(j) - 38, y: 166, width: 76, height: 66, fill: 'transparent', style: 'cursor:pointer', onclick: () => toggle(j) }));
    for (const [i, j] of arrows) kids.push(Tales.arrow(cx(i), 98, hx(j) + (i - 2) * 6, 164, COL[i], 3));
    svg.replaceChildren(...kids);
    task.textContent = `${vi ? 'Việc' : 'Job'} ${job + 1}/4: ${jobs[job][0]}`;
    coats.replaceChildren(...name.map((n, i) => btn(n, () => pick(i), i === coat)));
    hooks.replaceChildren(...[0, 1, 2, 3].map(j => btn(`${vi ? 'Móc' : 'Hook'} ${'ABCD'[j]}`, () => toggle(j), has(coat, j))));
    tools.replaceChildren(btn(vi ? 'Rung chuông' : 'Ring the bell', ring), btn(vi ? 'Việc này không làm được' : 'This job cannot be done', cannot), btn(vi ? 'Làm lại' : 'Again', start));
  }
  function pick(i) { coat = i; draw(); say.textContent = vi ? `Đang chọn ${name[i]}. Giờ chạm vào một cái móc.` : `You have ${name[i]}. Now tap a hook.`; }
  function toggle(j) {
    if (over) return;
    has(coat, j) ? arrows = arrows.filter(a => a[0] !== coat || a[1] !== j) : arrows.push([coat, j]);
    const n = arrows.filter(a => a[0] === coat).length; draw();
    say.textContent = vi ? `Từ ${name[coat]} có ${n} mũi tên đi ra.` : `${n} ${n === 1 ? 'arrow goes' : 'arrows go'} out from ${name[coat]}.`;
  }
  function next(t) { job++; if (job === 4) { over = true; job = 3; draw(); say.textContent = t; return; } arrows = jobs[job][2].slice(); coat = 0; draw(); say.textContent = `${t} ${vi ? 'Sang việc tiếp theo.' : 'On to the next job.'}`; }
  function ring() {
    if (over) return;
    for (let i = 0; i < 5; i++) {
      const n = arrows.filter(a => a[0] === i).length; if (n === 1) continue;
      coat = i; draw(); say.textContent = n ? (vi ? `Khách có ${name[i]} phải chạy đến ${n} cái móc. Thế này chưa phải là một hàm số.` : `The guest with ${name[i]} has to run to ${n} hooks. This is not a function.`) : (vi ? `Khách có ${name[i]} đứng đó mà không có câu trả lời. Thế này chưa phải là một hàm số.` : `The guest with ${name[i]} stands there and gets no answer. This is not a function.`); return;
    }
    const h = [0, 1, 2, 3, 4].map(i => arrows.find(a => a[0] === i)[1]);
    if (jobs[job][1](h)) next(vi ? 'Cả năm người khách đều về với đúng chiếc áo của mình.' : 'All five guests go home with the right coat.');
    else say.textContent = `${vi ? 'Ai cũng có câu trả lời, vậy đây là một hàm số. Nhưng việc thì chưa xong.' : 'Everybody gets an answer, so it is a function. But the job is not done.'} ${jobs[job][3]}`;
  }
  function cannot() {
    if (over) return;
    if (job === 3) next(vi ? 'Đúng thế. Có năm chiếc áo mà chỉ có bốn cái móc, nên thế nào cũng có hai chiếc chung nhau. Người gác đêm gật đầu.' : 'That is right. There are five coats and only four hooks, so two coats must share. The night porter nods.');
    else say.textContent = vi ? 'Việc này làm được. Hãy thử lại.' : 'This one can be done. Try again.';
  }
  function start() { job = 0; over = false; arrows = jobs[0][2].slice(); coat = 0; draw(); say.textContent = vi ? 'Bản danh sách đêm qua có lỗi. Hãy sửa rồi rung chuông.' : 'There are faults in the list of last night. Mend it, then ring the bell.'; }
  box.append(task, svg, coats, hooks, say, tools);
  start();
});
