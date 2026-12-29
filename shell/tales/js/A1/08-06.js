Tales.start('storm-dial', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', BLUE = '#1d4ed8', GREEN = '#4d7c5a', INK = '#3b3a36', WOOD = '#8b5e34', GOLD = '#c79a2b';
  const R = 100, X = 320, Y = 185, LAST = 5;
  let a = 0, b = 10, path = [[1, 0]], shown = [1, 0], frame = 0;
  const size = p => Math.hypot(...p), dec = x => num(x / 10, x % 10 ? 1 : 0);
  const svg = el('svg', { viewBox: '0 0 640 370', role: 'img', 'aria-label': vi ? 'Mặt bàn gió nhìn từ trên xuống. Cái cúc phải nằm trong vòng nhỏ sau năm tiếng tích.' : 'The wind table from above. The button must lie in the small ring after five ticks.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s) => el('text', { x, y, fill: INK, 'font-size': 20, 'text-anchor': 'middle' }, s);
  const ring = (r, more) => el('circle', { cx: X, cy: Y, r, fill: 'none', ...more });
  const px = p => [X + R * p[0], Y - R * p[1]];
  function draw() {
    const kids = [el('rect', { width: 640, height: 370, fill: '#f6f1e4' }), ring(166, { fill: '#e6f1f5', stroke: WOOD, 'stroke-width': 7 }), ring(R, { stroke: INK, 'stroke-dasharray': '5 6' })];
    const home = size(shown) < 0.1;
    kids.push(ring(10, { stroke: GREEN, 'stroke-width': 2.4, ...(home ? { fill: '#cfe3c4' } : {}) }));
    const names = vi ? ['Đ', 'T', 'B', 'N'] : ['E', 'W', 'N', 'S'];
    [[146, 7], [-146, 7], [0, -138], [0, 152]].forEach(([dx, dy], i) => kids.push(text(X + dx, Y + dy, names[i])));
    const pts = path.slice(0, -1).concat([shown]).map(px);
    kids.push(el('polyline', { points: pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
    pts.slice(0, -1).forEach(([x, y]) => kids.push(el('circle', { cx: x, cy: y, r: 4, fill: BLUE })));
    const [x, y] = pts[pts.length - 1];
    kids.push(el('circle', { cx: x, cy: y, r: 8, fill: GOLD, stroke: INK, 'stroke-width': 1.6 }));
    svg.replaceChildren(...kids);
  }
  const out = () => size(path[path.length - 1]) > 1.6;
  function tell() {
    const n = path.length - 1, far = size(path[n]), d = num(Math.round(far * 1000) / 1000, 3).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '');
    const head = vi ? `Đi thẳng ${dec(a)}, đi chéo ${dec(b)}. ` : `Straight ${dec(a)}, across ${dec(b)}. `;
    if (!n) { say.textContent = head + (vi ? 'Cái cúc nằm ở phía đông, cách giữa bàn một bước.' : 'The button lies in the east, one step from the middle.'); return; }
    const now = vi ? `Sau ${n} tiếng tích, cái cúc cách giữa bàn ${d} bước. ` : `After ${n === 1 ? '1 tick' : n + ' ticks'}, the button is ${d} ${d === '1' ? 'step' : 'steps'} from the middle. `;
    const s2 = a * a + b * b;
    let end = '';
    if (out()) end = vi ? 'Nó văng khỏi bàn rồi!' : 'It has jumped off the table!';
    else if (n === LAST && far < 0.1) end = (vi ? 'Nó nằm yên. Mũi tên trên mái nhà đứng lại, và ba mươi con thuyền rung chuông.' : 'It lies down. The arrow on the roof stands still, and thirty ships ring their bells.') + (a ? (vi ? ' Còn một cách nhanh hơn chút nữa.' : ' There is one way that is a little faster.') : (vi ? ' Không cách nào nhanh hơn.' : ' No way is faster.'));
    else if (n === LAST) end = s2 === 100 ? (vi ? 'Mặt trời lặn. Cơn gió vẫn mạnh y như lúc đầu.' : 'The sun is down. The gust is as strong as it was at the start.') : s2 > 100 ? (vi ? 'Mặt trời lặn. Cơn gió còn mạnh hơn lúc đầu.' : 'The sun is down. The gust is stronger than it was at the start.') : (vi ? 'Mặt trời lặn mất rồi. Cơn gió có yếu đi, nhưng chậm quá.' : 'The sun is down. The gust was dying, but too slowly.');
    say.textContent = head + now + end;
  }
  function move() {
    cancelAnimationFrame(frame);
    const from = shown, to = path[path.length - 1], t0 = performance.now();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { shown = to; draw(); return; }
    const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / 500)); shown = k < 1 ? from.map((v, i) => v + (to[i] - v) * k) : to; draw(); if (k < 1) frame = requestAnimationFrame(step); };
    frame = requestAnimationFrame(step);
  }
  const reset = () => { cancelAnimationFrame(frame); path = [[1, 0]]; shown = [1, 0]; draw(); tell(); };
  const button = (label, name, act) => el('button', { type: 'button', 'aria-label': name, onclick: act }, label);
  const screw = (across, d) => () => { if (across) b = Math.max(6, Math.min(10, b + d)); else a = Math.max(0, Math.min(10, a + d)); reset(); };
  const row = (across, name) => el('div', { class: 'row' }, button('−', vi ? `Vặn bớt ốc ${name}` : `Turn the ${name} screw down`, screw(across, -1)), el('span', { style: 'min-width:6em;text-align:center' }, name), button('+', vi ? `Vặn thêm ốc ${name}` : `Turn the ${name} screw up`, screw(across, 1)));
  const tick = () => { if (path.length > LAST || out()) return; const [x, y] = path[path.length - 1]; shown = [x, y]; path.push([(a * x - b * y) / 10, (b * x + a * y) / 10]); move(); tell(); };
  const L = vi ? ['Tích!', 'Lại từ đầu'] : ['Tick', 'Start again'];
  box.append(svg, say, row(0, vi ? 'đi thẳng' : 'straight'), row(1, vi ? 'đi chéo' : 'across'), el('div', { class: 'row' }, button(L[0], L[0], tick), button(L[1], L[1], reset))); draw(); tell();
});
