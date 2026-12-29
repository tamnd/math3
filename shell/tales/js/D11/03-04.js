Tales.start('empty-bag', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', DARK = '#6b4526', COL = ['#b04a5a', '#a9793f', '#5f8f6b'], SIZE = [22, 15, 8], MANY = [0, 1, 3, 10, 100, 9000], OLIVER = 12004;
  const NAME = t(['apple', 'walnut', 'pea'], ['bi to như quả táo', 'bi to như quả óc chó', 'bi to như hạt đậu']);
  let bag, fallen, mark, put;
  const big = n => String(n).replace(/\B(?=(\d{3})+$)/g, vi ? '\u00a0' : ','), time = n => { const h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, s = n % 60; return (h ? t(`${h} h `, `${h} giờ `) : '') + (h || m ? t(`${m} min `, `${m} phút `) : '') + t(`${s} s`, `${s} giây`); };
  const svg = el('svg', { viewBox: '0 0 418 312', role: 'group', 'aria-label': t('The open bag, and the three numbers of apples, walnuts and peas', 'Cái túi cắt ngang, và ba con số: táo, óc chó, đậu') }), say = el('p', { class: 'say', 'aria-live': 'polite' }), choice = el('div', { class: 'row' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s), disc = (x, y, k, r) => el('circle', { cx: x, cy: y, r: r || SIZE[k], fill: COL[k], stroke: INK, 'stroke-width': 1.8 });
  function inside() {
    const out = [], shown = [Math.min(bag[0], 1), Math.min(bag[1], 6), Math.min(bag[2], 44)];
    let y = 226;
    for (let i = 0; i < shown[2]; i += 1) { const row = i < 6 ? 0 : 1 + Math.floor((i - 6) / 9), n = row ? 9 : 6, c = row ? (i - 6) % 9 : i; out.push(disc(108 + (c - (n - 1) / 2) * 11.6, 226 - row * 10.4, 2, 5.6)); y = 226 - row * 10.4 - 22; }
    for (let i = 0; i < shown[1]; i += 1) out.push(disc(108 + (i % 3 - 1) * 31, y - Math.floor(i / 3) * 30, 1));
    if (shown[0]) out.push(disc(108, 150, 0, 30));
    return out;
  }
  function draw() {
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 304, rx: 8, fill: '#f7f0df', stroke: DARK, 'stroke-width': 3 }), el('path', { d: 'M108 4 V56', stroke: INK, 'stroke-width': 7 }), el('path', { d: 'M64 58 C16 126 37 218 93 238 H123 C179 218 200 126 152 58 Z', fill: '#f0dcc0', stroke: '#a0693a', 'stroke-width': 11 }), ...inside(), el('path', { d: 'M57 58 C84 75 132 75 159 58 C132 39 84 39 57 58 Z', fill: '#5a3a22', stroke: INK, 'stroke-width': 3 }), el('path', { d: 'M94 240 H122', stroke: INK, 'stroke-width': 8 }));
    if (fallen) svg.append(el('text', { x: 108, y: 288, 'text-anchor': 'middle', 'font-size': 24, fill: INK }, big(fallen)));
    bag.forEach((v, k) => {
      const y = 62 + 84 * k, on = v > 0, name = t(`Let one ${NAME[k]} fall`, `Cho một viên ${NAME[k]} rơi`), g = el('g', { 'data-n': k, role: 'button', tabindex: on ? 0 : -1, 'aria-disabled': !on, 'aria-label': `${name}. ${v}`, style: on ? 'cursor:pointer' : 'opacity:.55' }, el('rect', { x: 212, y: y - 34, width: 192, height: 68, rx: 9, fill: on ? '#fffaf0' : 'transparent', stroke: on ? DARK : '#c9b999', 'stroke-width': 2 }), disc(246, y, k), el('rect', { x: 284, y: y - 26, width: 112, height: 52, rx: 7, fill: mark === k ? '#f4cf63' : '#33403c', stroke: INK, 'stroke-width': 2.4 }), el('text', { x: 340, y: y + 11, 'text-anchor': 'middle', 'font-size': 31, fill: mark === k ? INK : '#fff' }, String(v)));
      g.addEventListener('click', () => fall(k));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fall(k); (box.querySelector(`[data-n="${k}"][tabindex="0"]`) || box.querySelector('[data-n][tabindex="0"]') || box.querySelector('button')).focus(); } });
      svg.append(g);
    });
    choice.replaceChildren(...[1, 2].map(k => button(t(`put in: ${put[k]} ${k === 1 ? 'walnuts' : 'peas'}`, `bỏ vào: ${put[k]} ${k === 1 ? 'óc chó' : 'đậu'}`), e => { put[k] = MANY[(MANY.indexOf(put[k]) + 1) % (k === 1 ? 4 : MANY.length)]; draw(); choice.children[k - 1].focus(); })), button(t('Let all peas fall', 'Cho đậu rơi hết'), () => { if (bag[2]) { const n = bag[2]; fallen += n; bag[2] = 0; mark = 2; tell(t(`${big(n)} peas, one in each second. `, `${big(n)} hạt đậu, mỗi giây một hạt. `)); } else say.textContent = t('There is no pea in the bag.', 'Trong túi không có hạt đậu nào.'); draw(); }));
  }
  function tell(s) {
    if (bag.some(v => v > 0)) { say.textContent = s; return; }
    say.textContent = s + t(`The bag is empty. ${big(fallen)} balls fell, and it ran for ${time(fallen)}. `, `Túi rỗng rồi. ${big(fallen)} viên đã rơi, và túi chạy ${time(fallen)}. `) + (fallen > OLIVER ? t('That is longer than Oliver’s bag. And yet it stopped.', 'Lâu hơn cái túi của Oliver. Thế mà nó vẫn dừng.') : t(`Oliver’s bag had ${big(OLIVER)}. Can you beat it?`, `Túi của Oliver có ${big(OLIVER)} viên. Bạn có làm lâu hơn được không?`));
  }
  function fall(k) {
    if (!bag[k]) { say.textContent = t('There is none of these in the bag.', 'Trong túi không có viên nào loại này.'); return; }
    bag[k] -= 1; fallen += 1; mark = k;
    const add = [0, k < 1 ? put[1] : 0, k < 2 ? put[2] : 0]; bag = bag.map((v, i) => v + add[i]);
    const first = t(['first', 'second', 'third'], ['thứ nhất', 'thứ hai', 'thứ ba'])[k];
    tell(t(`One ${NAME[k]} fell. `, `Một viên ${NAME[k]} đã rơi. `) + (k === 2 ? t('Nothing is smaller, so nothing goes in. ', 'Không có gì nhỏ hơn, nên không được bỏ gì vào. ') : t(`In went ${k ? '' : `${add[1]} walnuts and `}${add[2]} peas. `, `Bỏ vào ${k ? '' : `${add[1]} óc chó và `}${add[2]} đậu. `)) + t(`The ${first} number is the first one that changed, and it went down. `, `Số ${first} là số đầu tiên thay đổi, và nó đi xuống. `));
    draw();
  }
  function begin() {
    bag = [1, 0, 0]; fallen = 0; mark = -1; put = [0, 3, 10]; draw();
    say.textContent = t('One apple is in the bag. Choose how much you put in after a ball, and then touch the apple.', 'Trong túi có một viên to như quả táo. Hãy chọn sẽ bỏ vào bao nhiêu sau khi một viên rơi, rồi chạm vào viên ấy.');
  }
  box.append(svg, say, choice, el('div', { class: 'row' }, button(t('Start again', 'Chơi lại từ đầu'), begin)));
  begin();
});
