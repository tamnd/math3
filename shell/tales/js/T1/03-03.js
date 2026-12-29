Tales.start('two-doors', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', halls = [19, 23, 13, 17, 31, 11, 29, 41, 37, 43];
  let at = 0, done = false, right = 0, seen = 0;
  const svg = el('svg', { viewBox: '0 0 360 236', role: 'img', 'aria-label': vi ? 'Gian hang và dải giấy' : 'The hall and the strip' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const back = p => p % 4 === 1, past = p => { let n = 0; for (let k = 2; k < p; k += 2) if (k > p / 2) n++; return n; }, side = p => past(p) % 2 === 0;
  const put = (x, y, s, size, c) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c || '#3b3a36' }, s);
  function draw() {
    const p = halls[at], n = p - 1, cols = 11, kids = [el('circle', { cx: 180, cy: 46, r: 38, fill: '#ead7b6', stroke: '#3b3a36', 'stroke-width': 2.4 }), put(180, 58, String(p), 34)];
    const door = (x, name, open) => {
      kids.push(el('path', { d: `M${x - 24} 82 V34 C${x - 24} 4 ${x + 24} 4 ${x + 24} 34 V82 Z`, fill: done ? (open ? '#c79a2b' : '#c9c2b4') : '#fff', stroke: '#3b3a36', 'stroke-width': 2 }), put(x, 60, name, 22));
    };
    door(62, String(p - 1), back(p)); door(298, '2', side(p));
    for (let k = 1; k <= n; k++) {
      const x = 15 + (k - 1) % cols * 30, y = 98 + Math.floor((k - 1) / cols) * 34, even = k % 2 === 0, far = k > p / 2;
      kids.push(el('rect', { x, y, width: 29, height: 28, fill: done && even ? (far ? '#f2cdb8' : '#cfe3c4') : far ? '#efeae0' : '#fffdf6', stroke: done && even && far ? '#c2410c' : '#3b3a36', 'stroke-width': done && even && far ? 2.4 : 1 }), put(x + 14.5, y + 20, String(k), 17));
    }
    svg.replaceChildren(...kids);
  }
  function hall(i) {
    at = i % halls.length; done = false; draw();
    say.textContent = vi ? `Gian hang đếm theo ${halls[at]}. Cửa sau là cổng ${halls[at] - 1}, cửa bên là cổng 2. Cửa nào mở được?` : `The hall of ${halls[at]}. The back door is gate ${halls[at] - 1}, and the side door is gate 2. Which doors open?`;
  }
  function guess(b, s) {
    const p = halls[at], h = (p - 1) / 2, n = past(p), ok = b === back(p) && s === side(p);
    if (done) { say.textContent = vi ? 'Gian này bạn trả lời rồi. Sang gian kế tiếp nhé.' : 'You have answered this one. Go to the next hall.'; return; }
    done = true; seen++; if (ok) right++;
    draw();
    say.textContent = (ok ? (vi ? 'Đúng rồi. ' : 'Right. ') : (vi ? 'Chưa đúng. ' : 'Not this time. '))
      + (vi ? `Nửa vòng có ${h} nhịp, số ${h % 2 ? 'lẻ' : 'chẵn'}: cửa sau ${back(p) ? 'mở được' : 'không bao giờ mở'}. Có ${n} số chẵn nằm quá nếp gấp, ${n} là số ${n % 2 ? 'lẻ' : 'chẵn'}: cửa bên ${side(p) ? 'mở được' : 'không bao giờ mở'}. Bỏ hết các số tám đi thì ${p} còn ${p % 8}. Bạn đoán đúng ${right} trên ${seen} gian.`
        : `Half of the round is ${h}, an ${h % 2 ? 'odd' : 'even'} number: the back door ${back(p) ? 'opens' : 'never opens'}. Past the fold lie ${n} even numbers, and ${n} is ${n % 2 ? 'odd' : 'even'}: the side door ${side(p) ? 'opens' : 'never opens'}. Without its eights, ${p} leaves ${p % 8}. Right answers: ${right} of ${seen}.`);
  }
  box.append(svg, say, el('div', { class: 'row' }, btn(vi ? 'Cả hai' : 'Both', () => guess(true, true)), btn(vi ? 'Chỉ cửa sau' : 'Only the back door', () => guess(true, false)), btn(vi ? 'Chỉ cửa bên' : 'Only the side door', () => guess(false, true)), btn(vi ? 'Không cửa nào' : 'None', () => guess(false, false))), el('div', { class: 'row' }, btn(vi ? 'Gian kế tiếp' : 'Next hall', () => hall(at + 1))));
  hall(0);
});
