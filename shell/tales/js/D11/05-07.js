// The first experiment: a button walks round seven places, and it must never stop on a place for the second time. The reader writes the row.
Tales.start('round-plate', (box, lang) => {
  const { el, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', RED = '#c2410c', FREE = '#fffdf7', DONE = '#cfe0f2', N = 7;
  let row = []; const lastTried = new Set();
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Một cái đĩa có bảy chỗ đánh số từ 0 đến 6, một chiếc cúc áo đi quanh, và dãy số đã viết.' : 'A plate with seven places from 0 to 6, a button that walks round it, and the row of numbers.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const at = (k, r = 118) => [168 + r * Math.sin(2 * Math.PI * k / N), 165 - r * Math.cos(2 * Math.PI * k / N)];
  const text = (x, y, s, size = 18, c = INK) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': 'middle' }, s);
  const stops = () => row.reduce((a, x) => [...a, (a[a.length - 1] + x) % N], [0]);
  const failed = s => s.indexOf(s[s.length - 1]) < s.length - 1;
  const steps = [1, 2, 3, 4, 5, 6].map(x => el('button', { type: 'button', 'aria-label': vi ? `Viết số ${x} và đi ${x} chỗ` : `Write ${x} and walk ${x} places`, onclick: () => { row.push(x); show(); } }, String(x)));
  const back = el('button', { type: 'button', onclick: () => { row.pop(); show(); } }, vi ? 'Bỏ số cuối' : 'Take the last one back');
  const fresh = el('button', { type: 'button', onclick: () => { row = []; lastTried.clear(); show(); } }, vi ? 'Làm lại từ đầu' : 'Begin again');
  function words(s, bad) {
    const here = s[s.length - 1], n = row.length;
    if (!n) return vi ? 'Cúc áo đứng ở chỗ 0. Bạn đoán xong chưa? Hãy chọn số đầu tiên.' : 'The button stands on 0. Have you made your two guesses? Then choose the first number.';
    if (bad) {
      const from = s.indexOf(here), part = row.slice(from), sum = part.reduce((a, b) => a + b, 0), list = part.join(' + ');
      const one = vi ? `Cúc áo lại đứng ở chỗ ${here}. Các số ở giữa hai lần: ${list} = ${sum}. ` : `The button stands on ${here} for the second time. The numbers between the two times: ${list} = ${sum}. `;
      const two = n === N ? (vi ? `Với sáu số đầu này, bạn đã thử ${lastTried.size} trong 6 số có thể đứng ở vị trí thứ bảy.` : `With these first six numbers you have tried ${lastTried.size} of the 6 numbers that can come as the seventh.`) : (vi ? 'Hãy bỏ số cuối và thử số khác.' : 'Take the last number back and try another one.');
      return one + two;
    }
    if (n === N - 1) return vi ? 'Sáu số, và chưa chỗ nào bị đứng hai lần. Phần đầu xong rồi. Bây giờ viết số thứ bảy.' : 'Six numbers, and no place twice. The first part is done. Now write a seventh number.';
    return vi ? `Cúc áo đứng ở chỗ ${here}. Dãy đã có ${n} số.` : `The button stands on ${here}. The row has ${n} ${n === 1 ? 'number' : 'numbers'}.`;
  }
  function show() {
    const s = stops(), bad = failed(s), here = s[s.length - 1], kids = [];
    if (row.length < N - 1) lastTried.clear();
    if (row.length === N) lastTried.add(row[N - 1]);
    kids.push(el('circle', { cx: 168, cy: 165, r: 118, fill: 'none', stroke: '#d8cfb8', 'stroke-width': 10 }));
    for (let k = 1; k < s.length; k++) {
      const [a, b] = at(s[k - 1]), [c, d] = at(s[k]), L = Math.hypot(c - a, d - b), cut = 25 / L, last = k === s.length - 1;
      kids.push(arrow(a + (c - a) * cut, b + (d - b) * cut, c - (c - a) * cut, d - (d - b) * cut, last ? (bad ? RED : BLUE) : '#9a9488', last ? 4 : 2));
    }
    for (let k = 0; k < N; k++) {
      const [x, y] = at(k), been = s.includes(k), now = k === here;
      kids.push(el('circle', { cx: x, cy: y, r: 22, fill: been ? DONE : FREE, stroke: now ? (bad ? RED : BLUE) : INK, 'stroke-width': now ? 5 : 1.5 }), text(x, y + 7, String(k), 20));
    }
    kids.push(text(480, 62, vi ? 'dãy số của bạn' : 'your row of numbers'));
    for (let k = 0; k < N; k++) {
      const x = 340 + 41 * k, part = bad && k >= s.indexOf(here) && k < row.length;
      kids.push(el('rect', { x, y: 84, width: 36, height: 44, rx: 4, fill: part ? '#f8d9c4' : FREE, stroke: part ? RED : INK, 'stroke-width': part ? 3 : 1.5, 'stroke-dasharray': k < row.length ? 'none' : '4 4' }));
      if (k < row.length) kids.push(text(x + 18, 114, String(row[k]), 22));
    }
    const left = N - new Set(s).size;
    kids.push(text(480, 180, vi ? `chỗ còn trống: ${left}` : `free places: ${left}`), text(480, 214, bad ? (vi ? 'đứng hai lần' : 'twice on one place') : '', 20, RED));
    svg.replaceChildren(...kids);
    steps.forEach(b => { b.disabled = bad; b.style.opacity = bad ? .4 : 1; }); back.disabled = !row.length;
    say.textContent = words(s, bad);
  }
  box.append(svg, say, el('div', { class: 'row' }, ...steps), el('div', { class: 'row' }, back, fresh)); show();
});
