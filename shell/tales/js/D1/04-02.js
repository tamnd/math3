Tales.start('ring-sums', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', FIRST = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], X = 209, Y = 165, R = 118;
  let ring, pick, best;
  const svg = el('svg', { viewBox: '0 0 418 330', role: 'group', 'aria-label': vi ? 'Bàn tròn với các số từ 1 đến 10' : 'The round table with the numbers 1 to 10' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const at = (i, r) => [X + r * Math.sin(2 * Math.PI * i / 10), Y - r * Math.cos(2 * Math.PI * i / 10)];
  const sum = i => ring[(i + 9) % 10] + ring[i] + ring[(i + 1) % 10], top = () => Math.max(...ring.map((_, i) => sum(i)));
  function draw() {
    const m = top(); svg.replaceChildren(el('rect', { width: 418, height: 330, fill: '#efe4cc' }), el('circle', { cx: X, cy: Y, r: 88, fill: '#c49a6a', stroke: '#7a5830', 'stroke-width': 3 }));
    ring.forEach((v, i) => {
      const [x, y] = at(i, R), [u, w] = at(i, 68), hot = sum(i) === m, seat = el('g', { role: 'button', tabindex: 0, 'aria-pressed': pick === i, 'aria-label': vi ? `Số ${v}` : `Number ${v}`, style: 'cursor:pointer', onclick: () => tap(i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } } });
      seat.append(el('circle', { cx: x, cy: y, r: 25, fill: pick === i ? '#f3dfa6' : '#fffdf7', stroke: pick === i ? '#c2410c' : '#8a6436', 'stroke-width': pick === i ? 4 : 2 }), el('text', { x, y: y + 8, 'font-size': 24, 'text-anchor': 'middle', fill: '#3b3a36' }, String(v)));
      svg.append(seat, el('text', { x: u, y: w + 6, 'font-size': hot ? 20 : 16, 'font-weight': hot ? 'bold' : 'normal', 'text-anchor': 'middle', fill: hot ? '#a32a08' : '#3b3a36' }, String(sum(i))));
    });
    svg.append(el('text', { x: X, y: Y + 13, 'font-size': 38, 'text-anchor': 'middle', fill: '#a32a08' }, String(m)));
  }
  function why() {
    const i = ring.indexOf(1), g = [1, 4, 7].map(d => [0, 1, 2].map(k => ring[(i + d + k) % 10]));
    return g.map(a => `${a.join(' + ')} = ${a[0] + a[1] + a[2]}`).join('; ');
  }
  function tap(i) {
    if (pick === null) { pick = i; draw(); say.textContent = vi ? `Số ${ring[i]} đứng dậy. Nó đổi chỗ với số nào?` : `The ${ring[i]} gets up. With which number does it change places?`; return; }
    if (pick === i) { pick = null; draw(); say.textContent = vi ? 'Nó lại ngồi xuống.' : 'It sits down again.'; return; }
    [ring[pick], ring[i]] = [ring[i], ring[pick]]; pick = null; const m = top(); best = Math.min(best, m); draw();
    const now = vi ? `Tổng lớn nhất là ${m}. ` : `The largest sum is ${m}. `;
    if (m > 18) say.textContent = now + (m > best ? (vi ? `Bạn đã từng có ${best}.` : `You have had ${best} already.`) : vi ? 'Còn làm nhỏ hơn được nữa.' : 'You can get lower than that.');
    else say.textContent = now + (vi ? `Không ai xuống thấp hơn được nữa. Hãy bỏ số 1 ra. Chín số còn lại ngồi thành ba nhóm: ${why()}. Cộng lại là 54, nên trung bình mỗi nhóm là 18, và có một nhóm ít nhất cũng bằng mức trung bình.`
      : `Nobody can get lower. Leave out the 1. The other nine sit in three groups: ${why()}. Together that is 54, so the average group has 18, and one of them is at least average.`);
  }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const hint = button(vi ? 'Gợi ý' : 'A hint', () => { say.textContent = vi ? 'Mỗi số nằm trong ba tổng. Mười tổng cộng lại là 3 × 55 = 165, trung bình 16,5. Vậy có một tổng ít nhất là 17. Hãy cho số lớn ngồi giữa những số nhỏ.' : 'Each number is in three of the sums. All ten sums together make 3 × 55 = 165, so the average is 16.5. One sum is at least 17. Let the large numbers sit between small ones.'; });
  const start = () => { ring = [...FIRST]; pick = null; best = top(); draw(); say.textContent = vi ? `Mỗi số nhỏ trên bàn là tổng của ba người ngồi cạnh nhau. Tổng lớn nhất đang là ${best}. Hãy chạm vào hai số để đổi chỗ.` : `Each small number on the table is the sum of three neighbours. The largest one is ${best}. Tap two numbers, and they change places.`; };
  box.append(svg, say, el('div', { class: 'row' }, hint, button(vi ? 'Làm lại từ đầu' : 'Start again', start)));
  start();
});
