Tales.start('sand-army', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', GOLD = '#c79a1b', WOOD = '#b98a55', X = (Math.sqrt(5) - 1) / 2, U = 42;
  const ARMY = [[[-2,0],[-1,0],[0,0],[0,-1]],[[-2,0],[-1,0],[0,0],[1,0],[2,0],[0,-1],[0,-2],[0,-3]],[[-4,0],[-3,0],[-2,0],[-1,0],[0,0],[1,0],[2,0],[3,0],[4,0],[-3,-1],[-2,-1],[-1,-1],[0,-1],[1,-1],[-2,-2],[-1,-2],[0,-2],[1,-2],[-2,-3],[0,-3]]];      // [column, row]; the flag stands at [0, 5]
  const WAY = [[[[0,-1],[0,1]],[[-2,0],[0,0]],[[0,0],[0,2]]],[[[0,-1],[0,1]],[[0,-3],[0,-1]],[[-2,0],[0,0]],[[0,0],[0,2]],[[2,0],[0,0]],[[0,-1],[0,1]],[[0,1],[0,3]]],[[[-2,-1],[-2,1]],[[-4,0],[-2,0]],[[-2,-3],[-2,-1]],[[-1,-1],[-1,1]],[[-3,-1],[-1,-1]],[[-2,1],[0,1]],[[-1,-2],[-1,0]],[[0,0],[0,2]],[[-2,0],[0,0]],[[0,-1],[0,1]],[[0,-3],[0,-1]],[[0,1],[0,3]],[[2,0],[0,0]],[[0,-1],[0,1]],[[1,-2],[1,0]],[[4,0],[2,0]],[[2,0],[0,0]],[[0,0],[0,2]],[[0,2],[0,4]]]];       // the jumps of the general, checked in sums.py
  let no = 0, s, done, own, hand;
  const key = p => p.join(), px = c => 209 + U * c, py = r => 288 - U * r, weigh = () => [...s].reduce((a, k) => { const [c, r] = k.split(',').map(Number); return a + X ** (Math.abs(c) + Math.abs(r - 5)); }, 0);
  const num = v => { const q = v.toFixed(3); return vi ? q.replace('.', ',') : q; }, rows = t(['second', 'third', 'fourth'], ['hai', 'ba', 'tư']);
  const svg = el('svg', { viewBox: '0 0 418 454', role: 'group', 'aria-label': t('Squares in the sand with an army of pegs, a rope, and a flag in the fifth row', 'Ô vẽ trên cát, đội quân bằng chốt gỗ, sợi dây thừng, và lá cờ ở hàng thứ năm') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (n, f) => el('button', { type: 'button', onclick: f }, n);
  const lands = a => { const [c, r] = a.split(',').map(Number); return [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([i, j]) => [c + 2 * i, r + 2 * j, key([c + i, r + j])]).filter(([i, j, m]) => Math.abs(i) < 5 && j < 6 && j > -4 && s.has(m) && !s.has(key([i, j]))).map(([i, j]) => key([i, j])); };
  function hit(g, k, name, f) {
    g.setAttribute('data-n', k); g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0); g.setAttribute('aria-label', name); g.setAttribute('style', 'cursor:pointer');
    g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); (box.querySelector(`[data-n="${k}"]`) || box.querySelector('[data-n]') || box.querySelector('button')).focus(); } });
    return g;
  }
  function draw() {
    const w = weigh(), place = k => { const [c, r] = k.split(',').map(Number); return t(`column ${c}, row ${r}`, `cột ${c}, hàng ${r}`).replace(/-/g, '−'); };
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 446, rx: 8, fill: '#e6cf9c', stroke: '#6b4526', 'stroke-width': 3 }), el('text', { x: 22, y: 42, 'font-size': 25, fill: BLUE }, num(w)), el('rect', { x: 110, y: 25, width: 282, height: 16, rx: 4, fill: '#f7f0df', stroke: INK, 'stroke-width': 1.6 }), el('rect', { x: 110, y: 25, width: Math.min(282, 282 * w), height: 16, rx: 4, fill: BLUE }));
    for (let r = 5; r > -4; r -= 1) for (let c = -4; c < 5; c += 1) svg.append(el('rect', { x: px(c) - U / 2, y: py(r) - U / 2, width: U, height: U, fill: r > 0 ? '#efdcb0' : '#dcc087', stroke: '#b8975a', 'stroke-width': 1.4 }));
    svg.append(el('path', { d: `M12 ${py(0) - U / 2} H406`, stroke: '#8a5a2b', 'stroke-width': 5, 'stroke-dasharray': '10 4' }), el('path', { d: `M${px(0) - 8} ${py(5) + 16} V${py(5) - 20} L${px(0) + 17} ${py(5) - 12} L${px(0) - 8} ${py(5) - 3}`, fill: RED, stroke: '#6b4526', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
    [...s].sort((a, b) => b.split(',')[1] - a.split(',')[1]).forEach(k => {
      const [c, r] = k.split(',').map(Number), free = lands(k).length > 0;
      svg.append(hit(el('g', {}, el('rect', { x: px(c) - U / 2, y: py(r) - U / 2, width: U, height: U, fill: hand === k ? '#ffe08a' : 'transparent' }), el('path', { transform: `translate(${px(c)} ${py(r) + 2})`, d: 'M-9 14 C-9 2 -5 -1 -4 -4 A7 7 0 1 1 4 -4 C5 -1 9 2 9 14 Z', fill: free ? WOOD : '#d8bd90', stroke: INK, 'stroke-width': 1.8 })), k, t(`Soldier at ${place(k)}`, `Người lính ở ${place(k)}`), () => pick(k)));
    });
    if (hand) lands(hand).forEach(k => { const [c, r] = k.split(',').map(Number); svg.append(hit(el('g', {}, el('rect', { x: px(c) - U / 2 + 3, y: py(r) - U / 2 + 3, width: U - 6, height: U - 6, rx: 6, fill: '#fff8ea', 'fill-opacity': .7, stroke: GOLD, 'stroke-width': 4 })), k, t(`Land at ${place(k)}`, `Nhảy đến ${place(k)}`), () => { own = true; go(hand, k); })); });
  }
  function pick(k) {
    hand = hand === k ? null : k;
    if (hand) { const n = lands(k).length; say.textContent = n ? t('Now touch the yellow square on which he shall land.', 'Bây giờ hãy chạm vào ô vàng mà cậu ta sẽ nhảy tới.') : t('He has nobody to jump over, or no empty square behind.', 'Cậu này không có ai để nhảy qua, hoặc ô phía sau không trống.'); if (!n) hand = null; }
    draw();
  }
  function go(a, b) {
    const old = weigh(), p = a.split(',').map(Number), q = b.split(',').map(Number); hand = null; done += 1;
    s.delete(a); s.delete(key([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])); s.add(b);
    const w = weigh(), top = Math.max(...[...s].map(k => Number(k.split(',')[1]))), stuck = [...s].every(k => !lands(k).length);
    let m = t('“To supper.” ', '“Về ăn tối.” ') + (old - w > 1e-9 ? t(`The army got lighter, by ${num(old - w)}.`, `Đội quân nhẹ đi ${num(old - w)}.`) : t('The army is as heavy as before.', 'Đội quân vẫn nặng như cũ.'));
    if (top >= no + 2) m += t(` Row ${top}, after ${done} jumps! ${top === 4 ? 'The flag is one row farther. It asks for 1, and he weighs 0.618.' : 'Try the next army.'}`, ` Hàng ${top}, sau ${done} lần nhảy! ${top === 4 ? 'Lá cờ còn xa một hàng nữa. Nó đòi 1, mà cậu lính này nặng 0,618.' : 'Hãy thử đội quân tiếp theo.'}`);
    else if (stuck) m += t(' Nobody can jump any more. Start again, or ask the general.', ' Không ai nhảy được nữa. Hãy chơi lại, hoặc hỏi vị tướng.');
    say.textContent = m; draw();
  }
  function begin(n) {
    no = n; s = new Set(ARMY[n].map(key)); done = 0; own = false; hand = null; draw();
    say.textContent = t(`${s.size} soldiers for the ${rows[n]} row. They weigh ${num(weigh())}. Touch one.`, `${s.size} người lính cho hàng thứ ${rows[n]}. Cả đội nặng ${num(weigh())}. Hãy chạm vào một người.`);
  }
  function show() {
    if (own || done >= WAY[no].length) { begin(no); say.textContent = t('The general sets them all up again. “Look,” she says. Press once more.', 'Vị tướng xếp lại cả đội quân. “Nhìn đây này,” vị tướng nói. Hãy bấm lần nữa.'); return; }
    const [a, b] = WAY[no][done]; go(key(a), key(b));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...ARMY.map((a, i) => button(t(`${a.length} soldiers`, `${a.length} lính`), () => begin(i)))), el('div', { class: 'row' }, button(t('The general shows a jump', 'Vị tướng chỉ một bước'), show), button(t('Start again', 'Chơi lại từ đầu'), () => begin(no))));
  begin(0);
});
