Tales.start('laws', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', W = 420, H = 210, factors = [2, -1, .5, 0];
  const n = x => num(x, 2), pick = a => a[Math.floor(Math.random() * a.length)], ink = '#2b2b33';
  const pair = v => `(${v.map(n).join(vi ? '; ' : ', ')})`;
  const poly = p => { const s = [n(p[0]), n(p[1]) + 'x', n(p[2]) + 'x²'].filter((t, i) => p[i]).map((t, i) => !i ? t : /[-−]/.test(t[0]) ? '− ' + t.slice(1) : '+ ' + t); return s.join(' ').replace(/([-−+ ]|^)1x/g, '$1x') || '0'; };
  const plus = (u, v) => u.map((x, i) => x + v[i]), times = (c, u) => u.map(x => c * x || 0);
  const whole = u => u.every(Number.isInteger);
  const plane = (us, k) => { const g = []; for (let x = -10; x <= 10; x++) g.push(el('line', { x1: 210 + 15 * x, x2: 210 + 15 * x, y1: 0, y2: H, stroke: '#e4dcc8' })); for (let y = -7; y <= 7; y++) g.push(el('line', { x1: 60, x2: 360, y1: 105 + 15 * y, y2: 105 + 15 * y, stroke: '#e4dcc8' })); us.forEach((u, i) => { if (u[0] || u[1]) g.push(arrow(210, 105, 210 + 15 * u[0], 105 - 15 * u[1], ['#1d4ed8', '#4d7c5a', '#c2410c'][i === us.length - 1 && k ? 2 : i], i === us.length - 1 && k ? 5 : 3)); else g.push(el('circle', { cx: 210, cy: 105, r: 6, fill: '#c2410c' })); }); return g; };
  const worlds = [
    { name: vi ? 'Mũi tên' : 'Arrows', new: () => [0, 1].map(() => [pick([-3, -2, -1, 1, 2, 3]), pick([-3, -2, -1, 1, 2, 3])]), add: plus, mul: times, show: pair, ok: () => true, holds: true, draw: plane,
      why: vi ? 'Cả mười điều luật đều đúng, vì mỗi điều đã đúng cho từng con số trong hai con số.' : 'All ten laws hold, because each of them holds for each of the two numbers.' },
    { name: vi ? 'Đèn từ 0 đến 10' : 'Lamps, 0 to 10', new: () => [[pick([2, 3, 4, 6, 7, 8])], [pick([1, 3, 5, 7, 9])]], add: plus, mul: times, show: u => n(u[0]), ok: u => u[0] >= 0 && u[0] <= 10,
      draw: (us, k) => [el('line', { x1: 40, x2: 380, y1: 60, y2: 60, stroke: '#8a6a48', 'stroke-width': 5 }), el('line', { x1: 40, x2: 380, y1: 170, y2: 170, stroke: ink }), ...us.map((u, i) => el('rect', { x: 80 + 100 * i, width: 60, y: 170 - 11 * Math.max(0, u[0]), height: 11 * Math.abs(u[0]), fill: i === us.length - 1 && k ? '#e8a020' : '#ffcf5a', stroke: ink }))],
      why: vi ? 'Tay vặn dừng ở mười, và không có gì tối hơn bóng tối.' : 'The handle stops at ten, and nothing is darker than dark.' },
    { name: vi ? 'Đa thức bậc đúng bằng 2' : 'Polynomials of degree exactly 2', new: () => { const a = pick([-2, -1, 1, 2]); return [[pick([0, 1, 2]), pick([-1, 1, 2]), a], [pick([1, 2, -1]), pick([0, 1, 2]), pick([-a, -a, 1, 2])]]; }, add: plus, mul: times, show: poly, ok: u => u[2] !== 0,
      draw: (us, k) => [el('line', { x1: 40, x2: 380, y1: 105, y2: 105, stroke: '#b8ad94' }), el('line', { x1: 210, x2: 210, y1: 5, y2: 205, stroke: '#b8ad94' }), ...us.map((u, i) => el('polyline', { fill: 'none', stroke: ['#1d4ed8', '#4d7c5a', '#c2410c'][i === us.length - 1 && k ? 2 : i], 'stroke-width': i === us.length - 1 && k ? 5 : 2.5, points: Array.from({ length: 61 }, (_, j) => (j - 30) / 10).map(x => [210 + 50 * x, 105 - 14 * (u[0] + u[1] * x + u[2] * x * x)]).filter(p => p[1] > -20 && p[1] < 230).map(p => p.map(c => c.toFixed(1)).join(',')).join(' ') }))],
      why: vi ? 'Khi cộng, hai số hạng x² có thể triệt tiêu nhau, và số không cũng không có mặt trong thế giới ấy.' : 'The two terms with x² can cancel each other in a sum, and nought is not in this world either.' },
    { name: vi ? 'Người đổi tiền' : 'The money changer', new: () => [[pick([2, 4, 5, 9])], [pick([.5, 3, 10, .25])]], add: (u, v) => [u[0] * v[0]], mul: (c, u) => [u[0] ** c], show: u => n(u[0]), ok: u => u[0] > 0, holds: true,
      draw: (us, k) => [el('line', { x1: 20, x2: 400, y1: 150, y2: 150, stroke: ink, 'stroke-width': 2 }), ...us.map((u, i) => el('g', {}, el('circle', { cx: 90 + 120 * i, cy: 105, r: 42, fill: i === us.length - 1 && k ? '#f2c14e' : '#ead9a8', stroke: ink, 'stroke-width': 2 }), el('text', { x: 90 + 120 * i, y: 113, 'text-anchor': 'middle', 'font-size': 22, fill: ink }, n(u[0]))))],
      why: vi ? 'Cả mười điều luật đều đúng. Số "không" ở đây là 1, và phần tử đối của u là 1/u.' : 'All ten laws hold. The nothing here is 1, and the opposite of u is 1/u.' },
    { name: vi ? 'Mũi tên số nguyên' : 'Whole-number arrows', new: () => [[pick([-3, -1, 1, 3]), pick([-2, 0, 1, 2])], [pick([-2, 1, 2]), pick([-3, -1, 1, 3])]], add: plus, mul: times, show: pair, ok: whole, draw: plane,
      why: vi ? 'Một nửa của số lẻ không phải là số nguyên. Điều luật thứ sáu hỏng.' : 'Half of an odd number is not a whole number. The sixth law fails.' }];
  let w = 0, u, v, seen = false, tried = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Hai thứ trong thế giới bạn đã chọn, và kết quả' : 'Two things of the world that you chose, and the result' });
  const have = el('p', { class: 'say' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const tabs = worlds.map((q, i) => button(q.name, () => { w = i; reset(); }));
  function draw(r) { svg.replaceChildren(el('rect', { width: W, height: H, fill: '#fffdf7' }), ...worlds[w].draw(r ? [...(r.two ? [u, v] : [u]), r.out] : [u, v], !!r)); }
  function next() { const q = worlds[w]; [u, v] = q.new(); have.textContent = `u = ${q.show(u)},  v = ${q.show(v)}`; draw(); }
  function reset() { seen = false; tried = 0; tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === w)); next(); say.textContent = w === 3 ? (vi ? 'Ở đây "cộng" là nhân, còn "nhân với c" là lũy thừa c.' : 'Here to "add" is to multiply, and to "multiply by c" is to take the power c.') : (vi ? 'Hãy cộng, hãy nhân, và xem kết quả có còn ở trong thế giới không.' : 'Add, multiply, and watch if the result stays in the world.'); }
  function test(head, out, two) {
    const q = worlds[w], inside = q.ok(out); tried++; if (!inside) seen = true; draw({ out, two });
    say.textContent = `${head} = ${q.show(out)}. ` + (inside ? (vi ? 'Nó ở trong thế giới.' : 'It is in the world.') : (vi ? 'Nó rơi ra khỏi thế giới!' : 'It has fallen out of the world!'));
  }
  function judge(good) {
    const q = worlds[w];
    if (good && seen) say.textContent = vi ? 'Nhưng bạn vừa thấy một thứ rơi ra ngoài. Một lần là đủ.' : 'But you have seen one fall out. Once is enough.';
    else if (!good && !seen) say.textContent = vi ? 'Bà Linnet không đoán. Hãy cho bà xem một trường hợp bị hỏng.' : 'Linnet does not guess. Show her one case that breaks.';
    else if (!good) say.textContent = (vi ? 'Đúng. Thế giới này không được lên giá. ' : 'Right. This world does not go on the shelf. ') + q.why;
    else if (!q.holds) say.textContent = vi ? `Bạn đã thử ${tried} lần và chưa thấy gì hỏng. Như thế chưa phải là chứng minh. Hãy tìm thêm.` : `Trials so far: ${tried}, and nothing broke. That is not a proof. Look further.`;
    else say.textContent = (vi ? 'Đúng, nó được lên giá. Thử bao nhiêu lần cũng chưa phải là chứng minh, nhưng lý do thì đây: ' : 'Right, it goes on the shelf. No number of trials proves it, but here is the reason: ') + q.why;
  }
  const cs = c => c === .5 ? '½' : c < 0 ? '−' + -c : String(c);
  box.append(el('div', { class: 'row' }, ...tabs), svg, have, say,
    el('div', { class: 'row' }, button('u + v', () => test('u + v', worlds[w].add(u, v), true)), ...factors.map(c => button(`${cs(c)} · u`, () => test(`${cs(c)} · u`, worlds[w].mul(c, u), false))), button(vi ? 'Cặp khác' : 'Another pair', () => { next(); say.textContent = ''; })),
    el('div', { class: 'row' }, button(vi ? 'Cả mười luật đều đúng' : 'All ten laws hold', () => judge(true)), button(vi ? 'Có luật bị hỏng' : 'A law is broken', () => judge(false))));
  reset();
});
