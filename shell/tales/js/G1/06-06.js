// Two plays: a town with three houses, and two strips of one width between a road and a canal.
Tales.start('three-houses', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2368b8', GREY = '#8a8a8a';
  const HOUSE = ['a', 'b', 'c'], SETS = [1, 2, 4, 3, 5, 6];               // a group of houses is a number with one bit for each house
  const name = s => s === 0 ? '∅' : '{' + HOUSE.filter((_, i) => s >> i & 1).join(', ') + '}';
  let on = new Set([1, 4]);
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Ba ngôi nhà a, b, c. Mỗi hàng bên dưới là một khu mở.' : 'Three houses a, b, c. Each row below is an open district.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const open = () => [0, 7, ...SETS.filter(s => on.has(s))];
  // The first two districts whose union or common part is not on the list.
  function missing(list) {
    for (const u of list) for (const v of list) {
      if (!list.includes(u | v)) return [u, v, u | v, 0];
      if (!list.includes(u & v)) return [u, v, u & v, 1];
    }
    return null;
  }
  const pairs = [[0, 1], [0, 2], [1, 2]], has = (u, i) => u >> i & 1;
  function verdict(list) {
    const blind = pairs.find(([i, j]) => list.every(u => has(u, i) === has(u, j)));
    if (blind) return { step: 0, blind };
    if (pairs.every(([i, j]) => list.some(u => has(u, i) && !has(u, j)) && list.some(u => has(u, j) && !has(u, i)))) return { step: 5 };
    return { step: 1 };
  }
  // Can each house be parted from each closed set without it?
  const pointTest = list => list.every(u => HOUSE.every((_, i) => !has(u, i) || list.some(p => has(p, i) && list.some(q => (q | u) === 7 && !(p & q)))));
  function draw() {
    const kids = [], rows = SETS.filter(s => on.has(s));
    HOUSE.forEach((h, i) => {
      const x = 210 + 110 * i;
      kids.push(el('rect', { x: x - 24, y: 36, width: 48, height: 34, fill: '#f3ead8', stroke: INK, 'stroke-width': 2 }),
        el('polygon', { points: `${x - 32},38 ${x},10 ${x + 32},38`, fill: INK }),
        el('text', { x, y: 60, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: INK }, h));
    });
    [7, ...rows].forEach((s, k) => {
      const y = 98 + 34 * k;
      kids.push(el('text', { x: 150, y: y + 6, 'text-anchor': 'end', 'font-size': 18, fill: INK }, name(s)));
      HOUSE.forEach((_, i) => kids.push(el('circle', { cx: 210 + 110 * i, cy: y, r: 10, fill: has(s, i) ? BLUE : '#fff', stroke: has(s, i) ? BLUE : GREY, 'stroke-width': 1.5 })));
    });
    svg.replaceChildren(...kids);
  }
  function tell() {
    const list = open(), hole = missing(list), n = on.size;
    if (hole) {
      const [u, v, w, common] = hole;
      say.textContent = vi
        ? `Danh sách chưa hợp lệ: ${name(u)} và ${name(v)} là khu mở, nên ${common ? 'phần chung' : 'hợp'} ${name(w)} cũng phải mở.`
        : `The list does not hold together: ${name(u)} and ${name(v)} are open, so ${common ? 'their common part' : 'their union'} ${name(w)} must be open too.`;
      return;
    }
    const v = verdict(list), test = pointTest(list);
    let s = vi ? `Đây là một thành phố, ${n ? `thêm ${n} khu mở` : 'không thêm khu nào'}. ` : `This is a town, with ${n || 'no'} extra open ${n === 1 ? 'district' : 'districts'}. `;
    if (v.step === 0) {
      const [i, j] = v.blind;
      s += vi ? `Chưa lên bậc nào: không khu nào phân biệt được ${HOUSE[i]} với ${HOUSE[j]}.` : `It is on no step: no district tells ${HOUSE[i]} from ${HOUSE[j]}.`;
      if (test && n) s += vi ? ' Lạ chưa: nhà nào cũng tách được khỏi mọi tập đóng không chứa nó. Thiếu T0 thì điều ấy không giúp được gì.' : ' And yet each house can be parted from each closed set without it. Without T0 that does not help.';
    } else if (v.step === 1) {
      s += vi ? 'Bậc T0, và không cao hơn. ' : 'It is on the step T0, and no higher. ';
      s += n === 2 ? (vi ? 'Hai khu là ít nhất rồi. Bây giờ hãy thử lên T1.' : 'Two districts are the fewest. Now try to reach T1.') : (vi ? 'Có cách nào ít khu hơn không?' : 'Can you do it with fewer?');
    } else s += vi ? 'Nó lên T1, và cùng lúc đến luôn chuẩn tắc. Ở giữa không có chỗ nào để dừng, và phải cần cả sáu khu.' : 'It reaches T1, and in the same moment it is normal. There is nowhere to stop between, and it takes all six.';
    say.textContent = s;
  }
  const buttons = SETS.map(s => el('button', { type: 'button', onclick: () => { on.has(s) ? on.delete(s) : on.add(s); show(); } }));
  function show() {
    buttons.forEach((b, k) => {
      const s = SETS[k], yes = on.has(s);
      b.textContent = `${name(s)}: ${yes ? (vi ? 'có' : 'yes') : (vi ? 'không' : 'no')}`;
      b.setAttribute('aria-pressed', yes);
      b.setAttribute('aria-label', vi ? `Khu ${name(s)}: ${yes ? 'đang mở' : 'chưa mở'}. Bấm để đổi.` : `District ${name(s)}: ${yes ? 'open' : 'not open'}. Press to change it.`);
    });
    draw(); tell();
  }
  box.append(svg, say, el('div', { class: 'row' }, ...buttons));
  show();
});

