// Nell's strips: a story and its strip with one hidden number. The child says "add" or "take away", and then the number appears.
Tales.start('hidden-number', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  const W = vi ? {
    strip: 'Băng giấy', hidden: 'số đang trốn', add: 'Cộng', take: 'Trừ', next: 'Chuyện sau', back: 'Chuyện trước', again: 'Chơi lại chuyện này',
    story: (i, n) => `Chuyện ${i} trong ${n} chuyện.`, ask: 'Muốn tìm số có dấu hỏi thì cộng hay trừ?', two: 'Hai băng cùng bắt đầu sát tường. Băng nào dài hơn, khúc nào thừa ra?', yes: 'Đúng như em nói.', no: 'Lần này khác với em nói.', names: ['Bác Abel', 'Euclid', 'Oliver', 'Alice'],
  } : {
    strip: 'The strip', hidden: 'the hidden number', add: 'Add', take: 'Take away', next: 'Next story', back: 'Story before', again: 'This story once more',
    story: (i, n) => `Story ${i} of ${n}.`, ask: 'The question mark hides a number. Do you add or take away to find it?', two: 'Both strips start at the wall. Which one is longer, and what sticks out?', yes: 'It is as you said.', no: 'This time it is not as you said.', names: ['Abel', 'Euclid', 'Oliver', 'Alice'],
  };
  // rows: a name or '', the parts with their paper, and the whole over them or ''. A hidden number is negative.
  const stories = [
    { plus: true, sum: '34 + 25 = 59', rows: [['', [[34, 0], [25, 1]], -59]], text: vi ? 'Trên cầu tàu có 34 con hải âu. 25 con nữa bay tới. Bây giờ có bao nhiêu con?' : '34 gulls sit on the jetty, and 25 more come. How many are there now?', why: vi ? 'Số đang trốn là số tất cả.' : 'The whole was hidden.' },
    { plus: false, sum: '80 − 35 = 45', rows: [['', [[35, 0], [-45, 1]], 80]], text: vi ? 'Trên cầu tàu có 80 con hải âu. 35 con bay đi. Còn lại bao nhiêu con?' : '80 gulls sit on the jetty, and 35 of them fly away. How many stay?', why: vi ? 'Số đang trốn là một phần.' : 'A part was hidden.' },
    { plus: true, sum: '32 + 16 = 48', rows: [['', [[32, 0], [16, 1]], -48]], text: vi ? 'Alice cho bạn 16 vỏ sò. Cô bé còn lại 32 vỏ. Lúc đầu Alice có bao nhiêu vỏ sò?' : 'Alice gives away 16 shells, and 32 are left. How many did she have before?', why: vi ? 'Alice cho đi mà ta vẫn cộng, vì số đang trốn là số tất cả.' : 'Alice gives something away, and still you add, because the whole was hidden.' },
    { plus: false, sum: '63 − 27 = 36', rows: [['', [[27, 0], [-36, 1]], 63]], text: vi ? 'Trong lọ có 27 chiếc cúc. Cô Nell bỏ thêm vào, bây giờ có 63 chiếc. Cô đã bỏ thêm bao nhiêu chiếc?' : 'There are 27 buttons in a jar. Nell puts more in, and now there are 63. How many did she put in?', why: vi ? 'Cô Nell bỏ thêm vào mà ta vẫn trừ, vì số đang trốn là một phần.' : 'Nell puts more in, and still you take away, because a part was hidden.' },
    { plus: false, sum: '64 − 41 = 23', rows: [[0, [[41, 2], [-23, 2]], 64], [1, [[41, 0]], '']], text: vi ? 'Bác Abel bắt được 64 con cá, mèo Euclid bắt được 41 con. Bác Abel bắt được nhiều hơn bao nhiêu con?' : 'Abel has caught 64 fish, and Euclid, the cat, has caught 41. How many more has Abel caught?', why: vi ? 'Bớt đi phần cả hai cùng có thì còn lại khúc thừa ra.' : 'Take away what both have, and the piece that sticks out is left.' },
    { plus: true, sum: '30 + 17 = 47', rows: [[2, [[30, 2], [17, 2]], -47], [3, [[30, 0]], '']], text: vi ? 'Alice có 30 quả lê, ít hơn Oliver 17 quả. Oliver có bao nhiêu quả lê?' : 'Alice has 30 pears. That is 17 fewer than Oliver has. How many pears does Oliver have?', why: vi ? 'Nghe thấy “ít hơn” mà ta vẫn cộng. Băng của Oliver dài bằng băng của Alice, rồi thêm một khúc 17.' : 'The word is “fewer”, and still you add. Oliver’s strip is as long as Alice’s, and 17 longer.' },
  ];
  const PAPER = ['#fffdf7', '#a9c9e8', '#f3cf73'];
  let at = 0, open = false;
  const svg = el('svg', { viewBox: '0 0 420 230', role: 'img' }), story = el('p', { class: 'say' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const words = (x, y, t, size, anchor = 'middle') => { const g = el('text', { x, y, 'font-family': 'Helvetica, Arial, sans-serif', 'font-size': size, 'font-weight': 700, 'text-anchor': anchor, fill: '#35322c' }); g.textContent = t; return g; };
  const label = n => n < 0 && !open ? '?' : String(Math.abs(n));
  const draw = () => {
    const { rows } = stories[at], two = rows.length === 2, heard = [];
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 420, height: 230, rx: 10, fill: '#cfa673' }));
    const x0 = two ? 30 : 20, unit = two ? 5.5 : 4.7;
    if (two) svg.append(el('rect', { x: x0 - 12, y: 52, width: 12, height: 168, fill: '#8a6238' }));
    rows.forEach(([who, parts, whole], r) => {
      const y = two ? 62 + 90 * r : 100, h = two ? 50 : 62;
      let x = x0;
      if (who !== '') heard.push(W.names[who]);
      parts.forEach(([n, paper], i) => {
        const w = Math.abs(n) * unit, lost = n < 0 && !open;
        svg.append(el('rect', { x, y, width: w, height: h, fill: PAPER[paper], stroke: '#35322c', 'stroke-width': 2, ...(lost ? { 'stroke-dasharray': '7 5' } : {}) }), words(x + w / 2, y + h / 2 + 9, label(n), 26));
        heard.push(n < 0 && !open ? W.hidden : Math.abs(n)); x += w;
      });
      if (who !== '') svg.append(words(x0 + 2, r ? y + h + 22 : y - 36, W.names[who], 17, 'start'));
      if (whole !== '') {
        const m = (x0 + x) / 2;
        svg.append(el('path', { d: `M${x0} ${y - 6} q0 -10 10 -10 H${m - 10} q10 0 10 -8 q0 8 10 8 H${x - 10} q10 0 10 10`, fill: 'none', stroke: '#35322c', 'stroke-width': 2.6 }), words(m, y - 30, label(whole), 26));
        heard.push(whole < 0 && !open ? W.hidden : Math.abs(whole));
      }
    });
    svg.setAttribute('aria-label', `${W.strip}: ${heard.join(', ')}`);
  };
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const row = (...b) => el('div', { class: 'row', role: 'group' }, ...b);
  const picks = row(button(W.add, () => answer(true)), button(W.take, () => answer(false)));
  const again = button(W.again, () => go(at, picks.firstChild)), back = button(W.back, () => go(at - 1)), next = button(W.next, () => go(at + 1));
  const go = (i, first) => {
    at = i; open = false; draw();
    story.textContent = `${W.story(at + 1, stories.length)} ${stories[at].text}`; say.textContent = (stories[at].rows.length === 2 ? `${W.two} ` : '') + W.ask;
    picks.style.display = ''; again.style.display = 'none';
    back.disabled = at === 0; next.disabled = at === stories.length - 1;
    if (first) first.focus({ preventScroll: true });
  };
  const answer = plus => {
    const s = stories[at];
    open = true; draw();
    say.textContent = `${plus === s.plus ? W.yes : W.no} ${s.sum}. ${s.why}`;
    picks.style.display = 'none'; again.style.display = '';
    (at < stories.length - 1 ? next : again).focus({ preventScroll: true });
  };
  go(0);
  box.append(story, svg, say, picks, row(back, again, next));
});
