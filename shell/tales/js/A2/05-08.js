// Two plays: silence five machines with as few factors as possible, and find pushes of Number Eight that come back.
Tales.start('fewest-factors', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d';
  const MACHINES = [[[1, 0, 1], [0, 1, 0], [0, 0, 2]], [[1, 1, 0], [0, 1, 0], [0, 0, 2]], [[1, 1, 1], [0, 1, 0], [0, 0, 1]], [[1, 1, 0], [0, 2, 1], [0, 0, 3]], [[2, 1, 0], [1, 2, 0], [0, 0, 3]]];
  let which = 0, fed = [];
  const mul = (a, b) => a.map(r => b[0].map((_, j) => r.reduce((s, u, k) => s + u * b[k][j], 0)));
  const less = (a, c) => a.map((r, i) => r.map((u, j) => u - (i === j ? c : 0)));
  const svg = el('svg', { viewBox: '0 0 640 270', role: 'img', 'aria-label': vi ? 'Bên trái là ma trận của máy. Bên phải là ma trận sau khi dùng các nhân tử đã chọn.' : 'On the left the plate of the machine. On the right the plate after the chosen factors.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18, fill = INK) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill }, s);
  function plate(x, rows, colour) {
    const kids = [];
    rows.forEach((r, i) => r.forEach((v, j) => kids.push(
      el('rect', { x: x + 62 * j, y: 56 + 54 * i, width: 56, height: 48, rx: 4, fill: colour, opacity: v ? 0.35 : 0.08 }),
      text(x + 62 * j + 28, 87 + 54 * i, num(v, 0)))));
    for (const [a, b] of [[x - 8, 8], [x + 188, -8]]) kids.push(el('path', { d: `M${a + b} 50 H${a} V218 H${a + b}`, fill: 'none', stroke: INK, 'stroke-width': 2 }));
    return kids;
  }
  const product = () => fed.reduce((p, c) => mul(p, less(MACHINES[which], c)), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  const words = () => fed.map(c => `(x − ${c})`).join(' ');
  function show() {
    const p = product(), left = p.flat().filter(Boolean).length;
    svg.replaceChildren(
      text(130, 32, (vi ? 'Máy ' : 'Machine ') + (which + 1)), ...plate(40, MACHINES[which], BLUE),
      Tales.arrow(250, 134, 372, 134, INK, 3), text(310, 120, fed.length ? (vi ? `${fed.length} nhân tử` : fed.length > 1 ? `${fed.length} factors` : '1 factor') : (vi ? 'chưa dùng gì' : 'nothing yet'), 16),
      text(490, 32, fed.length ? words() : 'I', fed.length > 4 ? 14 : 18), ...plate(400, p, left ? ORANGE : BLUE),
      text(490, 250, left ? (vi ? 'kêu ù ù' : 'hums') : (vi ? 'im lặng' : 'silence'), 18, left ? ORANGE : BLUE));
    let s = vi ? `Máy ${which + 1}. ` : `Machine ${which + 1}. `;
    if (!fed.length) s += vi ? 'Hãy chọn nhân tử đầu tiên.' : 'Choose the first factor.';
    else if (left) s += (vi ? `Sau ${words()} vẫn còn ${left} chỗ khác 0. ` : `After ${words()} there ${left > 1 ? `are still ${left} places` : 'is still 1 place'} that ${left > 1 ? 'are' : 'is'} not 0. `) + (fed.length > 5 ? (vi ? 'Nhiều nhân tử quá rồi. Hãy làm lại.' : 'These are many factors. Begin again.') : '');
    else s += vi ? `Im lặng sau ${fed.length} nhân tử: ${words()}. Bớt đi một nhân tử thì có còn im không?` : `Silence after ${fed.length} factors: ${words()}. Would it be silent with one factor fewer?`;
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const feed = c => () => { if (fed.length < 6) fed.push(c); show(); };
  box.append(svg, say,
    el('div', { class: 'row' }, ...[1, 2, 3].map(c => button(`x − ${c}`, vi ? `Dùng nhân tử x trừ ${c}` : `Feed the factor x minus ${c}`, feed(c)))),
    el('div', { class: 'row' },
      button(vi ? 'Bớt một' : 'Take one away', vi ? 'Bỏ nhân tử cuối cùng' : 'Take the last factor away', () => { fed.pop(); show(); }),
      button(vi ? 'Làm lại' : 'Begin again', vi ? 'Bỏ hết các nhân tử' : 'Take all factors away', () => { fed = []; show(); }),
      button(vi ? 'Máy khác' : 'Next machine', vi ? 'Chuyển sang máy tiếp theo' : 'Go to the next machine', () => { which = (which + 1) % 5; fed = []; show(); })));
  show();
});

Tales.start('number-eight', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', TINT = ['#2a6fbb', '#2a6fbb', '#2a6fbb', '#2a6fbb', '#d9730d', '#d9730d', '#5b8c5a', '#5b8c5a'];
  let push = [0, 0, 1, 0, 1, 0, 1, 0], rows = [push];
  const beat = d => [d[1], d[2], 0, 0, -d[5] || 0, d[4], -d[7] || 0, d[6] - d[7]];
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Tám mặt số của Số Tám. Mỗi hàng là số đọc sau một nhịp.' : 'The eight dials of Number Eight. Each row is the reading after one beat.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 16, at = 'middle') => el('text', { x, y, 'text-anchor': at, 'font-size': size, fill: INK }, s);
  const same = (a, b) => a.every((u, i) => u === b[i]);
  function show() {
    const kids = [text(104, 24, vi ? 'nhịp' : 'beat', 16, 'end')], from = Math.max(1, rows.length - 5);
    const row = (d, n, y) => {
      kids.push(text(104, y + 24, String(n), 18, 'end'));
      d.forEach((v, i) => kids.push(el('rect', { x: 122 + 62 * i, y, width: 56, height: 36, rx: 4, fill: TINT[i], opacity: v ? 0.38 : 0.08 }), text(150 + 62 * i, y + 24, num(v, 0), 18)));
    };
    for (let i = 0; i < 8; i++) kids.push(text(150 + 62 * i, 24, String(i + 1)));
    row(rows[0], 0, 34);
    kids.push(el('line', { x1: 60, x2: 612, y1: 79, y2: 79, stroke: INK, 'stroke-width': 1.5 }));
    for (let n = from; n < rows.length; n++) row(rows[n], n, 88 + 46 * (n - from));
    svg.replaceChildren(...kids);
    const n = rows.length - 1, now = rows[n], first = rows.findIndex((d, k) => k && same(d, push));
    let s = vi ? `Nhịp ${n}: ${now.map(v => num(v, 0)).join(', ')}. ` : `Beat ${n}: ${now.map(v => num(v, 0)).join(', ')}. `;
    if (!push.some(Boolean)) s += vi ? 'Mọi mặt số đều là 0. Hãy bấm vào một mặt số để đặt số 1.' : 'All dials show 0. Press a dial to put a 1 on it.';
    else if (first > 0) s += vi ? `Cú đẩy trở lại lần đầu sau ${first} nhịp.` : `The push was back for the first time after ${first} beats.`;
    else if (!now.some(Boolean)) s += vi ? `Im lặng. Cú đẩy này không trở lại nữa.` : 'Silence. This push does not come back.';
    else if (n > 12) s += vi ? 'Đã quá mười hai nhịp mà cú đẩy chưa trở lại. Hãy thử cú khác.' : 'More than twelve beats, and the push is not back. Try another one.';
    else s += n ? (vi ? 'Cú đẩy chưa trở lại.' : 'The push is not back yet.') : (vi ? 'Đoán trước đã, rồi cho máy chạy một nhịp.' : 'Guess first, and then give one beat.');
    say.textContent = s;
    dials.forEach((b, i) => { b.textContent = `${i + 1}: ${push[i]}`; b.setAttribute('aria-pressed', String(!!push[i])); });
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const dials = push.map((_, i) => button('', vi ? `Mặt số ${i + 1}: đổi giữa 0 và 1` : `Dial ${i + 1}: change between 0 and 1`, () => { push = push.map((v, k) => k === i ? 1 - v : v); rows = [push]; show(); }));
  box.append(svg, say,
    el('div', { class: 'row' },
      button(vi ? 'Một nhịp' : 'One beat', vi ? 'Cho máy chạy một nhịp' : 'Give one beat', () => { if (rows.length < 31) rows.push(beat(rows[rows.length - 1])); show(); }),
      button(vi ? 'Về cú đẩy' : 'Back to the push', vi ? 'Trở về cú đẩy ban đầu' : 'Go back to the push', () => { rows = [push]; show(); })),
    el('p', {}, vi ? 'Cú đẩy. Bấm vào một mặt số để đổi 0 thành 1, 1 thành 0:' : 'The push. Press a dial to change 0 into 1 or 1 into 0:'),
    el('div', { class: 'row' }, ...dials));
  show();
});
