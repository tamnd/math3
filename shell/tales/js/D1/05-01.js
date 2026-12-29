Tales.start('one-slip', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  // the seven parts of the three rings and the ground outside: in how many rings a letter lies there, and where its number stands
  const PARTS = [[0, 48, 60], [1, 132, 86], [1, 286, 86], [1, 209, 226], [2, 209, 62], [2, 156, 152], [2, 262, 152], [3, 209, 128]];
  const RINGS = [[168, 98], [250, 98], [209, 168]], PAIRS = [0, 0, 1, 3], ALL = [0, 0, 0, 1];
  const ROUNDS = [
    { want: [0, 1, 1, 1], best: [1, -1, 1], task: vi ? 'Lá nào nằm trong ít nhất một vòng thì phải có đúng một mẩu giấy. Lá nằm ngoài không có mẩu nào.' : 'Each letter that lies in at least one ring must have exactly one slip. A letter outside has none.' },
    { want: [0, 0, 1, 1], best: [0, 1, -2], task: vi ? 'Bây giờ chỉ những lá hư ít nhất hai chỗ mới có đúng một mẩu. Các lá khác không có.' : 'Now only the letters with at least two damages get exactly one slip. All the others have none.' },
    { want: [0, 1, 0, 0], best: [1, -2, 3], task: vi ? 'Cuối cùng, chỉ những lá hư đúng một chỗ mới có đúng một mẩu. Các lá khác không có.' : 'At last, only the letters with exactly one damage get exactly one slip. All the others have none.' }];
  let turn = 0, k = [0, 0, 0], done = false;
  const slips = m => m * k[0] + PAIRS[m] * k[1] + ALL[m] * k[2];
  const svg = el('svg', { viewBox: '0 0 418 260', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const sign = n => n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0';
  function draw() {
    const { want } = ROUNDS[turn];
    svg.replaceChildren(el('rect', { width: 418, height: 260, fill: '#c9a473' }));
    for (const [x, y] of RINGS) svg.append(el('circle', { cx: x, cy: y, r: 78, fill: '#fffdf7', 'fill-opacity': .22, stroke: '#7a5a34', 'stroke-width': 5 }));
    for (const [m, x, y] of PARTS) {
      const n = slips(m), good = n === want[m];
      svg.append(el('circle', { cx: x, cy: y - 8, r: 17, fill: good ? '#cfe6d2' : '#fffdf7', stroke: good ? '#4d7c5a' : '#c2410c', 'stroke-width': 2 }),
        el('text', { x, y, 'font-size': 22, 'text-anchor': 'middle', fill: '#3b3a36' }, n < 0 ? `−${-n}` : String(n)));
    }
    const parts = [1, 2, 3].map(m => slips(m));
    svg.setAttribute('aria-label', vi ? `Số mẩu giấy: lá ở một vòng có ${parts[0]}, ở hai vòng có ${parts[1]}, ở cả ba vòng có ${parts[2]}` : `Slips: a letter in one ring has ${parts[0]}, in two rings ${parts[1]}, in all three rings ${parts[2]}`);
    marks.forEach((s, i) => { s.textContent = sign(k[i]); });
    next.style.display = done && turn < ROUNDS.length - 1 ? '' : 'none';
  }
  function change(i, d) {
    if (done || Math.abs(k[i] + d) > 5) return;
    k[i] += d;
    const { want } = ROUNDS[turn], bad = [1, 2, 3].filter(m => slips(m) !== want[m]);
    if (!bad.length) {
      done = true;
      say.textContent = (vi ? `Đúng rồi: mỗi vòng ${sign(k[0])}, mỗi cặp vòng ${sign(k[1])}, cả ba vòng ${sign(k[2])}. ` : `That is right: ${sign(k[0])} for each ring, ${sign(k[1])} for each pair, ${sign(k[2])} for all three. `) + (turn === 0 ? (vi ? 'Đó là quy tắc của Oliver.' : 'That is Oliver’s rule.') : turn === 2 ? (vi ? 'Thế là xong cả ba vòng chơi.' : 'These were all three rounds.') : '');
    } else {
      const m = bad[0], n = slips(m);
      say.textContent = vi ? `Lá nằm trong ${['', 'một', 'hai', 'ba'][m]} vòng đang có ${n < 0 ? `−${-n}` : n} mẩu, mà phải là ${want[m]}.` : `A letter in ${['', 'one ring', 'two rings', 'three rings'][m]} has ${n < 0 ? `−${-n}` : n}, and it must be ${want[m]}.`;
    }
    draw();
  }
  const NAMES = vi ? ['mỗi vòng', 'mỗi cặp vòng', 'cả ba vòng'] : ['each ring', 'each pair of rings', 'all three rings'], marks = [];
  const rows = NAMES.map((name, i) => {
    const mark = el('strong', { style: 'display:inline-block;min-width:2.2em;text-align:center' }, '0'); marks.push(mark);
    const b = (d, t) => el('button', { type: 'button', 'aria-label': d > 0 ? (vi ? `Ghim thêm một mẩu cho ${name}` : `Give one slip for ${name}`) : (vi ? `Gỡ một mẩu cho ${name}` : `Take one slip for ${name}`), onclick: () => change(i, d) }, t);
    return el('div', { class: 'row' }, b(-1, '−1'), mark, b(1, '+1'), el('span', {}, name));
  });
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const start = () => { k = [0, 0, 0]; done = false; draw(); say.textContent = ROUNDS[turn].task; };
  const next = button(vi ? 'Vòng chơi tiếp theo' : 'The next round', () => { turn += 1; start(); });
  box.append(svg, say, ...rows, el('div', { class: 'row' }, next, button(vi ? 'Làm lại từ đầu' : 'Start again', () => { turn = 0; start(); })));
  start();
});
