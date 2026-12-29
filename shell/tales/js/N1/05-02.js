Tales.start('tin-walkers', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 232, L = 40, R = W - 14, T = 10, B = 182, mid = (L + R) / 2;
  const wave = m => Math.sin(2 * Math.PI * Math.log2(Math.abs(m) / 60));
  const sheets = [                                                            // f: the line, L: its limit at noon, or null
    { f: m => 240 + 10 * wave(m), L: null, name: vi ? 'Tờ giấy hôm cãi nhau' : 'The sheet of the quarrel' },
    { f: m => 240 + 4 * m / 60 + (m / 60) ** 2, L: 240, name: vi ? 'Tờ giấy thứ Hai' : 'Monday\'s sheet' },
    { f: m => 240 + 12 * wave(m) * Math.abs(m) / 60, L: 240, name: vi ? 'Tờ giấy run mà rồi yên' : 'A sheet that trembles and gets calm' },
    { f: m => m < 0 ? 236 + m / 60 : 245 - m / 30, L: null, name: vi ? 'Tờ giấy có một bậc' : 'A sheet with a step' }];
  let k = 0, start = 60, side = -1, step = 2, sent = [];
  const X = m => mid + m * (R - L) / 126, Y = h => (T + B) / 2 - (h - 240) * 6.4;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Tờ giấy từ mười một giờ đến một giờ, và chỗ dừng của những người đi bộ' : 'The sheet from eleven to one, and the stops of the walkers' });
  const ask = el('p', {}), list = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('b', {}, '');
  const t = (x, y, s, size = 13, fill = '#3b3a36', a = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill }, s);
  const button = (s, f, a) => el('button', { type: 'button', onclick: f, ...(a ? { 'aria-label': a } : {}) }, s);
  const stops = w => Array.from({ length: 40 }, (_, j) => w.side * w.start / w.step ** j);
  const color = ['#2f6f4f', '#c2410c', '#6b5b8c'];
  function goal(w) {                                                          // where the readings go: a number, or null if they never settle
    const s = stops(w).slice(-6).map(m => sheets[k].f(m));
    return Math.max(...s) - Math.min(...s) < .02 ? s[5] : null;
  }
  function draw() {
    const f = sheets[k].f, c = [el('rect', { x: L, y: T, width: R - L, height: B - T, fill: '#fff', stroke: '#3b3a36' })];
    for (const h of [230, 240, 250]) c.push(el('line', { x1: L, x2: R, y1: Y(h), y2: Y(h), stroke: '#d8d2c2' }), t(L - 5, Y(h) + 4, String(h), 12, '#3b3a36', 'end'));
    for (const s of [-1, 1]) {
      let p = ''; for (let m = 63; m > 1.1; m *= .985) p += `${p ? 'L' : 'M'}${X(s * m).toFixed(1)} ${Y(f(s * m)).toFixed(1)}`;
      c.push(el('path', { d: p, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2 }));
    }
    c.push(el('line', { x1: mid, x2: mid, y1: 4, y2: B + 6, stroke: '#c79a2b', 'stroke-width': 4 }));
    sent.forEach((w, i) => stops(w).slice(0, 7).filter(m => Math.abs(m) > .8).forEach(m => {
      const x = X(m), y = Y(f(m)), a = { fill: '#fffdf7', stroke: color[i], 'stroke-width': 3 };
      c.push(i === 0 ? el('circle', { cx: x, cy: y, r: 5, ...a }) : i === 1 ? el('rect', { x: x - 4.5, y: y - 4.5, width: 9, height: 9, ...a }) : el('path', { d: `M${x} ${y - 6}l6 11h-12Z`, ...a }));
    }));
    c.push(el('path', { d: `M${X(side * start)} ${B + 4}l6 14h-12Z`, fill: '#3b3a36' }), t(X(side * start), B + 34, num(start, 0), 13), t(mid, B + 34, '12:00', 13));
    svg.replaceChildren(...c); out.textContent = num(start, 0) + (vi ? ' phút' : ' minutes'); ask.textContent = `${k + 1}. ${sheets[k].name}`;
    list.textContent = sent.map((w, i) => `${['○', '□', '△'][i]} ${stops(w).slice(0, 5).map(m => num(f(m), 1)).join(vi ? '; ' : ', ')} ...`).join('   ');
    sideB.textContent = side < 0 ? (vi ? 'đi từ bên trái' : 'from the left') : (vi ? 'đi từ bên phải' : 'from the right');
    stepB.textContent = step === 2 ? (vi ? 'còn một nửa' : 'a half is left') : (vi ? 'còn một phần ba' : 'a third is left');
  }
  const set = f => () => { f(); say.textContent = ''; draw(); };
  const sideB = button('', set(() => { side = -side; })), stepB = button('', set(() => { step = 5 - step; }));
  const show = n => { k = (n + sheets.length) % sheets.length; sent = []; say.textContent = ''; draw(); };
  function send() {
    const w = { start, side, step }; if (sent.length === 3) sent = []; sent.push(w); draw(); const g = goal(w);
    say.textContent = g === null ? (vi ? 'Những con số của người này không chịu đứng yên ở đâu cả.' : 'The numbers of this walker do not come to rest anywhere.')
      : vi ? `Những con số của người này đi về ${num(g, 1)}.` : `The numbers of this walker go to ${num(g, 1)}.`;
  }
  function differ() { const g = sent.map(goal); return g.includes(null) || g.some(x => Math.abs(x - g[0]) > .5); }
  function yes() {
    if (!sent.length) say.textContent = vi ? 'Hãy sai ít nhất một người đi đã.' : 'Send at least one walker first.';
    else if (sheets[k].L === null) say.textContent = differ() ? (vi ? 'Nhưng những người đi bộ của bạn không nói giống nhau.' : 'But your walkers do not say the same thing.') : vi ? 'Khoan. Mọi người bạn sai đi đều nói giống nhau, nhưng chưa phải ai cũng đi. Hãy thử lúc khác, hoặc phía bên kia.' : 'Wait. All whom you sent say the same, but not everybody has gone. Try another start, or the other side.';
    else say.textContent = vi ? `Đúng, nét mực đi về ${num(sheets[k].L, 0)}. Những người đi bộ chỉ là lời gợi ý. Muốn biết chắc thì phải có ván cá, gần bao nhiêu cũng có câu trả lời.` : `Right, the line goes to ${num(sheets[k].L, 0)}. Your walkers were only a hint. The bet makes it certain, because each nearness has its minutes.`;
  }
  function no() {
    if (sheets[k].L !== null) say.textContent = vi ? 'Có đấy. Sai ai đi thì người ấy cũng mang về cùng một số.' : 'It does. Whomever you send, each one comes home with the same number.';
    else say.textContent = differ() ? (vi ? 'Đúng, và bạn đã chứng minh được. Hai người về báo hai tin khác nhau, thế là đủ.' : 'Right, and you have proved it. Two walkers with different news are enough.') : vi ? 'Bạn đoán đúng, nhưng chưa ai tin đâu. Hãy tìm hai người đi bộ nói khác nhau.' : 'You guess right, but nobody has to believe you yet. Find two walkers who disagree.';
  }
  const move = d => set(() => { start = Math.max(20, Math.min(60, start + d)); });
  box.append(ask, svg, list, el('div', { class: 'row' }, button('−', move(-2), vi ? 'đi muộn hơn' : 'start later'), out, button('+', move(2), vi ? 'đi sớm hơn' : 'start earlier'), sideB, stepB, button(vi ? 'Đi đi!' : 'Off you go', send)),
    el('div', { class: 'row' }, button(vi ? 'Nét mực đi về một số' : 'It goes to a number', yes), button(vi ? 'Nó không đi về số nào' : 'It goes to none', no)), say,
    el('div', { class: 'row' }, button(vi ? 'Tờ trước' : 'Sheet before', () => show(k - 1)), button(vi ? 'Tờ sau' : 'Next sheet', () => show(k + 1))));
  show(0);
});
