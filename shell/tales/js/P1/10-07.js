// One play: a fair coin, a strip that becomes narrow, and a cheat who may stop when he likes.
Tales.start('patient-cheat', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', RED = '#c2410c', GREY = '#8a8a8a';
  const TIPS = 100, X = m => 66 + 5.4 * m, Y = q => 20 + 312.5 * (0.9 - Math.max(0.1, Math.min(0.9, q)));
  let heads = [], guess = 5, sent = '';
  const tip = () => { let k = 0; for (let j = 0; j < 10; j++) if (Math.random() < 0.5) k++; return k; };
  // the share is more than two usual strays away from one half
  const crooked = (k, n) => (2 * k - n) ** 2 > 4 * n;
  const now = () => { const m = heads.length, k = m ? heads[m - 1] : 0; return { m, k, n: 10 * m, out: m > 0 && crooked(k, 10 * m) }; };
  const throwOnce = () => { const { m, k } = now(); if (m < TIPS) heads.push(k + tip()); };
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Tỉ lệ ngửa sau mỗi lượt đổ mười đồng xu. Dải màu quanh một phần hai hẹp dần.' : 'The share of heads after each tip of ten coins. The strip around one half becomes narrow.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), told = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at = 'middle') => el('text', { x, y, 'text-anchor': at, 'font-size': 16, fill: INK }, s);
  function draw() {
    const up = [], low = [], kids = [];
    for (let m = 1; m <= TIPS; m++) { const w = 1 / Math.sqrt(10 * m); up.push(`${X(m)},${Y(0.5 + w)}`); low.unshift(`${X(m)},${Y(0.5 - w)}`); }
    kids.push(el('polygon', { points: [...up, ...low].join(' '), fill: BLUE, opacity: 0.16 }));
    for (const q of [0.1, 0.3, 0.5, 0.7, 0.9]) kids.push(el('line', { x1: X(0), x2: X(TIPS), y1: Y(q), y2: Y(q), stroke: q === 0.5 ? INK : '#dddddd', 'stroke-width': 1.3 }), text(X(0) - 8, Y(q) + 5, num(q, 1), 'end'));
    for (const m of [1, 25, 50, 75, 100]) kids.push(el('line', { x1: X(m), x2: X(m), y1: 270, y2: 276, stroke: GREY, 'stroke-width': 1.3 }), text(X(m), 294, String(m)));
    kids.push(text(X(50), 320, vi ? 'số lượt, mỗi lượt mười đồng xu' : 'tips of ten coins'));
    if (heads.length) {
      const pts = heads.map((k, i) => [X(i + 1), Y(k / (10 * i + 10))]), last = pts[pts.length - 1];
      kids.push(el('polyline', { points: pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: INK, 'stroke-width': 2.4 }));
      kids.push(el('circle', { cx: last[0], cy: last[1], r: 6, fill: now().out ? RED : INK }));
    }
    svg.replaceChildren(...kids);
  }
  function tell() {
    const { m, k, n, out } = now();
    if (!m) { say.textContent = vi ? 'Đồng xu này cân đối. Hãy làm cho nó trông như bị lệch: dừng lại khi tỉ lệ ra ngoài dải.' : 'This coin is fair. Make it look crooked: stop when the share is outside the strip.'; return; }
    let s = vi ? `Lượt ${m}: ${k} lần ngửa trong ${n} lần tung, tỉ lệ ${num(k / n, 3)}. Dải đi từ ${num(0.5 - 1 / Math.sqrt(n), 3)} đến ${num(0.5 + 1 / Math.sqrt(n), 3)}. ` : `Tip ${m}: ${k} heads in ${n} throws, share ${num(k / n, 3)}. The strip goes from ${num(0.5 - 1 / Math.sqrt(n), 3)} to ${num(0.5 + 1 / Math.sqrt(n), 3)}. `;
    if (out) s += vi ? 'Ở ngoài! Dừng ở đây thì ai cũng tin là đồng xu bị lệch, mà nó vẫn cân đối.' : 'Outside! Stop here, and everybody will believe that the coin is crooked. It is still fair.';
    else if (m === TIPS) s += vi ? 'Hết một trăm lượt mà lúc cuối tỉ lệ vẫn ở trong dải.' : 'That was the last tip, and the share is inside.';
    else s += vi ? 'Vẫn ở trong dải.' : 'It is inside.';
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const one = () => { throwOnce(); show(); };
  const wait = () => { do throwOnce(); while (!now().out && now().m < TIPS); show(); };
  const fresh = () => { heads = []; show(); };
  function send() {
    let patient = 0, honest = 0;
    for (let c = 0; c < 100; c++) {
      let k = 0, seen = false;
      for (let m = 1; m <= TIPS; m++) { k += tip(); if (crooked(k, 10 * m)) seen = true; }
      if (seen) patient++;
      if (crooked(k, 10 * TIPS)) honest++;
    }
    sent = vi ? `Bạn đoán ${guess}. Trong 100 người kiên nhẫn, có ${patient} người có dịp để dừng. Nếu chỉ nhìn một lần sau lượt cuối thì con số ấy là ${honest}.` : `Your guess was ${guess}. Of 100 patient cheats, ${patient} found a tip at which they could stop. If they had looked only once, after the last tip, it would have been ${honest}.`;
    told.textContent = sent;
  }
  const out = el('span', {}, String(guess));
  const slider = el('input', { type: 'range', name: 'guess', min: 0, max: 100, step: 1, value: guess, 'aria-label': vi ? 'Số bạn đoán: bao nhiêu trong 100 người thành công' : 'Your guess: how many of 100 cheats succeed', oninput: e => { guess = Math.round(+e.target.value); out.textContent = String(guess); told.textContent = ''; } });
  box.append(svg, say,
    el('div', { class: 'row' },
      button(vi ? 'Một lượt' : 'One tip', vi ? 'Đổ mười đồng xu một lượt' : 'Tip ten coins once', one),
      button(vi ? 'Chờ tới khi ra ngoài' : 'Wait until it is outside', vi ? 'Đổ tiếp cho tới khi tỉ lệ ra ngoài dải hoặc hết một trăm lượt' : 'Go on until the share is outside the strip or one hundred tips are over', wait),
      button(vi ? 'Đếm lại từ đầu' : 'New count', vi ? 'Bỏ hết và đếm lại từ đầu' : 'Forget everything and begin a new count', fresh)),
    el('p', {}, vi ? 'Bây giờ hãy đoán: trong 100 người kiên nhẫn như thế, bao nhiêu người thành công?' : 'Now guess: of 100 such patient cheats, how many succeed?'),
    el('div', { class: 'row' }, el('label', {}, (vi ? 'Tôi đoán ' : 'My guess ') + '', slider, ' ', out), button(vi ? 'Gọi 100 người' : 'Send 100 cheats', vi ? 'Cho một trăm người kiên nhẫn cùng đếm' : 'Let one hundred patient cheats count', send)),
    told);
  show();
});
