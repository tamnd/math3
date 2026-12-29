Tales.start('barn-wheel', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', D = [[7, 3, 2, 1], [13, 4, 3, 5], [61, 8, 3, 13], [67, 8, -3, 7]];
  let i = 0, a, b, k, m, turns, broken, note;
  const svg = el('svg', { viewBox: '0 0 360 236', role: 'img', 'aria-label': vi ? 'Ba ô cửa sổ và cái kim của bánh xe' : 'The three windows and the hand of the wheel' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const fmt = n => String(n < 0n ? -n : n).replace(/\B(?=(\d{3})+(?!\d))/g, vi ? '.' : ',');
  const sign = n => (n < 0n ? '−' : '') + fmt(n);
  const put = (x, y, s, size, c, anchor) => el('text', { x, y, 'text-anchor': anchor || 'middle', 'font-size': size, 'font-weight': 700, fill: c || '#3b3a36' }, s);
  const abs = n => (n < 0n ? -n : n);
  function start(n) { i = (i + n + D.length) % D.length; a = BigInt(D[i][1]); b = 1n; k = BigInt(D[i][2]); m = D[i][1]; turns = 0; broken = 0; note = ''; draw(); }
  function hand(n) { m = Math.max(1, Math.min(20, m + n)); note = ''; draw(); }
  function turn() {
    const M = BigInt(m), d = BigInt(D[i][0]), q = abs(k), x = a * M + d * b, y = a + b * M;
    if (y % q) {
      broken += 1;
      note = vi ? `Rắc! Nhân chéo được cạnh nhỏ ${fmt(y)}, mà ${fmt(y)} không chia hết cho ${q}. Gãy một cái răng.` : `Crack! The cross gives the small side ${fmt(y)}, and ${q} does not go into ${fmt(y)}. A tooth is broken.`;
    } else {
      turns += 1; const was = k;
      k = (M * M - d) / k; a = x / q; b = y / q;
      note = vi ? `Nhân chéo được ${fmt(x)} và ${fmt(y)}, rồi chia cho ${abs(was)}.` : `The cross gives ${fmt(x)} and ${fmt(y)}, and then all is divided by ${abs(was)}.`;
    }
    draw();
  }
  function draw() {
    const kids = [], won = k === 1n, crack = /^(Crack|Rắc)/.test(note), long = s => Math.min(22, 210 / Math.max(6, s.length));
    kids.push(put(180, 24, vi ? `${D[i][0]} thửa, vòng quay ${turns}` : `${D[i][0]} fields, turn ${turns}`, 19));
    [[8, 144, fmt(a)], [160, 116, fmt(b)], [284, 68, sign(k)]].forEach(([x, w, s], n) => {
      kids.push(el('rect', { x, y: 40, width: w, height: 50, rx: 6, fill: n === 2 && won ? '#f4d9a8' : '#fff', stroke: '#3b3a36', 'stroke-width': n === 2 ? 3.6 : 2 }));
      kids.push(put(x + w / 2, 73, s, n === 2 ? 24 : long(s) * (n ? .82 : 1), n === 2 && won ? '#c2410c' : '#3b3a36'));
    });
    const X = n => 14 + 17.2 * (n - .5), root = Math.sqrt(D[i][0]);
    kids.push(el('path', { d: `M14 150 H346`, stroke: '#3b3a36', 'stroke-width': 2 }));
    for (let n = 1; n <= 19; n++) kids.push(el('path', { d: `M${X(n)} 145 V155`, stroke: '#3b3a36', 'stroke-width': 1.6 }), n % 2 ? put(X(n), 174, n, 13) : el('g', {}));
    kids.push(el('path', { d: `M${X(root)} 150 V188`, stroke: '#4d7c5a', 'stroke-width': 2.4, 'stroke-dasharray': '4 3' }), put(X(root), 206, `√${D[i][0]}`, 17, '#4d7c5a'));
    kids.push(el('path', { d: `M${X(Math.min(m, 19.4))} 146 l-10 -20 h20 Z`, fill: crack ? '#fff' : '#1d4ed8', stroke: crack ? '#c2410c' : '#1d4ed8', 'stroke-width': 3, 'stroke-linejoin': 'round' }), put(X(Math.min(m, 19.4)), 119, m, 20, crack ? '#c2410c' : '#1d4ed8'));
    if (broken) kids.push(put(346, 228, vi ? `răng gãy: ${broken}` : `broken teeth: ${broken}`, 15, '#c2410c', 'end'));
    svg.replaceChildren(...kids);
    let s = note ? note + ' ' : '';
    if (won) s += vi ? `Thừa đúng một! ${turns} vòng quay${broken ? `, ${broken} răng gãy` : ', không gãy răng nào'}. ` + (turns > D[i][3] ? `Có thể làm trong ${D[i][3]} vòng.` : 'Không có đường nào ngắn hơn.') : `One too many! ${turns} ${turns === 1 ? 'turn' : 'turns'} and ${broken || 'no'} broken ${broken === 1 ? 'tooth' : 'teeth'}. ` + (turns > D[i][3] ? `It can be done in ${D[i][3]}.` : 'There is no shorter way.');
    else {
      s += vi ? `Bây giờ ${k > 0n ? 'thừa' : 'thiếu'} ${abs(k)}. Kim ở số ${m}.` : `Now it is ${abs(k)} too ${k > 0n ? 'many' : 'few'}. The hand is at ${m}.`;
      if (k === -1n) s += vi ? ' Thiếu một thì chưa được, nhưng bây giờ số nào cũng vừa.' : ' One too few is not enough, but now every setting fits.';
    }
    say.textContent = s;
  }
  box.append(
    el('div', { class: 'row' }, btn(vi ? 'Số trước' : 'Number before', () => start(-1)), btn(vi ? 'Số sau' : 'Next number', () => start(1))),
    svg, say,
    el('div', { class: 'row' }, btn('−1', () => hand(-1), vi ? 'Vặn kim lùi một số' : 'Hand one back'), btn('+1', () => hand(1), vi ? 'Vặn kim lên một số' : 'Hand one on'), btn(vi ? 'Quay' : 'Turn', turn), btn(vi ? 'Làm lại từ đầu' : 'Start again', () => start(0))));
  start(0);
});
