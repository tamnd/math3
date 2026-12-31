// Two plays: buy a net on a new map, and send a net as four numbers.
Tales.start('net-shop', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', WOOD = '#cfc4ae', GOLD = '#f6c945', RED = '#d9730d';
  const AT = { P: [60, 62], Q: [220, 44], R: [410, 50], S: [115, 212], T: [275, 156], U: [440, 170], V: [312, 270], W: [595, 96] };
  const BRIDGES = [['Q', 'T', 2], ['S', 'T', 3], ['Q', 'S', 4], ['R', 'U', 5], ['T', 'V', 6], ['P', 'S', 7], ['P', 'Q', 8], ['Q', 'R', 9], ['R', 'T', 10], ['T', 'U', 11], ['U', 'V', 12], ['S', 'V', 13], ['U', 'W', 15]];
  const bought = BRIDGES.map(() => false);
  // the number of parts after these bridges, and how many cables were spare
  const join = list => {
    const part = {}; let parts = 8, spare = 0;
    Object.keys(AT).forEach(v => { part[v] = v; });
    list.forEach(([a, b]) => {
      const p = part[a], q = part[b];
      if (p === q) spare++; else { parts--; Object.keys(part).forEach(v => { if (part[v] === q) part[v] = p; }); }
    });
    return [parts, spare];
  };
  const sum = list => list.reduce((s, b) => s + b[2], 0);
  // the bridges stand in the order of their prices, so taking each one that closes no ring gives the cheapest net
  const best = sum(BRIDGES.reduce((have, b) => join([...have, b])[1] ? have : [...have, b], []));
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Bản đồ tám đảo với mười ba chiếc cầu có ghi giá. Cầu đã mua cáp có màu cam.' : 'A map of eight islands with thirteen bridges and their prices. A bridge with a cable is orange.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const turn = i => () => { bought[i] = !bought[i]; show(); };
  const text = (x, y, s) => el('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: INK }, s);
  const buttons = BRIDGES.map(([a, b, p], i) => el('button', { type: 'button', onclick: turn(i) }, `${a}-${b} ${p}`));
  function show() {
    const kids = [], list = BRIDGES.filter((_, i) => bought[i]), [parts, spare] = join(list), cost = sum(list);
    BRIDGES.forEach(([a, b], i) => {
      const [x1, y1] = AT[a], [x2, y2] = AT[b];
      kids.push(el('line', { x1, y1, x2, y2, stroke: bought[i] ? RED : WOOD, 'stroke-width': bought[i] ? 10 : 8 }));
    });
    BRIDGES.forEach(([a, b, p], i) => {
      const x = (AT[a][0] + AT[b][0]) / 2, y = (AT[a][1] + AT[b][1]) / 2;
      kids.push(el('g', { onclick: turn(i), style: 'cursor:pointer' }, el('rect', { x: x - 16, y: y - 14, width: 32, height: 28, rx: 6, fill: '#fff', stroke: bought[i] ? RED : WOOD, 'stroke-width': 2 }), text(x, y, p)));
    });
    Object.entries(AT).forEach(([v, [x, y]]) => kids.push(el('circle', { cx: x, cy: y, r: 17, fill: GOLD, stroke: INK, 'stroke-width': 2 }), text(x, y, v)));
    svg.replaceChildren(...kids);
    buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', bought[i]);
      b.style.background = bought[i] ? '#f7d3ae' : '';
    });
    let s = vi ? `Số sợi cáp: ${list.length}. Giá: ${cost}. Số mảng: ${parts}. ` : `Cables: ${list.length}. Price: ${cost}. Parts: ${parts}. `;
    if (spare) s += vi ? `Có vòng! Số sợi thừa: ${spare}. Hãy trả lại một sợi trên vòng.` : `There is a ring! Spare cables: ${spare}. Give back a cable that lies on a ring.`;
    else if (parts > 1) s += vi ? 'Chưa có vòng, nhưng các đảo chưa nối hết với nhau.' : 'There is no ring yet, but not all islands are joined.';
    else if (cost > best) s += vi ? 'Đây là một tấm lưới. Nhưng có tấm rẻ hơn.' : 'This is a net. But there is a cheaper one.';
    else s += vi ? 'Đây là một tấm lưới, và không tấm nào trên bản đồ này rẻ hơn.' : 'This is a net, and no net on this map is cheaper.';
    say.textContent = s;
  }
  box.append(svg, say, el('p', {}, vi ? 'Bấm vào một chiếc cầu để mua cáp, bấm lần nữa để trả lại:' : 'Press a bridge to buy its cable, and press again to give it back:'), el('div', { class: 'row' }, ...buttons),
    el('div', { class: 'row' }, el('button', { type: 'button', onclick: () => { bought.fill(false); show(); } }, vi ? 'Trả lại tất cả' : 'Give all back')));
  show();
});

