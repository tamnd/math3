Tales.start('three-doors', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', primes = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
  const doors = [
    { name: vi ? 'gác chuông' : 'the loft', rule: 'n·n + 1', f: n => n * n + 1, ok: p => p % 4 === 1, by: 4 },
    { name: vi ? 'hầm lê' : 'the pear cellar', rule: 'n·n − 2', f: n => n * n - 2, ok: p => p % 8 === 1 || p % 8 === 7, by: 8 },
    { name: vi ? 'tủ mứt' : 'the jam cupboard', rule: 'n·n + n + 1', f: n => n * n + n + 1, ok: p => p === 3 || p % 3 === 1, by: 3 }];
  let d = 0, p = 13, turn = 0, open = false, rounds = 0, hits = 0;
  const svg = el('svg', { viewBox: '0 0 360 236', role: 'img', 'aria-label': vi ? 'Cánh cửa và các năm từ 1 đến số nguyên tố' : 'The door and the years from 1 up to the prime' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const T = (x, y, s, t, c, a) => el('text', { x, y, 'text-anchor': a || 'middle', 'font-size': s, 'font-weight': 700, fill: c || '#3b3a36' }, String(t));
  const good = () => [...Array(p).keys()].map(i => i + 1).filter(n => doors[d].f(n) % p === 0);
  function draw() {
    const kids = [el('rect', { x: 8, y: 8, width: 344, height: 52, rx: 8, fill: '#cfa873', stroke: '#3b3a36', 'stroke-width': 2 }), T(24, 42, 22, doors[d].rule, null, 'start'), el('circle', { cx: 318, cy: 34, r: 21, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 2 }), T(318, 42, 22, p, '#4f7fb0')];
    const yes = open ? good() : [];
    for (let i = 0; i < p; i++) {
      const x = 10 + i % 11 * 31, y = 74 + Math.floor(i / 11) * 40, hit = yes.includes(i + 1);
      kids.push(el('rect', { x, y, width: 28, height: 34, rx: 4, fill: !open ? '#efe6d2' : hit ? '#f6dc94' : '#d9d2c3', stroke: hit ? '#c8553d' : '#8d897f', 'stroke-width': hit ? 3 : 1 }), T(x + 14, y + 23, 15, i + 1));
    }
    svg.replaceChildren(...kids);
  }
  function next(k) {
    if (k !== undefined) { d = k; turn = 0; }
    p = primes[(turn * 5 + 4 + d) % primes.length]; turn++; open = false;
    D.forEach((b, i) => b.setAttribute('aria-pressed', i === d)); draw();
    say.textContent = vi ? `Số ${p} đến ${doors[d].name}. Có năm nào nó chia hết ${doors[d].rule} không?` : `${p} comes to ${doors[d].name}. Is there a year n in which it goes into ${doors[d].rule}?`;
  }
  function guess(w) {
    if (open) { say.textContent = vi ? 'Bạn bấm "Số khác" nhé.' : 'Take another prime.'; return; }
    const yes = good(), can = yes.length > 0, by = doors[d].by, r = p % by; open = true; rounds++; if (w === can) hits++; draw();
    const v = can ? doors[d].f(yes[0]) : 0;
    say.textContent = (w === can ? (vi ? 'Đúng! ' : 'Right! ') : (vi ? 'Không phải. ' : 'No. '))
      + (can ? (vi ? `Năm ${yes[0]} thì được ${v}, và đó là ${v / p} lần ${p}. ` : `In the year ${yes[0]} the number is ${v}, and that is ${v / p} times ${p}. `) : (vi ? `Thử hết ${p} năm mà không năm nào được, rồi mọi thứ lặp lại từ đầu. ` : `None of the ${p} years will do, and after that it all begins again. `))
      + (r ? (vi ? `Số ${p} chia ${by} dư ${r}. ` : `When you count by ${by}, ${p} leaves ${r}. `) : (vi ? 'Số 3 là ngoại lệ ở cửa này. ' : 'The 3 is the exception at this door. '))
      + (vi ? `Bạn đúng ${hits} trên ${rounds} lượt.` : `You have ${hits} right out of ${rounds}.`);
  }
  const D = doors.map((x, i) => btn(x.name[0].toUpperCase() + x.name.slice(1), () => next(i)));
  box.append(el('div', { class: 'row' }, ...D), svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Có năm được' : 'It can come', () => guess(true)), btn(vi ? 'Không bao giờ' : 'Never', () => guess(false)), btn(vi ? 'Số khác' : 'Another prime', () => next())));
  next(0);
});
