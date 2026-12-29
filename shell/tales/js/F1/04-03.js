Tales.start('rope-rings', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', SILVER = '#d5dbe0';
  // The places: L only silver, M both, R only tea, O neither. The answers are checked in sums.py.
  const places = {
    O: ['M0 0 H420 V300 H0 Z M60 130 a100 100 0 1 0 200 0 a100 100 0 1 0 -200 0 Z M160 130 a100 100 0 1 0 200 0 a100 100 0 1 0 -200 0 Z', '#35557a', vi ? 'ngoài cả hai vòng' : 'outside both ropes'],
    L: ['M210 43.4 A100 100 0 1 0 210 216.6 A100 100 0 0 1 210 43.4 Z', '#c9d3dc', vi ? 'chỉ trong vòng trái, đồ bạc' : 'only in the left ring, silver'],
    M: ['M210 43.4 A100 100 0 0 1 210 216.6 A100 100 0 0 1 210 43.4 Z', '#f7efda', vi ? 'trong cả hai vòng' : 'in both rings'],
    R: ['M210 43.4 A100 100 0 1 1 210 216.6 A100 100 0 0 0 210 43.4 Z', '#eed3a8', vi ? 'chỉ trong vòng phải, đồ uống trà' : 'only in the right ring, for tea']
  };
  const spots = { L: [[108, 98], [110, 168]], M: [[208, 96], [208, 168]], R: [[314, 98], [312, 168]], O: [[40, 266], [380, 266]] };
  const things = [['pot', 'M', 'the silver teapot', 'ấm trà bằng bạc'], ['mirror', 'L', 'the silver mirror', 'gương bạc'], ['cup', 'R', 'a cup of china', 'tách sứ'], ['duck', 'O', 'the wooden duck', 'con vịt gỗ'],
    ['jug', 'M', 'the silver milk jug', 'bình sữa bằng bạc'], ['bluepot', 'R', 'the blue pot, china', 'ấm trà xanh bằng sứ'], ['bell', 'L', 'a silver bell for the servants', 'chuông bạc gọi người hầu'], ['skate', 'O', 'a roller skate', 'chiếc giày trượt']];
  const calls = [['M', 'silver and for tea', 'bằng bạc và để uống trà'], ['LMR', 'silver or for tea', 'bằng bạc hoặc để uống trà'], ['L', 'silver and not for tea', 'bằng bạc và không để uống trà'], ['RO', 'not silver', 'không bằng bạc'],
    ['O', 'not (silver or for tea)', 'không (bằng bạc hoặc để uống trà)'], ['LR', 'silver or for tea, and not both', 'bằng bạc hoặc để uống trà, và không cả hai']];
  let n = 0, call = -1, chosen = new Set(), right = 0, first = true, solved = false;
  const svg = el('svg', { viewBox: '0 0 420 300', role: 'group', 'aria-label': vi ? 'Hai vòng dây trên tấm thảm' : 'Two rings of rope on the carpet' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), tools = el('div', { class: 'row' });
  const btn = (name, f) => el('button', { type: 'button', onclick: f }, name);
  const P = (d, fill, w = 1.5) => el('path', { d, fill, stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round' }), C = (cx, cy, r, fill, w = 1.5) => el('circle', { cx, cy, r, fill, stroke: INK, 'stroke-width': w });
  const pot = c => [P('M-17 -6 C-34 -12 -32 12 -15 8', 'none', 4), P('M15 6 C26 4 24 -10 34 -14 L30 -18 C18 -14 20 -4 13 -5 Z', c), P('M-19 0 C-20 -20 20 -20 19 0 C18 16 8 18 0 18 C-8 18 -18 16 -19 0 Z', c), P('M-10 -14 H10', 'none'), C(0, -19, 3.6, c)];
  const pic = {
    pot: () => pot(SILVER), bluepot: () => pot('#5b8fc0'),
    mirror: () => [P('M-3 8 V28 H3 V8 Z', SILVER), el('ellipse', { cx: 0, cy: -6, rx: 14, ry: 16, fill: SILVER, stroke: INK, 'stroke-width': 1.5 }), el('ellipse', { cx: 0, cy: -6, rx: 9.5, ry: 11.5, fill: '#bfe0e8', stroke: INK })],
    cup: () => [P('M14 -10 C28 -14 26 8 11 6', 'none', 3), P('M-16 -14 H16 C15 6 9 14 0 14 C-9 14 -15 6 -16 -14 Z', '#fffdf7'), el('ellipse', { cx: 0, cy: 16, rx: 21, ry: 3.6, fill: '#fffdf7', stroke: INK })],
    duck: () => [P('M-22 -2 C-24 14 14 18 18 2 C19 -4 12 -6 8 -8 C2 -4 -14 -2 -22 -2 Z', '#e0b23c'), C(12, -14, 8.5, '#e0b23c'), P('M19 -15 L29 -12 L19 -9 Z', '#c2410c', 1), C(14, -16, 1, INK), C(-10, 16, 4, '#b08a5b', 1), C(9, 16, 4, '#b08a5b', 1)],
    jug: () => [P('M11 -10 C27 -14 25 12 11 8', 'none', 4), P('M-19 -20 L12 -18 C8 -8 15 0 13 8 C12 15 6 17 0 17 C-8 17 -14 14 -14 6 C-14 -4 -8 -8 -12 -14 Z', SILVER)],
    bell: () => [P('M0 -26 V-14', 'none', 5), C(0, 16, 4, INK), P('M-16 13 C-9 4 -12 -14 0 -14 C12 -14 9 4 16 13 Z', SILVER)],
    skate: () => [P('M-14 -4 V-24 H-3 L0 -13 L15 -10 V-4 Z', '#c2410c'), P('M-16 -4 H17 V0 H-16 Z', '#59636c', 1), C(-10, 5, 5, '#c79a2b'), C(11, 5, 5, '#c79a2b')]
  };
  const put = (name, x, y, s) => { const g = el('g', { transform: `translate(${x} ${y}) scale(${s})`, 'pointer-events': 'none' }); g.append(...pic[name]()); return g; };
  function draw() {
    const kids = [];
    for (const [k, [d, fill, label]] of Object.entries(places)) {
      const on = chosen.has(k), p = el('path', { d, fill: on ? '#f0b429' : fill, 'fill-rule': 'evenodd', tabindex: 0, role: 'button', 'aria-label': label, 'aria-pressed': on, onclick: () => tap(k), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(k); } } });
      p.style.cursor = 'pointer'; kids.push(p);
    }
    for (const [cx, c] of [[160, '#e9edf0'], [260, '#c98a3c']]) kids.push(el('circle', { cx, cy: 130, r: 100, fill: 'none', stroke: INK, 'stroke-width': 8, 'pointer-events': 'none' }), el('circle', { cx, cy: 130, r: 100, fill: 'none', stroke: c, 'stroke-width': 5, 'pointer-events': 'none' }));
    const used = { L: 0, M: 0, R: 0, O: 0 };
    things.slice(0, n).forEach(([name, k]) => { const [x, y] = spots[k][used[k]++]; kids.push(put(name, x, y, .95)); });
    if (n < things.length) kids.push(el('rect', { x: 162, y: 240, width: 96, height: 56, rx: 8, fill: '#fffdf7', stroke: INK, 'stroke-width': 2, 'pointer-events': 'none' }), put(things[n][0], 208, 268, 1));
    svg.replaceChildren(...kids);
    const last = call === calls.length - 1;
    tools.replaceChildren(...(call >= 0 && !solved ? [btn(vi ? 'Đủ rồi' : 'That is all', check)] : []), ...(solved && !last ? [btn(vi ? 'Câu tiếp theo' : 'Next sentence', next)] : []), btn(vi ? 'Làm lại' : 'Again', start));
  }
  const ask = () => { say.textContent = n < things.length ? (vi ? `Đây là ${things[n][3]}. Nó nằm ở chỗ nào?` : `Here is ${things[n][2]}. Where does it go?`) : (vi ? `Cô Quonna đọc: "${calls[call][2]}". Chọn mọi chỗ mà câu ấy nói tới.` : `Quonna reads: "${calls[call][1]}". Choose all the places that she means.`); };
  function tap(k) {
    if (n < things.length) {
      const [, ok] = things[n], silver = 'LM'.includes(ok), tea = 'MR'.includes(ok);
      if (k !== ok) { say.textContent = silver !== 'LM'.includes(k) ? (vi ? (silver ? 'Đi một vòng theo dây bên trái: vật này bằng bạc, nó phải ở trong.' : 'Vật này không bằng bạc, nó không được ở trong vòng bên trái.') : (silver ? 'Walk round the left rope: this is silver, so it must be inside.' : 'This is not silver, so it must not be inside the left rope.')) : (vi ? (tea ? 'Đi một vòng theo dây bên phải: vật này để uống trà, nó phải ở trong.' : 'Vật này không để uống trà, nó không được ở trong vòng bên phải.') : (tea ? 'Walk round the right rope: this is for tea, so it must be inside.' : 'This is not for tea, so it must not be inside the right rope.')); return; }
      n++; if (n === things.length) call = 0; draw(); ask(); return;
    }
    if (solved) return;
    if (chosen.has(k)) chosen.delete(k); else chosen.add(k);
    draw();
  }
  function check() {
    const ok = new Set(calls[call][0]), many = [...chosen].find(k => !ok.has(k)), few = [...ok].find(k => !chosen.has(k));
    if (many || few) { first = false; const t = things.find(x => x[1] === (many || few)); say.textContent = many ? (vi ? `Chỗ có ${t[3]} cũng được chọn. Câu ấy có đúng với nó không?` : `You have chosen the place of ${t[2]}. Is the sentence true for it?`) : (vi ? `Còn ${t[3]} thì sao? Câu ấy cũng đúng với nó.` : `What about ${t[2]}? The sentence is true for it too.`); return; }
    if (first) right++; solved = true; draw();
    say.textContent = call === calls.length - 1 ? (vi ? `Đúng. Hết các câu rồi. Đúng ngay lần đầu: ${right} trên ${calls.length}.` : `Right. That was the last sentence. Right at the first try: ${right} of ${calls.length}.`) : (vi ? 'Đúng. Cô Quonna gật đầu và lật tờ giấy.' : 'Right. Quonna nods and turns the sheet over.');
  }
  function next() { call++; chosen = new Set(); first = true; solved = false; draw(); ask(); }
  function start() { n = 0; call = -1; chosen = new Set(); right = 0; first = true; solved = false; draw(); ask(); }
  box.append(svg, say, tools);
  start();
});
