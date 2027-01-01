// Two plays: the eight factor cards of two dice, and a family with three chances.
Tales.start('factor-cards', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', RED = '#c2410c';
  const CARDS = [[1, 1], [1, 1], [1, 1, 1], [1, 1, 1], [1, -1, 1], [1, -1, 1]], NAME = ['1 + s', '1 + s', '1 + s + s²', '1 + s + s²', '1 − s + s²', '1 − s + s²'], WIDE = [62, 62, 98, 98, 98, 98];
  let where = [0, 1, 0, 1, 0, 1];
  const found = new Set();
  const times = (a, b) => { const out = Array(a.length + b.length - 1).fill(0); a.forEach((p, i) => b.forEach((q, j) => { out[i + j] += p * q; })); return out; };
  const tickets = d => CARDS.reduce((row, c, i) => (where[i] === d ? times(row, c) : row), [0, 1]);
  const faces = row => row.flatMap((n, k) => Array(Math.max(n, 0)).fill(k));
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Hai khay, mỗi khay có các tấm bìa của một con xúc xắc, bên dưới là các mặt.' : 'Two trays with the cards of the two dice, and under them the faces.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18, fill = INK, at = 'start', bold = 400) => el('text', { x, y, 'font-size': size, 'text-anchor': at, fill, 'font-weight': bold }, s);
  const die = d => (vi ? `Xúc xắc ${d + 1}` : `Die ${d + 1}`);
  function show() {
    const rows = [0, 1].map(tickets), kids = [];
    rows.forEach((row, d) => {
      const y = 4 + 164 * d, bad = row.findIndex(n => n < 0), list = faces(row), per = 18;
      kids.push(el('rect', { x: 4, y, width: 632, height: 156, rx: 8, fill: '#f6f1e6', stroke: '#8a8a8a' }), text(16, y + 40, die(d), vi ? 16 : 18, INK, 'start', 700));
      let x = vi ? 99 : 76;
      const card = (name, w, colour) => { kids.push(el('rect', { x, y: y + 14, width: w, height: 40, rx: 5, fill: '#fff', stroke: colour, 'stroke-width': 2.5 }), text(x + w / 2, y + 40, name, 16, INK, 'middle', 700)); x += w + 5; };
      card('s', 30, BLUE);
      NAME.forEach((n, i) => { if (where[i] === d) card(n, WIDE[i] - 10, i > 3 ? ORANGE : BLUE); });
      if (bad >= 0) kids.push(text(16, y + 98, vi ? `Mặt ${bad} xuất hiện ${row[bad]} lần`.replace('-', '−') : `The face ${bad} stands there ${row[bad]} times`.replace('-', '−'), 19, RED, 'start', 700));
      else list.forEach((k, m) => {
        const X = 14 + 34 * (m % per), Y = y + 68 + 40 * Math.floor(m / per), many = list.length > per;
        kids.push(el('rect', { x: X, y: Y, width: 30, height: many ? 34 : 34, rx: 5, fill: '#fff', stroke: INK, 'stroke-width': 1.5 }), text(X + 15, Y + 23, String(k), 17, INK, 'middle'));
      });
    });
    svg.replaceChildren(...kids);
    const sizes = rows.map(r => r.reduce((a, b) => a + b, 0)), ok = rows.every(r => r.every(n => n >= 0)), one = sizes.includes(1);
    const key = rows.map(r => r.join(' ')).sort().join('/');
    let s = '';
    if (!ok) s = vi ? 'Không phải hai con xúc xắc: có một mặt mang số lần âm. ' : 'This is not a pair of dice: one face stands there a negative number of times. ';
    else {
      s = rows.map((r, d) => (vi ? `${die(d)} có ${sizes[d]} mặt: ${faces(r).join(', ')}. ` : `${die(d)} has ${sizes[d]} ${sizes[d] === 1 ? 'face' : 'faces'}: ${faces(r).join(', ')}. `)).join('');
      if (one) s += vi ? 'Con chỉ có một mặt thì không tính. ' : 'A die with one face does not count. ';
      else { found.add(key); if (sizes.includes(4)) s += vi ? 'Đây là con có bốn mặt! ' : 'Here is a die with four faces! '; }
    }
    s += vi ? `Số cặp khác nhau đã tìm được: ${found.size}.` : `Different pairs found so far: ${found.size}.`;
    if (found.size === 9) s += vi ? ' Thế là đủ cả. Bạn đoán bao nhiêu?' : ' That is all of them. What was your guess?';
    say.textContent = s;
    buttons.forEach((b, i) => {
      b.textContent = `${NAME[i]}: ${die(where[i])}`;
      b.setAttribute('aria-label', vi ? `Tấm bìa ${NAME[i]} đang ở xúc xắc ${where[i] + 1}. Bấm để chuyển sang con kia.` : `The card ${NAME[i]} is with die ${where[i] + 1}. Press to move it to the other die.`);
    });
  }
  const buttons = NAME.map((_, i) => el('button', { type: 'button', onclick: () => { where[i] = 1 - where[i]; show(); } }));
  box.append(svg, say, el('p', {}, vi ? 'Bấm vào một tấm bìa để chuyển sang con kia:' : 'Press a card to move it to the other die:'), el('div', { class: 'row' }, ...buttons));
  show();
});

