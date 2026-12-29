Tales.start('one-room', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 190, INK = '#3b3a36', PAPER = '#fffdf7', RED = '#c2410c', GREEN = '#15803d', BLUE = '#1d4ed8', WOOD = '#8a6a3c';
  const m = n => String(n).replace('-', '−'), SLIPS = [0, 3, 4, 5, 6], ROOMS = [t('First room', 'Phòng đầu'), t('Second room', 'Phòng thứ hai'), t('Third room', 'Phòng thứ ba')];
  const JOBS = [{ name: t('Second room', 'Phòng thứ hai'), k: 1 }, { name: t('Third room', 'Phòng thứ ba'), k: 2 }, { name: t('First room', 'Phòng đầu'), k: 0 }];
  let j = 0, c; const done = JOBS.map(() => false);
  // The hand of each room as two numbers. Third room: a hand up plus b hands a third further.
  const hands = () => { const [c0, c3, c4, c5, c6] = c; return [[c0, 0], [c0 + c4 - c6, c5 - c3], [c0 + c3 + c6 - c5, c4 - c5]]; };
  const state = v => v[0] === 0 && v[1] === 0 ? 0 : v[0] === 1 && v[1] === 0 ? 1 : 2, S3 = Math.sqrt(3) / 2;
  const xy = (k, v) => k === 2 ? [S3 * v[1], v[0] - v[1] / 2] : [v[1], v[0]];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('Three rooms, each with what is left in it', 'Ba phòng, mỗi phòng còn lại những gì') });
  const shows = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), nums = SLIPS.map(() => el('span'));
  const tabs = JOBS.map((x, i) => el('button', { type: 'button', onclick: () => open(i) }, x.name));
  const rows = SLIPS.map((s, i) => el('div', { class: 'row' }, t(`Slip ${s}: `, `Mảnh số ${s}: `), el('button', { type: 'button', 'aria-label': t(`less of slip ${s}`, `bớt mảnh số ${s}`), onclick: () => step(i, -1) }, '−'), nums[i], el('button', { type: 'button', 'aria-label': t(`more of slip ${s}`, `thêm mảnh số ${s}`), onclick: () => step(i, 1) }, '+')));
  const WORD = [t('quiet', 'im'), t('as at the start', 'như lúc đầu'), t('changed', 'đã khác')];
  function step(i, d) {
    c[i] = Math.max(-3, Math.min(3, c[i] + d)); const s = hands().map(state), own = JOBS[j].k, loud = [0, 1, 2].filter(k => k !== own && s[k]);
    if (s[own] === 1 && !loud.length) {
      done[j] = true;
      say.textContent = [t('Only the first room is left. It is slip 0 with the two other rooms taken away.', 'Chỉ còn phòng đầu. Đó là mảnh số 0 sau khi đã bớt đi hai phòng kia.'), t('Only the second room is left. Slip 3 and slip 5 cancel there, and slip 4 has come home.', 'Chỉ còn phòng thứ hai. Ở đó mảnh số 3 và mảnh số 5 triệt tiêu nhau, còn mảnh số 4 thì vừa về đến nhà.'), t('Only the third room is left. Four in a row are nothing in the second room, and in the third one the last of them stands alone.', 'Chỉ còn phòng thứ ba. Bốn mảnh liền nhau thì phòng thứ hai ra không, còn ở phòng thứ ba mảnh cuối đứng lại một mình.')][own];
    } else if (own && c[0]) say.textContent = t('Slip 0 is the only one that shows in the first room. If that room must be quiet, you cannot use it.', 'Trong phòng đầu chỉ mảnh số 0 là còn thấy. Muốn phòng ấy im thì không dùng nó được.');
    else if (!own && c[0] !== 1) say.textContent = t('The first room is dead after three beats. Only slip 0 still shows it, so you need that slip once.', 'Sau ba nhịp phòng đầu đã tắt. Chỉ mảnh số 0 còn cho thấy nó, nên bạn cần mảnh ấy một lần.');
    else if (loud.length) say.textContent = loud.length === 2 ? t('Two rooms that must be quiet still show something.', 'Hai phòng phải im thì vẫn còn đang chỉ.') : t(`${ROOMS[loud[0]]}: this one must be quiet, and it is not yet.`, `${ROOMS[loud[0]]}: phòng này phải im mà chưa im.`);
    else say.textContent = s[own] ? t('Two rooms are quiet. But the hand in the last one is not where it was at the start.', 'Hai phòng đã im. Nhưng kim trong phòng còn lại không ở chỗ lúc đầu.') : t('Now all three rooms are quiet. One of them should still speak.', 'Bây giờ cả ba phòng đều im. Phải còn một phòng lên tiếng chứ.');
    draw();
  }
  function open(i) {
    j = i; c = [i === 2 ? 1 : 0, 0, 0, 0, 0];
    say.textContent = [t('Add slips until only the first room shows something. You may also take slips away.', 'Hãy thêm bớt các mảnh cho đến khi chỉ còn phòng đầu lên tiếng.'), t('Make the first and the third room quiet. The hand in the second room must point up.', 'Hãy làm cho phòng đầu và phòng thứ ba im. Kim trong phòng thứ hai phải chỉ lên trên.'), t('Make the first and the second room quiet. The hand in the third room must point up.', 'Hãy làm cho phòng đầu và phòng thứ hai im. Kim trong phòng thứ ba phải chỉ lên trên.')][JOBS[i].k]; draw();
  }
  function draw() {
    const v = hands(), s = v.map(state), own = JOBS[j].k, g = [el('rect', { width: W, height: H, fill: '#f6f1e3' })];
    const tx = (x, y, w, z, f) => el('text', { x, y, 'font-size': z, 'font-weight': 700, 'text-anchor': 'middle', fill: f }, w), COL = [WOOD, BLUE, GREEN];
    v.forEach((h, k) => {
      const x = 80 + k * 150, y = 88, R = 56, good = s[k] === (k === own ? 1 : 0);
      g.push(el('circle', { cx: x, cy: y, r: R, fill: s[k] ? PAPER : '#dfe3e6', stroke: k === own ? COL[k] : INK, 'stroke-width': k === own ? 5 : 2 }));
      if (k === 0) g.push(tx(x, y + 13, m(h[0]), 38, h[0] ? WOOD : INK));
      else {
        for (let i = 0, n = k === 1 ? 4 : 3; i < n; i++) { const a = 2 * Math.PI * i / n; g.push(el('circle', { cx: x + 48 * Math.sin(a), cy: y - 48 * Math.cos(a), r: 2.4, fill: INK })); }
        const [p, q] = xy(k, h), L = Math.hypot(p, q);
        if (!s[k]) g.push(tx(x, y + 11, '0', 32, INK));
        else { const z = Math.min(1, 1.25 / L) * 38, u = p / L, w = q / L, X = x + p * z, Y = y - q * z; g.push(el('path', { d: `M${x} ${y} L${X} ${Y}`, stroke: COL[k], 'stroke-width': 4 }), el('path', { d: `M${X + 7 * u} ${Y - 7 * w} L${X - 6 * w - 5 * u} ${Y - 6 * u + 5 * w} L${X + 6 * w - 5 * u} ${Y + 6 * u + 5 * w} Z`, fill: COL[k] })); }
      }
      g.push(tx(x, 20, ROOMS[k], 14, COL[k]), tx(x, 172, WORD[s[k]] + (good ? ' ✓' : ''), 14, good ? GREEN : RED));
    });
    svg.replaceChildren(...g); nums.forEach((n, i) => { n.textContent = ` ${m(c[i])} `; });
    shows.textContent = ROOMS.map((r, k) => `${r}: ${WORD[s[k]]}.`).join(' ');
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = JOBS[i].name + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, shows, ...rows, say); open(0);
});
