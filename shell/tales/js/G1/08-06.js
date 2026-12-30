// Two plays: name a page of a journal, and find the seven sieves on three stones.
Tales.start('later-pages', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', IN = '#d9730d', OUT = '#e4e0d6', RED = '#b3261e', BLUE = '#2a6fbb';
  const BOOKS = ['A', 'B', 'C'], RINGS = [2, 5, 10], SIDE = 25, U = 11, X = 40, Y = 296;
  const FAR = [(m, n) => 1 / m + 1 / n, (m, n) => Math.abs(1 / m - 1 / n), (m, n) => m / (m + n)];
  // whole numbers only: is the page (m, n) of journal b in the ring of radius 1/r?
  const inside = (b, r, m, n) => [r * (m + n) < m * n, r * Math.abs(m - n) < m * n, r * m < m + n][b];
  // a page later than (m, n) that is outside the ring, or null
  function against(b, r, m, n) {
    if (b === 0) return inside(0, r, m, n) ? null : [m, n];
    if (b === 2) return [Math.max(m, n), n];
    const low = Math.min(m, n);
    if (low >= r) return null;
    let far = Math.max(m, n);
    while (inside(1, r, low, far)) far++;
    return m <= n ? [m, far] : [far, n];
  }
  const least = (b, r) => [4 * r + 1, 2 * r][b];
  let book = 1, ring = 1, m = 1, n = 1, said = null; // said: what the reader claimed, and the answer
  const won = new Set();
  const svg = el('svg', { viewBox: '0 0 640 338', role: 'img', 'aria-label': vi ? 'Bản đồ hai mươi lăm hàng, mỗi hàng hai mươi lăm trang nhật ký.' : 'A map of twenty-five rows with twenty-five pages of the journal.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 17, bold = 400, fill = INK) => el('text', { x, y, 'font-size': size, 'font-weight': bold, fill }, s);
  const page = (p, q) => `(${p}, ${q})`;
  function draw() {
    const kids = [], r = RINGS[ring];
    for (let i = 1; i <= SIDE; i++) for (let j = 1; j <= SIDE; j++) {
      const later = i >= m && j >= n, open = said && (said.none || later);
      kids.push(el('rect', { x: X + (j - 1) * U, y: Y - i * U, width: U - 1, height: U - 1, fill: open ? (inside(book, r, i, j) ? IN : '#c9c3b4') : OUT }));
    }
    kids.push(el('path', { d: `M${X + (n - 1) * U - 1} ${Y - SIDE * U - 5}V${Y - (m - 1) * U}H${X + SIDE * U + 5}`, fill: 'none', stroke: INK, 'stroke-width': 3 }));
    const mark = (p, q, fill) => el('rect', { x: X + (q - 1) * U - 1, y: Y - p * U - 1, width: U + 1, height: U + 1, fill, stroke: INK, 'stroke-width': 1.5 });
    kids.push(mark(m, n, BLUE));
    if (said && said.page && Math.max(...said.page) <= SIDE) kids.push(mark(...said.page, RED));
    for (const k of [1, 10, 20, 25]) kids.push(
      el('text', { x: X + (k - 0.5) * U, y: Y + 16, 'text-anchor': 'middle', 'font-size': 14, fill: INK }, k),
      el('text', { x: X - 6, y: Y - (k - 0.5) * U + 5, 'text-anchor': 'end', 'font-size': 14, fill: INK }, k));
    kids.push(text(X + 82, Y + 32, vi ? 'ô thứ n trong hàng' : 'place n in the row', 14), text(4, 14, vi ? 'hàng m' : 'row m', 14));
    const formula = ['1/m + 1/n', vi ? '1/m và 1/n: lớn trừ nhỏ' : '1/m and 1/n: large − small', 'm/(m + n)'][book];
    kids.push(text(345, 40, (vi ? 'Nhật ký ' : 'Journal ') + BOOKS[book], 20, 700), text(345, 66, formula), text(345, 92, (vi ? 'Vòng 1/' : 'Ring 1/') + r));
    BOOKS.forEach((b, i) => {
      kids.push(text(345, 173 + 38 * i, b, 18, 700));
      RINGS.forEach((q, j) => {
        const ok = won.has(3 * i + j), here = i === book && j === ring;
        kids.push(el('rect', { x: 375 + 62 * j, y: 152 + 38 * i, width: 52, height: 30, rx: 4, fill: ok ? BLUE : '#fff', stroke: INK, 'stroke-width': here ? 3 : 1 }));
        if (ok) kids.push(el('path', { d: `M${391 + 62 * j} ${167 + 38 * i}l7 8 13 -15`, fill: 'none', stroke: '#fff', 'stroke-width': 3 }));
      });
    });
    RINGS.forEach((q, j) => kids.push(el('text', { x: 401 + 62 * j, y: 143, 'text-anchor': 'middle', 'font-size': 15, fill: INK }, '1/' + q)));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const r = RINGS[ring], here = page(m, n), good = book < 2;
    let s;
    if (!said) s = vi ? `Bạn đang chọn trang ${here}. Khoảng cách ở đó là ${num(FAR[book](m, n), 3)}. Kể từ trang này, mọi trang đứng sau có ở trong vòng 1/${r} không?`
      : `You have chosen the page ${here}. The distance there is ${num(FAR[book](m, n), 3)}. Are all pages from this one on in the ring 1/${r}?`;
    else if (said.none) s = good
      ? (vi ? `Sai rồi. Có trang như thế, và ngay trên bản đồ này. Hãy tìm nó.` : `No. There is such a page, and it is on this map. Look for it.`)
      : (vi ? 'Đúng! Hàng nào cũng dẫn tới đích, nhưng từ trang nào cũng đi lên được để ra khỏi vòng.' : 'Right! Each row leads to the goal, but from each page one can go up and out of the ring.');
    else if (said.page) {
      const [p, q] = said.page, off = Math.max(p, q) > SIDE;
      const same = p === m && q === n;
      s = same ? (vi ? `Không được. Ngay trang ${here} đã ở ngoài vòng: khoảng cách là ${num(FAR[book](p, q), 3)}, không nhỏ hơn 1/${r}.` : `No. The page ${here} itself is outside: its distance is ${num(FAR[book](p, q), 3)}, not less than 1/${r}.`)
        : (vi ? `Không được. Trang ${page(p, q)} đứng sau trang ${here}, mà khoảng cách ở đó là ${num(FAR[book](p, q), 3)}, không nhỏ hơn 1/${r}.` : `No. The page ${page(p, q)} is later than ${here}, and there the distance is ${num(FAR[book](p, q), 3)}, not less than 1/${r}.`);
      if (off) s += vi ? ' Trang ấy nằm ngoài bản đồ, nhưng cuốn nhật ký không dừng ở mép bản đồ.' : ' That page is beyond the map, but the journal does not stop at the edge of the map.';
    } else {
      const best = m + n === least(book, r);
      s = vi ? `Đúng! Kể từ trang ${here}, mọi trang đều ở trong vòng 1/${r}. ` : `Right! From the page ${here} on, all pages are in the ring 1/${r}. `;
      s += best ? (vi ? 'Không trang nào có tổng m + n nhỏ hơn mà cũng được.' : 'No page with a smaller sum m + n will do.')
        : (vi ? `Nhưng có trang với tổng m + n nhỏ hơn ${m + n} mà cũng được.` : `But there is a page with a sum m + n smaller than ${m + n} that will do too.`);
    }
    if (said) s += vi ? ` Đã thắng ${won.size} trên 9 ván.` : ` Rounds won: ${won.size} of 9.`;
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const reset = f => () => { f(); said = null; label(); show(); };
  const which = button('', '', reset(() => { book = (book + 1) % 3; }));
  const size = button('', '', reset(() => { ring = (ring + 1) % 3; }));
  function label() {
    which.textContent = (vi ? 'Nhật ký ' : 'Journal ') + BOOKS[book]; size.textContent = (vi ? 'Vòng 1/' : 'Ring 1/') + RINGS[ring];
    which.setAttribute('aria-label', which.textContent + (vi ? '. Bấm để đổi nhật ký.' : '. Press for the next journal.'));
    size.setAttribute('aria-label', size.textContent + (vi ? '. Bấm để đổi vòng.' : '. Press for the next ring.'));
  }
  const slider = (sign, name, set) => {
    const out = el('span', {}, '1');
    const input = el('input', { type: 'range', name: sign, min: 1, max: SIDE, step: 1, value: 1, 'aria-label': name, oninput: e => { set(+e.target.value); out.textContent = e.target.value; said = null; show(); } });
    return el('label', {}, sign + ' ', input, ' ', out);
  };
  const ask = none => () => {
    const page = none ? null : against(book, RINGS[ring], m, n);
    said = { none, page };
    if (none ? book === 2 : !page) won.add(3 * book + ring);
    show();
  };
  box.append(svg, say,
    el('div', { class: 'row' }, slider('m', vi ? 'Hàng m của trang' : 'The row m of the page', v => { m = v; }), slider('n', vi ? 'Ô thứ n trong hàng' : 'The place n in the row', v => { n = v; })),
    el('div', { class: 'row' },
      button(vi ? 'Kể từ trang này!' : 'From this page on!', vi ? 'Nói rằng kể từ trang này mọi trang đều ở trong vòng' : 'Say that from this page on all pages are in the ring', ask(false)),
      button(vi ? 'Không có trang nào' : 'There is no such page', vi ? 'Nói rằng không có trang nào như thế' : 'Say that there is no such page', ask(true))),
    el('div', { class: 'row' }, which, size));
  label(); show();
});

Tales.start('seven-sieves', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', RED = '#b3261e', GREY = '#a8a294';
  // a set of stones is a number from 0 to 7: a = 1, b = 2, c = 4
  const ORDER = [7, 3, 5, 6, 1, 2, 4, 0], PLACE = { 7: [220, 36], 3: [90, 106], 5: [220, 106], 6: [350, 106], 1: [90, 176], 2: [220, 176], 4: [350, 176], 0: [220, 246] };
  const name = s => s ? '{' + ['a', 'b', 'c'].filter((_, i) => s >> i & 1).join(', ') + '}' : (vi ? 'trống' : 'empty');
  let kept = new Set([3]), told = false, lack = null;
  const found = []; // the smallest slip of each sieve that was found
  // the first broken rule, in words, with the slip that is to blame
  function fault() {
    if (kept.has(0)) return [vi ? 'Luật thứ nhất bị phạm: mẩu trống không được ở trong rây.' : 'The first rule is broken: the empty slip must not be in the sieve.', 0];
    if (!kept.has(7)) return [vi ? 'Luật thứ nhất bị phạm: mẩu {a, b, c} phải ở trong rây.' : 'The first rule is broken: the slip {a, b, c} must be in the sieve.', 7];
    for (const p of ORDER) for (const q of ORDER) if (p < q && kept.has(p) && kept.has(q) && !kept.has(p & q))
      return [vi ? `Luật thứ hai bị phạm: ${name(p)} và ${name(q)} ở trong rây, mà mẩu ghi phần chung (${name(p & q)}) thì không.` : `The second rule is broken: ${name(p)} and ${name(q)} are in the sieve, and the slip of their common stones (${name(p & q)}) is not.`, p & q];
    for (const p of ORDER) for (const q of ORDER) if (kept.has(p) && !kept.has(q) && (p & q) === p)
      return [vi ? `Luật thứ ba bị phạm: ${name(p)} ở trong rây, mà ${name(q)} chứa nó thì không.` : `The third rule is broken: ${name(p)} is in the sieve, and ${name(q)}, which contains it, is not.`, q];
    return null;
  }
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': vi ? 'Tám mẩu giấy, mỗi mẩu ghi một tập hợp của ba viên đá, và bảy chỗ cho những chiếc rây đã tìm được.' : 'Eight slips, one for each set of three stones, and seven places for the sieves that were found.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const word = (x, y, s, fill = INK, bold = 400, at = 'middle', size = 17) => el('text', { x, y, 'text-anchor': at, 'font-size': size, 'font-weight': bold, fill }, s);
  function draw() {
    const kids = [];
    for (const p of ORDER) for (const q of ORDER) if ((p & q) === p && [1, 2, 4].includes(q - p)) {
      const [x1, y1] = PLACE[p], [x2, y2] = PLACE[q];
      kids.push(el('line', { x1, y1: y1 - 18, x2, y2: y2 + 18, stroke: '#d8d2c2', 'stroke-width': 2 }));
    }
    for (const s of ORDER) {
      const [x, y] = PLACE[s], on = kept.has(s);
      kids.push(el('rect', { x: x - 50, y: y - 18, width: 100, height: 36, rx: 4, fill: on ? BLUE : '#fff', stroke: told && lack === s ? RED : INK, 'stroke-width': told && lack === s ? 5 : 1.5, style: 'cursor:pointer', onclick: () => turn(s) }),
        el('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': on ? 700 : 400, fill: on ? '#fff' : INK, style: 'pointer-events:none' }, name(s)));
    }
    kids.push(word(435, 42, vi ? 'xanh: trong rây' : 'blue: in the sieve', INK, 400, 'start', 16), word(4, 290, vi ? 'Mẩu nhỏ nhất của mỗi chiếc rây đã tìm được:' : 'The smallest slip of each sieve that was found:', INK, 400, 'start', 16));
    for (let k = 0; k < 7; k++) {
      const s = found[k], x = 4 + 91 * k;
      kids.push(el('rect', { x, y: 300, width: 84, height: 34, rx: 4, fill: s ? BLUE : 'none', stroke: s ? INK : GREY, 'stroke-width': 1.5 }));
      if (s) kids.push(word(x + 42, 323, name(s), '#fff', 700, 'middle', 16));
    }
    svg.replaceChildren(...kids);
  }
  function tell() {
    const list = ORDER.filter(s => kept.has(s)).map(name).join('; ') || (vi ? 'chưa có gì' : 'nothing yet');
    let s = vi ? `Trong rây: ${list}. ` : `In the sieve: ${list}. `;
    if (told) {
      const bad = fault();
      if (bad) s += bad[0];
      else {
        s += vi ? 'Đúng cả ba luật! ' : 'All three rules hold! ';
        if (kept.size === 4) s += vi ? 'Chiếc rây này dứt khoát, vì với mỗi tập, nó giữ hoặc tập ấy, hoặc phần bên ngoài. ' : 'This sieve is decisive: of each set and what lies outside it, it keeps one. ';
        const three = found.filter(f => [1, 2, 4].includes(f)).length;
        s += found.length < 7 ? (vi ? `Đã tìm được ${found.length} trên 7 chiếc, trong đó ${three} chiếc dứt khoát.` : `Found: ${found.length} of 7, and ${three} of them decisive.`)
          : (vi ? 'Đủ bảy chiếc rồi! Trừ mẩu trống ra, mỗi mẩu giấy là mẩu nhỏ nhất của đúng một chiếc rây.' : 'All seven! Each slip but the empty one is the smallest slip of exactly one sieve.');
      }
    }
    say.textContent = s;
  }
  const buttons = ORDER.map(s => el('button', { type: 'button', onclick: () => turn(s) }, name(s)));
  function show() {
    ORDER.forEach((s, i) => {
      const on = kept.has(s);
      buttons[i].setAttribute('aria-pressed', on);
      buttons[i].setAttribute('aria-label', name(s) + (on ? (vi ? ', trong rây. Bấm để lấy ra.' : ', in the sieve. Press to take it out.') : (vi ? ', ngoài rây. Bấm để bỏ vào.' : ', not in the sieve. Press to put it in.')));
    });
    draw(); tell();
  }
  function turn(s) { if (kept.has(s)) kept.delete(s); else kept.add(s); told = false; show(); }
  function test() {
    told = true;
    const bad = fault();
    lack = bad ? bad[1] : null;
    if (!bad) { const low = [...kept].reduce((p, q) => p & q, 7); if (!found.includes(low)) found.push(low); }
    show();
  }
  box.append(svg, say, el('div', { class: 'row' }, ...buttons),
    el('div', { class: 'row' },
      el('button', { type: 'button', 'aria-label': vi ? 'Thử ba luật' : 'Test the three rules', onclick: test }, vi ? 'Thử ba luật' : 'Test the rules'),
      el('button', { type: 'button', 'aria-label': vi ? 'Lấy hết giấy ra khỏi rây' : 'Take all slips out of the sieve', onclick: () => { kept = new Set(); told = false; show(); } }, vi ? 'Làm trống rây' : 'Empty the sieve')));
  show();
});
