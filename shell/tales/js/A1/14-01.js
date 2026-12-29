Tales.start('middle-pump', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e;
  const text = '513514024930140247321302463115025036140254391704463414035034150244291402493115015437150248341602483014014330110158401202574415045439130451351403573817035138150354341702513715044636100251331705483419025030160250341604523515025234140247321602483116025434150452411501554214024931150250321202553513024936140144301302513415025035130345231303443213025035160651381904483014035138160246321402533715025033140270324714643245156931491555234013652846155728451363334716492433106629461352273914502035105930421560224010612947145629361367314414563045155827411062224515562539115932481861284013632549156128471264294313663044146828481467305017602945155726351055243811552437105827391260275116543045156034451667314715632344135630411355254013552644126130461458264012502333105627421357304212572942136229431351253011572841136333602558275119713059216329561865305822763066214925451773296318672558187236612565325120642753196830552157255020582851246432532365305518773867227726692360225015693257235628492077286720632749186733572172326018622848186130491864285621723058167428611979386420642856226328511561265614773061236334562464315518603048186931542167315624693151235827511968325923673357256730522363255019653052206234542359305118';
  const all = Array.from({ length: 150 }, (_, i) => [+text.slice(8 * i, 8 * i + 2) / 10, +text.slice(8 * i + 2, 8 * i + 4) / 10]);
  const five = [1, 2, 57, 105, 150].map(i => all[i - 1]);
  let flowers = five, p = [2.4, 1.2], near = false;
  const W = 460, H = 320, sep = T(', ', '; ');
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T('A lawn from above with pebbles and a pump', 'Bãi cỏ nhìn từ trên xuống, có sỏi và một cái bơm') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slide = (k, max, label) => el('input', { type: 'range', min: 0, max, step: 0.02, 'aria-label': label, oninput: e => { p[k] = +e.target.value; draw(); } });
  const sx = slide(0, 8, T('Pump, along the length', 'Cái bơm, theo chiều dài')), sy = slide(1, 5, T('Pump, along the width', 'Cái bơm, theo chiều rộng'));
  const button = (label, f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, label);
  const closer = button(T('Look closer', 'Nhìn gần hơn'), () => { near = !near; });
  const which = button(T('All 150 flowers', 'Cả 150 bông hoa'), () => { flowers = flowers === five ? all : five; });
  const home = button(T('Back to the corner', 'Về lại góc bãi cỏ'), () => { p = [0, 0]; near = false; });
  function draw() {
    const u = near ? 145 : 54, at = q => near ? [W / 2 + u * (q[0] - p[0]), H / 2 - u * (q[1] - p[1])] : [16 + u * q[0], H - 22 - u * q[1]];
    const n = flowers.length, m = [0, 1].map(j => flowers.reduce((s, q) => s + q[j], 0) / n), d = [m[0] - p[0], m[1] - p[1]], far = Math.hypot(...d), done = far < 0.015;
    const kids = [el('rect', { width: W, height: H, fill: '#cfe0b8' })], P = at(p);
    for (let i = 0; i < W; i += 46) kids.push(el('rect', { x: i, width: 23, height: H, fill: '#c2d6a8' }));
    let off = 0;
    for (const q of flowers) { const [x, y] = at(q); if (x < 0 || x > W || y < 0 || y > H) off++; if (n < 10) kids.push(arrow(...P, x, y, '#1d4ed8', 1.4)); else kids.push(el('line', { x1: P[0], y1: P[1], x2: x, y2: y, stroke: '#1d4ed8', 'stroke-width': 0.5, opacity: 0.35 })); }
    for (const q of flowers) { const [x, y] = at(q); kids.push(el('ellipse', { cx: x, cy: y, rx: n < 10 ? 7 : 4, ry: n < 10 ? 5.6 : 3.3, fill: '#8f8b80', stroke: '#2e2d29' })); }
    if (!done) { const L = Math.min(150, Math.max(26, far * u * 0.8)) / far; kids.push(arrow(...P, P[0] + L * d[0], P[1] - L * d[1], '#c2410c', 5)); }
    kids.push(el('rect', { x: P[0] - 10, y: P[1] - 10, width: 20, height: 20, fill: done ? '#f2cf63' : '#fffdf7', stroke: '#2e2d29', 'stroke-width': 2 }), el('path', { d: `M${P[0] - 10} ${P[1] - 10} l20 20 m0 -20 l-20 20`, stroke: '#8a5a35', 'stroke-width': 2 }));
    svg.replaceChildren(...kids); sx.value = p[0]; sy.value = p[1];
    closer.setAttribute('aria-pressed', near); which.setAttribute('aria-pressed', n > 9);
    const place = `(${num(p[0], 2)}${sep}${num(p[1], 2)})`, sum = `(${num(n * d[0], 1)}${sep}${num(n * d[1], 1)})`;
    say.textContent = T(`Pump at ${place}. All the pulls together: ${sum}. `, `Bơm ở ${place}. Tất cả lực kéo cộng lại: ${sum}. `)
      + (done ? (near ? T('Nobody wins, and everybody has room.', 'Không bên nào thắng, và ai cũng có chỗ.') : T('Nobody wins. This is the average. Now look closer!', 'Không bên nào thắng. Đây là chỗ trung bình. Giờ hãy nhìn gần hơn!'))
        : near && off ? T(`${off} of ${n} flowers are off the lawn.`, `${off} trong ${n} bông hoa rơi ra ngoài bãi cỏ.`) : T('Follow the red arrow.', 'Hãy đi theo mũi tên đỏ.'));
  }
  const drag = e => { if (e.type === 'pointerdown') svg.setPointerCapture(e.pointerId); else if (!e.buttons) return; if (near) return;
    const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height, cut = (t, max) => Math.min(max, Math.max(0, Math.round(t * 50) / 50));
    p = [cut((x - 16) / 54, 8), cut((H - 22 - y) / 54, 5)]; draw(); };
  svg.addEventListener('pointerdown', drag); svg.addEventListener('pointermove', drag);
  box.append(svg, say, el('div', { class: 'row' }, sx, sy), el('div', { class: 'row' }, closer, which, home)); draw();
});