Tales.start('family-curve', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a';
  let none = 5, two = 10;  // in steps of 0.05
  const seen = new Set();
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': vi ? 'Đường cong của gia đình, đường chéo, và cầu thang đi từ 0 đến chỗ gặp đầu tiên.' : 'The curve of the family, the diagonal line, and the staircase from 0 to the first meeting.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = x => 60 + 280 * x, Y = y => 300 - 280 * y;
  const G = s => (none + (20 - none - two) * s + two * s * s) / 20;
  const line = (x1, y1, x2, y2, stroke, w = 1.5, dash = '') => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-dasharray': dash });
  const text = (x, y, s, size = 17, fill = INK, at = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': at, fill }, s);
  const end = () => (none === 0 ? 0 : none >= two ? 1 : none / two);
  function show() {
    const curve = [], stairs = [`${X(0)},${Y(0)}`];
    for (let k = 0; k <= 60; k++) curve.push(`${X(k / 60).toFixed(1)},${Y(G(k / 60)).toFixed(1)}`);
    for (let q = 0, k = 0; k < 60; k++) { const r = G(q); stairs.push(`${X(q).toFixed(1)},${Y(r).toFixed(1)}`, `${X(r).toFixed(1)},${Y(r).toFixed(1)}`); q = r; }
    const q = end(), bar = (i, n, c, label) => [el('rect', { x: 420 + 66 * i, y: 200 - 7 * n, width: 46, height: 7 * n, fill: c }), text(443 + 66 * i, 194 - 7 * n, num(n / 20, 2)), text(443 + 66 * i, 222, label, 17, GREY)];
    svg.replaceChildren(
      line(X(0), Y(0), X(1), Y(0), GREY), line(X(0), Y(0), X(0), Y(1), GREY), text(X(0) - 10, Y(0) + 6, '0', 16, GREY, 'end'), text(X(0) - 10, Y(1) + 6, '1', 16, GREY, 'end'), text(X(1), Y(0) + 22, '1', 16, GREY),
      line(X(0), Y(0), X(1), Y(1), GREY, 2, '6 5'),
      line(X(1 / 3), Y(0) + 8, X(1 / 3), Y(0) - 8, INK, 2.5), text(X(1 / 3), Y(0) + 26, '⅓', 20),
      el('polyline', { points: stairs.join(' '), fill: 'none', stroke: ORANGE, 'stroke-width': 1.8 }),
      el('polyline', { points: curve.join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 3 }),
      el('circle', { cx: X(q), cy: Y(q), r: 6, fill: ORANGE }),
      line(410, 200, 610, 200, GREY), ...bar(0, none, '#6d7f8f', '0'), ...bar(1, 20 - none - two, '#8fb3d9', '1'), ...bar(2, two, '#e3a45c', '2'),
      text(509, 250, vi ? 'số con' : 'children', 17));
    const hit = two === 3 * none && none > 0;
    if (hit) seen.add(none);
    let s = vi ? `Không con ${num(none / 20, 2)}, một con ${num((20 - none - two) / 20, 2)}, hai con ${num(two / 20, 2)}. Kỳ vọng ${num(1 + (two - none) / 20, 2)}. Xác suất dòng họ tắt: ${num(q, 3)}. `
      : `No child ${num(none / 20, 2)}, one child ${num((20 - none - two) / 20, 2)}, two children ${num(two / 20, 2)}. The mean is ${num(1 + (two - none) / 20, 2)}. The chance that the name ends is ${num(q, 3)}. `;
    if (hit) s += seen.size < 5 ? (vi ? `Đúng một phần ba! Bạn đã có ${seen.size} bảng trong năm bảng.` : `That is one third! You have ${seen.size} of the five tables.`) : (vi ? 'Đúng một phần ba, và bạn đã có đủ năm bảng.' : 'That is one third, and you have all five tables.');
    else if (none === 0) s += vi ? 'Ai cũng có con, nên không có trang nào trống.' : 'Everybody has a child, so no page is ever empty.';
    else if (none >= two) s += vi ? 'Sớm muộn gì dòng họ cũng tắt.' : 'The name ends for sure.';
    else s += q > 1 / 3 ? (vi ? 'Vẫn lớn hơn một phần ba.' : 'This is more than one third.') : (vi ? 'Nhỏ hơn một phần ba.' : 'This is less than one third.');
    say.textContent = s;
    [a, b].forEach((c, i) => { const v = i ? two : none; c.input.value = v; c.out.textContent = num(v / 20, 2); c.input.setAttribute('aria-valuetext', num(v / 20, 2)); });
  }
  const slider = (label, name, set) => {
    const out = el('span', {}), input = el('input', { type: 'range', min: 0, max: 20, step: 1, 'aria-label': name, oninput: e => { set(+e.target.value); show(); } });
    return { input, out, row: el('label', {}, label + ' ', input, ' ', out) };
  };
  // the two chances have at most the sum 1: the slider that is not moved gives way
  const a = slider(vi ? 'không con' : 'no child', vi ? 'Xác suất không có con' : 'The chance of no child', v => { none = v; two = Math.min(two, 20 - v); });
  const b = slider(vi ? 'hai con' : 'two children', vi ? 'Xác suất có hai con' : 'The chance of two children', v => { two = v; none = Math.min(none, 20 - v); });
  box.append(svg, say, el('div', { class: 'row' }, a.row, b.row));
  show();
});
