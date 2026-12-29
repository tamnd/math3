Tales.start('moving-lamp', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36', S = 320, OX = 50, OY = 10;
  const COL = ['#c9795a', '#d9a878', '#a9b8a0', '#8fa9b8'], TURN = [[0, 0], [1, 0], [1, 1], [0, 1]]; // the square of the block of four that the elbow leaves out
  let n = 4, hole = [0, 1], laid = [], turn = 0, cur = [0, 0], calls = 0, stayed = null;
  const svg = el('svg', { viewBox: '0 0 420 340', role: 'img', tabindex: '0' }), sizes = el('div', { class: 'row' }), tools = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (name, f, more = {}) => el('button', { type: 'button', onclick: f, ...more }, name);
  const same = (a, b) => a[0] === b[0] && a[1] === b[1], key = p => p.map(s => s.join()).sort().join(' ');
  const at = s => laid.findIndex(p => p.some(q => same(q, s)));
  const need = () => (n * n - 1) / 3;
  // Alice's way: one elbow across the middle, and then the four quarters
  function lay(size, x, y, h) {
    if (size === 1) return [];
    const k = size / 2, q = s => (s[0] - x >= k ? 1 : 0) + (s[1] - y >= k ? 2 : 0), mid = [0, 1, 2, 3].map(i => [x + k - 1 + i % 2, y + k - 1 + (i >> 1)]);
    return [mid.filter(s => q(s) !== q(h)), ...mid.flatMap(s => lay(k, x + (q(s) % 2) * k, y + (q(s) >> 1) * k, q(s) === q(h) ? h : s))];
  }
  // the elbow whose bend lies on the square s
  function shape(s) {
    const [mx, my] = TURN[turn], bx = 1 - mx, by = 1 - my, ox = s[0] - bx, oy = s[1] - by;
    return [[0, 0], [1, 0], [0, 1], [1, 1]].filter(([i, j]) => i !== mx || j !== my).map(([i, j]) => [ox + i, oy + j]);
  }
  const fits = p => p.every(s => s[0] >= 0 && s[1] >= 0 && s[0] < n && s[1] < n && !same(s, hole) && at(s) < 0);
  function lonely() { // empty squares that no elbow can reach any more
    const out = [], free = s => s[0] >= 0 && s[1] >= 0 && s[0] < n && s[1] < n && !same(s, hole) && at(s) < 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (free([c, r]) && ![0, 1, 2, 3].some(b => { const x = c - b % 2, y = r - (b >> 1); return [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]].filter(free).length >= 3; })) out.push([c, r]);
    return out;
  }
  function path(p, u) {
    const a = Math.min(...p.map(s => s[0])), b = Math.min(...p.map(s => s[1])), m = [[0, 0], [1, 0], [1, 1], [0, 1]].findIndex(([i, j]) => !p.some(s => same(s, [a + i, b + j])));
    const g = 1.6, U = 2 * u, P = [[[u + g, g], [U - g, g], [U - g, U - g], [g, U - g], [g, u + g], [u + g, u + g]], [[g, g], [u - g, g], [u - g, u + g], [U - g, u + g], [U - g, U - g], [g, U - g]], [[g, g], [U - g, g], [U - g, u - g], [u - g, u - g], [u - g, U - g], [g, U - g]], [[g, g], [U - g, g], [U - g, U - g], [u + g, U - g], [u + g, u - g], [g, u - g]]][m];
    return 'M' + P.map(([x, y]) => `${(OX + a * u + x).toFixed(1)} ${(OY + b * u + y).toFixed(1)}`).join(' L') + ' Z';
  }
  function draw() {
    const u = S / n, kids = [el('rect', { x: OX, y: OY, width: S, height: S, fill: '#e3d3a6', stroke: INK, 'stroke-width': 2 })];
    for (let k = 1; k < n; k++) kids.push(el('path', { d: `M${OX + k * u} ${OY} v${S} M${OX} ${OY + k * u} h${S}`, stroke: '#c5b27e', 'stroke-width': 1 }));
    laid.forEach(p => { const a = Math.min(...p.map(s => s[0])), b = Math.min(...p.map(s => s[1])); kids.push(el('path', { d: path(p, u), fill: COL[(a + 2 * b) % 4], stroke: INK, 'stroke-width': 1.3 })); });
    const bad = lonely();
    bad.forEach(([c, r]) => kids.push(el('rect', { x: OX + c * u + 4, y: OY + r * u + 4, width: u - 8, height: u - 8, fill: 'none', stroke: '#c2410c', 'stroke-width': 3, 'stroke-dasharray': '5 4' })));
    const [hx, hy] = [OX + (hole[0] + .5) * u, OY + (hole[1] + .5) * u];
    kids.push(el('circle', { cx: hx, cy: hy, r: u * .7, fill: '#ffd36b', opacity: .45 }), el('rect', { x: hx - u * .3, y: hy - u * .3, width: u * .6, height: u * .6, rx: 3, fill: INK }), el('circle', { cx: hx, cy: hy, r: u * .17, fill: '#ffd36b' }));
    const ghost = shape(cur);
    if (at(cur) < 0 && laid.length < need() && fits(ghost)) kids.push(el('path', { d: path(ghost, u), fill: '#fff', opacity: .55, stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }));
    kids.push(el('rect', { x: OX + cur[0] * u + 1.5, y: OY + cur[1] * u + 1.5, width: u - 3, height: u - 3, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2 }));
    const net = el('rect', { x: OX, y: OY, width: S, height: S, fill: 'transparent' }); net.style.cursor = 'pointer';
    net.addEventListener('click', e => { const b = net.getBoundingClientRect(), f = (v, a, w) => Math.max(0, Math.min(n - 1, Math.floor((v - a) / w * n))); cur = [f(e.clientX, b.left, b.width), f(e.clientY, b.top, b.height)]; tap(); });
    svg.replaceChildren(...kids, net);
    svg.setAttribute('aria-label', T(`A floor of ${n} by ${n} squares. The lamp is in column ${hole[0] + 1}, row ${hole[1] + 1}. ${laid.length} of ${need()} elbows lie. You are at column ${cur[0] + 1}, row ${cur[1] + 1}.`, `Nền nhà ${n} nhân ${n} ô. Đèn ở cột ${hole[0] + 1}, hàng ${hole[1] + 1}. Đã lát ${laid.length} trên ${need()} viên. Bạn đang ở cột ${cur[0] + 1}, hàng ${cur[1] + 1}.`));
    sizes.replaceChildren(...[2, 4, 8].map(k => btn(`${k} × ${k}`, () => begin(k), { 'aria-pressed': k === n ? 'true' : 'false' })));
    tools.replaceChildren(btn(T('Turn the elbow', 'Xoay viên gạch'), () => { turn = (turn + 1) % 4; draw(); }), btn(T('Lay or lift it here', 'Đặt hoặc nhấc ở đây'), tap), btn(T('Ixvern changes his mind', 'Ông Ixvern đổi ý'), call), btn(T("Alice's way", 'Cách của Alice'), alice), btn(T('Lift all', 'Nhấc hết lên'), () => { laid = []; stayed = null; draw(); tell(); }));
    tell(bad.length);
  }
  function tell(bad = lonely().length) {
    const k = laid.length;
    if (stayed !== null) { say.textContent = stayed; return; }
    if (k === need()) say.textContent = T(`All ${k} elbows lie, and the lamp can stand. Now let Ixvern change his mind.`, `Cả ${k} viên đã nằm yên, và đèn có chỗ đứng. Bây giờ hãy để ông Ixvern đổi ý.`);
    else if (bad) say.textContent = T(`${k} of ${need()} elbows. No elbow can reach the red squares any more, so something has to come out again.`, `${k} trên ${need()} viên. Không viên nào với tới các ô đỏ được nữa, nên phải nhấc bớt lên.`);
    else say.textContent = T(`${k} of ${need()} elbows. Tap a square: the bend of the elbow goes there. Tap an elbow to lift it.`, `${k} trên ${need()} viên. Chạm vào một ô: góc của viên gạch sẽ nằm ở đó. Chạm vào viên gạch để nhấc nó lên.`);
  }
  function tap() {
    stayed = null;
    const i = at(cur);
    if (i >= 0) laid.splice(i, 1);
    else if (!same(cur, hole)) { // take the turn that is set, or else the only one that fits
      if (!fits(shape(cur))) { const t = turn, ok = [0, 1, 2, 3].filter(k => { turn = k; return fits(shape(cur)); }); turn = ok.length === 1 ? ok[0] : t; }
      if (fits(shape(cur))) laid.push(shape(cur));
    }
    draw();
  }
  function call() {
    // the third wish and the fourth one of the tale, and after that any square
    const wish = n === 8 && calls < 2 ? [[5, 2], [4, 2]][calls] : null; calls++;
    let h = wish; while (!h || same(h, hole)) h = [Math.floor(Math.random() * n), Math.floor(Math.random() * n)];
    const i = at(h); hole = h;
    if (i >= 0) laid.splice(i, 1);
    stayed = T(`The lamp now wants column ${h[0] + 1}, row ${h[1] + 1}. ${i >= 0 ? 'One elbow had to come out. ' : ''}Can you save the floor? How many of the ${need()} must move?`, `Bây giờ đèn muốn đứng ở cột ${h[0] + 1}, hàng ${h[1] + 1}. ${i >= 0 ? 'Phải nhấc một viên lên. ' : ''}Bạn có cứu được nền nhà không? Phải dời mấy viên trong ${need()} viên?`);
    draw();
  }
  function alice() {
    const now = new Set(laid.map(key)), all = lay(n, 0, 0, hole), keep = all.filter(p => now.has(key(p))).length;
    laid = all;
    const most = { 2: 1, 4: 3, 8: 7 }[n];
    stayed = T(`${keep} elbows could stay, and ${need() - keep} are new. `, `${keep} viên được nằm yên, ${need() - keep} viên là mới. `) + (need() - keep > most ? T('From now on let Ixvern call, and lay it in this way again. Watch the second number.', 'Từ giờ cứ để ông Ixvern đổi ý, rồi lại lát theo cách này. Hãy để ý con số thứ hai.') : T(`On this floor it is never more than ${most}, wherever the lamp goes.`, `Trên nền này, đèn có đi đâu thì cũng không bao giờ quá ${most} viên.`));
    draw();
  }
  svg.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) cur = [Math.max(0, Math.min(n - 1, cur[0] + d[0])), Math.max(0, Math.min(n - 1, cur[1] + d[1]))];
    else if (e.key === 'r' || e.key === 'R') turn = (turn + 1) % 4;
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return tap(); }
    else return;
    e.preventDefault(); draw();
  });
  function begin(k) { n = k; hole = k === 8 ? [2, 7] : k === 4 ? [0, 1] : [1, 0]; laid = []; calls = 0; stayed = null; turn = 0; cur = [0, 0]; draw(); }
  box.append(svg, say, tools, sizes);
  begin(4);
});
