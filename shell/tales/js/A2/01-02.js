Tales.start('strange-sums', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  // Each box: its things, its way to add, the nothing, the marked one and its opposite (-1: there is none).
  const Q = [[1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [6, 1]], q = ([a, b]) => b === 1 ? String(a) : `${a}/${b}`, gcd = (a, b) => b ? gcd(b, a % b) : a;
  const BOXES = [
    { things: [0, 1, 2, 3, 4], add: (a, b) => (a + b) % 5, show: String, zero: 0, mark: 2, opp: 3 },
    { things: Q, add: ([a, b], [c, d]) => { const g = gcd(a * c, b * d); return [a * c / g, b * d / g]; }, show: q, zero: 2, mark: 4, opp: 0 },
    { things: [1, 2, 3, 4, 5, 6, 7], add: (a, b) => a + b - 3, show: n => String(n).replace('-', '−'), zero: 2, mark: 4, opp: 0 },
    { things: [1, 2, 3, 4, 6], add: Math.min, show: String, zero: 4, mark: 1, opp: -1 },
    { things: ['00', '10', '01', '11'], add: (a, b) => [0, 1].map(i => (+a[i] + +b[i]) % 2).join(''), show: String, zero: 0, mark: 1, opp: 1 }
  ];
  const NAME = vi ? ['đồng hồ năm giờ', 'bánh răng', 'những lọ dán nhầm nhãn', 'cái rây, số là cỡ lỗ', 'bảng hai công tắc'] : ['a clock with five hours', 'gears', 'jars with wrong labels', 'sieves, the number is the size of the holes', 'panels with two switches'];
  const END = vi ? [
    'Đúng, 2 và 3 bù nhau: 2 ⊕ 3 = 0. Hộp này được lên kệ.',
    'Đúng, 3 ⊕ 1/3 = 1. Ở đây cái không làm gì mang số một. Hộp này được lên kệ.',
    'Đúng, 5 ⊕ 1 = 3. Nhãn nào cũng dán thừa 3, nhưng mấy cái lọ không vì thế mà hỏng. Hộp này được lên kệ.',
    'Đúng, chẳng cái rây nào trả lại được thứ mà cái rây nhỏ đã giữ. Hộp này xuống bếp.',
    'Đúng, 10 ⊕ 10 = 00. Mỗi bảng tự là cái đối của chính nó. Hộp này được lên kệ.'
  ] : [
    'Yes, 2 ⊕ 3 = 0. This box goes on a shelf.',
    'Yes, 3 ⊕ 1/3 = 1. Here the one that does nothing has a one on it. This box goes on a shelf.',
    'Yes, 5 ⊕ 1 = 3. Each label is 3 too large, but the jars are none the worse for it. This box goes on a shelf.',
    'Yes. No sieve gives back what a fine one has kept. This box goes to the kitchen.',
    'Yes, 10 ⊕ 10 = 00. Each panel is its own opposite. This box goes on a shelf.'
  ];
  let t = 0, stage = 0, pair = [], tell = false, over = false;
  const svg = el('svg', { viewBox: '0 0 418 270', role: 'group', 'aria-label': vi ? 'Một cái hộp trong bóng tối' : 'A box in the dark' });
  const title = el('p', { style: 'font-weight:600', 'aria-live': 'polite' }), task = el('p', { 'aria-live': 'polite' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const sum = (i, j) => { const b = BOXES[t]; return b.show(b.add(b.things[i], b.things[j])); };
  function draw() {
    const b = BOXES[t], n = b.things.length, w = Math.min(70, 400 / n), done = stage === 2;
    svg.replaceChildren(el('rect', { width: 418, height: 270, fill: '#24262e' }));
    const slot = (x, s, c) => svg.append(el('rect', { x: x - 42, y: 30, width: 84, height: 72, rx: 9, fill: c, stroke: '#c79a2b', 'stroke-width': 3 }), el('text', { x, y: 78, 'text-anchor': 'middle', 'font-size': 34, fill: '#3b3a36' }, s));
    slot(62, pair.length ? b.show(b.things[pair[0]]) : '', '#f3ead6'); slot(202, pair.length > 1 ? b.show(b.things[pair[1]]) : '', '#f3ead6'); slot(352, pair.length > 1 ? sum(...pair) : '?', '#f6dd9a');
    svg.append(el('text', { x: 132, y: 79, 'text-anchor': 'middle', 'font-size': 36, fill: '#f6dd9a' }, '⊕'), el('text', { x: 277, y: 78, 'text-anchor': 'middle', 'font-size': 36, fill: '#f6dd9a' }, '='));
    b.things.forEach((x, i) => {
      const cx = 209 + (i - (n - 1) / 2) * w, zero = stage > 0 && i === b.zero, mark = stage > 0 && i === b.mark;
      const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': b.show(x), onclick: () => tap(i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } } },
        el('rect', { x: cx - w / 2 + 3, y: 156, width: w - 6, height: 66, rx: 8, fill: zero ? '#8fb08f' : '#c79a2b', stroke: mark ? '#ff7a45' : '#17181d', 'stroke-width': mark ? 6 : 2 }),
        el('text', { x: cx, y: 199, 'text-anchor': 'middle', 'font-size': b.show(x).length > 2 ? 24 : 30, fill: '#17181d' }, b.show(x)));
      svg.append(g);
      if (zero) svg.append(el('text', { x: cx, y: 250, 'text-anchor': 'middle', 'font-size': 20, fill: '#b9d6b9' }, vi ? 'không' : 'nothing'));
    });
    title.textContent = over ? (vi ? 'Năm hộp đã xong, mà vẫn tối.' : 'Five boxes are done, and it is still dark.') : `${vi ? 'Hộp' : 'Box'} ${t + 1} ${vi ? 'trong' : 'of'} 5: ${NAME[t]}`;
    task.textContent = done ? '' : stage === 0 ? (vi ? 'Cái nào không làm thay đổi gì?' : 'Which one changes nothing?') : vi ? `Cái đối của ${b.show(b.things[b.mark])} là cái nào?` : `Which one is the opposite of ${b.show(b.things[b.mark])}?`;
    know.textContent = tell ? (vi ? 'Khoan, để thử thêm' : 'No, I want to try more') : vi ? 'Tôi biết rồi' : 'I know it';
    know.style.display = done ? 'none' : ''; none.style.display = stage === 1 ? '' : 'none'; next.style.display = done && !over ? '' : 'none';
  }
  const finish = () => { stage = 2; tell = false; if (t === 4) over = true; draw(); say.textContent = END[t]; };
  function tap(i) {
    const b = BOXES[t], s = b.show(b.things[i]);
    if (stage === 2) return;
    if (!tell) {
      pair = pair.length === 1 ? [pair[0], i] : [i]; draw();
      say.textContent = pair.length === 1 ? (vi ? `${s} và cái nào nữa?` : `${s} and which other one?`) : `${b.show(b.things[pair[0]])} ⊕ ${s} = ${sum(...pair)}`;
      return;
    }
    tell = false;
    if (stage === 0) {
      if (i === b.zero) { stage = 1; pair = []; draw(); say.textContent = vi ? `Đúng rồi. Ghép với ${s} thì cái nào cũng vẫn là nó.` : `That is right. With ${s} each one stays as it is.`; return; }
      const j = b.things.findIndex((x, k) => b.show(b.add(b.things[i], x)) !== b.show(x)); pair = [i, j]; draw();
      say.textContent = vi ? `Chưa đúng. ${s} ⊕ ${b.show(b.things[j])} = ${sum(i, j)}, vậy là nó có làm thay đổi.` : `No. ${s} ⊕ ${b.show(b.things[j])} = ${sum(i, j)}, so it does change something.`;
    } else if (i === b.opp) { pair = [b.mark, i]; finish(); } else {
      pair = [b.mark, i]; draw();
      say.textContent = vi ? `Chưa đúng. Hai cái ghép lại ra ${sum(b.mark, i)}, mà ta cần ra ${b.show(b.things[b.zero])}.` : `No. The two of them make ${sum(b.mark, i)}, and we need ${b.show(b.things[b.zero])}.`;
    }
  }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const know = button('', () => { tell = !tell; draw(); say.textContent = tell ? (vi ? 'Vậy bạn chạm vào nó đi.' : 'Then touch it.') : hint(); });
  const none = button(vi ? 'Không có cái nào' : 'There is none', () => { if (BOXES[t].opp < 0) { pair = []; finish(); } else say.textContent = vi ? 'Có đấy. Bạn hãy thử ghép nó với từng cái, kể cả với chính nó.' : 'There is one. Try it with each of them, and also with itself.'; });
  const next = button(vi ? 'Hộp tiếp theo' : 'Next box', () => { t++; start(); });
  const hint = () => vi ? 'Chạm vào hai cái để ghép chúng lại.' : 'Touch two of them to put them together.';
  const start = () => { stage = 0; pair = []; tell = over = false; draw(); say.textContent = hint(); };
  box.append(title, svg, task, say, el('div', { class: 'row' }, know, none, next, button(vi ? 'Làm lại từ đầu' : 'Start again', () => { t = 0; start(); })));
  start();
});
