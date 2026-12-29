Tales.start('way-back', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', p = 41, gates = [5, 2, 8, 33, 20, 21];
  const pow = (a, n) => { let r = 1; for (let i = 0; i < n; i++) r = r * a % p; return r; };
  const dial = [...Array(8).keys()].map(i => pow(38, i));
  let a = 5, start = 2, place = 2, steps = 0, tries = 0;
  const svg = el('svg', { viewBox: '0 0 360 262', role: 'img', 'aria-label': vi ? 'Mặt số nhỏ có tám chỗ' : 'The small dial with eight places' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const put = (x, y, s, size, c) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c || '#3b3a36' }, s);
  const at = (i, r) => { const w = 2 * Math.PI * i / 8; return [180 + r * Math.sin(w), 130 - r * Math.cos(w)]; };
  function draw() {
    const now = (place + 2 * steps) % 8, x = start * pow(38, steps) % p, kids = [el('circle', { cx: 180, cy: 130, r: 100, fill: 'none', stroke: '#d8d2c2', 'stroke-width': 1.5 })];
    for (let s = 0; s < steps; s++) {
      const [u, v] = at(place + 2 * s + .3, 72), [m, n] = at(place + 2 * s + 1.7, 72);
      kids.push(el('path', { d: `M${u.toFixed(1)} ${v.toFixed(1)} A72 72 0 0 1 ${m.toFixed(1)} ${n.toFixed(1)}`, fill: 'none', stroke: '#c2410c', 'stroke-width': 3, 'stroke-linecap': 'round' }), el('circle', { cx: m.toFixed(1), cy: n.toFixed(1), r: 4.5, fill: '#c2410c' }));
    }
    dial.forEach((k, i) => {
      const [u, v] = at(i, 100);
      kids.push(el('circle', { cx: u.toFixed(1), cy: v.toFixed(1), r: 23, fill: i === now ? (i ? '#f2cdb8' : '#c79a2b') : i ? '#fff' : '#ead7b6', stroke: i === now ? '#c2410c' : '#3b3a36', 'stroke-width': i === now ? 3 : 1.4 }), put(u.toFixed(1), (v + 7).toFixed(1), String(k), 21));
    });
    kids.push(put(180, 122, `${x} · ${x} = ${x * x % p}`, 21, '#1d4ed8'), put(180, 150, now ? `= ${a} · ${dial[now]}` : (vi ? 'về nhà' : 'home'), 20, now ? '#c2410c' : '#3b3a36'));
    svg.replaceChildren(...kids);
  }
  function gate(k) {
    a = k; start = pow(a, 3); place = dial.indexOf(pow(a, 5)); steps = tries = 0;
    picks.forEach((b, i) => b.setAttribute('aria-pressed', gates[i] === a));
    draw();
    say.textContent = vi ? `Cổng ${a}. Tiếng gọi đầu là ${start}, và nó sai ${dial[place]} lần. Chỗ sai nằm ở vị trí ${place}. Cho tiếng gọi mấy bước?` : `Gate ${a}. The first call is ${start}, and it is wrong by ${dial[place]}. The mistake sits on place ${place}. How many steps does the call get?`;
  }
  function go(n) {
    steps = n; tries++; draw();
    const now = (place + 2 * n) % 8, x = start * pow(38, n) % p;
    say.textContent = now ? (vi ? `Gọi ${n} bước thì tiếng vọng đi ${2 * n} bước, từ vị trí ${place} đến vị trí ${now}. Chưa về nhà. Tiếng gọi ${x} vẫn sai. Thử lại nhé.` : `The call got ${n === 1 ? '1 step' : n + ' steps'}, so the echo got ${2 * n}, from place ${place} to place ${now}. That is not home. The call ${x} is still wrong. Try again.`)
      : (vi ? `Về nhà rồi! ${place} cộng ${2 * n} là một vòng tám bước. Tiếng gọi là ${x}, nhìn từ phía bên kia là ${p - x}. Cổng ${a} mở. ${tries === 1 ? 'Bạn chỉ cần một lần thử.' : `Bạn đã thử ${tries} lần.`}` : `Home! ${place} and ${2 * n} make a round of eight. The call is ${x}, or ${p - x} from the other side. Gate ${a} opens. ${tries === 1 ? 'You needed one try.' : `You needed ${tries} tries.`}`);
  }
  const picks = gates.map(k => btn(String(k), () => gate(k), vi ? `Cổng ${k}` : `Gate ${k}`));
  box.append(el('div', { class: 'row' }, ...picks), svg, say, el('div', { class: 'row' }, ...[1, 2, 3].map(n => btn(vi ? `${n} bước` : n === 1 ? '1 step' : `${n} steps`, () => go(n)))));
  gate(5);
});
