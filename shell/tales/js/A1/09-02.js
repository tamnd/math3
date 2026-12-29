Tales.start('eleven-slips', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c';
  const TOWN = ['mayor', 'baker', 'rosamund', 'magnus', 'boris', 'edmund', 'nell', 'sorrel', 'clara', 'bookseller', 'thomas'];
  const NAME = vi ? { mayor: 'Ông thị trưởng', baker: 'Bác thợ bánh', rosamund: 'Bà Rosamund', magnus: 'Bác Magnus', boris: 'Bác Boris', edmund: 'Ông Edmund', nell: 'Bà Nell', sorrel: 'Bà Sorrel', clara: 'Cô Clara', bookseller: 'Bác bán sách', thomas: 'Ông Thomas' }
    : { mayor: 'The mayor', baker: 'The baker', rosamund: 'Rosamund', magnus: 'Magnus', boris: 'Boris', edmund: 'Edmund', nell: 'Nell', sorrel: 'Sorrel', clara: 'Clara', bookseller: 'The bookseller', thomas: 'Thomas' };
  const SHORT = p => vi ? { mayor: 'Thị trưởng', baker: 'Thợ bánh', bookseller: 'Bán sách' }[p] || p[0].toUpperCase() + p.slice(1) : { mayor: 'Mayor', baker: 'Baker', bookseller: 'Books' }[p] || NAME[p];
  const OLD = { edmund: ['mayor'], nell: ['mayor'], sorrel: ['mayor'], clara: ['mayor'], bookseller: ['mayor'], thomas: ['baker'], mayor: ['rosamund'], baker: ['rosamund'], rosamund: ['baker', 'magnus'], magnus: ['boris'], boris: ['magnus'] };
  const AT = { edmund: [66, 56], nell: [66, 150], sorrel: [66, 244], clara: [66, 338], bookseller: [190, 372], mayor: [222, 208], rosamund: [372, 208], baker: [372, 62], thomas: [210, 62], magnus: [472, 330], boris: [566, 150] };
  let extra = [], coin = false, rounds = 0, x = {};
  const named = p => [...OLD[p], ...extra.filter(e => e[0] === p).map(e => e[1])];
  function round() {
    const y = Object.fromEntries(TOWN.map(p => [p, 0]));
    TOWN.forEach(p => named(p).forEach((q, _, all) => { y[q] += x[p] / all.length; }));
    if (coin) TOWN.forEach(p => { y[p] = y[p] / 2 + 0.5; });   // the hat has half of eleven strips and gives half a strip to each
    x = y; rounds++;
  }
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', 'aria-label': vi ? 'Mười một người trong thị trấn, mỗi mũi tên là một lá phiếu, và vòng tròn của ai càng to thì người ấy càng có nhiều giấy.' : 'Eleven people of the town. Each arrow is a vote, and the disc of a person grows with the paper that this person has.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const radius = p => 12 + 15 * Math.sqrt(x[p]);
  function arrow(p, q, c) {
    const [x1, y1] = AT[p], [x2, y2] = AT[q], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, s = 7;
    const a = [x1 + ux * radius(p) - uy * s, y1 + uy * radius(p) + ux * s], b = [x2 - ux * (radius(q) + 4) - uy * s, y2 - uy * (radius(q) + 4) + ux * s];
    return el('path', { d: `M${a[0]} ${a[1]} L${b[0]} ${b[1]} M${b[0] - 11 * ux - 6 * uy} ${b[1] - 11 * uy + 6 * ux} L${b[0]} ${b[1]} L${b[0] - 11 * ux + 6 * uy} ${b[1] - 11 * uy - 6 * ux}`, fill: 'none', stroke: c, 'stroke-width': 2.6, 'stroke-linecap': 'round' });
  }
  function show(note) {
    const order = [...TOWN].sort((a, b) => x[b] - x[a]), first = order[0], ahead = x[first] - x[order[1]];
    const kids = [];
    TOWN.forEach(p => OLD[p].forEach(q => kids.push(arrow(p, q, '#8c8674'))));
    extra.forEach(([p, q]) => kids.push(arrow(p, q, RED)));
    TOWN.forEach(p => {
      const [cx, cy] = AT[p], win = rounds > 0 && p === first && ahead > 0.005;
      kids.push(el('circle', { cx, cy, r: radius(p), fill: win ? '#e8c44c' : '#c9dbe6', stroke: INK, 'stroke-width': 2 }), el('text', { x: cx, y: cy + 6, 'text-anchor': 'middle', 'font-size': 17, fill: INK }, num(x[p], 2)),
        el('text', { x: cx, y: cy + radius(p) + 17, 'text-anchor': 'middle', 'font-size': 15, fill: INK, stroke: '#fffdf7', 'stroke-width': 4, 'paint-order': 'stroke' }, SHORT(p)));
    });
    svg.replaceChildren(...kids);
    if (note) { say.textContent = note; return; }
    let s = vi ? `Sau ${rounds} lượt: ` : `After ${rounds} ${rounds === 1 ? 'round' : 'rounds'}: `;
    if (!rounds) s = vi ? 'Mỗi người có một dải giấy. ' : 'Each person has one strip. ';
    else s += order.slice(0, 3).map(p => `${NAME[p]} ${num(x[p], 2)}`).join('; ') + '. ';
    if (rounds >= 12) {
      const still = { ...x }; round(); const calm = TOWN.every(p => Math.abs(x[p] - still[p]) < 0.002); x = still; rounds--;
      if (!calm) s += vi ? 'Giấy vẫn chạy qua chạy lại, chưa chịu yên.' : 'The paper still runs to and fro and does not rest.';
      else if (first === 'baker' && ahead > 0.005) s += coin ? (extra.length <= 2 ? (vi ? `Bác thợ bánh thắng, nhờ ${extra.length} lá phiếu mới. Ít hơn nữa thì không được.` : `The baker wins with ${extra.length} new slips. Fewer are not enough.`) : (vi ? `Bác thợ bánh thắng, nhưng bạn đã dùng ${extra.length} lá phiếu mới. Ít hơn cũng được đấy.` : `The baker wins, but you have used ${extra.length} new slips. It can be done with fewer.`)) : (vi ? 'Bác thợ bánh thắng, nhưng chưa có đồng xu.' : 'The baker wins, but the coin is not in the game.');
      else s += vi ? 'Giấy đã yên.' : 'The paper rests.';
    }
    say.textContent = s;
  }
  const button = (s, label, f) => el('button', { type: 'button', 'aria-label': label, onclick: f }, s);
  const many = k => () => { for (let i = 0; i < k; i++) round(); show(); };
  const fresh = () => { x = Object.fromEntries(TOWN.map(p => [p, 1])); rounds = 0; };
  const toggle = button('', '', () => { coin = !coin; label(); fresh(); show(); });
  const label = () => {
    toggle.textContent = vi ? (coin ? 'Đồng xu: có' : 'Đồng xu: không') : (coin ? 'Coin: yes' : 'Coin: no');
    toggle.setAttribute('aria-label', vi ? (coin ? 'Một nửa giấy đi qua cái mũ. Bấm để bỏ đồng xu.' : 'Tất cả giấy đi theo phiếu. Bấm để dùng đồng xu.') : (coin ? 'Half of the paper goes through the hat. Press to play without the coin.' : 'All paper follows the slips. Press to play with the coin.'));
  };
  const pick = (name, first) => { const s = el('select', { 'aria-label': name }, ...TOWN.map(p => el('option', { value: p }, NAME[p]))); s.value = first; return s; };
  const from = pick(vi ? 'Ai viết phiếu mới' : 'Who writes the new slip', 'edmund'), to = pick(vi ? 'Phiếu mới ghi tên ai' : 'Whom the new slip names', 'baker');
  const add = button(vi ? 'Thêm phiếu' : 'Add the slip', vi ? 'Thêm lá phiếu mới này' : 'Add this new slip', () => {
    const p = from.value, q = to.value;
    if (p === q) return show(vi ? 'Không ai được tự ghi tên mình.' : 'Nobody may name himself or herself.');
    if (named(p).includes(q)) return show(vi ? `${NAME[p]} đã ghi tên người ấy rồi.` : `${NAME[p]} has named that person already.`);
    extra.push([p, q]); many(20)();
  });
  label(); fresh();
  box.append(svg, say,
    el('div', { class: 'row' }, button(vi ? 'Một lượt' : 'One round', vi ? 'Trao giấy một lượt' : 'Hand the paper on once', many(1)), button(vi ? 'Hai mươi lượt' : 'Twenty rounds', vi ? 'Trao giấy hai mươi lượt' : 'Hand the paper on twenty times', many(20)), toggle),
    el('div', { class: 'row' }, from, el('span', {}, vi ? 'ghi tên' : 'names'), to, add, button(vi ? 'Bỏ phiếu mới' : 'Take new slips away', vi ? 'Bỏ hết các phiếu mới và bắt đầu lại' : 'Take all new slips away and begin again', () => { extra = []; fresh(); show(); })));
  show();
});
