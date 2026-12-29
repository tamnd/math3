Tales.start('forgetful-box', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 240, INK = '#3b3a36', PALE = '#fffdf7', RED = '#c2410c', COL = ['#1d4ed8', '#c79a2b', '#4d7c5a'];
  const JOBS = [
    { tab: t('Stuck on 1', 'Kẹt ở số 1'), from: [1, 0, 0], stuck: 1, want: [4, 3], text: t('Lever one is stuck on 1. The dials must show 4 and 3.', 'Cần thứ nhất kẹt ở số 1. Hai mặt số phải chỉ 4 và 3.') },
    { tab: t('Nobody notices', 'Không ai hay'), from: [1, 2, 0], stuck: null, want: [3, 2], text: t('The dials show 3 and 2. Move all three levers, and then let the dials show 3 and 2 again.', 'Hai mặt số đang chỉ 3 và 2. Hãy dời cả ba cái cần, sao cho cuối cùng hai mặt số lại chỉ 3 và 2.') },
    { tab: t('The whole bundle', 'Cả một bó'), from: [0, 0, 0], stuck: null, want: [3, 3], text: t('Find all settings that give 3 and 3. There are four of them.', 'Hãy tìm mọi cách đặt cần cho ra 3 và 3. Có bốn cách.') },
    { tab: t('Stuck on 0', 'Kẹt ở số 0'), from: [0, 1, 1], stuck: 0, want: [4, 3], text: t('Now lever one is stuck on 0. The dials must show 4 and 3.', 'Bây giờ cần thứ nhất kẹt ở số 0. Hai mặt số phải chỉ 4 và 3.') }
  ];
  const WHY = [
    [t('the box has too few levers', 'cái hộp có ít cần quá'), t('Three levers were enough for 4 and 3 in the first job. The number of levers is not the reason.', 'Ở việc đầu, ba cái cần vẫn đủ để ra 4 và 3. Lý do không nằm ở số cần.')],
    [t('the bundle ends before it gets to 0', 'cái bó hết trước khi đến số 0'), ''],
    [t('4 and 3 is not a result of this box', 'hộp này không ra được 4 và 3'), t('But you have had it in the first job. The box can do it. Something else is in the way.', 'Nhưng ở việc đầu bạn đã làm ra nó rồi. Cái hộp làm được. Có thứ khác cản đường.')]
  ];
  let j = 0, v = [1, 0, 0], got = [], why = false; const done = JOBS.map(() => false);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('A box with three levers and two dials', 'Cái hộp có ba cái cần và hai mặt số') });
  const task = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p'), reasons = el('div', { class: 'row' });
  const tabs = JOBS.map((q, i) => el('button', { type: 'button', onclick: () => open(i) }, q.tab));
  const moves = [0, 1, 2].flatMap(i => [1, -1].map(d => el('button', { type: 'button', 'aria-label': t(`lever ${i + 1} ${d > 0 ? 'up' : 'down'}`, `cần ${i + 1} ${d > 0 ? 'lên' : 'xuống'}`), onclick: () => move(i, d) }, `${i + 1} ${d > 0 ? '▲' : '▼'}`)));
  const never = el('button', { type: 'button', onclick: () => {
    if (j === 3) { why = true; say.textContent = t('Right. And why not?', 'Đúng. Vì sao lại không?'); draw(); } else say.textContent = t('It can be done. Remember the walk that the dials do not notice: one up, one down, one up.', 'Làm được đấy. Bạn nhớ lại nước đi mà mặt số không hay biết: một lên, một xuống, một lên.');
  } }, t('It cannot be done', 'Không làm được'));
  WHY.forEach(([n, r], i) => reasons.append(el('button', { type: 'button', onclick: () => { say.textContent = r || t('Yes. The bundle is 3 1 2, then 2 2 1, then 1 3 0. For the next step the middle lever would need a notch 4, and there is none.', 'Đúng. Cái bó ấy là 3 1 2, rồi 2 2 1, rồi 1 3 0. Muốn đi bước nữa thì cần giữa phải có nấc số 4, mà nó không có.'); if (i === 1) { done[3] = true; draw(); } } }, n)));
  const sum = () => [v[0] + v[1], v[1] + v[2]], hit = () => sum().every((q, i) => q === JOBS[j].want[i]);
  function open(i) { j = i; v = [...JOBS[i].from]; got = []; why = false; say.textContent = t('Move a lever.', 'Hãy gạt một cái cần.'); draw(); }
  function move(i, d) {
    const q = JOBS[j];
    if (i === 0 && q.stuck !== null) { say.textContent = t(`It is stuck. It stays on ${q.stuck}.`, `Nó kẹt rồi. Nó cứ ở số ${q.stuck}.`); return; }
    if (v[i] + d < 0 || v[i] + d > 3) { say.textContent = t('There is no notch there.', 'Chỗ ấy không có nấc nào.'); return; }
    v[i] += d; const s = sum(), at = t(`Levers ${v.join(' ')}, dials ${s.join(' and ')}. `, `Cần ${v.join(' ')}, mặt số ${s.join(' và ')}. `);
    if (!hit()) say.textContent = at;
    else if (j === 0) { done[0] = true; say.textContent = at + t('The fire burns straight. You have taken the last slip of the bundle.', 'Lửa cháy thẳng rồi. Bạn vừa lấy mẩu giấy cuối cùng trong bó.'); }
    else if (j === 1) { if (v.every((x, k) => x !== q.from[k])) { done[1] = true; say.textContent = at + t('All three levers have moved, and the dials know nothing about it. This is what the box forgets.', 'Cả ba cái cần đều đã dời chỗ mà mặt số chẳng hay biết gì. Cái hộp quên đúng điều này.'); } else say.textContent = at + t('But you are back at the beginning.', 'Nhưng bạn lại về chỗ cũ rồi.'); }
    else if (j === 2) { const k = v.join(' '); if (!got.includes(k)) got.push(k); if (got.length === 4) done[2] = true; say.textContent = at + (got.length === 4 ? t('That is the whole bundle. From one setting to the next it goes one up, one down, one up.', 'Thế là đủ cả bó. Từ cách này sang cách kế tiếp luôn là một lên, một xuống, một lên.') : t(`${got.length} of 4.`, `${got.length} trên 4.`)); }
    draw();
  }
  function dial(x, y, val, want) {
    const at = q => Math.PI * (1.25 - 1.5 * q / 6), r = 48, a = at(val), k = [el('circle', { cx: x, cy: y, r, fill: PALE, stroke: val === want ? '#4d7c5a' : INK, 'stroke-width': val === want ? 6 : 2.4 })];
    for (let q = 0; q < 7; q++) k.push(el('text', { x: x + Math.cos(at(q)) * 34, y: y - Math.sin(at(q)) * 34 + 5, 'font-size': 14, 'text-anchor': 'middle', fill: q === val ? RED : INK, 'font-weight': q === val ? 700 : 400 }, q));
    k.push(el('line', { x1: x, y1: y, x2: x + Math.cos(a) * 23, y2: y - Math.sin(a) * 23, stroke: RED, 'stroke-width': 4 }), el('circle', { cx: x, cy: y, r: 4, fill: INK }), el('text', { x, y: y + 78, 'font-size': 16, 'text-anchor': 'middle', fill: PALE }, t(`wanted: ${want}`, `cần: ${want}`)));
    return k;
  }
  function draw() {
    const q = JOBS[j], s = sum(), k = [el('rect', { width: W, height: H, fill: '#3f454d' }), el('rect', { x: 14, y: 12, width: 208, height: 216, rx: 8, fill: '#8b6a3c', stroke: INK, 'stroke-width': 2.4 })];
    v.forEach((x, i) => {
      const u = 46 + 64 * i, jam = i === 0 && q.stuck !== null;
      k.push(el('rect', { x: u - 7, y: 32, width: 14, height: 136, rx: 6, fill: '#23272c' }));
      for (let n = 0; n < 4; n++) k.push(el('text', { x: u + 32, y: 159 - 38 * n, 'font-size': 14, 'text-anchor': 'middle', fill: PALE }, n));
      k.push(el('rect', { x: u - 18, y: 145 - 38 * x, width: 36, height: 18, rx: 6, fill: COL[i], stroke: PALE, 'stroke-width': 2 }), el('text', { x: u, y: 206, 'font-size': 24, 'text-anchor': 'middle', 'font-weight': 700, fill: PALE }, x + (jam ? '!' : '')));
    });
    k.push(...dial(286, 88, s[0], q.want[0]), ...dial(400, 88, s[1], q.want[1]));
    svg.replaceChildren(...k); task.textContent = q.text; list.textContent = j === 2 && got.length ? t('In the bundle: ', 'Trong bó: ') + got.join(' · ') : ''; list.style.display = list.textContent ? '' : 'none'; reasons.style.display = why && j === 3 ? '' : 'none';
    tabs.forEach((b, i) => { b.setAttribute('aria-pressed', i === j); b.textContent = JOBS[i].tab + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), task, svg, el('div', { class: 'row' }, ...moves), say, list, el('div', { class: 'row' }, never), reasons); open(0);
});
