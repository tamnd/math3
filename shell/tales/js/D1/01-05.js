Tales.start('seating-plan', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', N = [0, 1, 2, 3], CARD = ['#c2410c', '#1d4ed8', '#4d7c5a', '#d9a41c'], ROW = '#c2410c', COL = '#1d4ed8';
  // rows and columns as in sums.py; why = null if the plan can be done
  const PLANS = [
    { r: [3, 2, 2, 1], c: [2, 2, 2, 2], why: null, end: ['Eight on the right and eight below. They are the same crosses.', 'Bên phải tám, bên dưới tám. Vẫn là những dấu chéo ấy.'] },
    { r: [3, 2, 2, 2], c: [3, 2, 2, 1], why: ['It cannot be done, and here is why: the members want 3 + 2 + 2 + 2 = 9 crosses, and the committees want 3 + 2 + 2 + 1 = 8. No cross can be on one side only.', 'Không thể được, và đây là lý do: các thành viên muốn 3 + 2 + 2 + 2 = 9 dấu chéo, còn các ủy ban muốn 3 + 2 + 2 + 1 = 8. Không dấu chéo nào chỉ nằm ở một phía.'] },
    { r: [4, 3, 2, 1], c: [4, 3, 2, 1], why: null, end: ['A staircase! There is no other way to do this one.', 'Một cái cầu thang! Bài này không có cách nào khác.'] },
    { r: [4, 4, 1, 1], c: [4, 4, 1, 1], why: ['It cannot be done, although both sides want 10. Two members sit on every committee, so each committee has at least two. But two committees want only one. Equal totals are not enough.', 'Không thể được, dù cả hai phía đều muốn 10. Hai thành viên ngồi ở mọi ủy ban, nên ủy ban nào cũng có ít nhất hai người. Nhưng có hai ủy ban chỉ muốn một. Hai tổng bằng nhau vẫn chưa đủ.'] }];
  const t = (en, v) => vi ? v : en;
  let job = 0, on, won, tries;
  const NS = { 'text-anchor': 'middle', 'font-size': 26 };
  const svg = el('svg', { viewBox: '0 0 418 296', role: 'group', 'aria-label': t('A square with four rows for the members and four columns for the committees', 'Hình vuông có bốn hàng cho các thành viên và bốn cột cho các ủy ban') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = c => 76 + 62 * c, Y = r => 8 + 62 * r;
  const cells = N.map(r => N.map(c => {
    const mark = el('path', { d: `M${X(c) + 16} ${Y(r) + 16} l26 26 m0 -26 l-26 26`, stroke: '#2b2a2e', 'stroke-width': 5, 'stroke-linecap': 'round' });
    const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer' }, el('rect', { x: X(c), y: Y(r), width: 58, height: 58, rx: 7, fill: '#fff', stroke: '#c4bcab', 'stroke-width': 2 }), mark);
    g.addEventListener('click', () => flip(r, c));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(r, c); } });
    svg.append(g); return { g, mark };
  }));
  N.forEach(r => svg.append(el('rect', { x: 18, y: Y(r) + 17, width: 38, height: 26, rx: 3, fill: CARD[r], stroke: '#2b2a2e' }), el('path', { d: `M26 ${Y(r) + 30} h22`, stroke: '#fff', 'stroke-width': 3 })));
  const right = N.map(r => { const n = el('text', { ...NS, x: 372, y: Y(r) + 38, fill: ROW }); svg.append(n); return n; });
  const below = N.map(c => { const n = el('text', { ...NS, x: X(c) + 29, y: 284, fill: COL }); svg.append(n); return n; });
  const rowSum = r => on[r].reduce((a, b) => a + b, 0), colSum = c => on.reduce((a, q) => a + q[c], 0);
  const plan = () => PLANS[job];
  function draw() {
    N.forEach(r => N.forEach(c => {
      cells[r][c].mark.style.display = on[r][c] ? '' : 'none';
      cells[r][c].g.setAttribute('aria-pressed', on[r][c] ? 'true' : 'false');
      cells[r][c].g.setAttribute('aria-label', t(`Member ${r + 1}, committee ${c + 1}`, `Thành viên ${r + 1}, ủy ban ${c + 1}`));
    }));
    const put = (node, have, want) => { node.textContent = have === want ? `${want} ✓` : `${have} / ${want}`; node.setAttribute('font-weight', have === want ? 700 : 400); node.setAttribute('font-size', have === want ? 26 : 21); };
    N.forEach(i => { put(right[i], rowSum(i), plan().r[i]); put(below[i], colSum(i), plan().c[i]); });
    next.style.display = won && job < PLANS.length - 1 ? '' : 'none';
  }
  function flip(r, c) {
    if (won) return;
    on[r][c] = on[r][c] ? 0 : 1; tries += 1;
    const rows = N.filter(i => rowSum(i) === plan().r[i]).length, cols = N.filter(i => colSum(i) === plan().c[i]).length, all = on.flat().reduce((a, b) => a + b, 0);
    if (rows === 4 && cols === 4) { won = true; say.textContent = t(`Done. All eight get what they want. ${plan().end[0]}`, `Xong. Cả tám đều được như ý. ${plan().end[1]}`); }
    else say.textContent = t(`Crosses: ${all}. Happy: ${rows} of 4 members and ${cols} of 4 committees.`, `Dấu chéo: ${all}. Vừa ý: ${rows} trong 4 thành viên và ${cols} trong 4 ủy ban.`);
    draw();
  }
  function never() {
    if (won) return;
    if (plan().why) { won = true; say.textContent = plan().why[vi ? 1 : 0]; if (job === PLANS.length - 1) say.textContent += t(' That was the last plan.', ' Đó là bản cuối cùng.'); }
    else say.textContent = tries < 4 ? t('The clerk asks: "How do you know? You have hardly begun."', 'Người thư ký hỏi: "Sao bạn biết? Bạn mới bắt đầu thôi mà."') : t('It can be done. Begin with the one who wants the most.', 'Làm được đấy. Hãy bắt đầu với người muốn nhiều nhất.');
    draw();
  }
  function begin() {
    on = N.map(() => [0, 0, 0, 0]); won = false; tries = 0; draw();
    say.textContent = t(`Plan ${job + 1} of ${PLANS.length}. Touch a box to make a cross. The members want ${plan().r.join(', ')}, and the committees want ${plan().c.join(', ')}.`, `Bản ${job + 1} trong ${PLANS.length}. Chạm vào một ô để đánh dấu chéo. Các thành viên muốn ${plan().r.join(', ')}, các ủy ban muốn ${plan().c.join(', ')}.`);
  }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const next = button(t('Next plan', 'Bản tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, button(t('It cannot be done', 'Không thể được'), never), next, button(t('Wipe it clean', 'Xóa hết'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
