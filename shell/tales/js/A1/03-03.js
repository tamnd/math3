Tales.start('undo', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 214, u = 22, oy = 122, mid = [98, 322];
  const flag = [[0, 0], [2, 0], [2, 1], [1, 2], [0, 1]], tower = [[0, 0], [2, 0], [2, 4], [1, 3], [0, 4]];
  const go = (m, [x, y]) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
  const jobs = [
    { name: vi ? 'Máy xoay' : 'The turner', m: [0, -1, 1, 0] },
    { name: vi ? 'Máy kéo dài' : 'The stretcher', m: [2, 0, 0, 1] },
    { name: vi ? 'Xoay rồi kéo dài' : 'Turn, then stretch', m: [0, -2, 1, 0] },
    { name: vi ? 'Máy đẩy nghiêng' : 'The leaner', m: [1, 1, 0, 1] },
    { name: vi ? 'Máy ép' : 'The press', m: [1, 0, 0, 0], no: true }];
  const text = vi ? ['Hàng trên, bên trái', 'Hàng trên, bên phải', 'Hàng dưới, bên trái', 'Hàng dưới, bên phải'] : ['Upper row, left', 'Upper row, right', 'Lower row, left', 'Lower row, right'];
  let j = 0, m = [1, 0, 0, 1], told = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bên trái là thứ chui ra khỏi cỗ máy, bên phải là thứ chiếc hộp trả lại' : 'Left what came out of the machine, right what the box makes of it' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const num = v => (vi ? String(v).replace('.', ',') : String(v)).replace('-', '−');
  const show = p => `(${p.map(num).join(vi ? '; ' : ', ')})`;
  const same = () => flag.every(p => { const q = go(m, go(jobs[j].m, p)); return q[0] === p[0] && q[1] === p[1]; });
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  const never = el('button', { type: 'button', onclick: refuse }, vi ? 'Không có đường về' : 'There is no way back');
  function reset() {
    m = [1, 0, 0, 1]; told = false; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j));
    rows.replaceChildren(...m.map((v, i) => {
      const out = el('span', {}, num(v)), label = el('span', {}, text[i]);
      label.style.minWidth = '9.5em'; out.style.minWidth = '2.2em';
      return el('div', { class: 'row' }, label, el('input', { type: 'range', name: `knob${i}`, min: -2, max: 2, step: 0.5, value: v, 'aria-label': text[i], oninput: e => { m[i] = +e.target.value; told = false; out.textContent = num(m[i]); draw(); tell(); } }), out);
    }));
    draw(); tell();
  }
  function tell() {
    const a = jobs[j].m, right = go(a, [1, 0]), up = go(a, [0, 1]);
    const read = vi ? `Cỗ máy đã đưa (1; 0) đến ${show(right)} và (0; 1) đến ${show(up)}. Chiếc hộp phải đưa chúng về chỗ cũ. Lúc này nó đưa chúng đến ${show(go(m, right))} và ${show(go(m, up))}.`
      : `The machine sent (1, 0) to ${show(right)} and (0, 1) to ${show(up)}. The box must send them home. At the moment it sends them to ${show(go(m, right))} and ${show(go(m, up))}.`;
    say.textContent = same() ? (vi ? `Ngôi nhà về rồi. Tấm biển của máy làm ngược là ${show([m[0], m[1]])} ở hàng trên và ${show([m[2], m[3]])} ở hàng dưới.` : `The house is back. The plate that undoes the machine has ${show([m[0], m[1]])} above and ${show([m[2], m[3]])} below.`) : read;
  }
  function refuse() {
    if (jobs[j].no) { told = true; draw(); say.textContent = vi ? 'Đúng thế. Ngôi nhà và tòa tháp cao này bị ép thành cùng một vạch. Từ vạch ấy, chiếc hộp không thể biết phải trả lại cái nào.' : 'You are right. This house and this high tower are pressed into the same line. From the line the box cannot know which of them it should give back.'; }
    else say.textContent = vi ? 'Có đường về đấy. Hãy hỏi: hai mũi tên đang ở đâu, và phải về đâu?' : 'There is a way back. Ask where the two arrows are now, and where they must go.';
  }
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#fff' })];
    for (const c of mid) {
      for (let x = -4; x <= 4; x++) kids.push(el('line', { x1: c + u * x, x2: c + u * x, y1: 12, y2: H - 4, stroke: x ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.2 }));
      for (let y = -4; y <= 5; y++) kids.push(el('line', { x1: c - 4 * u, x2: c + 4 * u, y1: oy - u * y, y2: oy - u * y, stroke: y ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.2 }));
    }
    const pts = (l, c) => l.map(([x, y]) => `${c + u * x},${oy - u * y}`).join(' ');
    const a = jobs[j].m, now = p => go(m, go(a, p));
    kids.push(el('polygon', { points: pts(flag.map(p => go(a, p)), mid[0]), fill: '#c79a2b', 'fill-opacity': 0.5, stroke: '#3b3a36', 'stroke-width': 2.4 }));
    kids.push(el('polygon', { points: pts(flag.map(now), mid[1]), fill: '#c79a2b', 'fill-opacity': 0.5, stroke: '#3b3a36', 'stroke-width': 2.4 }));
    kids.push(el('polygon', { points: pts(flag, mid[1]), fill: 'none', stroke: '#c2410c', 'stroke-width': 2.2, 'stroke-dasharray': '6 5' }));
    if (told) kids.push(el('polygon', { points: pts(tower, mid[1]), fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2.2, 'stroke-dasharray': '6 5' }));
    kids.push(Tales.arrow(192, oy, 226, oy, '#3b3a36', 3));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, never), el('div', { class: 'row' }, ...modes)); reset();
});
