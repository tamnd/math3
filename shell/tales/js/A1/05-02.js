Tales.start('counter', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 250;
  const old = { red: { name: vi ? 'Đỏ' : 'Red', v: [1, 0, 0], c: '#c2410c' }, blue: { name: vi ? 'Xanh lam' : 'Blue', v: [0, 1, 0], c: '#1d4ed8' }, green: { name: vi ? 'Xanh lá' : 'Green', v: [0, 0, 1], c: '#4d7c5a' } };
  const own = { nell: { name: 'Nell', v: [2, 1, 0], c: '#0f766e', own: true }, eleanor: { name: 'Eleanor', v: [1, 1, 1], c: '#7c3aed', own: true }, baker: { name: vi ? 'Ông thợ bánh' : 'The baker', v: [3, 2, 1], c: '#8a5a2b', own: true }, sorrel: { name: 'Sorrel', v: [0, 1, 1], c: '#26365e', own: true }, will: { name: 'William', v: [7, -4, 9], c: '#a8492e', own: true } };
  const K = { ...old, ...own }, doors = [[1, 1, 0], [1, 1, 1], [2, 0, -1]];
  const jobs = [{ who: 'nell', on: ['red', 'blue', 'green'] }, { who: 'eleanor', on: ['red', 'nell', 'green'] }, { who: 'baker', on: ['eleanor', 'nell', 'green'] }, { who: 'sorrel', on: ['eleanor', 'nell', 'green'] }, { who: 'will', on: ['eleanor', 'nell', 'sorrel'] }];
  const minus = s => String(s).replace(/-/g, '−'), list = v => minus(`(${v.join(', ')})`);
  const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  const recipe = (keys, w) => { const v = keys.map(k => K[k].v), d = det(...v); return v.map((_, i) => det(...v.map((x, j) => j === i ? w : x)) / d); };
  const rank3 = keys => det(...keys.map(k => K[k].v)) !== 0;
  const opens = (keys, d) => { if (rank3(keys)) return true; const v = keys.map(k => K[k].v); return [[0, 1], [0, 2], [1, 2]].every(([a, b]) => det(v[a], v[b], d) === 0); };
  let j = 0, on = [], tested = null;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Ba chiếc chìa trên quầy, chiếc chìa mới, và ba cánh cửa ở chợ' : 'Three keys on the counter, the new key, and three doors of the market' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div', { class: 'row' });
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, K[q.who].name));
  function shape(x, y, v, c) {
    const g = [el('circle', { cx: x, cy: y, r: 11, fill: 'none', stroke: c, 'stroke-width': 5 }), el('rect', { x: x + 12, y: y - 5, width: 76, height: 10, fill: c })];
    v.forEach((t, i) => { const h = Math.min(18, 7 * Math.abs(t)); if (t > 0) g.push(el('rect', { x: x + 36 + 15 * i, y: y + 4, width: 11, height: h, fill: c })); if (t < 0) g.push(el('rect', { x: x + 36 + 15 * i, y: y, width: 11, height: 6, fill: '#fff3cf' })); });
    return g;
  }
  function draw() {
    const q = jobs[j], n = recipe(q.on, K[q.who].v), kids = [el('rect', { width: W, height: H, fill: '#e8d9bd' })];
    const t = (x, y, s, size, c, a) => el('text', { x, y, 'font-size': size, 'text-anchor': a || 'middle', fill: c || '#3b3a36' }, s);
    const lying = tested ? tested.keys : q.on;
    lying.forEach((k, i) => {
      const fresh = tested && k === q.who;
      kids.push(el('rect', { x: 16, y: 16 + 50 * i, width: 260, height: 42, rx: 8, fill: fresh ? '#fff3cf' : '#f8f2e4', stroke: fresh ? '#c79a2b' : '#d8d2c2', 'stroke-width': 2 }), ...shape(42, 32 + 50 * i, K[k].v, K[k].c), t(146, 42 + 50 * i, K[k].name, 14, K[k].c, 'start'));
      if (!tested) kids.push(t(258, 44 + 50 * i, minus(n[i]), 20, K[k].c));
    });
    if (!tested) kids.push(el('rect', { x: 16, y: 190, width: 260, height: 46, rx: 8, fill: '#fff3cf', stroke: '#c79a2b', 'stroke-width': 3 }), ...shape(42, 207, K[q.who].v, K[q.who].c), t(146, 218, `${K[q.who].name} ${list(K[q.who].v)}`, 13, K[q.who].c, 'start'));
    doors.forEach((d, i) => {
      const open = tested && opens(lying, d), shut = tested && !open;
      kids.push(el('rect', { x: 310, y: 18 + 74 * i, width: 42, height: 62, rx: 3, fill: open ? '#fffdf7' : '#7a5a3c', stroke: shut ? '#c2410c' : '#3b3a36', 'stroke-width': shut ? 4 : 2 }), el('circle', { cx: 344, cy: 50 + 74 * i, r: 3, fill: '#3b3a36' }), t(386, 54 + 74 * i, list(d), 12));
    });
    svg.replaceChildren(...kids);
  }
  function reset() {
    const q = jobs[j], n = recipe(q.on, K[q.who].v); on = q.on; tested = null;
    modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j));
    rows.replaceChildren(...on.map(k => el('button', { type: 'button', onclick: () => out(k) }, vi ? `Bỏ chìa ${K[k].own ? 'của ' + K[k].name : K[k].name.toLowerCase()}` : `Send away ${K[k].own ? K[k].name + '\'s key' : K[k].name.toLowerCase()}`)), el('button', { type: 'button', onclick: () => refuse() }, vi ? 'Không có chỗ cho chìa mới' : 'There is no place for the new key'));
    draw(); const parts = on.map((k, i) => `${K[k].name} ${minus(n[i])}`).join(', ');
    say.textContent = vi ? `Chìa mới của ${K[q.who].name}. Trong nó có: ${parts}.` : `The new key of ${K[q.who].name.replace('The', 'the')}. In it are: ${parts}.`;
  }
  function out(k) {
    if (K[k].own) { tested = null; draw(); say.textContent = vi ? `Chủ của chiếc chìa đang đứng ngay đây và giữ chặt nó. Chìa của ${K[k].name} phải ở lại.` : `The owner is standing here and holds on to it. ${K[k].name}'s key has to stay.`; return; }
    const q = jobs[j], keys = q.on.map(x => x === k ? q.who : x); tested = { keys }; draw();
    const shut = doors.filter(d => !opens(keys, d)).map(list).join(vi ? ' và ' : ' and ');
    if (!shut) say.textContent = vi ? `Cửa nào cũng mở. Chìa ${K[k].name.toLowerCase()} có phần trong chìa mới, nên từ ba chiếc còn lại vẫn làm ra được nó.` : `Every door opens. The ${K[k].name.toLowerCase()} key has a part in the new one, so the three that are left can still make it.`;
    else say.textContent = vi ? `Hỏng rồi. Cửa ${shut} không mở nữa. Chìa ${K[k].name.toLowerCase()} có số 0 trong chìa mới, nên không ai làm thay được nó.` : `That was a mistake. The door ${shut} stays shut now. The ${K[k].name.toLowerCase()} key has the number 0 in the new one, so nobody can do its work.`;
  }
  function refuse() {
    const q = jobs[j], n = recipe(q.on, K[q.who].v), free = q.on.filter((k, i) => !K[k].own && n[i] !== 0);
    if (free.length) say.textContent = vi ? 'Có chỗ đấy. Hãy tìm một chiếc chìa cũ có số khác 0.' : 'There is a place. Look for an old key with a number that is not 0.';
    else if (q.who === 'baker') say.textContent = vi ? 'Đúng thế. Chỉ có chìa của Eleanor và của Nell có phần trong chìa này, mà cả hai đều phải ở lại. Bỏ chìa xanh lá thì mất cửa.' : 'You are right. Only Eleanor\'s key and Nell\'s key have a part in this one, and both have to stay. Without the green key you would lose doors.';
    else say.textContent = vi ? 'Đúng thế. Trên quầy không còn chiếc chìa cũ nào để đẩy ra. Ba chiếc đang nằm đó làm được mọi thứ, nên chiếc thứ tư nào cũng là bản sao.' : 'You are right. No old key is left on the counter to push out. The three that lie there make everything, so any fourth key is a copy.';
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, ...modes)); reset();
});
