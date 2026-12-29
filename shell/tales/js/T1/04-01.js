Tales.start('two-books', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', his = [3, 5, 11, 13, 29, 73], hers = [7, 17, 19, 23, 31, 37, 43, 383];
  const opens = (a, p) => { for (let x = 1; x < p; x++) if (x * x % p === a % p) return true; return false; };
  let p = 11, q = 7, open = false, rounds = 0, hits = 0;
  const svg = el('svg', { viewBox: '0 0 360 232', role: 'img', 'aria-label': vi ? 'Cổng bên đồi của ông và cổng bên đồi của bà' : 'A gate on his hill and a gate on her hill' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const b = el('button', { type: 'button', onclick: f }, label); if (name) b.setAttribute('aria-label', name); return b; };
  const word = yes => yes ? (vi ? 'có' : 'yes') : (vi ? 'không' : 'no');
  const put = (x, y, s, size, c) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c }, s);
  function gate(x, hall, num, c, answer) {
    const kids = [el('path', { d: `M${x - 58} 168 V72 a58 52 0 0 1 116 0 V168 Z`, fill: '#d9d2c3', stroke: '#3b3a36', 'stroke-width': 2.2 }),
      el('path', { d: `M${x - 40} 168 V88 a40 32 0 0 1 80 0 V168 Z`, fill: answer === true ? '#fff3cf' : '#6f675a', stroke: '#3b3a36', 'stroke-width': 1.8 }),
      put(x, 46, String(hall), 23, c), put(x, 126, String(num), 28, answer === true ? '#3b3a36' : '#fffdf7')];
    if (num > hall) kids.push(put(x, 156, `→ ${num % hall}`, 19, answer === true ? '#1d4ed8' : '#cfe0ff'));
    kids.push(el('circle', { cx: x, cy: 200, r: 15, fill: answer === null ? '#fffdf7' : answer ? '#fffdf7' : '#3b3a36', stroke: '#3b3a36', 'stroke-width': 2.2 }));
    if (answer === null) kids.push(put(x, 207, '?', 20, '#b3401f'));
    return kids;
  }
  const draw = () => svg.replaceChildren(el('path', { d: 'M0 190 C40 110 130 110 175 190 Z M185 190 C230 105 320 115 360 180 V190 Z', fill: '#8fa888' }), el('rect', { x: 0, y: 188, width: 360, height: 44, fill: '#e9ebe8' }),
    ...gate(90, p, q, '#7a5638', opens(q, p)), ...gate(270, q, p, '#5c7f4a', open ? opens(p, q) : null));
  function deal() {
    const old = p * 1000 + q;
    do { p = his[Math.floor(Math.random() * his.length)]; q = hers[Math.floor(Math.random() * hers.length)]; } while (p * 1000 + q === old);
    show();
  }
  function show() {
    open = false; draw();
    say.textContent = vi ? `Hang của ông đếm theo ${p}, hang của bà đếm theo ${q}. Ở hang ông, cổng ${q} trả lời "${word(opens(q, p))}". Cổng ${p} ở hang bà nói giống thế hay ngược lại?`
      : `His hall is counted by ${p}, hers by ${q}. In his hall gate ${q} says ${word(opens(q, p))}. Does gate ${p} in her hall say the same or the opposite?`;
  }
  function guess(same) {
    if (open) { say.textContent = vi ? 'Lượt này xong rồi. Bạn rút hai hang mới nhé.' : 'This round is done. Draw two new halls.'; return; }
    const truth = opens(p, q) === opens(q, p), ok = truth === same;
    open = true; rounds++; if (ok) hits++; draw();
    say.textContent = (ok ? (vi ? 'Đúng! ' : 'Right! ') : (vi ? 'Không phải. ' : 'No. '))
      + (vi ? `Hang bà nói "${word(opens(p, q))}". ` : `Her hall says ${word(opens(p, q))}. `)
      + (vi ? `Vứt các số bốn đi thì ${p} còn ${p % 4}, ${q} còn ${q % 4}. ` : `Throw away fours: ${p} leaves ${p % 4}, and ${q} leaves ${q % 4}. `)
      + (vi ? `Bạn đúng ${hits} trên ${rounds} lượt.` : `You have ${hits} right out of ${rounds}.`);
  }
  box.append(svg, say, el('div', { class: 'row' }, btn(vi ? 'Giống nhau' : 'The same', () => guess(true)), btn(vi ? 'Ngược nhau' : 'The opposite', () => guess(false))),
    el('div', { class: 'row' }, btn(vi ? 'Rút hai hang mới' : 'Draw two new halls', deal)));
  show();
});
