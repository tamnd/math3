Tales.start('hat-walk', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, INK = '#3b3a36', COLOUR = ['#4a4a55', '#d9a41c', '#6fa8dc'];
  const HATS = vi ? ['mũ chóp cao', 'mũ rơm', 'mũ ngủ'] : ['top hat', 'straw hat', 'nightcap'];
  const name = b => b ? '{' + [0, 1, 2].filter(i => b >> i & 1).map(i => i + 1).join(', ') + '}' : '∅';
  const at = b => [80 + 170 * (b & 1) + 90 * (b >> 1 & 1), 300 - 165 * (b >> 2 & 1) - 75 * (b >> 1 & 1)];
  let path = [0];
  const svg = el('svg', { viewBox: '0 0 420 340', role: 'img', 'aria-label': T('A cube with the eight states of three hats at its corners, and the way that you have gone', 'Hình lập phương có tám trạng thái của ba chiếc mũ ở các đỉnh, và đường bạn đã đi') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const hats = HATS.map((h, i) => el('button', { type: 'button', onclick: () => { path.push(path[path.length - 1] ^ 1 << i); show(); } }, h));
  const back = el('button', { type: 'button', onclick: () => { if (path.length > 1) path.pop(); show(); } }, T('One step back', 'Lùi một bước'));
  const again = el('button', { type: 'button', onclick: () => { path = [0]; show(); } }, T('Start again', 'Làm lại'));
  function show() {
    const now = path[path.length - 1], n = path.length - 1, seen = new Set(path), kids = [el('rect', { width: 420, height: 340, fill: '#fff', rx: 8 })];
    const line = (a, b, stroke, width) => { const [x1, y1] = at(a), [x2, y2] = at(b); kids.push(el('line', { x1, y1, x2, y2, stroke, 'stroke-width': width, 'stroke-linecap': 'round' })); };
    for (let b = 0; b < 8; b++) for (let i = 0; i < 3; i++) if (!(b >> i & 1)) line(b, b | 1 << i, '#dcd8cc', 3);
    for (let k = 1; k <= n; k++) line(path[k - 1], path[k], COLOUR[Math.log2(path[k - 1] ^ path[k])], 7);
    for (let b = 0; b < 8; b++) {
      const [x, y] = at(b);
      kids.push(el('rect', { x: x - 34, y: y - 17, width: 68, height: 34, rx: 6, fill: seen.has(b) ? '#fbe3c4' : '#fff', stroke: b === now ? '#c8372d' : INK, 'stroke-width': b === now ? 4 : 1.5 }),
        el('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 17, fill: INK }, name(b)));
    }
    svg.replaceChildren(...kids);
    hats.forEach((h, i) => { h.setAttribute('aria-pressed', !!(now >> i & 1)); h.setAttribute('aria-label', now >> i & 1 ? T(`Take off the ${HATS[i]}`, `Bỏ ${HATS[i]}`) : T(`Put on the ${HATS[i]}`, `Đội ${HATS[i]}`)); });
    const home = now === 0 && n === 8 && seen.size === 8, twice = !home && seen.size < path.length;
    say.textContent = T(`Now: ${name(now)}. Steps: ${n}. Different states: ${seen.size} of 8. `, `Bây giờ: ${name(now)}. Số bước: ${n}. Số trạng thái khác nhau: ${seen.size} trên 8. `)
      + (home ? T('You are home, and you met each state once. Can you find another way?', 'Bạn đã về, và mỗi trạng thái đi qua đúng một lần. Bạn có tìm được đường khác không?')
        : twice ? T('You have come to a state twice. Go back a step or start again.', 'Có trạng thái bạn đến hai lần. Hãy lùi một bước hoặc làm lại.')
        : seen.size < 8 ? T('Put on or take off one hat.', 'Hãy đội thêm hoặc bỏ ra một chiếc mũ.')
        : [1, 2, 4].includes(now) ? T('All eight! One more step takes you home.', 'Đủ cả tám! Thêm một bước nữa là về.')
        : T('All eight! But from here no single step leads home.', 'Đủ cả tám! Nhưng từ đây không bước nào về thẳng được.'));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...hats), el('div', { class: 'row' }, back, again));
  show();
});

Tales.start('own-name', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, INK = '#3b3a36', RED = '#c8372d', L = 'ABCDEF', MOST = 6;
  const first = () => [[0, 1, 0], [1, 1, 0], [1, 0, 0]];
  let table = first();
  const svg = el('svg', { viewBox: '0 0 420 400', role: 'group', 'aria-label': T('A table: which list names which list. Below it is the new list', 'Bảng cho biết bản nào ghi tên bản nào. Bên dưới là bản mới') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const add = el('button', { type: 'button', onclick: () => { const row = fresh(); table = [...table.map(r => [...r, 0]), [...row, 0]]; show(); } }, T('Put the new list into the folder', 'Cho bản mới vào tập hồ sơ'));
  const again = el('button', { type: 'button', onclick: () => { table = first(); show(); } }, T('Three lists again', 'Trở lại ba bản'));
  const fresh = () => table.map((r, i) => 1 - r[i]);
  const turn = (i, j) => { table[i][j] = 1 - table[i][j]; show(); svg.querySelector(`[data-cell="${i}-${j}"]`).focus(); };
  function show() {
    const n = table.length, c = Math.min(66, 300 / n), h = Math.min(50, 270 / n), x0 = 92, y0 = 34, row = fresh(), kids = [el('rect', { width: 420, height: 400, fill: '#fff', rx: 8 })];
    const text = (x, y, words, fill = INK, anchor = 'middle') => kids.push(el('text', { x, y, 'text-anchor': anchor, 'font-size': 17, 'font-weight': 600, fill }, words));
    const dot = (x, y, fill) => kids.push(el('circle', { cx: x, cy: y, r: 9, fill, 'pointer-events': 'none' }));
    for (let i = 0; i < n; i++) {
      text(x0 + c * (i + .5), 24, L[i]); text(x0 - 14, y0 + h * (i + .5) + 6, L[i], INK, 'end');
      for (let j = 0; j < n; j++) {
        const yes = table[i][j];
        kids.push(el('rect', { x: x0 + c * j, y: y0 + h * i, width: c, height: h, fill: i === j ? '#fbe3c4' : '#fff', stroke: '#8a8a8a', 'stroke-width': 1.5, role: 'button', tabindex: 0, 'data-cell': `${i}-${j}`, 'aria-pressed': !!yes, style: 'cursor:pointer',
          'aria-label': T(`List ${L[i]} names list ${L[j]}`, `Bản ${L[i]} ghi tên bản ${L[j]}`), onclick: () => turn(i, j), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(i, j); } } }));
        if (yes) dot(x0 + c * (j + .5), y0 + h * (i + .5), i === j ? '#d9730d' : '#2a6fbb');
      }
    }
    text(x0 - 14, 362, T('New', 'Mới'), RED, 'end');
    for (let j = 0; j < n; j++) {
      kids.push(el('rect', { x: x0 + c * j, y: 334, width: c, height: 44, fill: '#fbe3c4', stroke: RED, 'stroke-width': 2 }));
      if (row[j]) dot(x0 + c * (j + .5), 356, RED);
    }
    svg.replaceChildren(...kids);
    add.disabled = n === MOST;
    const names = [...L].filter((_, j) => row[j]).join(', ') || T('no list', 'không bản nào');
    say.textContent = T(`The new list names: ${names}. It differs from ${[...L].slice(0, n).map(a => `${a} in place ${a}`).join(', ')}. So it is none of the ${n}.`,
      `Bản mới ghi tên: ${names}. Nó khác ${[...L].slice(0, n).map(a => `bản ${a} ở ô ${a}`).join(', ')}. Vậy nó không phải bản nào trong ${n} bản.`)
      + (n === MOST ? T(' The table has no more room, but the reason goes on.', ' Bảng hết chỗ rồi, nhưng lí do thì vẫn đúng tiếp.') : '');
  }
  box.append(svg, say, el('div', { class: 'row' }, add, again));
  show();
});
