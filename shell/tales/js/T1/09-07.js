Tales.start('string-and-frame', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', BLUE = '#2f6db5', PALE = '#eae4d4';
  const SLOPES = [[1, 2], [1, 3], [2, 3], [1, 5], [1, 4], [3, 5], [3, 4], [1, 7]], ANSWER = 4;
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  // the string from (-1, 0) with the slope n/m gives the legs m*m - n*n (to the right) and 2mn (up)
  function frame([n, m]) { const a = m * m - n * n, b = 2 * m * n, c = m * m + n * n, d = gcd(gcd(a, b), c); return [a / d, b / d, c / d]; }
  const key = f => [...f].sort((a, b) => a - b).join(', ');
  let guess = 0, now = -1; const pulled = [];
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Đường tròn bán kính 1 với một sợi dây kéo từ cái đinh ở đầu bên trái. Bên phải là danh sách các khung đã tìm được.' : 'A circle of radius 1 with a string from the nail at its left end. On the right is the list of the frames found so far.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), R = 145, X = x => 185 + R * x, Y = y => 176 - R * y;
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  const text = (x, y, s, c = INK, size = 16, a = 'start', b = 'normal') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a, 'font-weight': b }, s);
  const dot = (x, y, c) => el('circle', { cx: X(x), cy: Y(y), r: 7, fill: c, stroke: '#fff', 'stroke-width': 1.5 });
  const guesses = [2, 4, 6, 8].map(g => el('button', { type: 'button', 'aria-label': vi ? `Tôi đoán ${g} khung` : `My guess: ${g} frames`, onclick: () => { guess = g; draw(); } }, String(g)));
  const strings = SLOPES.map(([n, m], i) => el('button', { type: 'button', 'aria-label': vi ? `Dây có độ dốc ${n}/${m}` : `String with the slope ${n}/${m}`, onclick: () => { now = i; if (!pulled.includes(i)) pulled.push(i); draw(); } }, `${n}/${m}`));
  const again = el('button', { type: 'button', onclick: () => { guess = 0; now = -1; pulled.length = 0; draw(); } }, vi ? 'Chơi lại' : 'Start again');
  function draw() {
    const kids = [line(X(-1.12), Y(0), X(1.12), Y(0), PALE, 2), line(X(0), Y(-1.12), X(0), Y(1.12), PALE, 2), el('circle', { cx: X(0), cy: Y(0), r: R, fill: 'none', stroke: INK, 'stroke-width': 2.5 })];
    const list = new Map();
    pulled.forEach(i => { const k = key(frame(SLOPES[i])); list.set(k, [...(list.get(k) || []), SLOPES[i].join('/')]); });
    if (now >= 0) {
      const [a, b, c] = frame(SLOPES[now]), x = a / c, y = b / c;
      kids.push(el('polygon', { points: `${X(0)},${Y(0)} ${X(x)},${Y(0)} ${X(x)},${Y(y)}`, fill: BLUE, 'fill-opacity': 0.18, stroke: BLUE, 'stroke-width': 2.5 }), line(X(-1), Y(0), X(x), Y(y), RED, 3), dot(x, y, RED));
      kids.push(text(X(x / 2), Y(0) + 22, String(a), BLUE, 18, 'middle', 'bold'), text(X(x) + (x > 0.7 ? -9 : 9), Y(y / 2) + 6, String(b), BLUE, 18, x > 0.7 ? 'end' : 'start', 'bold'));
    }
    kids.push(dot(-1, 0, INK), text(X(-1) + 12, Y(0) + 22, vi ? 'đinh' : 'nail', INK, 15));
    kids.push(text(385, 40, vi ? 'Các khung đã có' : 'Frames so far', INK, 18, 'start', 'bold'));
    if (!list.size) kids.push(text(385, 74, vi ? 'chưa có khung nào' : 'none yet'));
    [...list].forEach(([k, from], i) => kids.push(text(385, 76 + 58 * i, k, BLUE, 19, 'start', 'bold'), text(385, 98 + 58 * i, (vi ? 'từ độ dốc ' : 'from slope ') + from.join(vi ? ' và ' : ' and '), INK, 16)));
    svg.replaceChildren(...kids);
    guesses.forEach((b, i) => { b.setAttribute('aria-pressed', String(guess === 2 * i + 2)); b.disabled = pulled.length > 0; });
    strings.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === now)); b.disabled = !guess; });
    if (!guess) { say.textContent = vi ? 'Tám sợi dây sẽ cho bao nhiêu khung khác nhau? Hãy chọn số bạn đoán.' : 'How many different frames will the eight strings give? Choose your guess.'; return; }
    if (now < 0) { say.textContent = vi ? `Bạn đoán ${guess} khung. Bây giờ hãy kéo một sợi dây.` : `Your guess is ${guess}. Now pull a string.`; return; }
    const f = frame(SLOPES[now]), s = SLOPES[now].join('/'), same = list.get(key(f)).filter(t => t !== s);
    let words = vi ? `Độ dốc ${s}: đinh ở (${f[0]}/${f[2]}; ${f[1]}/${f[2]}), khung ${key(f)}.` : `Slope ${s}: the nail is at (${f[0]}/${f[2]}, ${f[1]}/${f[2]}), the frame is ${key(f)}.`;
    if (same.length) words += vi ? ` Độ dốc ${same[0]} cũng cho đúng khung này, chỉ nằm trên cạnh kia.` : ` Slope ${same[0]} gives the same frame, lying on its other leg.`;
    if (pulled.length === SLOPES.length) words += vi ? ` Tám sợi dây, ${list.size} khung. ${guess === ANSWER ? 'Bạn đoán đúng.' : `Bạn đoán ${guess}.`} Hãy nhìn các cặp độ dốc: có thấy quy tắc nào không?` : ` Eight strings, ${list.size} frames. ${guess === ANSWER ? 'You guessed right.' : `Your guess was ${guess}.`} Look at the pairs of slopes: do you see a rule?`;
    else words += vi ? ` Đã kéo ${pulled.length} trên 8 sợi.` : ` ${pulled.length} of 8 strings pulled.`;
    say.textContent = words;
  }
  const row = (words, ...b) => el('div', { class: 'row' }, el('span', {}, words), ...b);
  box.append(svg, say, row(vi ? 'Tôi đoán:' : 'My guess:', ...guesses), row(vi ? 'Độ dốc:' : 'Slope:', ...strings), row('', again)); draw();
});
