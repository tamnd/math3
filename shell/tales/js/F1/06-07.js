Tales.start('two-banners', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c0392b', BLUE = '#2f6fb0', PINK = '#e8b4a6', SKY = '#a9c8e8';
  // The nets: places, lines from below to above, and the pairs that get the banners (see sums.py).
  const NETS = [
    { t: vi ? 'Ước của 60' : 'Divisors of 60', p: { 1: [240, 212], 2: [167, 166], 3: [249, 166], 5: [333, 166], 4: [94, 120], 6: [175, 120], 10: [260, 120], 15: [342, 120], 12: [102, 74], 20: [187, 74], 30: [268, 74], 60: [195, 29] },
      e: [[1, 2], [1, 3], [1, 5], [2, 4], [2, 6], [2, 10], [3, 6], [3, 15], [5, 10], [5, 15], [4, 12], [4, 20], [6, 12], [6, 30], [10, 20], [10, 30], [15, 30], [12, 60], [20, 60], [30, 60]], r: [[4, 6], [4, 10], [2, 3], [6, 10], [3, 12], [4, 15]] },
    { t: vi ? 'Mạng thứ hai' : 'The second net', p: { a: [140, 200], b: [280, 200], c: [140, 116], d: [280, 116], e: [210, 36] }, e: [['a', 'c'], ['a', 'd'], ['b', 'c'], ['b', 'd'], ['c', 'e'], ['d', 'e']], r: [['a', 'b'], ['c', 'd'], ['a', 'c']] },
  ];
  let k = 0, i = 0, at = null, seen = false;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Mạng các đường với hai lá cờ và một vòng lá' : 'A net with two banners and one wreath' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), who = el('div', { class: 'row' }), tools = el('div', { class: 'row' }), nets = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t);
  const le = (x, y) => x === y || NETS[k].e.some(e => String(e[0]) === x && le(String(e[1]), y));
  const pair = () => NETS[k].r[i].map(String), keys = () => Object.keys(NETS[k].p), up = () => keys().filter(x => pair().every(s => le(s, x)));
  const lowest = () => up().find(x => up().every(y => le(x, y)));
  const wreath = ([x, y]) => el('g', {}, el('circle', { cx: x, cy: y, r: 20, fill: 'none', stroke: '#2f6b3c', 'stroke-width': 6 }), ...[0, 1, 2, 3, 4, 5].map(j => el('circle', { cx: x + 20 * Math.cos(j * Math.PI / 3), cy: y + 20 * Math.sin(j * Math.PI / 3), r: 3.2, fill: '#d9a441', stroke: INK, 'stroke-width': .6 })));
  function draw() {
    const N = NETS[k], [s, t] = pair(), kids = [el('rect', { width: 420, height: 236, fill: '#cfc6b4' })];
    for (const [x, y] of N.e) kids.push(el('line', { x1: N.p[x][0], y1: N.p[x][1], x2: N.p[y][0], y2: N.p[y][1], stroke: INK, 'stroke-width': 2 }));
    if (at) kids.push(wreath(N.p[at]));
    for (const x of keys()) {
      const [cx, cy] = N.p[x], r = 14.5, half = (d, c) => el('path', { d: `M${cx} ${cy - r} A${r} ${r} 0 0 ${d} ${cx} ${cy + r} Z`, fill: c });
      kids.push(el('g', { style: 'cursor:pointer', onclick: () => hang(x) }, el('circle', { cx, cy, r, fill: '#fffdf4' }), ...(seen && le(s, x) ? [half(0, PINK)] : []), ...(seen && le(t, x) ? [half(1, SKY)] : []), el('circle', { cx, cy, r, fill: 'none', stroke: INK, 'stroke-width': 1.6 }), el('text', { x: cx, y: cy + 5, 'font-size': 14, 'text-anchor': 'middle', fill: INK }, x)));
      if (x === s || x === t) kids.push(el('path', { d: `M${cx - 11} ${cy - 9} V${cy - 33} h-17 l4 6 l-4 6 h17`, fill: x === s ? RED : BLUE, stroke: INK, 'stroke-width': 1.4 }));
    }
    svg.replaceChildren(...kids);
    task.textContent = vi ? `${N.t}, lượt ${i + 1} trên ${N.r.length}: cờ cắm ở ${s} và ${t}.` : `${N.t}, round ${i + 1} of ${N.r.length}: the banners stand at ${s} and ${t}.`;
    who.replaceChildren(el('span', {}, vi ? 'Vòng lá ở:' : 'Wreath at:'), ...keys().map(x => btn(x, () => hang(x), x === at)));
    tools.replaceChildren(btn(vi ? 'Tô màu phía trên mỗi lá cờ' : 'Colour what is above each banner', () => { seen = !seen; draw(); }, seen), btn(vi ? 'Không có chỗ thấp nhất' : 'There is no lowest one', none), btn(vi ? 'Cặp cờ tiếp theo' : 'Next two banners', () => go(k, (i + 1) % N.r.length)));
    nets.replaceChildren(el('span', {}, vi ? 'Mạng:' : 'Net:'), ...NETS.map((m, j) => btn(m.t, () => go(j, 0), j === k)));
  }
  function go(n, r) { k = n; i = r; at = null; seen = false; draw(); hello(); }
  const hello = () => { say.textContent = vi ? 'Treo vòng lá ở đâu để nó cao hơn hoặc ngang cả hai lá cờ, mà không cao thừa?' : 'Where does the wreath hang so that it is at or above both banners, and no higher than it must?'; };
  function hang(x) {
    at = x; const [s, t] = pair(), low = lowest(), miss = [s, t].filter(y => !le(y, x));
    if (miss.length) { draw(); say.textContent = vi ? `${x} không ở trên ${miss.join(', cũng không ở trên ')}. Không có đường nào đi từ đó lên ${x}.` : `${x} is not above ${miss.join(', and not above ')}. No way leads up from there to ${x}.`; return; }
    if (low === undefined) {
      const other = up().find(y => !le(x, y)); draw();
      say.textContent = le(other, x) ? (vi ? `${x} ở trên cả hai, nhưng ${other} cũng thế, mà ${other} thấp hơn.` : `${x} is above both, but ${other} is too, and ${other} is lower.`) : (vi ? `${x} ở trên cả hai, và không có gì thấp hơn nó mà đủ. Nhưng ${other} cũng đủ, mà ${x} không nằm dưới ${other}.` : `${x} is above both, and nothing below it will do. But ${other} will do too, and ${x} is not below ${other}.`); return;
    }
    if (x !== low) { draw(); say.textContent = vi ? `${x} đủ cao, nhưng chưa phải chỗ thấp nhất. Còn chỗ thấp hơn mà vẫn đủ.` : `${x} is high enough, but it is not the lowest. There is a lower one that will do.`; return; }
    seen = true; draw();
    const own = x === s || x === t, num = k === 0;
    say.textContent = (vi ? `Đúng. ${x} ở trên cả hai, và mọi chỗ khác đủ cao đều ở trên ${x}.` : `Right. ${x} is above both, and all the others that are high enough are above ${x}.`) + (own ? (vi ? ` Nó chính là chỗ cắm một lá cờ, vì ${s} đã ở dưới ${t}.` : ` It is the place of one of the banners, for ${s} is already below ${t}.`) : num ? (vi ? ` Đây là bội chung nhỏ nhất của ${s} và ${t}.` : ` It is the least common multiple of ${s} and ${t}.`) : '');
  }
  // The impossible job: in the second net a and b have upper bounds, but no least one.
  function none() {
    const low = lowest(); seen = true; draw();
    say.textContent = low === undefined ? (vi ? 'Đúng. c, d và e đều đủ cao. e thì cao hơn c và d, còn c và d không cái nào ở dưới cái kia. Có cận trên, nhưng không có cận trên nhỏ nhất.' : 'Right. c, d and e are all high enough. e is above c and d, and of c and d neither is below the other. There are upper bounds, but no least one.') : (vi ? 'Ở đây thì có. Hãy nhìn những vòng có cả hai màu. Một vòng trong số đó nằm dưới tất cả các vòng còn lại.' : 'Here there is one. Look at the circles that have both colours. One of them is below all the others.');
  }
  box.append(task, svg, who, say, tools, nets);
  draw(); hello();
});
