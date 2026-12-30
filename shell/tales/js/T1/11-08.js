Tales.start('folded-strip', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2f6db3', ORANGE = '#d97a1a', SAND = '#eadfc3', GREY = '#77736a';
  const GUESTS = [2047, 1729, 577, 1105], PRIME = 577;
  let guest = 0, base = 2, open = false; const out = new Set(), passed = new Set(), asked = new Set();
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  // all numbers are below 2048, so each product is exact
  function power(a, e, n) { let r = 1; for (a %= n; e; e = e >> 1) { if (e & 1) r = r * a % n; a = a * a % n; } return r; }
  function strip(n, a) { let d = n - 1; while (d % 2 === 0) d /= 2; const row = []; for (; d < n; d *= 2) row.push(power(a, d, n)); return row; }
  // which cell gives the visitor away; -1 if none does
  function fault(n, row) { const i = row.indexOf(1); if (i < 0) return row.length - 1; return i > 0 && row[i - 1] !== n - 1 ? i - 1 : -1; }
  const text = (x, y, s, c = INK, size = 17, a = 'middle', w = 400) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a, 'font-weight': w }, String(s));
  const rect = (x, y, w, h, fill, r = 0, stroke = INK) => el('rect', { x, y, width: w, height: h, rx: r, fill, stroke, 'stroke-width': 1.5 });
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Bốn vị khách trước ô cửa sổ và dải giấy của vị khách đang được hỏi.' : 'Four visitors at the window, and the strip of the visitor who is being asked.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const guests = GUESTS.map((n, i) => el('button', { type: 'button', onclick: () => { guest = i; show(); } }, String(n)));
  const bases = [2, 3, 5].map(a => el('button', { type: 'button', onclick: () => { base = a; show(); } }, vi ? `Cơ số ${a}` : `Base ${a}`));
  const fold = el('button', { type: 'button', onclick: () => { open = !open; show(); } });
  function show() {
    const n = GUESTS[guest], row = strip(n, base), bad = fault(n, row), last = row[row.length - 1], seen = open || last !== 1, kids = [];
    if (open) asked.add(`${n} ${base}`);
    if (seen && bad >= 0) out.add(n);
    if (open && bad < 0) passed.add(n);
    GUESTS.forEach((g, i) => {
      const x = 20 + 152 * i, gone = out.has(g);
      kids.push(rect(x, 20, 140, 84, gone ? '#f6dcc0' : passed.has(g) ? '#d5e4f3' : '#fff', 10, i === guest ? BLUE : '#b9b3a4'));
      if (i === guest) kids[kids.length - 1].setAttribute('stroke-width', 4);
      kids.push(text(x + 70, 58, g, INK, 26, 'middle', 700), text(x + 70, 88, gone ? (vi ? 'ra về' : 'out') : passed.has(g) ? (vi ? 'ở lại' : 'stays') : '?', INK, 17));
    });
    kids.push(text(20, 146, vi ? `Dải giấy của ${n}, cơ số ${base}` : `The strip of ${n}, base ${base}`, INK, 18, 'start', 700));
    const w = 84, x0 = 620 - w * row.length;
    row.forEach((r, i) => {
      const x = x0 + w * i, end = i === row.length - 1, shown = open || end, guilty = seen && i === bad, minus = open && r === n - 1;
      kids.push(rect(x, 170 + (!shown && i % 2 ? 6 : 0), w, 66, !shown ? SAND : guilty ? '#f3b36b' : minus ? '#a9c8e8' : '#fff'));
      kids.push(text(x + w / 2, 212, shown ? r : '?', shown ? INK : GREY, 24, 'middle', shown ? 700 : 400));
      if (minus) kids.push(text(x + w / 2, 258, 'n − 1', BLUE, 17));
      if (guilty) kids.push(text(x + w / 2, 258, end ? (vi ? 'khác 1' : 'not 1') : (vi ? 'khác n − 1' : 'not n − 1'), '#a8520a', 17));
    });
    kids.push(text(620, 292, vi ? 'mỗi số là bình phương của số bên trái' : 'each number is the square of the one on its left', GREY, 16, 'end'));
    kids.push(text(20, 332, vi ? `Đã mở ${asked.size} dải giấy` : `Strips unfolded: ${asked.size}`, INK, 17, 'start'));
    svg.replaceChildren(...kids);
    guests.forEach((b, i) => b.setAttribute('aria-pressed', String(i === guest)));
    bases.forEach((b, i) => b.setAttribute('aria-pressed', String([2, 3, 5][i] === base)));
    fold.textContent = open ? (vi ? 'Gấp dải giấy lại' : 'Fold the strip') : (vi ? 'Mở dải giấy ra' : 'Unfold the strip');
    let s;
    if (!seen) s = vi ? `Số cuối cùng của ${n} là 1. Khi còn gấp, dải giấy chỉ cho thấy thế thôi. Bạn đoán sao?` : `The last number of ${n} is 1. That is all a folded strip shows. What is your guess?`;
    else if (last !== 1) s = vi ? `Số cuối cùng của ${n} là ${last} chứ không phải 1. Vậy ${n} là hợp số.` : `The last number of ${n} is ${last} and not 1. So ${n} is composite.`;
    else if (bad >= 0) {
      const p = gcd(row[bad] - 1, n);
      s = vi ? `Ngay trước số 1 đầu tiên là ${row[bad]}, không phải ${n - 1}. Vậy ${n} là hợp số, và ${n} = ${p} · ${n / p}.` : `Before the first 1 stands ${row[bad]} and not ${n - 1}. So ${n} is composite, and ${n} = ${p} · ${n / p}.`;
    } else if (row[0] === 1) s = vi ? `Dải giấy của ${n} mở đầu ngay bằng 1. Không có gì để bắt lỗi, vị khách này ở lại.` : `The strip of ${n} begins with 1. There is nothing to blame, so this visitor stays.`;
    else s = vi ? `Ngay trước số 1 đầu tiên là ${n - 1}, tức là n − 1. Đâu vào đấy, vị khách này ở lại.` : `Before the first 1 stands ${n - 1}, and that is n − 1. All is in order, so this visitor stays.`;
    if (out.size === 3) s += vi ? ` Ba vị đã ra về. Vậy số nguyên tố là ${PRIME}.` : ` Three visitors are out. So the prime is ${PRIME}.`;
    say.textContent = s;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...guests), el('div', { class: 'row' }, ...bases), el('div', { class: 'row' }, fold)); show();
});
