Tales.start('two-strips', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', C = ['#efcf86', '#dd8a5e', '#8fb3a6', '#7fa8c4', '#c9a7d8', '#d9b45a'], RED = '#c2410c';
  const pairs = [[67, 29], [43, 19], [45, 16], [84, 36], [89, 55]];
  let pick = 0, a, b, k, floors, chain;
  const svg = el('svg', { viewBox: '0 0 360 96', role: 'img', 'aria-label': vi ? 'Hai dải đồng thau' : 'The two strips of brass' });
  const tower = el('svg', { viewBox: '0 0 360 60', role: 'img', 'aria-label': vi ? 'Các tầng của ngọn tháp' : 'The floors of the tower' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const names = 'ABCDEFGHIJ';
  function start(i) { pick = i; [a, b] = pairs[i]; k = 0; floors = []; chain = [a, b]; draw(); say.textContent = vi ? 'Đặt dải ngắn dưới dải dài. Vừa mấy lần?' : 'Lay the short strip under the long one. How often does it fit?'; }
  function once() {
    if (!b) return done();
    if (a - k * b < b) { say.textContent = vi ? 'Không vừa nữa, nó thò ra ngoài rồi. Hãy lấy phần dư.' : 'It does not fit any more, it sticks out. Take the rest.'; return; }
    k++; draw();
    const r = a - k * b;
    say.textContent = r === 0 ? (vi ? `${k} lần, và không còn dư gì cả! Bấm "Lấy phần dư" để đếm răng.` : `${k} times, and nothing is left over! Press "Take the rest" to count the teeth.`) : (vi ? `${k} lần.` : `${k} ${k === 1 ? 'time' : 'times'}.`);
  }
  function rest() {
    if (!b) return done();
    const r = a - k * b;
    if (r >= b) { say.textContent = vi ? 'Khoan đã, vẫn còn chỗ cho một lần nữa.' : 'Wait, there is still room for one more.'; return; }
    floors.push(k); a = b; b = r; k = 0; if (r) chain.push(r); draw();
    if (r) say.textContent = vi ? 'Đừng vứt phần dư đi! Bây giờ nó là dải ngắn.' : 'Do not throw the rest away! Now it is the short strip.'; else done();
  }
  function done() {
    const g = a, up = [...chain].reverse().map(x => x / g);
    say.textContent = (vi ? `Mẩu cuối cùng là một răng. Đếm ngược lên: ${up.join(', ')}. Hai bánh có ${up[up.length - 1]} và ${up[up.length - 2]} răng.` : `The last piece is one tooth. Counted upwards: ${up.join(', ')}. The wheels have ${up[up.length - 1]} and ${up[up.length - 2]} teeth.`)
      + (g > 1 ? (vi ? ` Có thể ngày xưa là ${chain[0]} và ${chain[1]}, nhưng tháp không biết điều đó.` : ` Perhaps they once had ${chain[0]} and ${chain[1]}, but the tower cannot know that.`) : '');
  }
  function draw() {
    const n = floors.length, w = 340 / a, kids = [el('rect', { x: 10, y: 8, width: 340, height: 34, fill: n ? C[(n - 1) % 6] : C[5], stroke: INK, 'stroke-width': 1.6 })];
    if (b) for (let i = 0; i < k; i++) kids.push(el('rect', { x: 10 + i * b * w, y: 46, width: b * w, height: 34, fill: C[n % 6], stroke: INK, 'stroke-width': 1.6 }));
    if (b && k) { const r = a - k * b; if (r) kids.push(el('rect', { x: 10 + k * b * w, y: 46, width: r * w, height: 34, fill: r < b ? RED : 'none', stroke: r < b ? INK : RED, 'stroke-width': 1.6, 'stroke-dasharray': r < b ? 'none' : '5 4' })); }
    if (b && !k) kids.push(el('rect', { x: 10, y: 46, width: b * w, height: 34, fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }));
    svg.replaceChildren(...kids);
    tower.replaceChildren(...floors.flatMap((q, i) => [el('rect', { x: 8 + i * 46, y: 8, width: 42, height: 42, rx: 6, fill: '#fff', stroke: INK, 'stroke-width': 1.8 }), el('text', { x: 29 + i * 46, y: 39, 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 700, fill: INK }, String(q))]));
    picks.forEach((q, i) => q.setAttribute('aria-pressed', i === pick));
  }
  const picks = pairs.map((_, i) => btn(names[i], () => start(i), vi ? `Cặp dải ${names[i]}` : `Pair of strips ${names[i]}`));
  box.append(el('p', {}, vi ? 'Cặp dải nào?' : 'Which pair of strips?'), el('div', { class: 'row' }, ...picks), svg,
    el('div', { class: 'row' }, btn(vi ? 'Đặt thêm một lần' : 'Once more', once), btn(vi ? 'Lấy phần dư' : 'Take the rest', rest), btn(vi ? 'Làm lại' : 'Again', () => start(pick))), say,
    el('p', {}, vi ? 'Các tầng của ngọn tháp:' : 'The floors of the tower:'), tower);
  start(0);
});
