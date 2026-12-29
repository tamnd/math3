Tales.start('four-doors', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 520, H = 270, INK = '#3b3a36', PALE = '#fffdf7', RED = '#c2410c', BLUE = '#1d4ed8', GOLD = '#dfb95a';
  const JOBS = [
    { tab: t('The last number', 'Số cuối'), row: [2, 5, 4, null], text: t('The last number is rust. How many draughts go through each door?', 'Số cuối chỉ còn là gỉ sắt. Qua mỗi cửa có mấy thứ gió?') },
    { tab: t('A number in the middle', 'Một số ở giữa'), row: [3, null, 6, 2], text: t('Here the second number is gone. You may also begin at the right.', 'Ở đây mất số thứ hai. Bạn bắt đầu từ bên phải cũng được.') },
    { tab: t('The other builder', 'Ông thợ khác'), row: [2, 3, 4, 1], text: t('Another builder offers this row. Set the doors so that all four halls are right.', 'Một ông thợ khác chào bán dãy này. Hãy đặt các cửa sao cho cả bốn phòng đều đúng.') }
  ];
  const WHY = [
    [t('the last hall is too small in any row', 'phòng cuối thì không bao giờ được nhỏ thế'), t('A last hall may be as small as that. The first job had a 1 too.', 'Phòng cuối nhỏ thế cũng được. Ở việc đầu nó cũng là 1.')],
    [t('2 − 3 + 4 − 1 is not nought', '2 − 3 + 4 − 1 không bằng không'), ''],
    [t('one needs an odd number of halls', 'số phòng phải là số lẻ'), t('Four halls are fine. With a 3 on the last door this row would be right.', 'Bốn phòng thì vẫn được. Nếu cửa cuối ghi số 3 thì dãy này đúng.')]
  ];
  let j = 0, d = [0, 0, 0], why = false; const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('Four halls in a row with three doors between them', 'Bốn phòng thành một dãy, giữa chúng có ba cửa') });
  const task = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), reasons = el('div', { class: 'row' });
  const tabs = JOBS.map((q, i) => el('button', { type: 'button', onclick: () => open(i) }, q.tab));
  const moves = [0, 1, 2].flatMap(i => [1, -1].map(s => el('button', { type: 'button', 'aria-label': t(`door ${i + 1}, one ${s > 0 ? 'more' : 'less'}`, `cửa ${i + 1}, ${s > 0 ? 'thêm' : 'bớt'} một`), onclick: () => move(i, s) }, `${t('door', 'cửa')} ${i + 1} ${s > 0 ? '+' : '−'}`)));
  const never = el('button', { type: 'button', onclick: () => {
    if (j === 2) { why = true; say.textContent = t('Right. And why not?', 'Đúng. Vì sao lại không?'); draw(); } else say.textContent = t('It can be done. Begin at the end where all numbers are known.', 'Làm được đấy. Bạn bắt đầu từ phía còn đủ số.');
  } }, t('It cannot be done', 'Không làm được'));
  WHY.forEach(([n, r], i) => reasons.append(el('button', { type: 'button', onclick: () => { say.textContent = r || t('Yes. Each draught counts once with a plus and once with a minus. Here two are left over, so somewhere there is dead air or a gust through two doors.', 'Đúng. Thứ gió nào cũng được tính một lần cộng và một lần trừ. Ở đây thừa ra hai, vậy thế nào cũng có chỗ khí tù, hoặc có gió lọt qua hai cửa.'); if (!r) { done[2] = true; draw(); } } }, n)));
  const come = i => i ? d[i - 1] : 0, go = i => i < 3 ? d[i] : 0, right = i => JOBS[j].row[i] === null || come(i) + go(i) === JOBS[j].row[i];
  function open(i) { j = i; d = [0, 0, 0]; why = false; say.textContent = t('Begin with a door.', 'Hãy bắt đầu từ một cửa.'); draw(); }
  function move(i, s) {
    if (d[i] + s < 0 || d[i] + s > 6) { say.textContent = s < 0 ? t('Less than nothing does not go through a door.', 'Không thể có ít hơn không thứ gió qua cửa.') : t('The door is not as wide as that.', 'Cửa không rộng đến thế.'); return; }
    d[i] += s; const bad = [0, 1, 2, 3].find(k => !right(k));
    if (bad === undefined) { done[j] = true; say.textContent = j ? t('All halls are right. Three come in and four go on, so the number was 7.', 'Phòng nào cũng đúng. Ba thứ vào và bốn thứ đi tiếp, vậy số bị mất là 7.') : t('All halls are right. One comes in and nothing goes on, so the wheel must stand on 1.', 'Phòng nào cũng đúng. Một thứ vào và không gì đi tiếp, vậy phải xoay bánh xe đến số 1.'); } else {
      const n = JOBS[j].row[bad], m = come(bad) + go(bad);
      say.textContent = t(`Hall ${bad + 1}: ${come(bad)} in, ${go(bad)} on. That makes ${m}, and the door says ${n}. `, `Phòng ${bad + 1}: ${come(bad)} vào, ${go(bad)} đi tiếp. Cộng lại là ${m}, mà trên cửa ghi ${n}. `) + (m < n ? t('There is dead air.', 'Có khí tù.') : t('There is no room for so many.', 'Không đủ chỗ cho chừng ấy.'));
    }
    draw();
  }
  function draw() {
    const row = JOBS[j].row, doors = [], k = [el('rect', { width: W, height: H, fill: '#2f343b' })], T = (x, y, s, z = 18, c = PALE) => el('text', { x, y, 'font-size': z, 'text-anchor': 'middle', fill: c, 'font-weight': 700 }, s);
    row.forEach((n, i) => {
      const x = 14 + 126 * i, a = come(i), b = go(i), ok = right(i);
      k.push(el('rect', { x, y: 48, width: 110, height: 180, fill: '#eef2f3', stroke: ok ? '#9ed0ab' : RED, 'stroke-width': 4, ...(ok ? {} : { 'stroke-dasharray': '8 5' }) }), T(x + 55, 36, n === null ? '?' : n, 28, GOLD));
      for (let u = 0; u < a; u++) k.push(el('rect', { x: x + 14, y: 200 - 27 * u, width: 20, height: 20, fill: BLUE }));
      for (let u = 0; u < b; u++) k.push(el('circle', { cx: x + 86, cy: 210 - 27 * u, r: 10.5, fill: GOLD, stroke: INK, 'stroke-width': 2 }));
      if (n !== null) for (let u = 0; u < n - a - b; u++) k.push(el('circle', { cx: x + 55, cy: 210 - 27 * u, r: 9, fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '3 3' }));
      if (i < 3) doors.push(el('rect', { x: x + 106, y: 112, width: 24, height: 44, fill: '#7a5a35' }), T(x + 118, 141, d[i], 19), el('path', { d: `M${x + 96} 250 H${x + 134} m-8 -6 l8 6 l-8 6`, fill: 'none', stroke: PALE, 'stroke-width': 2.5 }));
    });
    svg.replaceChildren(...k, ...doors); task.textContent = JOBS[j].text; reasons.style.display = why && j === 2 ? '' : 'none';
    tabs.forEach((b, i) => { b.setAttribute('aria-pressed', i === j); b.textContent = JOBS[i].tab + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), task, svg, el('div', { class: 'row' }, ...moves), say, el('div', { class: 'row' }, never), reasons); open(0);
});
