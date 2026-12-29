Tales.start('sorry-letters', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', COL = ['#3f5f8f', '#6b5b8c', '#2f6b5e', '#7a4a3a', '#a5562f', '#8a8d92', '#9b2f3f', '#5b6b4a', '#4a4a55', '#b9975b'];
  // Ten coats and their hooks at the start, and the four coats of the Friends. Three other people is the least for job 1, and two moves are the least for job 2 (sums.py).
  const START = [0, 0, 1, 1, 2, 2, 3, 3, 3, 5], FRIEND = [0, 1, 2, 6], L = 'ABCDEF';
  const task = vi ? ['Việc 1/3: Bạn nào của Nhà hát cũng nhận được thư, và càng ít người khác nhận càng tốt.', 'Việc 2/3: Bây giờ bạn được chuyển hai chiếc áo sang móc khác. Thư phải đến đủ bốn người Bạn và không đến ai khác.', 'Việc 3/3: Ông giám đốc đánh cuộc. Mỗi móc đặt được một xấp thư, trắng hoặc vàng. Có chiếc áo nào nhận được cả thư trắng lẫn thư vàng không?']
    : ['Job 1/3: Each Friend gets a letter, and as few other people as possible.', 'Job 2/3: Now you may move two coats to other hooks. The letters must reach all four Friends and nobody else.', 'Job 3/3: A bet with the director. A hook can have white letters or yellow ones. Can one coat get a white letter and a yellow one?'];
  let job = 0, place = START.slice(), mail = [0, 0, 0, 0, 0, 0], sel = 0, move = false, over = false;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Sáu cái móc, mười chiếc áo và những lá thư' : 'Six hooks, ten coats and the letters' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), head = el('p', {}), modes = el('div', { class: 'row' }), hooks = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t), hx = j => 42 + 67 * j, on = j => place.map((h, i) => i).filter(i => place[i] === j), moved = () => place.filter((h, i) => h !== START[i]).length;
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#e9dcc3' }), el('rect', { x: 8, y: 50, width: 404, height: 9, rx: 3, fill: '#8a5a33', stroke: INK })];
    for (let j = 0; j < 6; j++) {
      const x = hx(j), c = on(j), step = Math.min(34, 76 / Math.max(1, c.length - 1));
      kids.push(el('text', { x: x - 22, y: 44, 'font-size': 16, 'text-anchor': 'middle', fill: INK }, L[j]), el('path', { d: `M${x - 2} 57 v6 q0 6 5 6 q5 0 4 -5`, fill: 'none', stroke: INK, 'stroke-width': 2.4 }), el('rect', { x: x - 33, y: 4, width: 66, height: 228, fill: 'transparent', style: 'cursor:pointer', onclick: () => tap(j) }));
      if (mail[j]) kids.push(el('rect', { x: x - 6, y: 24, width: 28, height: 18, fill: mail[j] === 1 ? '#fffdf7' : '#f0b429', stroke: INK, 'stroke-width': 1.6 }), el('path', { d: mail[j] === 1 ? `M${x - 6} 24 L${x + 8} 35 L${x + 22} 24` : `M${x - 6} 24 L${x + 22} 42 M${x + 22} 24 L${x - 6} 42`, fill: 'none', stroke: INK, 'stroke-width': 1.6 }));
      c.forEach((i, k) => {
        const y = 66 + k * step, g = el('g', { transform: `translate(${x - 3 + k * 5} ${y}) scale(.86)`, style: 'cursor:pointer', onclick: () => move ? choose(i) : tap(j) }, el('path', { d: 'M-9 4 L-24 12 L-31 58 L-20 61 L-15 34 L-19 100 H19 L15 34 L20 61 L31 58 L24 12 L9 4 Q0 12 -9 4 Z', fill: COL[i], stroke: move && i === sel ? '#f0b429' : INK, 'stroke-width': move && i === sel ? 6 : 2, 'stroke-linejoin': 'round' }));
        kids.push(g);
        if (FRIEND.includes(i)) kids.push(el('path', { transform: `translate(${x - 3 + k * 5} ${y + (k < c.length - 1 ? Math.min(23, step - 6) : 50)})`, d: 'M0 -10 l3 7 l7 .6 l-5.4 4.8 l1.7 7 l-6.3 -3.8 l-6.3 3.8 l1.7 -7 l-5.4 -4.8 l7 -.6 Z', fill: '#f4f1e8', stroke: INK, 'stroke-width': 1.4 }));
      });
    }
    svg.replaceChildren(...kids); head.textContent = task[job];
    modes.replaceChildren(...(job === 0 ? [] : [btn(vi ? 'Đặt thư' : 'Put letters', () => { move = false; draw(); say.textContent = vi ? 'Chạm vào một cái móc để đặt thư ở đó.' : 'Tap a hook to put letters there.'; }, !move), btn(vi ? 'Chuyển áo' : 'Move a coat', () => { move = true; choose(sel); }, move), btn(vi ? 'Áo kế tiếp' : 'Next coat', () => { move = true; choose((sel + 1) % 10); })]));
    hooks.replaceChildren(...[...L].map((c, j) => btn(`${vi ? 'Móc' : 'Hook'} ${c}`, () => tap(j), move ? place[sel] === j : mail[j] > 0)));
    tools.replaceChildren(btn(vi ? 'Gửi thư' : 'Send the letters', send), ...(job === 2 ? [btn(vi ? 'Tôi không nhận cuộc này' : 'I do not take this bet', refuse)] : []), btn(vi ? 'Làm lại' : 'Again', start));
  }
  function choose(i) { sel = i; draw(); say.textContent = vi ? `Đang cầm một chiếc áo ở móc ${L[place[i]]}${FRIEND.includes(i) ? ', áo có ngôi sao' : ''}. Chọn móc mới cho nó.` : `You have a coat from hook ${L[place[i]]}${FRIEND.includes(i) ? ', with a star' : ''}. Now choose its new hook.`; }
  function tap(j) {
    if (over) return;
    if (!move) { mail[j] = (mail[j] + 1) % (job === 2 ? 3 : 2); draw(); const n = on(j).length; say.textContent = !mail[j] ? (vi ? `Không còn thư ở móc ${L[j]}.` : `No letters on hook ${L[j]} any more.`) : (vi ? `Thư ${job < 2 ? '' : mail[j] === 1 ? 'trắng ' : 'vàng '}ở móc ${L[j]}: ${n} chiếc áo sẽ nhận được.` : `${job < 2 ? 'Letters' : mail[j] === 1 ? 'White letters' : 'Yellow letters'} on hook ${L[j]}: ${n} ${n === 1 ? 'coat gets' : 'coats get'} one.`); return; }
    const old = place[sel]; place[sel] = j;
    if (job === 1 && moved() > 2) { place[sel] = old; say.textContent = vi ? 'Bạn chỉ được chuyển hai chiếc áo. Hãy trả một chiếc về chỗ cũ trước đã.' : 'You may move two coats only. Put one of them back first.'; return; }
    draw(); say.textContent = vi ? `Chiếc áo bây giờ treo ở móc ${L[j]}.${job === 1 ? ` Đã chuyển ${moved()}/2.` : ''}` : `The coat now hangs on hook ${L[j]}.${job === 1 ? ` Moved: ${moved()} of 2.` : ''}`;
  }
  function send() {
    if (over) return;
    if (job === 2) { say.textContent = mail.includes(1) && mail.includes(2) ? (vi ? 'Mười chiếc áo đã được xem hết. Không chiếc nào nhận được cả hai màu.' : 'All ten coats have been looked at. None of them got both colours.') : (vi ? 'Phải có ít nhất một móc thư trắng và một móc thư vàng đã.' : 'First you need a hook with white letters and a hook with yellow ones.'); return; }
    const miss = FRIEND.filter(i => !mail[place[i]]).length, other = place.filter((h, i) => mail[h] && !FRIEND.includes(i)).length;
    if (miss) { say.textContent = vi ? `Còn ${miss} người Bạn chưa có thư.` : `${miss} of the Friends ${miss === 1 ? 'has' : 'have'} no letter.`; return; }
    if (other > (job ? 0 : 3)) { say.textContent = vi ? `Đủ bốn người Bạn, nhưng ${other} người khác cũng nhận được thư. ${job ? 'Hãy chuyển áo.' : 'Có thể ít hơn.'}` : `All four Friends, but ${other} ${other === 1 ? 'other person gets' : 'other people get'} a letter too. ${job ? 'Move a coat.' : 'It can be done with fewer.'}`; return; }
    job++; move = false; mail = [0, 0, 0, 0, 0, 0]; draw();
    say.textContent = job === 1 ? (vi ? 'Đủ bốn người Bạn, kèm ba người hàng xóm. Áo mà treo thế này thì không thể ít hơn được.' : 'All four Friends, and three neighbours. As long as the coats hang like this, it cannot be fewer.') : (vi ? 'Đúng bốn lá thư. Bây giờ các ngôi sao không còn hàng xóm, nên đi đến móc rồi quay về là gặp đúng những người ấy.' : 'Exactly four letters. The stars have no neighbours any more, and so the way to the hooks and back ends where it began.');
  }
  function refuse() { over = true; say.textContent = vi ? 'Tiếc quá, ông giám đốc nói. Mỗi chiếc áo chỉ ở một cái móc, nên từ hai nhóm móc rời nhau, không bao giờ có chiếc áo nào về hai lần.' : 'A pity, says the director. Each coat has only one hook, and so no coat ever comes back from two bunches of hooks that have nothing in common.'; }
  function start() { job = 0; place = START.slice(); mail = [0, 0, 0, 0, 0, 0]; sel = 0; move = false; over = false; draw(); say.textContent = vi ? 'Chạm vào một cái móc để đặt thư ở đó.' : 'Tap a hook to put letters there.'; }
  box.append(head, svg, modes, hooks, say, tools);
  start();
});