Tales.start('four-numbers', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GOLD = '#f6c945', RED = '#d9730d';
  const WISH = vi ? ['chỉ có hai chiếc lá', 'có đúng ba chiếc lá', 'đảo số 2 có đúng bốn sợi cáp'] : ['only two leaves', 'exactly three leaves', 'island 2 has exactly four cables'];
  const at = v => [150 + 105 * Math.sin(Math.PI * (v - 1) / 3), 140 - 105 * Math.cos(Math.PI * (v - 1) / 3)];
  let word = [], wish = 0;
  const read = () => {
    let left = [1, 2, 3, 4, 5, 6]; const net = [];
    word.forEach((c, i) => {
      const leaf = left.find(v => !word.slice(i).includes(v));
      net.push([leaf, c]); left = left.filter(v => v !== leaf);
    });
    return [...net, left];
  };
  const svg = el('svg', { viewBox: '0 0 640 280', role: 'img', 'aria-label': vi ? 'Sáu hòn đảo quanh một đường tròn. Lưới hiện ra khi bức điện đã đủ bốn con số.' : 'Six islands round a circle. The net appears when the telegram has four numbers.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18) => el('text', { x, y: y + size / 3, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: INK }, s);
  function show() {
    const kids = [], full = word.length === 4, net = full ? read() : [], many = v => net.filter(c => c.includes(v)).length;
    net.forEach(([a, b]) => { const [x1, y1] = at(a), [x2, y2] = at(b); kids.push(el('line', { x1, y1, x2, y2, stroke: RED, 'stroke-width': 5 })); });
    for (let v = 1; v <= 6; v++) { const [x, y] = at(v); kids.push(el('circle', { cx: x, cy: y, r: 18, fill: GOLD, stroke: INK, 'stroke-width': 2 }), text(x, y, v)); }
    for (let i = 0; i < 4; i++) kids.push(el('rect', { x: 340 + 68 * i, y: 108, width: 58, height: 64, rx: 6, fill: '#fff', stroke: INK, 'stroke-width': 2 }), text(369 + 68 * i, 140, word[i] || '', 30));
    svg.replaceChildren(...kids);
    let s = vi ? `Điều ước ${wish + 1}: ${WISH[wish]}. ` : `Wish ${wish + 1}: ${WISH[wish]}. `;
    if (!full) s += vi ? `Số con số còn thiếu: ${4 - word.length}.` : `Numbers still missing: ${4 - word.length}.`;
    else {
      const leaves = [1, 2, 3, 4, 5, 6].filter(v => many(v) === 1);
      const good = [leaves.length === 2, leaves.length === 3, many(2) === 4][wish];
      s += (vi ? `Cáp: ` : `Cables: `) + net.map(c => c.join('-')).join(', ') + (vi ? `. Các lá: ` : `. Leaves: `) + leaves.join(', ') + '. ';
      s += good ? (vi ? 'Điều ước đã thành.' : 'The wish has come true.') : (vi ? 'Chưa đúng điều ước. Hãy xóa một con số rồi thử lại.' : 'This is not what was wished. Rub out a number and try again.');
    }
    say.textContent = s;
    keys.forEach(k => { k.disabled = full; });
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: () => { f(); show(); } }, label);
  const keys = [1, 2, 3, 4, 5, 6].map(v => button(v, vi ? `Gửi số ${v}` : `Send the number ${v}`, () => { if (word.length < 4) word.push(v); }));
  box.append(svg, say, el('div', { class: 'row' }, ...keys), el('div', { class: 'row' },
    button(vi ? 'Xóa một số' : 'Rub out one', vi ? 'Xóa con số cuối cùng' : 'Rub out the last number', () => { word.pop(); }),
    button(vi ? 'Viết lại' : 'New telegram', vi ? 'Xóa hết và viết bức điện mới' : 'Rub out all and write a new telegram', () => { word = []; }),
    button(vi ? 'Điều ước khác' : 'Next wish', vi ? 'Sang điều ước tiếp theo' : 'Go to the next wish', () => { wish = (wish + 1) % 3; word = []; })));
  show();
});
