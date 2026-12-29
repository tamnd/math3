Tales.start('drop-or-push', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 250, L = 48, R = 404, T = 14, B = 224, M = (L + R) / 2;
  const wave = x => 10 * Math.sin(2 * Math.PI * Math.log2(Math.abs(x)));
  const rounds = [                                                            // l and r: where the two sides go, dot: the ink at the place itself, lo and hi: the paper
    { en: 'Quarter past nine, sneeze', vi: 'Chín giờ mười lăm, hắt hơi', f: x => 200 + 6 * x * Math.abs(x), l: 200, r: 200, dot: 260, lo: 180, hi: 280, step: 10, at: [200, 260] },
    { en: 'Boots, a quarter past twelve', vi: 'Ủng, mười hai giờ mười lăm', f: x => x <= 0 ? 6 : 8, l: 6, r: 8, dot: 6, lo: 3, hi: 12, step: 1, at: [6, 8] },
    { en: 'Wednesday, noon', vi: 'Thứ Tư, giữa trưa', f: x => 236 + 2 * x + (x > 0 ? 8 : 0), l: 236, r: 244, dot: 236, lo: 226, hi: 254, step: 2, at: [236, 244] },
    { en: 'The quarrel', vi: 'Vụ cãi nhau', f: x => 240 + wave(x), l: null, r: null, dot: 240, lo: 220, hi: 260, step: 5, at: [230, 250] },
    { en: "Three o'clock, cord", vi: 'Ba giờ, dây phao', f: x => 180 + 6 / Math.abs(x), l: null, r: null, dot: 300, lo: 150, hi: 400, step: 25, at: [200, 300], up: true },
    { en: 'The tongue comes loose', vi: 'Lưỡi gà bung ra', f: x => 140 + (x <= 0 ? 4 * x : wave(x)), l: 140, r: null, dot: 140, lo: 120, hi: 160, step: 5, at: [130, 140, 150] }];
  let k = 0, drop = 0, push = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Một tờ giấy có nét vẽ bị đứt ở giữa' : 'A sheet with a line that is broken in the middle' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), outDrop = el('b', {}), outPush = el('b', {});
  const t = (x, y, s, an = 'middle', size = 13) => el('text', { x, y, 'font-size': size, 'text-anchor': an, fill: '#3b3a36' }, s);
  const button = (s, f, l) => el('button', { type: 'button', onclick: f, ...(l ? { 'aria-label': l } : {}) }, s);
  const q = () => rounds[k], signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n), 0);
  function draw() {
    const { f, l, r, lo, hi } = q(), c = [], X = x => M + x * (R - L) / 2, Y = v => B - (B - T) * (v - lo) / (hi - lo);
    c.push(el('rect', { x: L, y: T, width: R - L, height: B - T, fill: '#fff', stroke: '#3b3a36', 'stroke-width': 1.4 }));
    for (const s of [-1, 1]) {
      let p = '', on = false;
      for (let j = 0; j <= 1400; j++) {
        const x = s * Math.max(.004, .995 ** j), y = Y(f(x) + (s > 0 ? push : 0)), inside = y >= T && y <= B;
        if (inside) p += `${on ? 'L' : 'M'}${X(x).toFixed(1)} ${y.toFixed(1)}`;
        on = inside;
      }
      c.push(el('path', { d: p, fill: 'none', stroke: s < 0 ? '#1d4ed8' : '#4d7c5a', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    }
    c.push(el('path', { d: `M${M} ${T}V${B + 6}`, stroke: push ? '#c2410c' : '#d8d2c2', 'stroke-width': 1.4, 'stroke-dasharray': push ? '5 4' : 'none' }));
    const ring = (v, col) => { const y = Y(v); if (y >= T && y <= B) c.push(el('circle', { cx: M, cy: y, r: 6, fill: '#fff', stroke: col, 'stroke-width': 2.4 })); };
    if (l !== null) ring(l, '#1d4ed8');
    if (r !== null) ring(r + push, '#4d7c5a');
    c.push(el('circle', { cx: M, cy: Y(drop), r: 5, fill: '#3b3a36' }));
    for (const v of q().at) c.push(t(L - 6, Y(v) + 5, num(v, 0), 'end'));
    c.push(t(M, H - 6, vi ? 'chỗ đứt' : 'the broken place')); svg.replaceChildren(...c);
    outDrop.textContent = num(drop, 0); outPush.textContent = push ? signed(push) : '0';
  }
  function go(n) {
    k = (n + rounds.length) % rounds.length; drop = q().dot; push = 0; say.textContent = '';
    ask.textContent = (vi ? `Tờ ${k + 1}. ` : `Sheet ${k + 1}. `) + `"${vi ? q().vi : q().en}." ` + (vi ? 'Một giọt mực, một lần đẩy, hay cả hai đều không giúp được?' : 'One drop, one push, or neither?'); draw();
  }
  const moveDrop = n => () => { drop = Math.max(q().lo, Math.min(q().hi, drop + n * q().step)); say.textContent = ''; draw(); };
  const movePush = n => () => { const m = (q().hi - q().lo) / 2; push = Math.max(-m, Math.min(m, push + n * q().step)); if (Math.abs(push) < 1e-9) push = 0; say.textContent = ''; draw(); };
  const wild = () => q().up ? (vi ? 'Nét mực chạy ra khỏi giấy ở phía trên. Nó không đi về đâu cả.' : 'The line runs off the paper at the top. It goes nowhere.')
    : q().l === null ? (vi ? 'Cả hai bên đều run mãi và không đi về đâu cả.' : 'Both sides tremble for ever and go nowhere.')
      : vi ? 'Bên trái biết mình đi về đâu, nhưng bên phải thì run mãi. Một bên không có chỗ đến là đủ hỏng rồi.' : 'The left side knows where it goes, but the right side trembles for ever. One side that goes nowhere is enough.';
  function whole() {
    const { l, r } = q();
    if (l === null || r === null) { say.textContent = (vi ? 'Chưa liền. ' : 'Not whole. ') + wild(); return; }
    const gap = r + push - l;
    if (Math.abs(gap) > 1e-9) say.textContent = vi ? `Chưa liền. Bên trái đi về ${num(l, 0)}, bên phải đi về ${num(r + push, 0)}. Giọt mực đặt ở đâu cũng làm phiền ít nhất một bên.` : `Not whole. The left side goes to ${num(l, 0)} and the right side to ${num(r + push, 0)}. Wherever the drop is, it is wrong for one of them.`;
    else if (Math.abs(drop - l) > 1e-9) say.textContent = vi ? `Gần được rồi. Hai bên cùng đi về ${num(l, 0)}, nhưng giọt mực lại nằm ở ${num(drop, 0)}.` : `Nearly. Both sides go to ${num(l, 0)}, but the drop is at ${num(drop, 0)}.`;
    else say.textContent = push ? (vi ? `Liền rồi. Đẩy bên phải ${signed(push)} là khớp, vậy bước nhảy là ${signed(-push)}.` : `Whole. A push of ${signed(push)} was right, so the jump was ${signed(-push)}.`) : vi ? 'Liền rồi, chỉ một giọt mực. Chỗ đứt này bỏ được.' : 'Whole, with one drop. This break was removable.';
  }
  function neither() {
    const { l, r } = q();
    say.textContent = l === null || r === null ? (vi ? 'Đúng. ' : 'Right. ') + wild() : vi ? 'Có cách đấy. Cả hai bên đều biết mình đi về đâu. Nhìn hai cái vòng trống mà xem.' : 'There is a way. Both sides know where they are going. Look at the open rings.';
  }
  const label = s => el('span', {}, s);
  box.append(ask, svg,
    el('div', { class: 'row' }, label(vi ? 'giọt mực' : 'drop'), button('−', moveDrop(-1), vi ? 'giọt mực thấp hơn' : 'drop lower'), outDrop, button('+', moveDrop(1), vi ? 'giọt mực cao hơn' : 'drop higher'), label(vi ? 'bên phải' : 'right side'), button('−', movePush(-1), vi ? 'đẩy bên phải xuống' : 'push the right side down'), outPush, button('+', movePush(1), vi ? 'đẩy bên phải lên' : 'push the right side up')),
    el('div', { class: 'row' }, button(vi ? 'Liền chưa?' : 'Is it whole?', whole), button(vi ? 'Cả hai đều không được' : 'Neither will help', neither)), say,
    el('div', { class: 'row' }, button(vi ? 'Tờ trước' : 'Sheet before', () => go(k - 1)), button(vi ? 'Tờ sau' : 'Next sheet', () => go(k + 1))));
  go(0);
});
