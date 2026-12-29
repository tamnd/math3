Tales.start('iris-map', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, W = 360, H = 300;
  const TEXT = 
    '513514024930140247321302463115025036140254391704463414035034150244291402493115015437150248341602483014014330110158401202'
    + '574415045439130451351403573817035138150354341702513715044636100251331705483419025030160250341604523515025234140247321602'
    + '483116025434150452411501554214024931150250321202553513024936140144301302513415025035130345231303443213025035160651381904'
    + '483014035138160246321402533715025033140270324714643245156931491555234013652846155728451363334716492433106629461352273914'
    + '502035105930421560224010612947145629361367314414563045155827411062224515562539115932481861284013632549156128471264294313'
    + '663044146828481467305017602945155726351055243811552437105827391260275116543045156034451667314715632344135630411355254013'
    + '552644126130461458264012502333105627421357304212572942136229431351253011572841136333602558275119713059216329561865305822'
    + '763066214925451773296318672558187236612565325120642753196830552157255020582851246432532365305518773867227726692360225015'
    + '693257235628492077286720632749186733572172326018622848186130491864285621723058167428611979386420642856226328511561265614'
    + '773061236334562464315518603048186931542167315624693151235827511968325923673357256730522363255019653052206234542359305118';
  const IRIS = [...Array(150).keys()].map(i => [0, 1, 2, 3].map(j => +TEXT.slice(8 * i + 2 * j, 8 * i + 2 * j + 2) / 10));
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), sum = a => a.reduce((s, x) => s + x, 0);
  function directions(rows) {
    const n = 4, N = rows.length, a = [...Array(n).keys()].map(i => [...Array(n).keys()].map(j => sum(rows.map(r => r[i] * r[j])) / (N - 1))), v = a.map((_, i) => a.map((__, j) => +(i === j)));
    for (let k = 0; k < 40; k++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      const t = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(t), d = Math.sin(t);
      const cols = m => m.forEach(r => { [r[p], r[q]] = [c * r[p] - d * r[q], d * r[p] + c * r[q]]; });
      cols(a); [a[p], a[q]] = [a[p].map((x, i) => c * x - d * a[q][i]), a[p].map((x, i) => d * x + c * a[q][i])]; cols(v);
    }
    return a.map((r, i) => [r[i], v.map(x => x[i])]).sort((x, y) => y[0] - x[0]);
  }
  function chart(weigh) {
    const raw = IRIS.map(r => r.map((x, j) => x * weigh[j])), m = [0, 1, 2, 3].map(j => sum(raw.map(r => r[j])) / 150), rows = raw.map(r => r.map((x, j) => x - m[j])), e = directions(rows);
    const w = [2, 0].map((j, k) => e[k][1][j] > 0 ? e[k][1] : e[k][1].map(x => -x)), pts = rows.map(r => [dot(r, w[0]), dot(r, w[1])]), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const lo = Math.min(...xs), hi = Math.max(...xs), S = Math.min(320 / (hi - lo), 250 / (Math.max(...ys) - Math.min(...ys))), mx = (lo + hi) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
    return pts.map(p => [180 + S * (p[0] - mx), 135 - S * (p[1] - my)]);
  }
  const m0 = [0, 1, 2, 3].map(j => sum(IRIS.map(r => r[j])) / 150), sd = m0.map((m, j) => Math.sqrt(sum(IRIS.map(r => (r[j] - m) ** 2)) / 149));
  const maps = [[1, 1, 1, 1], sd.map(s => 1 / s), [1, 10, 1, 1]].map(chart), names = [T('All in centimetres', 'Tất cả theo xăng-ti-mét'), T('Same weight for each', 'Câu hỏi nào cũng nặng bằng nhau'), T('One in millimetres', 'Một câu hỏi theo mi-li-mét')];
  const count = (n, one) => `${num(n, 0)} ${one}${n === 1 ? '' : 's'}`;
  let which = 0, border = 60, straw = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', style: 'touch-action:none', 'aria-label': T('A map of a hundred and fifty dots with a border that can be moved', 'Tấm bản đồ một trăm năm mươi chấm với một đường biên kéo được') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const label = T('The border', 'Đường biên'), slide = el('input', { type: 'range', min: 5, max: 355, step: 1, value: border, 'aria-label': label, style: 'width:100%', oninput: e => { border = +e.target.value; draw(); } });
  const lift = el('button', { type: 'button', onclick: () => { straw = !straw; draw(); } }, T('Lift the straw', 'Nhấc lớp rơm ra'));
  const pick = names.map((n, k) => el('button', { type: 'button', onclick: () => { which = k; draw(); } }, n));
  function draw() {
    const pts = maps[which], left = pts.map(p => p[0] <= border), n = left.filter(Boolean).length, isle = left.slice(0, 50).filter(Boolean).length;
    const second = left.slice(50, 100).filter(Boolean).length, third = left.slice(100).filter(Boolean).length;
    const kids = [el('rect', { width: W, height: H, fill: '#e3cfa9' })];
    pts.forEach((p, i) => {
      const k = Math.floor(i / 50), at = { fill: straw ? ['#d8a21b', '#2d6f9a', '#c1440e'][k] : '#5b4a33', stroke: '#33302a', 'stroke-width': 0.7 };
      kids.push(!straw || k === 0 ? el('circle', { cx: p[0], cy: p[1], r: 4, ...at }) : k === 1 ? el('rect', { x: p[0] - 3.6, y: p[1] - 3.6, width: 7.2, height: 7.2, ...at }) : el('path', { d: `M${p[0]} ${p[1] - 5} l4.6 8.4 h-9.2 Z`, ...at }));
    });
    kids.push(el('line', { x1: border, x2: border, y1: 6, y2: 272, stroke: '#33302a', 'stroke-width': 2.4, 'stroke-dasharray': '9 5' }), el('text', { x: Math.max(border - 10, 20), y: 292, 'text-anchor': 'end', 'font-size': 17, fill: '#33302a' }, String(n)), el('text', { x: Math.min(border + 10, 340), y: 292, 'font-size': 17, fill: '#33302a' }, String(150 - n)));
    svg.replaceChildren(...kids); slide.value = border;
    pick.forEach((p, k) => p.setAttribute('aria-pressed', k === which)); lift.setAttribute('aria-pressed', straw);
    let more = '';
    if (n === 50 && isle === 50) more = T('Here you are sure. The island is on the left, all fifty of it.', 'Chỗ này thì chắc chắn. Bên trái là hòn đảo, đủ cả năm mươi bông.');
    else if (!straw) more = T('Would you put the border here? The paper does not say.', 'Bạn có đặt đường biên ở đây không? Tờ giấy chẳng nói gì.');
    else {
      more = second > 25 ? T(`Between the blue squares and the red triangles, ${count(50 - second, 'square')} and ${count(third, 'triangle')} are on the wrong side. That makes ${num(50 - second + third, 0)}.`, `Giữa hình vuông xanh và hình tam giác đỏ, có ${num(50 - second, 0)} hình vuông và ${num(third, 0)} hình tam giác nằm sai phía. Cộng lại là ${num(50 - second + third, 0)}.`)
        : T(`Between the island and the rest, ${num(50 - isle + second + third, 0)} flowers are on the wrong side.`, `Giữa hòn đảo và phần còn lại, có ${num(50 - isle + second + third, 0)} bông nằm sai phía.`);
    }
    say.textContent = `${T('Left', 'Trái')}: ${num(n, 0)}. ${T('Right', 'Phải')}: ${num(150 - n, 0)}. ${more}`;
  }
  const move = e => { const r = svg.getBoundingClientRect(); border = Math.min(355, Math.max(5, Math.round((e.clientX - r.left) * W / r.width))); draw(); };
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); move(e); });
  svg.addEventListener('pointermove', e => { if (e.buttons) move(e); });
  box.append(svg, say, el('label', { style: 'display:block' }, `${label} `, slide), el('div', { class: 'row' }, lift), el('div', { class: 'row' }, ...pick)); draw();
});