Tales.start('two-fences', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', ORANGE = '#c8620b', BLUE = '#2368b8';
  const WIDTH = [0.2, 0.1, 0.04, 0.02, 0.01, 0.002, 0.001, 0.0005], DIGITS = [1, 1, 2, 2, 2, 3, 3, 4];
  let w = 2, u = 130, third = false;                                      // the mile is 10^(u/100), and 130 gives 20
  const mile = () => Math.max(1, Math.min(1000, Math.round(10 ** (u / 100))));
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Khoảng trống giữa con đường ở dưới và con kênh ở trên, với hai dải đất.' : 'The gap between the road below and the canal above, with the two strips.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const T = 50, B = 250, H = B - T;
  function show() {
    const x = mile(), gap = 1 / x, part = third ? 1 / 3 : WIDTH[w] / gap, h = Math.min(part, 1) * H, over = 2 * part > 1 + 1e-9;
    const kids = [el('rect', { x: 140, y: T, width: 360, height: H, fill: '#fff' }),
      el('rect', { x: 140, y: B - h, width: 360, height: h, fill: ORANGE, 'fill-opacity': .35 }),
      el('rect', { x: 140, y: T, width: 360, height: h, fill: BLUE, 'fill-opacity': .3 }),
      el('line', { x1: 140, x2: 500, y1: B - h, y2: B - h, stroke: ORANGE, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }),
      el('line', { x1: 140, x2: 500, y1: T + h, y2: T + h, stroke: BLUE, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }),
      el('line', { x1: 130, x2: 510, y1: B, y2: B, stroke: ORANGE, 'stroke-width': 6 }),
      el('line', { x1: 130, x2: 510, y1: T, y2: T, stroke: BLUE, 'stroke-width': 6 }),
      el('text', { x: 320, y: B + 30, 'text-anchor': 'middle', 'font-size': 19, fill: INK }, vi ? 'con đường' : 'the road'),
      el('text', { x: 320, y: T - 16, 'text-anchor': 'middle', 'font-size': 19, fill: INK }, vi ? 'con kênh' : 'the canal'),
      el('text', { x: 518, y: 156, 'font-size': 18, fill: INK }, num(gap, x < 10 ? 2 : x < 100 ? 3 : 4)),
      el('text', { x: 122, y: 156, 'text-anchor': 'end', 'font-size': 18, fill: INK }, (vi ? 'dặm ' : 'mile ') + x)];
    svg.replaceChildren(...kids);
    const W = num(WIDTH[w], DIGITS[w]), end = Math.round(5 / WIDTH[w]) / 10, E = num(end, end % 1 ? 1 : 0);
    if (third) say.textContent = vi ? `Ở dặm ${x}, mỗi bên lấy một phần ba khoảng trống, và ở giữa còn lại một phần ba. Ở dặm nào cũng vậy.` : `At mile ${x} each side takes a third of the gap, and a third is left in the middle. It is so at every mile.`;
    else if (over) say.textContent = vi ? `Ở dặm ${x}, hai dải rộng ${W} gặp nhau. Chúng gặp nhau ở mọi nơi sau dặm ${E}.` : `At mile ${x} the two strips of width ${W} meet. They meet everywhere after mile ${E}.`;
    else if (WIDTH[w] < 0.0006) say.textContent = vi ? `Ở dặm ${x}, hai dải rộng ${W} không gặp nhau, và đến dặm 1000 vẫn thế. Bạn đã làm được. Nhưng con đường không dừng ở đó: ở dặm 1001 hai dải gặp nhau.` : `At mile ${x} the two strips of width ${W} do not meet, and up to mile 1000 they never do. You have done it. But the road does not end there: at mile 1001 they meet.`;
    else say.textContent = vi ? `Ở dặm ${x}, hai dải rộng ${W} không gặp nhau. Hãy đi xa hơn về phía Đông.` : `At mile ${x} the two strips of width ${W} do not meet. Go further east.`;
    out1.textContent = third ? '' : ' ' + W;
    out2.textContent = ' ' + x;
    rule.textContent = third ? (vi ? 'Trở lại hàng rào rộng đều' : 'Back to one width') : (vi ? 'Một phần ba khoảng trống' : 'A third of the gap');
    slide.disabled = third;
  }
  const out1 = el('span'), out2 = el('span');
  const slide = el('input', { type: 'range', name: 'width', min: 0, max: WIDTH.length - 1, step: 1, value: w, 'aria-label': vi ? 'Bề rộng của mỗi dải' : 'Width of each strip', oninput: e => { w = +e.target.value; show(); } });
  const walk = el('input', { type: 'range', name: 'mile', min: 0, max: 300, step: 1, value: u, 'aria-label': vi ? 'Đi được bao nhiêu dặm' : 'Miles along the road', oninput: e => { u = +e.target.value; show(); } });
  const rule = el('button', { type: 'button', onclick: () => { third = !third; show(); } });
  box.append(svg, say,
    el('div', { class: 'row' }, el('label', {}, vi ? 'Bề rộng ' : 'Width ', slide, out1), el('label', {}, vi ? 'Dặm ' : 'Mile ', walk, out2)),
    el('div', { class: 'row' }, rule));
  show();
});
