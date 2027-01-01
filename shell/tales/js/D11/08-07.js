// The play: posts on wheels. The reader puts up to six posts, guesses, and then the boards are laid.
Tales.start('rolling-posts', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', DARK = '#b4bcc6', IRON = '#59606b', WOOD = '#e6c48f', RED = '#c2410c';
  const N = 6, U = 50, X0 = 170, Y0 = 20, MOST = 6;
  const black = q => (Math.floor(q / N) + q % N) % 2 === 0;
  const sides = q => [q >= N && q - N, q % N > 0 && q - 1, q % N < N - 1 && q + 1, q < N * N - N && q + N].filter(k => k !== false);
  const cells = [...Array(N * N).keys()], posts = new Set([0, 35]), done = [false, false, false];
  let laid = null, guess = null, full = false, last = false;

  // as many boards as the floor takes: each black square looks for a white partner, and others may have to change theirs
  function lay() {
    const mate = new Map();
    const find = (p, seen) => sides(p).some(q => {
      if (posts.has(q) || seen.has(q)) return false;
      seen.add(q);
      if (mate.has(q) && !find(mate.get(q), seen)) return false;
      mate.set(q, p); return true;
    });
    cells.filter(q => black(q) && !posts.has(q)).forEach(p => find(p, new Set()));
    return [...mate];
  }
  const count = () => { const b = [...posts].filter(black).length; return [b, posts.size - b]; };
  const shut = () => [0, N - 1, N * N - N, N * N - 1].some(q => !posts.has(q) && sides(q).every(p => posts.has(p)));

  const svg = el('svg', { viewBox: '0 0 640 340', role: 'group', 'aria-label': vi ? 'Mặt sàn sáu hàng sáu cột tô như bàn cờ. Bấm vào một ô để dựng trụ sắt hoặc cất trụ sắt.' : 'A floor of six by six squares, painted like a chessboard. Press a square to put up a post or to take it away.' });
  const top = el('g', { 'pointer-events': 'none' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p', {});
  const place = q => [X0 + U * (q % N), Y0 + U * Math.floor(q / N)];
  const tiles = cells.map(q => {
    const [x, y] = place(q), act = () => toggle(q);
    return el('rect', { x, y, width: U, height: U, fill: black(q) ? DARK : '#fff', stroke: INK, 'stroke-width': 1, role: 'button', tabindex: 0, style: 'cursor:pointer', onclick: act,
      onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } } });
  });
  svg.append(...tiles, top);

  function toggle(q) {
    full = false;
    if (posts.has(q)) posts.delete(q); else if (posts.size < MOST) posts.add(q); else full = true;
    laid = guess = null; show();
  }
  function answer(yes) {
    if (laid) return;
    laid = lay(); guess = yes; full = false;
    const fails = 2 * laid.length < N * N - posts.size, [b, w] = count();
    const before = done.every(Boolean);
    if (fails && b + w === 2) done[0] = true;
    if (fails && b === 2 && w === 2) done[1] = true;
    if (fails && b === 3 && w === 3 && !shut()) done[2] = true;
    last = !before && done.every(Boolean);
    show();
  }
  function draw() {
    const kids = [], covered = new Set((laid || []).flat());
    for (const [p, q] of laid || []) {
      const [x, y] = place(Math.min(p, q)), flat = Math.abs(p - q) === 1;
      kids.push(el('rect', { x: x + 4, y: y + 4, width: (flat ? 2 * U : U) - 8, height: (flat ? U : 2 * U) - 8, rx: 4, fill: WOOD, stroke: INK, 'stroke-width': 2 }));
    }
    for (const q of cells) {
      const [x, y] = place(q), cx = x + U / 2, cy = y + U / 2;
      if (posts.has(q)) {
        for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) kids.push(el('circle', { cx: cx + 12 * a, cy: cy + 12 * b, r: 5, fill: INK }));
        kids.push(el('circle', { cx, cy, r: 14, fill: IRON, stroke: INK, 'stroke-width': 2 }), el('circle', { cx: cx - 4, cy: cy - 4, r: 4, fill: '#d5dae1' }));
      } else if (laid && !covered.has(q)) kids.push(el('rect', { x: x + 4, y: y + 4, width: U - 8, height: U - 8, fill: 'none', stroke: RED, 'stroke-width': 5 }));
      const r = Math.floor(q / N) + 1, c = q % N + 1, state = posts.has(q) ? (vi ? 'có trụ sắt' : 'with a post') : (vi ? 'không có trụ sắt' : 'no post');
      tiles[q].setAttribute('aria-label', vi ? `Hàng ${r}, cột ${c}, ô ${black(q) ? 'đen' : 'trắng'}, ${state}` : `Row ${r}, column ${c}, ${black(q) ? 'black' : 'white'}, ${state}`);
      tiles[q].setAttribute('aria-pressed', posts.has(q));
    }
    top.replaceChildren(...kids);
  }
  function tell() {
    const [b, w] = count(), left = N * N - posts.size;
    let s = vi ? `Số trụ sắt: ${b} ở ô đen, ${w} ở ô trắng. Còn ${left} ô cần lát. ` : `Posts: ${b} on black, ${w} on white. There are ${left} squares to cover. `;
    if (full) s += vi ? 'Chỉ có sáu cây trụ. Hãy cất bớt một cây trước.' : 'There are only six posts. Take one away first.';
    else if (!laid) s += vi ? 'Bạn đoán sao?' : 'What is your guess?';
    else {
      const open = left - 2 * laid.length, works = open === 0;
      s += guess === works ? (vi ? 'Bạn đoán đúng. ' : 'Your guess was right. ') : (vi ? 'Lần này bạn đoán sai. ' : 'This time your guess was wrong. ');
      if (works) s += vi ? `${laid.length} tấm ván phủ kín tất cả.` : `${laid.length} boards cover everything.`;
      else s += vi ? `Nhiều nhất chỉ đặt được ${laid.length} tấm ván, và còn hở ${open} ô.` : `At most ${laid.length} boards find a place, and then ${open === 1 ? '1 square stays' : open + ' squares stay'} open.`;
      if (!works && b === w) s += vi ? ' Thế mà số trụ ở hai màu lại bằng nhau. Chỗ nào gây ra chuyện này?' : ' And yet both colours have equally many posts. Which place is to blame?';
      if (last) s += vi ? ' Cả ba nhiệm vụ đã xong.' : ' All three tasks are done.';
    }
    say.textContent = s;
    const names = vi ? ['hai cây trụ', 'bốn cây trụ, mỗi màu hai', 'sáu cây trụ, mỗi màu ba, không góc nào bị nhốt'] : ['two posts', 'four posts, two on each colour', 'six posts, three on each colour, no corner shut in'];
    list.textContent = (vi ? 'Tìm sàn không lát kín được: ' : 'Find floors that cannot be covered: ') + names.map((n, k) => `${k + 1}. ${n} (${done[k] ? (vi ? 'xong' : 'done') : (vi ? 'chưa' : 'open')})`).join('; ') + '.';
  }
  const show = () => { draw(); tell(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  box.append(svg, say, el('div', { class: 'row' },
    button(vi ? 'Tôi đoán: được' : 'I say: it works', vi ? 'Đoán là lát kín được, rồi đặt ván' : 'Guess that it can be covered, and lay the boards', () => answer(true)),
    button(vi ? 'Tôi đoán: không' : 'I say: it does not', vi ? 'Đoán là không lát kín được, rồi đặt ván' : 'Guess that it cannot be covered, and lay the boards', () => answer(false)),
    button(vi ? 'Cất hết trụ' : 'Take all posts away', vi ? 'Cất hết các cây trụ' : 'Take all posts away', () => { posts.clear(); laid = guess = null; full = false; show(); })), list);
  show();
});
