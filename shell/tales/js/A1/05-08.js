// The board of A1 5.2 with five customers. The list of the customers is also in sums.py, which goes through every way to play.
Tales.start('swap-board', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 300;
  const OLD = [
    { v: [1, 0, 0], name: vi ? 'sang đông' : 'east', c: '#2a6fbb', old: true },
    { v: [0, 1, 0], name: vi ? 'lên bắc' : 'north', c: '#398d76', old: true },
    { v: [0, 0, 1], name: vi ? 'lên cao' : 'up', c: '#a8811f', old: true }];
  const GUESTS = [[0, 2, 1], [1, 1, 1], [1, 3, 2], [1, 0, 1], [5, -3, 8]].map(v => ({ v, c: '#d9730d' }));
  const LAST = GUESTS.length - 1;
  const list = v => `(${v.join(', ')})`.replace(/-/g, '−');
  const label = k => k.old ? (vi ? `chìa ${k.name}` : `the ${k.name} key`) : list(k.v);
  const big = s => s[0].toUpperCase() + s.slice(1);
  const half = x => (Number.isInteger(x) ? String(x) : `${2 * x}/2`).replace('-', '−');
  const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  const recipe = (keys, w) => { const v = keys.map(k => k.v), d = det(...v); return v.map((_, i) => det(...v.map((x, j) => j === i ? w : x)) / d + 0); };
  let board, guest, runs, before, phase, weights;

  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Tấm bảng có ba cái móc, và chiếc chìa mới ở bên dưới' : 'The board with three hooks, and the new key below it' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div', { class: 'row' });
  const button = (words, act) => el('button', { type: 'button', onclick: act }, words);
  const words = (x, y, s, size, c, bold) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c || '#2b2b2b', 'font-weight': bold ? 600 : 400 }, s);
  const bar = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w });
  const key = (x, y, c) => [bar(x, y - 14, x, y - 4, '#2b2b2b', 3), el('circle', { cx: x, cy: y + 8, r: 12, fill: 'none', stroke: c, 'stroke-width': 6 }),
    bar(x, y + 20, x, y + 58, c, 7), bar(x, y + 55, x + 16, y + 55, c, 7), bar(x, y + 42, x + 12, y + 42, c, 6)];

  function draw() {
    const kids = [el('rect', { x: 4, y: 4, width: W - 8, height: 178, rx: 10, fill: '#f5f1e8', stroke: '#2b2b2b', 'stroke-width': 2 }),
      words(W / 2, 30, vi ? 'Một chiếc vào, một chiếc ra' : 'One comes in, one goes out', 16, '', true)];
    board.forEach((k, i) => {
      const x = 74 + 136 * i;
      kids.push(...key(x, 60, k.c), words(x, 142, k.old ? k.name : vi ? 'mới' : 'new', 15, k.c, true), words(x, 164, list(k.v), 15));
    });
    if (phase === 'ask' || phase === 'sent') {
      kids.push(...key(120, 214, '#d9730d'), words(230, 236, vi ? 'chìa mới' : 'the new key', 15, '#d9730d', true), words(230, 260, list(GUESTS[guest].v), 17));
    } else {
      kids.push(words(W / 2, 232, phase === 'wrong' ? (vi ? 'Có chỗ chốt không đến được nữa.' : 'Some places are lost.') : (vi ? 'Chỗ nào chốt cũng vẫn đến được.' : 'Every place can still be reached.'), 17, phase === 'wrong' ? '#b3401a' : '#2b2b2b', true));
    }
    svg.replaceChildren(...kids);
  }
  function show(text, ...controls) { say.textContent = text; rows.replaceChildren(...controls, button(vi ? 'Chơi lại từ đầu' : 'Begin again', begin)); draw(); }
  const sum = () => weights.map((x, i) => `${label(before[i])}: ${half(x)}`).join('; ');

  function ask() {
    phase = 'ask'; before = [...board]; weights = recipe(board, GUESTS[guest].v);
    const olds = board.filter(k => k.old);
    show(vi ? `Người khách thứ ${['nhất', 'hai', 'ba', 'tư', 'năm'][guest]} mang đến chìa ${list(GUESTS[guest].v)}. ${olds.length ? 'Đổi chiếc cũ nào cho người ấy? Hay không nhận chìa này?' : 'Trên bảng đã hết chìa cũ. Làm gì bây giờ?'}`
      : `Customer ${guest + 1} brings the key ${list(GUESTS[guest].v)}. ${olds.length ? 'Which old key do you give for it? Or do you refuse the new one?' : 'No old key is left on the board. What now?'}`,
    ...olds.map(k => button(vi ? `Đổi ${label(k)}` : `Give ${label(k)}`, () => give(k))), button(vi ? 'Không nhận' : 'Refuse the new key', refuse));
  }
  const next = () => button(vi ? 'Mời khách tiếp theo' : 'Next customer', () => { guest += 1; ask(); });

  function give(k) {
    const i = board.indexOf(k);
    board = board.map((x, j) => j === i ? GUESTS[guest] : x);
    if (weights[i] !== 0) {
      phase = 'right';
      show(vi ? `Được. Hệ số trong chìa mới: ${sum()}. ${big(label(k))} có hệ số khác 0, nên các chiếc trên bảng ghép lại được nó.`
        : `Good. The weights in the new key: ${sum()}. The weight of ${label(k)} is not 0, so the keys on the board can make it again.`, next());
    } else {
      phase = 'wrong'; runs += 1;
      show(vi ? `Hỏng rồi. Hệ số trong chìa mới: ${sum()}. ${big(label(k))} có hệ số 0. Không còn công thức nào đưa chốt đến ${list(k.v)}, và ngoài cửa có người ôm chiếc hộp không mở được.`
        : `Oh dear. The weights in the new key: ${sum()}. The weight of ${label(k)} is 0. No recipe leads to ${list(k.v)} any more, and somebody is at the door with a box that does not open.`,
      button(vi ? 'Chạy theo khách, đổi lại' : 'Run after the customer', () => { board = [...before]; ask(); }));
    }
  }
  function refuse() {
    if (board.some((k, i) => k.old && weights[i] !== 0)) {
      say.textContent = vi ? 'Khoan đã. Trên bảng có một chiếc cũ đổi được. Hãy viết công thức của chìa mới rồi tìm hệ số khác 0.' : 'Wait. There is an old key on the board that can pay. Write the recipe of the new key, and look for a weight that is not 0.';
      return;
    }
    phase = 'sent';
    if (guest === LAST) {
      const times = vi ? (runs ? `Bạn đã phải chạy theo khách ${runs} lần.` : 'Bạn không phải chạy theo khách lần nào.') : (runs ? `You had to run after a customer ${runs === 1 ? 'once' : runs + ' times'}.` : 'You never had to run after a customer.');
      show(vi ? `Đúng. Ba chiếc mới ghép được chìa này: ${sum()}. Đem đến chiếc nào khác thì cũng vậy, vì ba lần đổi là hết chìa cũ. ${times}`
        : `Right. The three new keys can make this one: ${sum()}. It would be the same with any other key, because after three swaps no old key is left. ${times}`);
    } else {
      show(vi ? `Đúng. Hệ số trong chìa mới: ${sum()}. Chiếc cũ còn lại có hệ số 0. Chìa này ghép từ hai chiếc mới, nên nó không độc lập với chúng.`
        : `Right. The weights in the new key: ${sum()}. The old key has the weight 0. This key is made of the two new ones, so it is not independent of them.`, next());
    }
  }
  function begin() { board = [...OLD]; guest = 0; runs = 0; ask(); }
  box.append(svg, say, rows); begin();
});
