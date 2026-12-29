Tales.start('two-machines', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36';
  // Machine: label, what it does, how it changes a formula. f is [text, needs brackets]. The wishes and their only orders are in sums.py.
  const M = { d: ['\u00d72', x => 2 * x, f => [`2\u00b7${wrap(f)}`, false]], t: ['\u00d73', x => 3 * x, f => [`3\u00b7${wrap(f)}`, false]], m: ['\u22121', x => x - 1, f => [`${f[0]} \u2212 1`, true]], p: ['+3', x => x + 3, f => [`${f[0]} + 3`, true]] };
  const JOBS = [[6, 'dm', 11], [3, 'ddm', 10], [4, 'pdm', 9], [5, 'dt', 36]];
  let job = 0, row = [], ran = false, over = false, tried = {};
  const wrap = f => f[1] ? `(${f[0]})` : f[0];
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Một con số chạy qua dãy máy' : 'A number runs through a row of machines' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), head = el('p', {}), pick = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, off) => { const b = el('button', { type: 'button', onclick: f }, t); if (off) b.disabled = true; return b; };
  const left = () => { const l = [...JOBS[job][1]]; row.forEach(c => l.splice(l.indexOf(c), 1)); return l; };
  const values = () => { const v = [JOBS[job][0]]; row.forEach(c => v.push(M[c][1](v[v.length - 1]))); return v; };
  const formula = () => row.reduce((f, c) => M[c][2](f), [String(JOBS[job][0]), false])[0];
  function draw() {
    const [a, ms, goal] = JOBS[job], n = ms.length, v = values(), dx = 360 / (2 * n), kids = [el('rect', { width: 420, height: 236, fill: '#e9dcc3' }), el('rect', { y: 168, width: 420, height: 14, fill: '#8a5a33', stroke: INK, 'stroke-width': 1.6 })];
    const num = (x, t, c) => { kids.push(el('circle', { cx: x, cy: 146, r: 22, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.2 }), el('text', { x, y: 153, 'font-size': 20, 'text-anchor': 'middle', fill: c || INK }, t)); };
    num(30, a);
    for (let i = 0; i < n; i++) {
      const x = 30 + (2 * i + 1) * dx, c = row[i], w = Math.min(64, dx * .95), last = i === n - 1;
      if (c) kids.push(el('path', { d: `M${x - 9} 104 V88 H${x + 9} V104`, fill: '#8a5a33', stroke: INK, 'stroke-width': 2 }), el('rect', { x: x - w / 2, y: 104, width: w, height: 64, rx: 8, fill: 'dt'.includes(c) ? '#f3d9a0' : '#cfe0d6', stroke: INK, 'stroke-width': 2.2 }), el('text', { x, y: 144, 'font-size': 24, 'text-anchor': 'middle', fill: INK }, M[c][0]));
      else kids.push(el('rect', { x: x - w / 2, y: 104, width: w, height: 64, rx: 8, fill: 'none', stroke: INK, 'stroke-width': 1.8, 'stroke-dasharray': '5 5' }));
      num(x + dx, ran && i < row.length ? v[i + 1] : '?', last && ran && v[n] !== goal ? '#a5381a' : INK);
    }
    kids.push(el('path', { d: 'M390 78 V122', stroke: INK, 'stroke-width': 3 }), el('rect', { x: 362, y: 32, width: 50, height: 46, fill: '#fffdf7', stroke: INK, 'stroke-width': 2 }), el('text', { x: 387, y: 63, 'font-size': 24, 'text-anchor': 'middle', fill: INK }, goal));
    if (ran) kids.push(el('text', { x: 24, y: 58, 'font-size': 22, fill: INK }, `${formula()} = ${v[n]}`));
    svg.replaceChildren(...kids);
    head.textContent = vi ? `Điều ước ${job + 1}/4: Số ${a} đi vào. Ông giám đốc muốn số ${goal} đi ra.` : `Wish ${job + 1}/4: The number ${a} goes in. The director wants ${goal} to come out.`;
    const l = left();
    pick.replaceChildren(...[...new Set(ms)].map(c => { const k = l.filter(x => x === c).length; return btn(`${vi ? 'Máy' : 'Machine'} ${M[c][0]}${k > 1 ? (vi ? ' (có hai)' : ' (two)') : ''}`, () => add(c), !k || over); }), btn(vi ? 'Lấy máy cuối ra' : 'Take out the last', back, !row.length || over));
    tools.replaceChildren(btn(vi ? 'Cho số chạy' : 'Send the number', run, over), btn(vi ? 'Ước thế không được' : 'It cannot be granted', refuse, over), btn(vi ? 'Làm lại từ đầu' : 'Again', start));
  }
  function add(c) { row.push(c); ran = false; draw(); const k = left().length; say.textContent = k ? (vi ? `Máy ${M[c][0]} đứng ở vị trí ${row.length}. Còn ${k} máy nữa.` : `Machine ${M[c][0]} stands in place ${row.length}. ${k} more to go.`) : (vi ? 'Đủ máy rồi. Bạn đoán số nào sẽ đi ra? Rồi cho số chạy.' : 'All machines are in the row. What do you think will come out? Then send the number.'); }
  function back() { const c = row.pop(); ran = false; draw(); say.textContent = vi ? `Đã lấy máy ${M[c][0]} ra.` : `Machine ${M[c][0]} is out again.`; }
  function run() {
    const [a, ms, goal] = JOBS[job];
    if (left().length) { say.textContent = vi ? 'Máy nào cũng phải đứng trong dãy đã.' : 'First every machine must stand in the row.'; return; }
    ran = true; draw();
    const v = values(), path = v.join(', '), z = v[v.length - 1];
    if (job === 3) { tried[row.join('')] = 1; say.textContent = Object.keys(tried).length < 2 ? (vi ? `${path}. Ra ${z}, không phải ${goal}.` : `${path}. That is ${z}, not ${goal}.`) : (vi ? `${path}. Lại là ${z}. Cả hai thứ tự đều cho cùng một số.` : `${path}. It is ${z} again. Both orders give the same number.`); return; }
    if (z !== goal) { say.textContent = vi ? `${path}. Ra ${z}, không phải ${goal}. Vẫn những máy ấy, hãy thử thứ tự khác.` : `${path}. That is ${z}, not ${goal}. The machines are right, so try another order.`; return; }
    job++; row = []; ran = false; draw();
    say.textContent = vi ? `${path}. Đúng số ${goal}! Đây là điều ước tiếp theo.` : `${path}. That is ${goal}! Here is the next wish.`;
  }
  function refuse() {
    if (job < 3) { say.textContent = vi ? 'Được đấy. Có một thứ tự cho ra đúng số ấy.' : 'It can. There is one order that gives this number.'; return; }
    over = true; draw(); say.textContent = vi ? 'Đúng vậy. Hai máy này đứng thế nào cũng ra 30, vì nhân 2 rồi nhân 3 hay ngược lại đều là nhân 6. Có những cặp không kén thứ tự.' : 'You are right. These two give 30 in either order, because both ways it is times 6. Some pairs do not mind who goes first.';
  }
  function start() { job = 0; row = []; ran = false; over = false; tried = {}; draw(); say.textContent = vi ? 'Chọn máy nào làm việc trước.' : 'Choose the machine that works first.'; }
  box.append(head, svg, pick, say, tools);
  start();
});
