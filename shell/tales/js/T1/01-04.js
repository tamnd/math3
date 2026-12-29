Tales.start('crank-clock', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 360, H = 274;
  const jobs = [
    { m: [3, 4], r: [2, 3], from: 4, name: vi ? 'Hai quả chuông' : 'Two bells' },
    { m: [4, 6], r: [0, 1], from: 0, name: vi ? 'Đồng hồ của giáo sư' : "The professor's watch" },
    { m: [5, 7], r: [3, 6], from: 0 }, { m: [6, 9], r: [2, 5], from: 0 }, { m: [6, 9], r: [1, 5], from: 0, name: vi ? 'Lại 6, 9' : 'Again 6, 9' }, { m: [3, 5, 7], r: [2, 3, 2], from: 0 }];
  const gcd = (x, y) => y ? gcd(y, x % y) : x, lcm = (x, y) => x / gcd(x, y) * y;
  let j = 0, d = 0, turns = 0, won = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Những mặt số nhỏ ở trên, mặt số lớn ở dưới' : 'Small dials above, and a large dial below' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const btn = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const modes = jobs.map((q, i) => btn(q.name || (vi ? 'Mặt số ' : 'Dials ') + q.m.join(', '), () => { j = i; reset(); }));
  const right = () => jobs[j].m.map((m, i) => d % m === jobs[j].r[i]);
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (vi ? ' và ' : ' and ') + a.at(-1);
  function reset() {
    const { m, r, from } = jobs[j]; d = from; turns = 0; won = false; modes.forEach((q, i) => q.setAttribute('aria-pressed', i === j));
    const steps = [1, ...m, ...(m.length === 3 ? [m[0] * m[1]] : [])];
    rows.replaceChildren(el('div', { class: 'row' }, ...steps.map(s => btn(vi ? `+${s} ngày` : s === 1 ? '+1 day' : `+${s} days`, () => turn(s)))), el('div', { class: 'row' }, btn(vi ? 'Không bao giờ được' : 'It will never happen', never), btn(vi ? 'Làm lại' : 'Start again', reset)));
    draw(); say.textContent = vi ? `Các kim nhỏ phải chỉ vào ${list(r)}, là những dấu đỏ. Hãy quay.` : `The small hands must stand on ${list(r)}, the red marks. Turn the crank.`;
  }
  function turn(s) {
    const { m } = jobs[j], L = m.reduce(lcm), old = d; d = (d + s) % L; turns++; draw();
    const ok = right(), stay = m.filter(x => s % x === 0), wrap = old + s >= L;
    if (ok.every(Boolean)) { won = true; say.textContent = vi ? `Được rồi! Các kim nhỏ đều đúng ở ngày ${d}, sau ${turns} lần quay. Lần sau là ${L} ngày nữa.` : `There it is! All the small hands are right on day ${d}, after ${turns} ${turns === 1 ? 'turn' : 'turns'}. The next time is ${L} days later.`; return; }
    say.textContent = (stay.length ? (vi ? `Quay ${s} ngày: kim của mặt ${list(stay)} chỗ về đúng chỗ cũ. ` : `${s} days: the hand on the dial with ${list(stay)} places is back where it was. `) : '')
      + (vi ? `Ngày ${d}: các kim chỉ ${list(m.map(x => d % x))}.` : `Day ${d}: the hands are on ${list(m.map(x => d % x))}.`)
      + (wrap ? (vi ? ' Kim lớn đã đi trọn một vòng, từ đây mọi thứ lặp lại.' : ' The large hand has been round once, and from here all repeats.') : '');
  }
  function never() {
    const { m, r } = jobs[j], g = gcd(m[0], m[1]);
    if (m.length > 2 || (r[0] - r[1]) % g === 0) {
      say.textContent = g === 1 ? (vi ? `Có đấy. Các số ${list(m)} không có ước chung nào ngoài 1 với nhau, nên bộ kim nào cũng có lúc hiện ra.` : `It does happen. The numbers ${list(m)} share no factor but 1, so each position of the hands comes some time.`)
        : (vi ? `Có đấy. ${m[0]} và ${m[1]} có ước chung ${g}, nhưng ${r[0]} và ${r[1]} chia cho ${g} thì còn dư như nhau, nên chúng không cãi nhau.` : `It does happen. ${m[0]} and ${m[1]} share the ${g}, but ${r[0]} and ${r[1]} leave the same when you take away ${g === 2 ? 'twos' : 'threes'}. So they do not quarrel.`);
    } else say.textContent = vi ? `Đúng thế. ${m[0]} và ${m[1]} có ước chung ${g}. Chia cho ${g} thì hai kim luôn còn dư như nhau, mà ${r[0]} và ${r[1]} thì khác nhau: ${r[0] % g} và ${r[1] % g}.` : `You are right. ${m[0]} and ${m[1]} share the ${g}. Without the ${g === 2 ? 'twos' : 'threes'}, both hands always leave the same. But ${r[0]} leaves ${r[0] % g}, and ${r[1]} leaves ${r[1] % g}.`;
  }
  function draw() {
    const { m, r } = jobs[j], L = m.reduce(lcm), ok = right(), kids = [el('rect', { x: 4, y: 4, width: 352, height: 266, rx: 10, fill: '#8a6440', stroke: '#3b3a36', 'stroke-width': 2 })];
    const t = (x, y, s, size, c, w) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c, 'font-weight': w || 400 }, String(s));
    const dial = (cx, cy, R, n, at, mark, good) => {
      kids.push(el('circle', { cx, cy, r: R, fill: good ? '#e3f0dd' : '#fffdf7', stroke: good ? '#2f6b3a' : '#3b3a36', 'stroke-width': good ? 4 : 2.4 }));
      const every = n <= 18 ? 1 : n <= 35 ? 5 : 15;
      for (let i = 0; i < n; i++) {
        const a = 2 * Math.PI * i / n, s = Math.sin(a), c = -Math.cos(a), x = cx + R * .76 * s, y = cy + R * .76 * c, size = n > 12 ? 12 : Math.min(17, R * .32);
        if (i === mark) kids.push(el('circle', { cx: x, cy: y, r: size * .72, fill: '#f2b8a0', stroke: '#c2410c', 'stroke-width': 1.8 }));
        if (i % every === 0) kids.push(t(x, y + size * .34, i, size, i === mark ? '#c2410c' : '#3b3a36', i === mark || i === at ? 700 : 400));
        else if (n <= 35 || i % 5 === 0) kids.push(el('line', { x1: cx + R * .84 * s, y1: cy + R * .84 * c, x2: cx + R * .93 * s, y2: cy + R * .93 * c, stroke: '#8b8472', 'stroke-width': 1.2 }));
      }
      const a = 2 * Math.PI * at / n, s = Math.sin(a), c = -Math.cos(a), q = R * .5;
      kids.push(el('line', { x1: cx, y1: cy, x2: cx + q * s, y2: cy + q * c, stroke: '#1d4ed8', 'stroke-width': 4, 'stroke-linecap': 'round' }), el('circle', { cx, cy, r: 4, fill: '#3b3a36' }));
    };
    const R = m.length === 3 ? 50 : 56;
    m.forEach((x, i) => dial(m.length === 3 ? 65 + 115 * i : 98 + 164 * i, 70, R, x, d % x, r[i], ok[i]));
    dial(180, 192, 68, L, d, -1, false);
    kids.push(el('rect', { x: 266, y: 212, width: 74, height: 38, rx: 6, fill: '#fffdf7', stroke: '#3b3a36' }), t(303, 239, d, 24, won && ok.every(Boolean) ? '#2f6b3a' : '#1d4ed8', 700));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, ...modes)); reset();
});
