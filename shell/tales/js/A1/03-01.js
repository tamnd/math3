Tales.start('knobs', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 300, u = 28, ox = 210, oy = 214;
  const flag = [[0, 0], [2, 0], [2, 1], [1, 2], [0, 1]];
  const go = (m, [x, y]) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
  const jobs = [
    { name: vi ? 'Ngôi nhà rộng' : 'The wide house', m: [2, 0, 0, 1] },
    { name: vi ? 'Ngôi nhà nghiêng' : 'The leaning house', m: [1, 1, 0, 1] },
    { name: vi ? 'Ngôi nhà nằm' : 'The lying house', m: [0, -1, 1, 0] },
    { name: vi ? 'Ngôi nhà dọn đi' : 'The house that moved', shift: [2, 0] }];
  const text = vi ? ['Hàng trên, bên trái', 'Hàng trên, bên phải', 'Hàng dưới, bên trái', 'Hàng dưới, bên phải'] : ['Upper row, left', 'Upper row, right', 'Lower row, left', 'Lower row, right'];
  let j = 0, m = [1, 0, 0, 1], turns = 0, told = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Ngôi nhà của bạn và ngôi nhà nét đứt trên giấy ô vuông' : 'Your house and the dashed house on squared paper' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const goal = () => flag.map(p => jobs[j].m ? go(jobs[j].m, p) : [p[0] + jobs[j].shift[0], p[1]]);
  const pts = l => l.map(([x, y]) => `${ox + u * x},${oy - u * y}`).join(' ');
  const same = () => { const a = flag.map(p => go(m, p)), b = goal(); return a.every((p, i) => p[0] === b[i][0] && p[1] === b[i][1]); };
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  const never = el('button', { type: 'button', onclick: refuse }, vi ? 'Không thể làm được' : 'It cannot be done');
  function reset() {
    m = [1, 0, 0, 1]; turns = 0; told = false; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j));
    rows.replaceChildren(...m.map((v, i) => {
      const out = el('span', {}, String(v)), label = el('span', {}, text[i]);
      label.style.minWidth = '9.5em'; out.style.minWidth = '1.6em';
      return el('div', { class: 'row' }, label, el('input', { type: 'range', name: `knob${i}`, min: -3, max: 3, step: 1, value: v, 'aria-label': text[i], oninput: e => { m[i] = +e.target.value; turns++; out.textContent = String(m[i]).replace('-', '−'); draw(); tell(); } }), out);
    }));
    draw(); tell();
  }
  function tell() {
    const show = p => `(${p.join(', ')})`.replace(/-/g, '−');
    const read = vi ? `Bước sang phải đến ${show([m[0], m[2]])}, bước lên trên đến ${show([m[1], m[3]])}.` : `The step to the right goes to ${show([m[0], m[2]])}, the step up goes to ${show([m[1], m[3]])}.`;
    say.textContent = same() ? (vi ? `Khớp rồi. ${read} Số lần vặn: ${turns}.` : `It fits. ${read} Turns of a knob: ${turns}.`) : read;
  }
  function refuse() {
    if (jobs[j].shift) { told = true; draw(); say.textContent = vi ? 'Đúng thế. Góc nhà là mũi tên (0, 0). Vặn bốn núm thế nào nó cũng ra (0, 0), mà ngôi nhà nét đứt thì có góc ở (2, 0).' : 'You are right. The corner of the house is the arrow (0, 0). Whatever the knobs say, it comes out as (0, 0), and the corner of the dashed house is at (2, 0).'; }
    else say.textContent = vi ? 'Làm được đấy. Bước sang phải phải đến đâu?' : 'It can be done. Where must the step to the right go?';
  }
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#fff' })];
    for (let x = -7; x <= 7; x++) kids.push(el('line', { x1: ox + u * x, x2: ox + u * x, y1: 0, y2: H, stroke: x ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.2 }));
    for (let y = -3; y <= 7; y++) kids.push(el('line', { x1: 0, x2: W, y1: oy - u * y, y2: oy - u * y, stroke: y ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.2 }));
    kids.push(el('polygon', { points: pts(flag.map(p => go(m, p))), fill: '#c79a2b', 'fill-opacity': .45, stroke: '#3b3a36', 'stroke-width': 2 }));
    kids.push(el('polygon', { points: pts(goal()), fill: 'none', stroke: '#3b3a36', 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }));
    kids.push(Tales.arrow(ox, oy, ox + u * m[0], oy - u * m[2], '#1d4ed8', 4), Tales.arrow(ox, oy, ox + u * m[1], oy - u * m[3], '#c2410c', 4));
    if (told) kids.push(el('circle', { cx: ox, cy: oy, r: 10, fill: 'none', stroke: '#c2410c', 'stroke-width': 3 }), el('circle', { cx: ox + 2 * u, cy: oy, r: 10, fill: 'none', stroke: '#c2410c', 'stroke-width': 3 }));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, never), el('div', { class: 'row' }, ...modes)); reset();
});
