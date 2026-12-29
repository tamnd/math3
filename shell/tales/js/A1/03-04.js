Tales.start('slides', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 230, u = 24, ox = 210, oy = 140;
  const house = [[0, 0], [2, 0], [2, 1], [1, 2], [0, 1]], door = [[1.2, 0], [1.7, 0], [1.7, 0.8], [1.2, 0.8]];
  const go = (m, [x, y]) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
  const jobs = [
    { name: vi ? 'Xoay sang trái' : 'Turn to the left', m: [0, -1, 1, 0] },
    { name: vi ? 'Xoay sang phải' : 'Turn to the right', m: [0, 1, -1, 0] },
    { name: vi ? 'Ngôi nhà dài' : 'The long house', m: [2, 1, 1, 1] },
    { name: vi ? 'Trong gương' : 'In the mirror', m: [0, 1, 1, 0], no: vi ? 'Đúng thế. Trong gương, cái cửa ở sai bên. Bạn đẩy một cỗ bài thế nào thì mặt trước vẫn là mặt trước. Vì vậy trong hộp phải có tấm gương.' : 'You are right. In a mirror the door is on the wrong side. However you push a pack of cards, its front stays its front. This is why the box needs the swap.' },
    { name: vi ? 'Rộng gấp đôi' : 'Twice as wide', m: [2, 0, 0, 1], no: vi ? 'Đúng thế. Ngôi nhà nét đứt che gấp đôi số ô vuông. Bạn đẩy một cỗ bài thế nào thì vẫn chỉ có chừng ấy lá bài. Vì vậy trong hộp phải có máy kéo dài.' : 'You are right. The dashed house covers twice as many squares. However you push a pack of cards, you have the same cards as before. This is why the box needs the stretch.' }];
  const names = vi ? ['1. Sang ngang', '2. Lên xuống', '3. Sang ngang'] : ['1. To the side', '2. Up and down', '3. To the side'];
  let j = 0, k = [0, 0, 0];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Ngôi nhà vàng sau ba lần trượt, và ngôi nhà nét đứt mà nó phải khớp vào' : 'The golden house after the three slides, and the dashed house that it must fit' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const num = v => (vi ? String(v).replace('.', ',') : String(v)).replace('-', '−');
  const show = p => `(${p.map(num).join(vi ? '; ' : ', ')})`;
  const now = p => go([1, k[2], 0, 1], go([1, 0, k[1], 1], go([1, k[0], 0, 1], p)));
  const same = () => [[1, 0], [0, 1]].every(p => String(now(p)) === String(go(jobs[j].m, p)));
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  const never = el('button', { type: 'button', onclick: refuse }, vi ? 'Trượt thì không làm được' : 'Slides cannot do this');
  function reset() {
    k = [0, 0, 0]; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j));
    rows.replaceChildren(...k.map((v, i) => {
      const out = el('span', {}, num(v)), label = el('span', {}, names[i]);
      label.style.minWidth = '8em'; out.style.minWidth = '2.2em';
      return el('div', { class: 'row' }, label, el('input', { type: 'range', name: `slide${i}`, min: -2, max: 2, step: 0.5, value: v, 'aria-label': names[i], oninput: e => { k[i] = +e.target.value; out.textContent = num(k[i]); draw(); tell(); } }), out);
    }));
    draw(); tell();
  }
  function tell() {
    const r = [1, 0], t = [0, 1], m = jobs[j].m;
    if (same()) say.textContent = vi ? `Khớp rồi: ${k.map(num).join('; ')}. Không lần trượt nào biết xoay hay kéo dài, vậy mà ngôi nhà đã nằm đúng chỗ.` : `It fits, with ${k.map(num).join(', ')}. Not one of the slides can do this alone, and yet the house is where it should be.`;
    else say.textContent = vi ? `Mũi tên xanh đang ở ${show(now(r))} và phải đến ${show(go(m, r))}. Mũi tên đỏ đang ở ${show(now(t))} và phải đến ${show(go(m, t))}.` : `The blue arrow is at ${show(now(r))} and must get to ${show(go(m, r))}. The red one is at ${show(now(t))} and must get to ${show(go(m, t))}.`;
  }
  function refuse() {
    say.textContent = jobs[j].no || (vi ? 'Làm được đấy. Hãy nhìn từng mũi tên một. Trượt sang ngang thì mũi tên nằm trên mặt đất không hề nhúc nhích.' : 'It can be done. Look at one arrow at a time. A slide to the side does not move an arrow that lies on the ground.');
  }
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#fff' })];
    for (let x = -8; x <= 8; x++) kids.push(el('line', { x1: ox + u * x, x2: ox + u * x, y1: 0, y2: H, stroke: x ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.2 }));
    for (let y = -3; y <= 5; y++) kids.push(el('line', { x1: 0, x2: W, y1: oy - u * y, y2: oy - u * y, stroke: y ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.2 }));
    const pts = (l, f) => l.map(f).map(([x, y]) => `${(ox + u * x).toFixed(1)},${(oy - u * y).toFixed(1)}`).join(' '), goal = p => go(jobs[j].m, p);
    kids.push(el('polygon', { points: pts(house, now), fill: '#c79a2b', 'fill-opacity': 0.5, stroke: '#3b3a36', 'stroke-width': 2.2 }), el('polygon', { points: pts(door, now), fill: '#8a5a3a' }));
    for (const l of [house, door]) kids.push(el('polygon', { points: pts(l, goal), fill: 'none', stroke: '#c2410c', 'stroke-width': 2.2, 'stroke-dasharray': '6 5' }));
    for (const [p, c] of [[[2, 0], '#1d4ed8'], [[0, 2], '#c2410c']]) { const q = now(p); if (q[0] || q[1]) kids.push(Tales.arrow(ox, oy, ox + u * q[0], oy - u * q[1], c, 3)); }
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, never), el('div', { class: 'row' }, ...modes)); reset();
});
