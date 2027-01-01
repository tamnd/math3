Tales.start('one-knock', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2563a8', RED = '#c2410c', BRASS = '#e6cf9f', SAND = '#f4efe4';
  const PLATES = [[[2, 1, 0], [0, 2, 0], [0, 0, 3]], [[2, 1, 0], [0, 2, 0], [0, 0, 2]]];
  const NAMES = vi ? ['máy 2, 2, 3', 'máy 2, 2, 2'] : ['machine 2, 2, 3', 'machine 2, 2, 2'];
  let machine = 0, guess = 0; const knock = [1, 0, 0], seen = [{}, {}];
  const use = (m, v) => m.map(r => r.reduce((s, a, i) => s + a * v[i], 0));
  const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  const inLine = (a, b) => a[0] * b[1] === a[1] * b[0] && a[0] * b[2] === a[2] * b[0] && a[1] * b[2] === a[2] * b[1];
  const size = (a, b, c) => det(a, b, c) ? 3 : inLine(a, b) ? 1 : 2;
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Tấm biển của máy ở bên trái. Bên phải là ba mặt số lúc gõ và sau hai nhịp.' : 'The plate of the machine on the left. On the right the three dials at the knock and after two beats.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, c = INK, big = 16, bold = false) => el('text', { x, y, fill: c, 'font-size': big, 'text-anchor': 'middle', 'font-weight': bold ? 700 : 400 }, String(s));
  const cell = (x, y, w, h, fill) => el('rect', { x, y, width: w, height: h, rx: 7, fill, stroke: INK, 'stroke-width': 1.3 });
  const button = (words, act) => el('button', { type: 'button', onclick: () => { act(); draw(); } }, words);
  const machines = NAMES.map((s, k) => button(s, () => { machine = k; guess = 0; }));
  const dials = [0, 1, 2].map(k => button('', () => { knock[k] = 1 - knock[k]; guess = 0; }));
  const guesses = [1, 2, 3].map(n => button(vi ? `đoán ${n}` : `guess ${n}`, () => { if (knock.some(Boolean)) { guess = n; seen[machine][knock.join('')] = 1; } }));
  function draw() {
    const m = PLATES[machine], one = use(m, knock), two = use(m, one), kids = [], empty = !knock.some(Boolean), true_ = size(knock, one, two);
    kids.push(text(116, 34, vi ? 'tấm biển' : 'the plate', INK, 17, true));
    m.forEach((r, i) => r.forEach((a, j) => kids.push(cell(26 + 62 * j, 52 + 62 * i, 56, 56, BRASS), text(54 + 62 * j, 88 + 62 * i, a, INK, 23, a !== 0))));
    (vi ? ['cú gõ', 'sau 1 nhịp', 'sau 2 nhịp'] : ['the knock', 'after 1 beat', 'after 2 beats']).forEach((s, j) => {
      const x = 330 + 112 * j, v = [knock, one, two][j], open = j === 0 || guess;
      kids.push(text(x, 34, s, j ? BLUE : RED, 16, true));
      v.forEach((a, i) => kids.push(cell(x - 38, 52 + 62 * i, 76, 56, open ? '#fff' : SAND), text(x, 88 + 62 * i, open ? a : '?', j ? BLUE : RED, 23, true)));
    });
    [1, 2, 3].forEach(i => kids.push(text(250, 26 + 62 * i, (vi ? 'mặt số ' : 'dial ') + i, INK, 15)));
    if (guess) kids.push(text(380, 272, (vi ? 'căn phòng có số chiều ' : 'dimensions of the room: ') + true_, INK, 20, true));
    svg.replaceChildren(...kids);
    machines.forEach((b, k) => b.setAttribute('aria-pressed', String(k === machine)));
    dials.forEach((b, k) => { b.textContent = (vi ? 'mặt số ' : 'dial ') + (k + 1) + ': ' + knock[k]; b.setAttribute('aria-pressed', String(knock[k] === 1)); });
    guesses.forEach((b, k) => { b.setAttribute('aria-pressed', String(k + 1 === guess)); b.disabled = empty; });
    const at = `(${knock.join(', ')})`, n = Object.keys(seen[machine]).length, all = n === 7;
    if (empty) say.textContent = vi ? 'Cả ba mặt số đều là 0, tức là chưa ai gõ. Hãy bật ít nhất một mặt số.' : 'All three dials are 0, so nobody has knocked. Set at least one of them to 1.';
    else if (!guess) say.textContent = vi ? `Cú gõ ${at} vào ${NAMES[machine]}. Căn phòng của cú gõ này có mấy chiều? Hãy đoán 1, 2 hoặc 3.` : `The knock ${at} on ${NAMES[machine]}. How many dimensions will its room have? Guess 1, 2 or 3.`;
    else {
      const hit = guess === true_, woke = true_ === 3;
      say.textContent = (vi ? `${hit ? 'Đúng' : 'Chưa đúng'}: số chiều là ${true_}. Các mũi tên là ${at}, (${one.join(', ')}), (${two.join(', ')}). ${woke ? 'Cả máy đã thức.' : 'Máy chưa thức hẳn.'} `
        : `${hit ? 'Right' : 'Not quite'}: it has ${true_}. The arrows are ${at}, (${one.join(', ')}), (${two.join(', ')}). ${woke ? 'The whole machine is awake.' : 'Part of the machine is still asleep.'} `)
        + (!all ? (vi ? `Với máy này bạn đã thử ${n} trong 7 cú gõ.` : `You have tried ${n} of the 7 knocks on this machine.`)
          : machine ? (vi ? 'Đủ 7 cú gõ rồi, và không cú nào đánh thức được máy này.' : 'These were all 7 knocks, and none of them wakes this machine.')
            : (vi ? 'Đủ 7 cú gõ rồi. Hai cú đánh thức được máy, và một trong hai chẳng cần đến mặt số 1.' : 'These were all 7 knocks. Two of them wake the machine, and one of the two does not need dial 1.'));
    }
  }
  box.append(svg, say, el('div', { class: 'row' }, ...machines), el('div', { class: 'row' }, ...dials), el('div', { class: 'row' }, ...guesses)); draw();
});
