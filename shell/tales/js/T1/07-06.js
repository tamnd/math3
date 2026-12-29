Tales.start('guest-tower', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', BRASS = '#d9b45a';
  const E = [2]; for (let k = 1; k <= 20; k++) E.push(1, 2 * k, 1);
  const ring = [1, 4, 3, 1, 2, 2, 1, 3, 4, 1, 14], ROOT = [7, ...ring, ...ring, ...ring];
  const PI = [3, 7, 15, 1, 292, 1, 1, 1, 2, 1, 3, 1, 14, 2, 1, 1, 2, 2, 2, 2, 1, 84, 2, 1, 1, 15, 3, 13, 1, 4, 2, 6, 6, 99, 1, 2, 2, 6, 3, 5];
  const stranger = () => {                                             // a number between 0 and 1 with forty random digits
    let q = 10n ** 40n, p = 0n; for (let k = 0; k < 40; k++) p = p * 10n + BigInt(Math.floor(Math.random() * 10));
    const out = [0]; p += 1n;
    while (p && out.length < 26) { out.push(Number(q / p)); [q, p] = [p, q % p]; }
    return out;
  };
  const guests = [['e', () => E], ['π', () => PI], ['√61', () => ROOT], [vi ? 'Người lạ' : 'A stranger', stranger]];
  let who = 0, floors = E, seen = 6, guess = 1, right = 0, asked = 0, last = '';
  const svg = el('svg', { viewBox: '0 0 360 190', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), score = el('p'), nG = el('strong');
  const invite = k => () => { who = k; floors = guests[k][1](); seen = Math.min(6, floors.length - 1); guess = 1; right = asked = 0; last = vi ? 'Tầng tiếp theo là mấy?' : 'What is the next floor?'; show(); };
  const pick = guests.map(([name], k) => el('button', { type: 'button', onclick: invite(k) }, name));
  const step = (d, name) => el('button', { type: 'button', 'aria-label': name, onclick: () => { guess = Math.max(1, guess + d); show(); } }, d < 0 ? '−' : '+');
  const crank = el('button', { type: 'button', onclick: () => {
    const a = floors[seen++]; asked++; if (a === guess) right++;
    last = a === guess ? (vi ? `Keng! Đúng là ${a}.` : `Ping! It is ${a}. You are right.`) : (vi ? `Keng! Là ${a}, không phải ${guess}.` : `Ping! It is ${a}, not ${guess}.`);
    show();
  } }, vi ? 'Quay máy' : 'Turn the crank');
  function show() {
    pick.forEach((b, k) => b.setAttribute('aria-pressed', String(k === who)));
    nG.textContent = guess; crank.disabled = seen >= floors.length;
    const from = Math.max(0, seen - 9), part = floors.slice(from, seen), kids = [];
    part.forEach((a, k) => {
      const x = 22 + 35 * k, h = Math.min(150, a * 9);
      kids.push(el('rect', { x: x - 11, y: 154 - h, width: 22, height: Math.max(h, 1), fill: a === 1 ? BRASS : RED, stroke: INK, 'stroke-width': 1.4 }), el('text', { x, y: 180, 'text-anchor': 'middle', 'font-size': a > 999 ? 12 : a > 99 ? 17 : 22, 'font-weight': 700, fill: INK }, String(a)));
    });
    if (seen < floors.length) {
      const x = 22 + 35 * part.length, h = Math.min(150, guess * 9);
      kids.push(el('rect', { x: x - 11, y: 154 - h, width: 22, height: h, fill: 'none', stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '5 4' }), el('text', { x, y: 180, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: RED }, '?'));
    }
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', (vi ? 'Các tầng cuối cùng trên dải giấy: ' : 'The last floors on the ribbon: ') + part.join(', '));
    say.textContent = seen >= floors.length ? last + (vi ? ' Dải giấy hết rồi.' : ' The ribbon ends here.') : last;
    score.textContent = vi ? `Đoán đúng ${right} trên ${asked} lần.` : `Right ${right} out of ${asked}.`;
  }
  box.append(el('div', { class: 'row' }, ...pick), svg, say,
    el('div', { class: 'row' }, step(-1, vi ? 'Đoán ít hơn' : 'Lower guess'), el('span', {}, vi ? 'Bạn đoán: ' : 'Your guess: ', nG), step(1, vi ? 'Đoán nhiều hơn' : 'Higher guess'), crank), score);
  invite(0)();
});
