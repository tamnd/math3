Tales.start('letter-round', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1c4fd6', L = 'ABCDE';
  const P = { A: [66, 70], B: [210, 44], C: [60, 176], D: [236, 184], E: [352, 104] };
  const who = vi ? { A: 'bác thợ thông ống khói', B: 'ông bác sĩ', C: 'cô con gái ông chủ cối xay', D: 'bà nuôi ngỗng', E: 'bác gác đêm' } : { A: 'the sweep', B: 'the doctor', C: 'the miller’s daughter', D: 'the lady with the geese', E: 'the night watchman' };
  // A pair XY means: X knows Y. A letter for X can be brought by Y only if XY is on the page. In the second lane nobody is known by C (sums.py).
  const lanes = ['AB AC AD AE BD CA CB DB DE EB EE'.split(' '), 'AC AE BA BC DB DC ED EC'.split(' ')];
  let lane = 0, letter = 'A', done = {}, over = false;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Năm cánh cửa A, B, C, D, E và các mũi tên' : 'Five doors A, B, C, D, E and the arrows' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), letters = el('div', { class: 'row' }), bring = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, on, off) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false', ...(off ? { disabled: 'disabled' } : {}) }, t);
  function road(u, v) {
    const [x1, y1] = P[u], hit = done[u] === v, c = hit ? '#2f8a4a' : BLUE, w = hit ? 4.6 : 2.6;
    if (u === v) return el('g', {}, el('path', { d: `M${x1 + 16} ${y1 - 16} C${x1 + 36} ${y1 - 46} ${x1 + 68} ${y1 - 14} ${x1 + 32} ${y1 + 5}`, fill: 'none', stroke: c, 'stroke-width': w }), el('path', { d: `M${x1 + 22} ${y1 + 8} l12 -10 l3 12 Z`, fill: c }));
    const [x2, y2] = P[v], d = Math.hypot(x2 - x1, y2 - y1), k = lanes[lane].includes(v + u) ? 16 : 0, mx = (x1 + x2) / 2 + (y2 - y1) / d * k, my = (y1 + y2) / 2 - (x2 - x1) / d * k;
    const a = Math.atan2(my - y1, mx - x1), b = Math.atan2(y2 - my, x2 - mx), ex = x2 - 23 * Math.cos(b), ey = y2 - 23 * Math.sin(b), q = t => `${ex - 12 * Math.cos(b + t)} ${ey - 12 * Math.sin(b + t)}`;
    return el('g', {}, el('path', { d: `M${x1 + 22 * Math.cos(a)} ${y1 + 22 * Math.sin(a)} Q${mx} ${my} ${ex - 8 * Math.cos(b)} ${ey - 8 * Math.sin(b)}`, fill: 'none', stroke: c, 'stroke-width': w }), el('path', { d: `M${ex} ${ey} L${q(.42)} L${q(-.42)} Z`, fill: c }));
  }
  function mail(x, y, c) { return el('g', { transform: `translate(${x} ${y})` }, el('rect', { x: -13, y: -9, width: 26, height: 18, fill: '#fff', stroke: INK, 'stroke-width': 1.5 }), el('path', { d: 'M-13 -9 L0 2 L13 -9', fill: 'none', stroke: INK }), el('circle', { cy: 3, r: 3, fill: c })); }
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#cfc6b4' }), ...lanes[lane].map(p => road(p[0], p[1]))];
    for (const k of L) {
      const [x, y] = P[k], open = k in done;
      kids.push(el('g', { style: 'cursor:pointer', onclick: () => carry(k) }, el('circle', { cx: x, cy: y, r: 22, fill: open ? '#d6ead2' : k === letter ? '#fff0b8' : '#fffdf4', stroke: INK, 'stroke-width': k === letter ? 3.6 : 2 }), el('text', { x, y: y + 8, 'font-size': 23, 'text-anchor': 'middle', fill: INK }, k)));
      if (!open) kids.push(mail(x - 34, y - 20, '#c0392b'));
    }
    svg.replaceChildren(...kids);
    task.textContent = `${vi ? 'Ngõ' : 'Lane'} ${lane + 1}/2. ${vi ? 'Mũi tên đi từ người quen đến người được quen.' : 'An arrow goes from the one who knows to the one who is known.'}`;
    letters.replaceChildren(el('span', {}, vi ? 'Thư gửi đến:' : 'Letter for:'), ...[...L].map(k => btn(k, () => take(k), k === letter, k in done)));
    bring.replaceChildren(el('span', {}, vi ? 'Người đưa:' : 'Brought by:'), ...[...L].map(k => btn(k, () => carry(k), done[letter] === k, Object.values(done).includes(k))));
    tools.replaceChildren(btn(vi ? 'Không ai đưa được lá này' : 'Nobody can bring this one', nobody), btn(vi ? 'Làm lại' : 'Again', () => begin(over ? 0 : lane)));
  }
  function take(k) { if (over || k in done) return; letter = k; draw(); say.textContent = vi ? `Lá thư gửi đến cửa ${k}${lane ? '' : `, nhà ${who[k]}`}. Ai đưa?` : `The letter is for door ${k}${lane ? '' : `, for ${who[k]}`}. Who brings it?`; }
  function carry(k) {
    if (over) return;
    if (Object.values(done).includes(k)) { say.textContent = vi ? `${k} đã đưa một lá thư rồi. Mỗi người chỉ đưa một lá.` : `${k} has carried a letter already. Each of them carries one.`; return; }
    if (!lanes[lane].includes(letter + k)) { const back = lanes[lane].includes(k + letter); say.textContent = vi ? `Cửa ${letter} không mở. ${letter} không quen ${k}.${back ? ` Còn ${k} thì có quen ${letter}, nhưng đó là mũi tên khác.` : ''}` : `Door ${letter} stays shut. ${letter} does not know ${k}.${back ? ` ${k} does know ${letter}, but that is another arrow.` : ''}`; return; }
    const at = letter; done[at] = k; const rest = [...L].filter(x => !(x in done));
    if (!rest.length) { lane = 1; done = {}; letter = 'A'; draw(); say.textContent = vi ? 'Cả năm lá thư đã đến nơi. Giờ sang ngõ thứ hai. Ở đây có một lá thư không ai đưa được. Lá nào?' : 'All five letters have arrived. Now the second lane. One letter here cannot be brought by anybody. Which one?'; return; }
    letter = rest[0]; draw();
    say.textContent = vi ? `Cửa ${at} mở. Lá tiếp theo gửi đến cửa ${letter}.` : `Door ${at} opens. The next letter is for door ${letter}.`;
  }
  function nobody() {
    if (over) return;
    const known = [...L].filter(k => lanes[lane].includes(letter + k));
    if (!known.length) { over = true; draw(); say.textContent = vi ? `Đúng. Có bốn mũi tên đi vào ${letter}, nhưng không mũi tên nào đi ra. Ai cũng quen ${letter}, còn ${letter} thì không quen ai.` : `Right. Four arrows go in at ${letter}, but none goes out. Everybody knows ${letter}, and ${letter} knows nobody.`; return; }
    const free = known.filter(k => !Object.values(done).includes(k));
    say.textContent = free.length ? (vi ? `Có người đưa được đấy. Hãy nhìn các mũi tên đi ra từ ${letter}.` : `Somebody can. Look at the arrows that go out from ${letter}.`) : (vi ? `Có người mà ${letter} quen, nhưng người ấy đã đưa lá thư khác mất rồi. Hãy làm lại và chia việc khác đi.` : `There is somebody whom ${letter} knows, but they have carried another letter. Start again and share the work in another way.`);
  }
  function begin(n) { lane = n; over = false; done = {}; letter = 'A'; draw(); say.textContent = vi ? `Năm lá thư, năm người đưa. Lá đầu tiên gửi đến cửa A${n ? '' : `, nhà ${who.A}`}. Ai đưa được?` : `Five letters, five carriers. The first is for door A${n ? '' : `, for ${who.A}`}. Who can bring it?`; }
  box.append(task, svg, letters, bring, say, tools);
  begin(0);
});
