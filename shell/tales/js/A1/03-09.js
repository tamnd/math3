Tales.start('four-dials', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 300, u = 28, ox = 196, oy = 214;
  const house = [[0, 0], [2, 0], [2, 1], [1, 2], [0, 1]];
  const go = (m, [x, y]) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
  const wishes = [
    { name: vi ? '1. Trong gương' : '1. In the mirror', m: [-1, 0, 0, 1] },
    { name: vi ? '2. Nằm ngủ' : '2. Asleep', m: [0, -1, 1, 0] },
    { name: vi ? '3. Trong gió' : '3. In the wind', m: [1, 1, 0, 2] },
    { name: vi ? '4. Sang phải hai bước' : '4. Two steps to the right', to: [[2, 0], [4, 0], [4, 1], [3, 2], [2, 1]], ring: [[0, 0], [2, 0]],
      why: vi ? 'Đúng thế. Góc nhà ở (0, 0). Vặn bốn núm thế nào nó cũng vẫn ở (0, 0), mà góc của ngôi nhà nét đứt lại ở (2, 0).'
        : 'You are right. The corner of the house is at (0, 0). It stays there, whatever the dials say, and the corner of the dashed house is at (2, 0).' },
    { name: vi ? '5. Mái cao hơn' : '5. With a higher roof', to: [[0, 0], [2, 0], [2, 1], [1, 3], [0, 1]], ring: [[1, 2], [1, 3]],
      why: vi ? 'Đúng thế. Nền nhà và mép mái bên trái giữ nguyên, nên (1, 0) và (0, 1) đều phải đứng yên. Khi đó đỉnh mái cũng phải ở lại (1, 2), còn đỉnh mái nét đứt lại ở (1, 3).'
        : 'You are right. The ground and the left eave are to stay, so (1, 0) and (0, 1) must stay. Then the tip of the roof stays at (1, 2) too, and the dashed tip is at (1, 3).' }];
  const text = vi ? ['Hàng trên, cột trái', 'Hàng trên, cột phải', 'Hàng dưới, cột trái', 'Hàng dưới, cột phải'] : ['Upper row, left', 'Upper row, right', 'Lower row, left', 'Lower row, right'];
  let j = 0, m, told;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Ngôi nhà của bạn và ngôi nhà nét đứt trên giấy kẻ ô' : 'Your house and the dashed house on squared paper' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const goal = () => wishes[j].to || house.map(p => go(wishes[j].m, p));
  const same = () => goal().every((g, i) => { const p = go(m, house[i]); return p[0] === g[0] && p[1] === g[1]; });
  const modes = wishes.map((w, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, w.name));
  const never = el('button', { type: 'button', onclick: refuse }, vi ? 'Không máy nào làm được' : 'No machine can do it');
  function reset() {
    m = [1, 0, 0, 1]; told = false; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j));
    rows.replaceChildren(...m.map((v, i) => {
      const out = el('span', {}, String(v)), label = el('span', {}, text[i]);
      label.style.minWidth = '9.5em'; out.style.minWidth = '1.6em';
      return el('div', { class: 'row' }, label, el('input', { type: 'range', name: `dial${i}`, min: -3, max: 3, step: 1, value: v, 'aria-label': text[i], oninput: e => { m[i] = +e.target.value; told = false; out.textContent = String(m[i]).replace('-', '−'); draw(); tell(); } }), out);
    }));
    draw(); tell();
  }
  function size() {
    const d = m[0] * m[3] - m[1] * m[2], n = Math.abs(d);
    if (!n) return vi ? 'Ngôi nhà đã bẹp, diện tích bằng 0. Không có cần gạt nào đưa nó về.' : 'The house is pressed flat, with the area 0. No lever brings it back.';
    const over = d < 0 ? (vi ? ' Tờ giấy đã bị lật.' : ' The sheet has been turned over.') : '';
    return (n === 1 ? (vi ? 'Diện tích vẫn như cũ.' : 'The area is the same as before.') : (vi ? `Diện tích gấp ${n} lần.` : `The area is ${n} times as large.`)) + over;
  }
  function tell() {
    const show = p => `(${p.join(', ')})`.replace(/-/g, '−'), a = show([m[0], m[2]]), b = show([m[1], m[3]]);
    say.textContent = (same() ? (vi ? 'Khớp rồi. ' : 'It fits. ') : '') + (vi ? `Mũi tên (1, 0) dừng ở ${a}, mũi tên (0, 1) dừng ở ${b}. ` : `The arrow (1, 0) lands at ${a}, the arrow (0, 1) lands at ${b}. `) + size();
  }
  function refuse() {
    if (wishes[j].to) { told = true; draw(); say.textContent = wishes[j].why; }
    else say.textContent = vi ? 'Có máy làm được đấy. Mũi tên (1, 0) phải dừng ở đâu?' : 'There is a machine that can. Where must the arrow (1, 0) land?';
  }
  function draw() {
    const at = ([x, y]) => [ox + u * x, oy - u * y], pts = l => l.map(p => at(p).join(',')).join(' ');
    const kids = [el('rect', { width: W, height: H, fill: '#fff' })];
    for (let x = -7; x <= 8; x++) kids.push(el('line', { x1: ox + u * x, x2: ox + u * x, y1: 0, y2: H, stroke: x ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.2 }));
    for (let y = -3; y <= 7; y++) kids.push(el('line', { x1: 0, x2: W, y1: oy - u * y, y2: oy - u * y, stroke: y ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.2 }));
    kids.push(el('polygon', { points: pts(house.map(p => go(m, p))), fill: '#c79a2b', 'fill-opacity': .45, stroke: '#3b3a36', 'stroke-width': 2 }));
    kids.push(el('polygon', { points: pts(goal()), fill: 'none', stroke: '#3b3a36', 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }));
    [[0, 2, '#1d4ed8'], [1, 3, '#c2410c']].forEach(([i, k, colour]) => { if (m[i] || m[k]) kids.push(Tales.arrow(ox, oy, ox + u * m[i], oy - u * m[k], colour, 4)); });
    if (told) wishes[j].ring.forEach(p => { const [cx, cy] = at(p); kids.push(el('circle', { cx, cy, r: 10, fill: 'none', stroke: '#c2410c', 'stroke-width': 3 })); });
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, never), el('div', { class: 'row' }, ...modes)); reset();
});
