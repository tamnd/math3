Tales.start('salt-pepper', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c';
  const HANDS = ['How many handshakes there were', 'Có bao nhiêu cái bắt tay'], HOST = ['How many hands the host has shaken', 'Chủ nhà đã bắt mấy bàn tay'];
  const PARTNER = ['How many hands the partner of the host has shaken', 'Người đi cùng chủ nhà đã bắt mấy bàn tay'];
  // the suppers of sums.py: row = the answers around the table, want = what the slip asks, last = the choices for the answer (the right one first)
  const JOBS = [
    { row: [3, 0, 4, 1, 2], want: PARTNER, other: [HANDS, HOST], last: [2, 0, 4],
      tell: ['Slip 1. Three couples have supper. Nobody shakes hands with his or her own partner. The host in the middle asks the five others and hears five different numbers. How many hands has his partner shaken?', 'Phiếu 1. Ba cặp ăn tối. Không ai bắt tay người đi cùng mình. Chủ nhà ở giữa bàn hỏi năm người kia và nghe được năm con số khác nhau. Người đi cùng chủ nhà đã bắt mấy bàn tay?'],
      end: ['Two couples have gone home, and each time one hand went with them. So it is 2.', 'Hai cặp đã ra về, và mỗi lần có một bàn tay đi theo. Vậy là 2.'] },
    { row: [5, 0, 7, 3, 8, 1, 6, 4, 2], want: PARTNER, other: [HOST, HANDS], last: [4, 8, 18],
      tell: ['Slip 2. Now there are five couples, and the nine others say nine different numbers. How many hands has the partner of the host shaken?', 'Phiếu 2. Bây giờ có năm cặp, và chín người kia nói chín con số khác nhau. Người đi cùng chủ nhà đã bắt mấy bàn tay?'],
      end: ['Four couples have gone home. So it is 4.', 'Bốn cặp đã ra về. Vậy là 4.'] },
    { row: [2, 6, 1, 4, 0, 5, 3], want: HANDS, other: [PARTNER, HOST], last: [12, 3, 21],
      tell: ['Slip 3. Four couples, and the seven others say seven different numbers. How many handshakes were there in all?', 'Phiếu 3. Có bốn cặp, và bảy người kia nói bảy con số khác nhau. Cả buổi có tất cả bao nhiêu cái bắt tay?'],
      end: ['The seven numbers have the sum 21. The host has shaken 3 hands, as many as his partner. That is 24 hands, and so 12 handshakes.', 'Bảy con số có tổng là 21. Chủ nhà đã bắt 3 bàn tay, bằng người đi cùng ông. Thế là 24 bàn tay, tức là 12 cái bắt tay.'] },
    { row: [1, 4, 0, 3, 2], want: HOST, other: [PARTNER, HANDS], mark: 0,
      tell: ['Slip 4. Three couples, and five different numbers. The pot with the gold ring is the partner of the host, and it says: "I have shaken no hand at all." How many hands has the host shaken?', 'Phiếu 4. Có ba cặp và năm con số khác nhau. Lọ có vòng vàng là người đi cùng chủ nhà, và lọ ấy nói: "Tôi chưa bắt bàn tay nào." Chủ nhà đã bắt mấy bàn tay?'],
      why: [['With three couples nobody can shake four hands', 'Có ba cặp thì không ai bắt được bốn bàn tay', 'There are six people. Take away oneself and the partner, and four are left.', 'Có sáu người. Bỏ mình và người đi cùng ra thì còn đúng bốn.'],
        ['The one with 4 and the one with 0 must be partners', 'Người có 4 và người có 0 phải là một cặp'],
        ['Five different numbers are too many', 'Năm con số khác nhau thì nhiều quá', 'On slip 1 there were five different numbers too, and there it worked.', 'Ở phiếu 1 cũng có năm con số khác nhau, mà vẫn được.']],
      end: ['The 4 has left out only the 0, so these two came together. Then the 0 is not the partner of the host. There is no such supper, and no number can be an answer.', 'Người có 4 chỉ bỏ sót người có 0, nên hai người ấy đi cùng nhau. Vậy người có 0 không đi cùng chủ nhà. Không có bữa tối nào như thế, nên không con số nào là câu trả lời.'] },
  ];
  let job = 0, step, gone, away, picked;                       // step: ask, pair, last, why, won
  const svg = el('svg', { viewBox: '0 0 418 292', role: 'group', 'aria-label': t('Pots for salt and pepper around a table', 'Các lọ muối và lọ tiêu quanh bàn') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s), pick = el('div', { class: 'row' });
  const pot = (salt, chip) => el('g', {}, el('path', { d: 'M-15 18 L-11 -18 H11 L15 18 Z', fill: salt ? '#fff' : '#4a4a55', stroke: INK, 'stroke-width': 2 }),
    el('path', { d: 'M-11 -18 C-11 -34 11 -34 11 -18 Z', fill: '#b9bec6', stroke: INK, 'stroke-width': 2 }),
    el('text', { x: 0, y: 8, 'text-anchor': 'middle', 'font-size': 17, fill: salt ? INK : '#fff' }, salt ? t('S', 'M') : t('P', 'T')),
    chip ? el('path', { d: 'M4 -30 L6 -23 L12 -18', fill: 'none', stroke: RED, 'stroke-width': 2.6 }) : '');
  const top = n => n - 1 - 2 * gone;                          // the largest number that is still at the table
  function draw() {
    const { row, mark } = JOBS[job], n = row.length;
    svg.replaceChildren(el('ellipse', { cx: 209, cy: 150, rx: 104, ry: 58, fill: '#c79a63', stroke: '#8a5a2b', 'stroke-width': 3 }), el('g', { transform: 'translate(209 152)' }, pot(true, true)));
    row.forEach((k, i) => {
      if (away.has(k)) return;
      const a = 2 * Math.PI * (i + .5) / n, x = 200 + 162 * Math.sin(a), y = 148 - 106 * Math.cos(a), now = k - gone;
      const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, 'aria-pressed': picked === k ? 'true' : 'false', 'aria-label': t(`Pot with ${now}`, `Lọ có số ${now}`) },
        el('rect', { x: -22, y: -36, width: 68, height: 60, rx: 9, fill: picked === k ? '#fbe3d6' : '#fffdf7', stroke: picked === k ? RED : mark === k ? '#d4a017' : '#d8d2c2', 'stroke-width': picked === k || mark === k ? 4 : 2 }),
        pot(k !== n - 1 - k && (Math.min(k, n - 1 - k) % 2 === (mark === 0 ? 1 : 0)) === (k < n - 1 - k)), el('text', { x: 30, y: 6, 'text-anchor': 'middle', 'font-size': 22, fill: INK }, String(now)));
      g.addEventListener('click', () => touch(k));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(k); } });
      svg.append(g);
    });
    pick.style.display = ['ask', 'last', 'why'].includes(step) ? '' : 'none';
    wrong.style.display = step === 'pair' ? '' : 'none';
    next.style.display = step === 'won' && job < JOBS.length - 1 ? '' : 'none';
  }
  // choices: the right one is the first of the list; the row shows them in a fixed other order
  function choose(list, good, bad) {
    const all = list.map((s, i) => button(s, () => i ? (say.textContent = bad(i)) : good()));
    pick.replaceChildren(all[1], all[0], ...all.slice(2));
  }
  function touch(k) {
    const { row, mark } = JOBS[job], n = row.length;
    if (step === 'ask') { say.textContent = t('Not yet. First say what the slip wants to know.', 'Khoan đã. Trước hết hãy nói phiếu muốn biết điều gì.'); return; }
    if (step !== 'pair') return;
    if (picked === null) { picked = k; say.textContent = t(`The pot with ${k - gone}. With whom did it come?`, `Lọ có số ${k - gone}. Lọ ấy đi cùng ai?`); draw(); return; }
    if (picked === k) { picked = null; say.textContent = t('Nobody is a couple alone.', 'Một mình thì chưa thành một cặp.'); draw(); return; }
    const low = Math.min(k, picked) - gone, high = Math.max(k, picked) - gone;
    picked = null;
    if (high !== top(n)) say.textContent = t('Perhaps. But how do you know it? Begin with the one who has left out only one guest.', 'Có thể lắm. Nhưng làm sao bạn biết? Hãy bắt đầu từ người chỉ bỏ sót đúng một người khách.');
    else if (low) say.textContent = t(`The ${high} has left out only the partner. But somebody at this table has shaken no hand at all.`, `Người có ${high} chỉ bỏ sót người đi cùng mình. Mà ở bàn này có một người chưa bắt bàn tay nào.`);
    else if (mark === low) say.textContent = t('They must be a couple. But the pot with the gold ring has come with the host. Is this slip in order?', 'Hai lọ này phải là một cặp. Nhưng lọ có vòng vàng lại đi cùng chủ nhà. Phiếu này có ổn không?');
    else {
      [high, 0].forEach(v => away.add(v + gone)); gone += 1;
      if (top(n)) say.textContent = t(`Yes. The ${high} has left out only one guest, and that is the one with 0. They go home, and each of the others loses one hand.`, `Đúng rồi. Người có ${high} chỉ bỏ sót một người, và đó là người có 0. Hai người ra về, và ai còn lại cũng bớt đi một bàn tay.`);
      else finish();
    }
    draw();
  }
  function finish() {
    const { last, end, want } = JOBS[job];
    step = 'last';
    say.textContent = t(`One pot is left, and it has come with the host. Couples that have gone home: ${gone}. Now read again what is asked: ${want[0].toLowerCase()}.`, `Còn một lọ, và lọ ấy đi cùng chủ nhà. Số cặp đã ra về: ${gone}. Bây giờ hãy đọc lại câu hỏi: ${want[1].toLowerCase()}?`);
    choose(last.map(String), () => { step = 'won'; say.textContent = t(...end); draw(); }, () => t('Look again. Everybody who left had taken one hand from each of those who stayed.', 'Nhìn lại nhé. Mỗi cặp ra về đều lấy đi một bàn tay của từng người ở lại.'));
  }
  function suspect() {
    const { why, end } = JOBS[job];
    if (!why) { say.textContent = t('This slip is in order. Look for the one with the largest number. Whom has it left out?', 'Phiếu này không sai. Hãy tìm người có số lớn nhất. Người ấy đã bỏ sót ai?'); return; }
    step = 'why'; picked = null;
    say.textContent = t('"Wrong, is it?" asks the ticket seller. "Then tell me why."', '"Phiếu này sai à?" bà bán vé hỏi. "Thế thì nói tôi nghe vì sao."');
    const [a, b, c] = why, tell = [b, a, c];
    choose(tell.map(w => t(w[0], w[1])), () => { step = 'won'; say.textContent = t(...end); draw(); }, i => t(tell[i][2], tell[i][3]));
    draw();
  }
  function begin() {
    const { tell, want, other } = JOBS[job];
    step = 'ask'; gone = 0; away = new Set(); picked = null;
    say.textContent = t(...tell) + t(' What is asked?', ' Phiếu hỏi điều gì?');
    choose([want, ...other].map(w => t(...w)), () => { step = 'pair'; say.textContent = t('Yes, that is the question. Now touch two pots that must be a couple.', 'Đúng, đó là câu hỏi. Bây giờ hãy chạm vào hai lọ chắc chắn là một cặp.'); draw(); },
      () => t('Down comes the stamp: TO ANOTHER QUESTION. Read the last sentence once more.', 'Con dấu đập xuống: CHO CÂU HỎI KHÁC. Hãy đọc lại câu cuối.'));
    draw();
  }
  const wrong = button(t('This slip is wrong', 'Phiếu này sai rồi'), suspect), next = button(t('Next slip', 'Phiếu tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, pick, el('div', { class: 'row' }, wrong, next, button(t('This slip again', 'Làm lại phiếu này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
