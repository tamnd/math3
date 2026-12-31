// Two plays: eighteen paper clips on twelve envelopes, and a bet on cards in the dark.
Tales.start('paper-clips', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', TINT = ['#2a6fbb', '#d9730d', '#8a4b8f'];
  const NAME = vi ? ['ướt', 'rách', 'dấu chân'] : ['wet', 'torn', 'paw prints'], COLOUR = vi ? ['Xanh dương', 'Cam', 'Tím'] : ['Blue', 'Orange', 'Purple'];
  const start = () => Array.from({ length: 12 }, (_, i) => [i < 6, i < 6, i < 6]);
  const PAIRS = [[0, 1], [0, 2], [1, 2]], found = new Set();
  let on = start(), hand = 0;
  const svg = el('svg', { viewBox: '0 0 640 250', role: 'img', 'aria-label': vi ? 'Mười hai phong bì, mỗi phong bì mang những chiếc kẹp nhiều màu.' : 'Twelve envelopes with paper clips in three colours.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const colours = COLOUR.map((_, j) => button('', '', () => { hand = j; show(); }));
  const places = on.map((_, i) => button(String(i + 1), '', () => { on[i][hand] = !on[i][hand]; show(); }));
  const clip = (x, y, stroke) => el('path', { d: `M${x - 6} ${y + 14} V${y - 9} a6 6 0 0 1 12 0 V${y + 17} a9 9 0 0 1 -18 0 V${y - 4}`, fill: 'none', stroke, 'stroke-width': 4, 'stroke-linecap': 'round' });
  function show() {
    const kids = [];
    on.forEach((clips, i) => {
      const x = 8 + (i % 6) * 105, y = 26 + Math.floor(i / 6) * 118;
      kids.push(el('rect', { x, y, width: 98, height: 80, fill: '#f6f1e7', stroke: INK, 'stroke-width': 1.5 }), el('polyline', { points: `${x},${y} ${x + 49},${y + 42} ${x + 98},${y}`, fill: 'none', stroke: '#b5b0a5', 'stroke-width': 1.5 }),
        el('text', { x: x + 49, y: y + 70, 'text-anchor': 'middle', 'font-size': 20, fill: INK }, String(i + 1)));
      clips.forEach((has, j) => { if (has) kids.push(clip(x + 22 + 27 * j, y + 4, TINT[j])); });
      places[i].setAttribute('aria-pressed', String(clips[hand]));
      places[i].setAttribute('aria-label', vi ? `Phong bì ${i + 1}: ${clips[hand] ? 'bỏ' : 'thêm'} kẹp ${COLOUR[hand].toLowerCase()}` : `Envelope ${i + 1}: ${clips[hand] ? 'take off' : 'put on'} a ${COLOUR[hand].toLowerCase()} clip`);
    });
    svg.replaceChildren(...kids);
    colours.forEach((c, j) => {
      c.textContent = (hand === j ? '● ' : '○ ') + COLOUR[j]; c.setAttribute('aria-pressed', String(hand === j));
      c.setAttribute('aria-label', vi ? `Cầm kẹp ${COLOUR[j].toLowerCase()}, nghĩa là ${NAME[j]}` : `Take the ${COLOUR[j].toLowerCase()} clips, for ${NAME[j]}`);
    });
    const list = [0, 1, 2].map(j => on.filter(c => c[j]).length), pair = PAIRS.map(([a, b]) => on.filter(c => c[a] && c[b]).length), all = on.filter(c => c.every(Boolean)).length, hurt = on.filter(c => c.some(Boolean)).length;
    let s = NAME.map((n, j) => `${n} ${list[j]}`).join(', ') + '. ' + (vi ? 'Chung: ' : 'On both: ') + PAIRS.map(([a, b], k) => `${NAME[a]} ${vi ? 'và' : 'and'} ${NAME[b]} ${pair[k]}`).join(', ') + '. ';
    s = s[0].toUpperCase() + s.slice(1);
    if (list.every(v => v === 6) && pair.every(v => v === 3)) {
      found.add(hurt);
      const sizes = [...found].sort((a, b) => a - b).join(', ');
      s += vi ? `Đúng luật! ${hurt} phong bì hỏng, trong đó ${all} cái mang đủ ba màu. Các số bạn đã tìm được: ${sizes}. ` : `That keeps the rules! ${hurt} envelopes are damaged, and the number with all three colours is ${all}. Numbers that you have found: ${sizes}. `;
      s += found.size === 4 ? (vi ? 'Không còn số nào khác.' : 'There are no others.') : (vi ? 'Còn số khác nữa.' : 'There are others.');
    } else s += vi ? 'Cần: mỗi danh sách 6, mỗi cặp chung 3.' : 'Wanted: 6 on each list, 3 on each pair.';
    say.textContent = s;
  }
  box.append(svg, say,
    el('p', {}, vi ? 'Chọn màu kẹp, rồi bấm số của phong bì để thêm hoặc bỏ kẹp:' : 'Choose a colour, then press the number of an envelope to put a clip on or take it off:'),
    el('div', { class: 'row' }, ...colours), el('div', { class: 'row' }, ...places),
    el('div', { class: 'row' }, button(vi ? 'Làm lại từ đầu' : 'Begin again', vi ? 'Trả các kẹp về chỗ lúc đầu' : 'Put all clips back as at the start', () => { on = start(); show(); })));
  show();
});

Tales.start('dark-cups', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a';
  let n = 5, cards = [2, 5, 3, 1, 4], wins = Array(11).fill(0), rounds = Array(11).fill(0);
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Trên: các thẻ trong cốc ở lượt cuối. Dưới: phần số lượt thắng ứng với từng số thẻ.' : 'Above: the cards in their cups in the last round. Below: the share of rounds won for each number of cards.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, fill = INK, size = 18, weight = 400) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': weight, fill }, String(s));
  const mix = () => { cards = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; } };
  const right = () => cards.filter((c, i) => c === i + 1).length;
  function show() {
    const kids = [];
    cards.forEach((c, i) => {
      const x = 320 + (i - (n - 1) / 2) * 61, good = c === i + 1;
      kids.push(el('rect', { x: x - 16, y: 6, width: 32, height: 50, rx: 3, fill: good ? ORANGE : '#fff', stroke: INK, 'stroke-width': 1.5 }), text(x, 32, c, good ? '#fff' : INK, 20, 700),
        el('polygon', { points: `${x - 27},46 ${x + 27},46 ${x + 20},100 ${x - 20},100`, fill: '#cfe0f2', stroke: INK, 'stroke-width': 1.5 }), text(x, 81, i + 1, INK, 20, 700));
    });
    const X = k => 60 + (k - 1) * 58, Y = v => 292 - v * 260;
    kids.push(el('line', { x1: 24, x2: 620, y1: Y(0), y2: Y(0), stroke: INK, 'stroke-width': 1.5 }));
    for (let k = 1; k <= 10; k++) {
      const share = rounds[k] ? wins[k] / rounds[k] : 0;
      if (rounds[k]) kids.push(el('rect', { x: X(k) - 20, y: Y(share), width: 40, height: 260 * share, fill: k === n ? BLUE : '#9dbfe0' }), text(X(k), Math.max(Y(share) - 6, 126), num(share, 2), INK, 17));
      kids.push(text(X(k), 316, k, k === n ? BLUE : GREY, 19, k === n ? 700 : 400));
    }
    svg.replaceChildren(...kids);
    const r = right();
    let s = vi ? `${n} tấm thẻ. Lượt cuối: ${r ? `${r} tấm đúng cốc, thua` : 'không tấm nào đúng cốc, thắng'}. ` : `${n} ${n === 1 ? 'card' : 'cards'}. Last round: ${r ? `${r} right, so it is lost` : 'none right, so it is won'}. `;
    s += rounds[n] ? (vi ? `Thắng ${wins[n]} trong ${rounds[n]} lượt, tỉ lệ ${num(wins[n] / rounds[n], 3)}. ` : `Won: ${wins[n]} of ${rounds[n]} rounds, a share of ${num(wins[n] / rounds[n], 3)}. `) : (vi ? 'Chưa ghi lượt nào. ' : 'No round is written down yet. ');
    if (rounds.slice(1).every(v => v >= 1000)) s += vi ? 'Bạn đã thử đủ mười số. Bạn sẽ lấy mấy tấm? Trong hình, sáu tấm với mười tấm khác nhau được chút nào không?' : 'You have tried all ten numbers. How many cards do you take? And can you tell six cards from ten in this picture?';
    say.textContent = s;
  }
  const play = k => () => { for (let j = 0; j < k; j++) { mix(); rounds[n]++; if (!right()) wins[n]++; } show(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const take = d => () => { n = Math.min(10, Math.max(1, n + d)); mix(); show(); };
  box.append(svg, say, el('div', { class: 'row' },
    button(vi ? 'Bớt một thẻ' : 'One card less', vi ? 'Chơi với ít hơn một thẻ' : 'Play with one card less', take(-1)), button(vi ? 'Thêm một thẻ' : 'One card more', vi ? 'Chơi với nhiều hơn một thẻ' : 'Play with one card more', take(1)),
    button(vi ? 'Một lượt' : 'One round', vi ? 'Chơi một lượt' : 'Play one round', play(1)), button(vi ? '1000 lượt' : '1000 rounds', vi ? 'Chơi một nghìn lượt' : 'Play a thousand rounds', play(1000)),
    button(vi ? 'Xóa bảng' : 'Clear', vi ? 'Xóa các lượt đã ghi' : 'Clear all rounds', () => { wins.fill(0); rounds.fill(0); show(); })));
  show();
});
