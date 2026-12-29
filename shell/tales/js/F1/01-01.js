Tales.start('toll-box', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // w: white drawer, b: black drawer, u: one of the two, x: comes back, l: never comes to rest
  const papers = [
    ['l', 'This sentence is false.', 'Câu này sai.', 'In the black drawer it is false, as it says, so it belongs in the white one. In the white drawer what it says must hold, so it belongs in the black one.', 'Ở ngăn đen thì nó sai, đúng như nó nói, nên nó phải sang ngăn trắng. Ở ngăn trắng thì điều nó nói phải là thật, nên nó phải sang ngăn đen.'],
    ['b', '91 is a prime number.', '91 là số nguyên tố.', '91 is 7 times 13. The sentence is false, and a false sentence is good money.', '91 là 7 nhân 13. Câu này sai, mà câu sai là tiền tốt.'],
    ['x', 'She has a black cat.', 'Cô ấy có một con mèo đen.', 'Nobody has said who she is. Put in a name, and the box will take it.', 'Chưa ai nói cô ấy là ai. Điền một cái tên vào thì hòm sẽ nhận.'],
    ['b', 'This sentence has six words.', 'Câu này có sáu tiếng.', 'It has five. A sentence may speak about itself, and it may be wrong about itself.', 'Nó có năm tiếng. Một câu được nói về chính nó, và cũng được nói sai về chính nó.'],
    ['u', 'There is no end to the pairs of primes like 11 and 13, with a difference of 2.', 'Các cặp số nguyên tố hơn kém nhau 2, như 11 và 13, nhiều không bao giờ hết.', 'It states something, so it lies in a drawer. No one has a proof, and no one has a last pair.', 'Nó khẳng định một điều, nên nó nằm trong một ngăn. Chưa ai có chứng minh, và cũng chưa ai có cặp cuối cùng.'],
    ['x', 'x + 3 = 5', 'x + 3 = 5', 'It waits for a number. With 2 for x it is true, and with 7 for x it is false.', 'Nó đang đợi một con số. Cho x là 2 thì nó đúng, cho x là 7 thì nó sai.'],
    ['w', '2 is an even number and a prime number.', '2 vừa là số chẵn vừa là số nguyên tố.', 'Both parts are so. It is the only number that can say this.', 'Cả hai vế đều đúng. Chỉ có mỗi số 2 nói được câu này.'],
    ['l', 'This paper is not going into the white drawer.', 'Tờ giấy này sẽ không vào ngăn trắng.', 'If it stays in the black drawer, it was right, and then it belongs in the white one. If it stays in the white drawer, it was wrong. It is the first paper in another coat.', 'Nếu nó ở lại ngăn đen thì nó nói đúng, nên nó phải sang ngăn trắng. Nếu nó ở lại ngăn trắng thì nó nói sai. Vẫn là tờ giấy đầu tiên, chỉ thay áo.'],
    ['x', 'Give the cat some milk.', 'Cho con mèo ít sữa đi.', 'An order can be followed or not. It cannot be true.', 'Mệnh lệnh thì có thể làm theo hoặc không. Nó không thể đúng.']];
  const ways = [['w', vi ? 'Ngăn trắng: đúng' : 'White drawer: true'], ['b', vi ? 'Ngăn đen: sai' : 'Black drawer: false'], ['u', vi ? 'Một trong hai ngăn, chưa ai biết ngăn nào' : 'One of the two, and nobody knows which'], ['x', vi ? 'Bị trả ra' : 'It comes back'], ['l', vi ? 'Không bao giờ nằm yên' : 'It never comes to rest']];
  const spot = { top: [210, 30], w: [118, 132], b: [302, 132], x: [210, 232], u: [210, 132] };
  let i = 0, right = 0, done = 0, timers = [], open = true;
  const slip = el('g', {}, el('rect', { x: -30, y: -17, width: 60, height: 34, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5 }), ...[-6, 1, 8].map(y => el('line', { x1: -20, x2: y === 8 ? 6 : 20, y1: y, y2: y, stroke: '#8a857a', 'stroke-width': 2 })));
  const at = p => slip.setAttribute('transform', `translate(${spot[p].join(' ')})`);
  const drawer = (x, k) => [el('rect', { x, y: 140, width: 140, height: 52, rx: 3, fill: '#96704e', stroke: INK, 'stroke-width': 1.5 }), el('circle', { cx: x + 70, cy: 168, r: 11, fill: k, stroke: INK, 'stroke-width': 1.5 })];
  const cloth = el('g', {}, el('path', { d: 'M40 84 H380 V152 Q352 142 324 152 T267 152 T210 152 T153 152 T96 152 T40 152 Z', fill: '#7a3b2e' }), el('text', { x: 210, y: 128, 'font-size': 30, 'text-anchor': 'middle', fill: '#fffdf7' }, '?'));
  const svg = el('svg', { viewBox: '0 0 420 256', role: 'img', 'aria-label': vi ? 'Chiếc hòm với ngăn trắng, ngăn đen và cửa lật ở dưới' : 'The box with the white drawer, the black drawer and the flap at the bottom' },
    el('rect', { width: 420, height: 256, fill: '#efe9dc' }), el('rect', { x: 34, y: 66, width: 352, height: 144, rx: 8, fill: '#6b4a32', stroke: INK, 'stroke-width': 2 }), el('rect', { x: 48, y: 78, width: 324, height: 118, fill: '#caa57c' }),
    el('path', { d: 'M156 40 H264 L232 78 H188 Z', fill: '#c9a13b', stroke: INK, 'stroke-width': 1.5 }), slip, ...drawer(48, '#ffffff'), ...drawer(232, '#1f1d1b'), cloth, el('rect', { x: 166, y: 204, width: 88, height: 8, fill: '#d8d2c2', stroke: INK }));
  const words = el('p', { class: 'say' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  words.style.fontWeight = 'bold';
  const buttons = ways.map(([k, name]) => el('button', { type: 'button', onclick: () => guess(k) }, name));
  const next = el('button', { type: 'button', onclick: () => { i = (i + 1) % papers.length; if (!i) right = done = 0; lay(); } }, vi ? 'Tờ giấy tiếp theo' : 'The next paper');
  function lay() {
    timers.forEach(clearTimeout); timers = []; open = true; at('top'); cloth.style.display = 'none';
    words.textContent = papers[i][vi ? 2 : 1]; buttons.forEach(b => { b.disabled = false; b.setAttribute('aria-pressed', false); }); next.style.display = 'none';
    say.textContent = vi ? `Tờ ${i + 1} trên ${papers.length}. Chuyện gì sẽ xảy ra với nó?` : `Paper ${i + 1} of ${papers.length}. What will happen to it?`;
  }
  function guess(k) {
    if (!open) return;
    open = false; done++;
    const p = papers[i], good = p[0] === k; right += good;
    buttons.forEach((b, n) => { b.disabled = true; b.setAttribute('aria-pressed', ways[n][0] === k); });
    const end = () => { say.textContent = `${good ? (vi ? 'Đúng rồi.' : 'That is right.') : (vi ? 'Không phải.' : 'No.')} ${ways.find(w => w[0] === p[0])[1]}. ${p[vi ? 4 : 3]} ${vi ? `Đoán đúng ${right} trên ${done}.` : `Right so far: ${right} of ${done}.`}`; next.style.display = ''; next.textContent = i === papers.length - 1 ? (vi ? 'Chơi lại từ đầu' : 'Start again') : (vi ? 'Tờ giấy tiếp theo' : 'The next paper'); };
    if (p[0] === 'l' && !still) { say.textContent = vi ? 'Tích, tắc...' : 'Tick, tack...'; [...'bwbwbwbwb'].forEach((d, n) => timers.push(setTimeout(() => at(d), 200 + 2400 * (1 - .8 ** n)))); timers.push(setTimeout(end, 2600)); return; }
    at(p[0] === 'l' ? 'b' : p[0]); if (p[0] === 'u') cloth.style.display = ''; end();
  }
  box.append(svg, words, el('div', { class: 'row' }, ...buttons), say, el('div', { class: 'row' }, next)); lay();
});
