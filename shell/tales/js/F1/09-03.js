Tales.start('two-recipes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c0392b', GOLD = '#d9a441', PAPER = '#fffdf7', PINK = '#c9698a';
  const DOORS = [24, 36, 60, 84], HUE = { 2: '#b5483a', 3: '#2f6fb0', 5: '#3f7d4c', 7: '#c98f3a' };
  let even = false, door = 36, sides = [[36], [36]], pick = null;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Hai phong bì gửi cùng một nhà, và những số trên đó' : 'Two envelopes to the same door, and the numbers on them' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), world = el('div', { class: 'row' }), doors = el('div', { class: 'row' }), left = el('div', { class: 'row' }), right = el('div', { class: 'row' }), ways = el('div', { class: 'row' }), end = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t);
  const fits = n => n > 1 && (!even || n % 2 === 0);
  function splits(n) { const out = []; for (let d = 2; d * d <= n; d++) if (n % d === 0 && fits(d) && fits(n / d)) out.push([d, n / d]); return out; }
  const solid = n => splits(n).length === 0, done = s => s.every(solid), key = s => [...s].sort((a, b) => a - b).join(' · ');
  // The even numbers that do not split into two even numbers are twice an odd number. A door has two recipes there only if it is 4 times a number with an odd composite in it.
  function recipes(n, least) { const out = solid(n) && n >= least ? [[n]] : []; for (let d = least; d * d <= n; d++) if (n % d === 0 && fits(d) && fits(n / d) && solid(d)) recipes(n / d, d).forEach(r => out.push([d, ...r])); return out; }
  function card(x, y, n, here) {
    const s = solid(n), c = s ? (even ? PINK : HUE[n] || '#777') : PAPER;
    return el('g', { transform: `translate(${x} ${y})` }, el('rect', { x: -19, y: -22, width: 38, height: 44, rx: s ? 0 : 9, fill: s ? PAPER : PAPER, stroke: here ? RED : s ? INK : GOLD, 'stroke-width': here ? 4 : 2, 'stroke-dasharray': s ? '3 2' : 'none' }), el('rect', { x: -14, y: -17, width: 28, height: 34, fill: c }), el('text', { y: 7, 'text-anchor': 'middle', 'font-size': 19, fill: s ? PAPER : INK }, String(n)));
  }
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#e9e2d2' })];
    sides.forEach((s, i) => {
      const x = 12 + i * 206;
      kids.push(el('rect', { x, y: 22, width: 190, height: 192, rx: 4, fill: PAPER, stroke: INK, 'stroke-width': 2 }), el('text', { x: x + 95, y: 56, 'text-anchor': 'middle', 'font-size': 24, fill: INK }, String(door)), el('path', { d: `M${x + 62} 64 h66`, stroke: INK, 'stroke-width': 1.6 }));
      const w = Math.min(46, 180 / s.length); s.forEach((n, k) => kids.push(card(x + 95 + (k - (s.length - 1) / 2) * w, 122, n, pick && pick[0] === i && pick[1] === k)));
      if (done(s)) kids.push(el('text', { x: x + 95, y: 190, 'text-anchor': 'middle', 'font-size': 17, fill: RED }, key(s)));
    });
    svg.replaceChildren(...kids);
    task.textContent = vi ? 'Việc của bạn: làm cho hai lá thư gửi cùng một nhà kết thúc với những con tem khác nhau.' : 'Your job: make two letters to the same door end with different stamps.';
    world.replaceChildren(btn(vi ? 'Mọi số' : 'All numbers', () => begin(door, false), !even), btn(vi ? 'Chỉ số chẵn' : 'Even side only', () => begin(door, true), even));
    doors.replaceChildren(el('span', {}, vi ? 'Nhà:' : 'Door:'), ...DOORS.map(d => btn(String(d), () => begin(d, even), d === door)));
    [left, right].forEach((r, i) => r.replaceChildren(el('span', {}, i ? (vi ? 'Bên phải, tách:' : 'On the right, split:') : (vi ? 'Bên trái, tách:' : 'On the left, split:')), ...sides[i].map((n, k) => solid(n) ? null : btn(String(n), () => choose(i, k), !!pick && pick[0] === i && pick[1] === k)).filter(Boolean), ...(done(sides[i]) ? [el('span', {}, vi ? 'xong' : 'done')] : [])));
    ways.replaceChildren(...(pick ? splits(sides[pick[0]][pick[1]]).map(([a, b]) => btn(`${a} · ${b}`, () => cut(a, b), false)) : [el('span', {}, vi ? 'Hãy chọn một số ở trên.' : 'Choose a number above.')]));
    end.replaceChildren(btn(vi ? 'Không làm được' : 'It cannot be done', never), btn(vi ? 'Làm lại' : 'Start again', () => begin(door, even)));
  }
  function begin(d, e) {
    door = d; even = e; sides = [[d], [d]]; pick = null; draw();
    say.textContent = e ? (vi ? `Nhà ${d}, và chỉ có số chẵn. Số nào không tách thành hai số chẵn được thì là một con tem.` : `Door ${d}, and only even numbers. A number that does not split into two even ones is a stamp.`) : (vi ? `Nhà ${d}, với mọi số. Mỗi bên hãy bắt đầu một kiểu.` : `Door ${d}, with all numbers. Begin in a different way on each side.`);
  }
  function choose(i, k) { pick = [i, k]; draw(); say.textContent = vi ? `Tách ${sides[i][k]} thế nào?` : `How do you split ${sides[i][k]}?`; }
  function cut(a, b) {
    const [i, k] = pick; sides[i].splice(k, 1, a, b); pick = null; draw();
    if (!sides.every(done)) { say.textContent = done(sides[i]) ? (vi ? 'Lá thư này xong rồi. Còn lá kia.' : 'This letter is done. Now the other one.') : (vi ? 'Vẫn còn số tách ra được.' : 'There is still a number that splits.'); return; }
    const [l, r] = sides.map(key);
    if (l !== r) say.textContent = vi ? `Bạn làm được rồi. ${l} và ${r}. Cả hai đều đến nhà ${door}, và không con tem nào giống nhau. Bây giờ chẳng ai biết được lúc trước có những con nào.` : `You have done it. ${l} and ${r}. Both go to door ${door}, and no stamp is on both. Now nobody can tell what was on the letter.`;
    else say.textContent = vi ? `Hai bên lại giống nhau: ${l}. Bạn thử lại, hay bạn nghĩ là không làm được?` : `The same on both: ${l}. Do you try again, or do you think that it cannot be done?`;
  }
  function never() {
    const n = recipes(door, 2).length;
    if (n > 1) say.textContent = vi ? `Khoan đã. Nhà ${door} có hai công thức ở dãy số chẵn. Hãy tách mỗi bên một kiểu ngay từ bước đầu.` : `Wait. On the even side door ${door} has two recipes. Split it in a different way on each side at the first step.`;
    else if (even) say.textContent = vi ? `Đúng, với nhà ${door} thì không được. Ở dãy số chẵn nó chỉ có một công thức. Nhưng có những nhà khác.` : `You are right, not for door ${door}. It has one recipe on the even side too. But there are other doors.`;
    else say.textContent = vi ? 'Đúng. Với mọi số thì không nhà nào làm được, dù to đến đâu. Oliver đã bóc hai cái phong bì vì thế. Bây giờ hãy sang bên dãy số chẵn.' : 'You are right. With all numbers it works for no door, however large. That is what Oliver did with his envelopes. Now go to the even side.';
  }
  box.append(task, world, doors, svg, left, right, ways, end, say);
  begin(36, false);
});
