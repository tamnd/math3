Tales.start('long-wall', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', LAMP = '#f3df9f', WOOD = '#b08a5b';
  const BOARDS = [
    { left: 1, right: 1, at: 1.5, ask: ['This board is equally thick everywhere. Where does the finger go?', 'Tấm này chỗ nào cũng dày như nhau. Ngón tay đặt vào đâu?'],
      yes: ['It lies still at 1½, in the middle. If all values are alike, that is the mean.', 'Nó nằm yên ở 1½, ngay chính giữa. Khi mọi giá trị đều như nhau thì trung bình ở đó.'] },
    { left: 0, right: 1, at: 2, ask: ['This is the wedge of the brass band. Where is its point?', 'Đây là cái nêm của đội kèn. Điểm của nó ở đâu?'],
      yes: ['It lies still at 2, two thirds of the way to the thick end.', 'Nó nằm yên ở 2, tức hai phần ba quãng đường về phía đầu dày.'] },
    { left: 1, right: 0, at: 1, ask: ['Now the thick end is on the left.', 'Bây giờ đầu dày ở bên trái.'],
      yes: ['It lies still at 1. That is two thirds of the way to the thick end again.', 'Nó nằm yên ở 1. Lại đúng hai phần ba quãng đường về phía đầu dày.'] }];
  let job = 0, at = 1, tilt = 0, done = false, price = 5, hundreds = [], sum = 0, till = 0, far = 0;
  const svg = el('svg', { viewBox: '0 0 520 260', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const slider = el('input', { type: 'range', min: 0, max: 3, step: .25, value: 1, 'aria-label': t('Place or price', 'Chỗ đặt hoặc giá'), style: 'width:100%;min-height:44px' }), sliderText = el('span'), label = el('label', {}, sliderText, slider);
  const X = v => 80 + 120 * v, Y = 150, lamp = () => job === BOARDS.length;
  const show = v => `${v >= 1 || v === 0 ? Math.floor(v) : ''}${{ 0: '', 25: '¼', 50: '½', 75: '¾' }[Math.round(v % 1 * 100)]}`;
  const num = (v, d = 1) => { const [a, b] = Math.abs(v).toFixed(d).split('.'), whole = a.replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ','); return b ? `${whole}${vi ? ',' : '.'}${b}` : whole; };
  const words = (x, y, s, size = 14, fill = INK, anchor = 'middle', weight = 400) => el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-weight': weight, fill }, s);
  function board() {
    const b = BOARDS[job], h = v => Y - 100 * v, g = el('g', { transform: `rotate(${tilt} ${X(at)} ${Y})` });
    g.append(el('path', { d: `M${X(0)} ${Y} V${h(b.left)} L${X(3)} ${h(b.right)} V${Y} Z`, fill: WOOD, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    for (let v = 0; v <= 3; v++) g.append(el('path', { d: `M${X(v)} ${Y} v7`, stroke: INK, 'stroke-width': 2 }), words(X(v), Y + 24, v));
    svg.replaceChildren(g, el('path', { d: `M${X(at) - 8} ${Y + 14} C${X(at) - 8} ${Y - 1} ${X(at) + 8} ${Y - 1} ${X(at) + 8} ${Y + 14} V${Y + 70} H${X(at) - 8} Z`, fill: '#f0cba8', stroke: INK, 'stroke-width': 1.8, opacity: .9 }));
    svg.setAttribute('aria-label', t(`A board from 0 to 3. The finger is under ${show(at)}.`, `Một tấm gỗ từ 0 đến 3. Ngón tay ở dưới số ${show(at)}.`));
  }
  function evenings() {
    const last = hundreds.slice(-9), first = hundreds.length - last.length, y = v => 222 - 9 * Math.min(v, 20);
    svg.replaceChildren(el('path', { d: 'M40 222 H506', stroke: INK, 'stroke-width': 2.5 }));
    for (const v of [5, 10, 15, 20]) svg.append(el('path', { d: `M40 ${y(v)} H506`, stroke: '#d8d4c8', 'stroke-width': 1 }), words(32, y(v) + 5, v, 13, INK, 'end'));
    last.forEach((v, i) => svg.append(el('rect', { x: 50 + 50 * i, y: y(v), width: 40, height: 222 - y(v), fill: LAMP, stroke: INK, 'stroke-width': 1.8 }), words(70 + 50 * i, y(v) - 6, num(v), 14, v > price ? RED : INK, 'middle', 700), words(70 + 50 * i, 241, `${(first + i + 1) * 100}`, 12)));
    svg.append(el('path', { d: `M40 ${y(price)} H506`, stroke: BLUE, 'stroke-width': 3, 'stroke-dasharray': '8 5' }));
    svg.setAttribute('aria-label', t(`The mean payment for each hundred evenings: ${hundreds.map(v => num(v)).join(', ') || 'none yet'}. The price is ${price}.`, `Tiền trả trung bình của từng trăm tối: ${hundreds.map(v => num(v)).join('; ') || 'chưa có'}. Giá là ${price}.`));
  }
  function draw() {
    lamp() ? evenings() : board();
    slider.value = lamp() ? price : at; slider.disabled = go.disabled = !lamp() && done;
    go.textContent = lamp() ? t('A hundred evenings', 'Một trăm tối') : t('Let go', 'Buông tay');
    next.textContent = job === BOARDS.length - 1 ? t('To the lamp', 'Đến cây đèn') : t('Next board', 'Tấm tiếp theo');
    next.style.display = done && !lamp() ? '' : 'none';
    sliderText.textContent = lamp() ? t(`Your price for one evening: ${price} coins`, `Giá của bạn cho một tối: ${price} xu`) : t(`The finger is under ${show(at)}`, `Ngón tay ở dưới số ${show(at)}`);
  }
  function begin() {
    tilt = 0; done = false; at = 1.25; price = 5; hundreds = []; sum = till = far = 0;
    Object.assign(slider, lamp() ? { max: 20, min: 1, step: 1 } : { min: 0, max: 3, step: .25 });
    say.textContent = lamp() ? t('Now you sell the line with the turning lamp. For each rope that the watchman walks, you pay one coin. Name a price, the blue line, and let a hundred evenings go by.', 'Bây giờ bạn bán dòng cây đèn quay. Người gác đi mỗi cuộn dây thì bạn trả một xu. Hãy đặt giá, tức đường màu xanh, rồi để một trăm tối trôi qua.') : t(...BOARDS[job].ask);
    draw();
  }
  function hundred() {
    let all = 0, most = 0;
    for (let i = 0; i < 100; i++) { const x = Math.abs(Math.tan(Math.PI * (Math.random() - .5))); all += x; most = Math.max(most, x); }
    hundreds.push(all / 100); sum += all; till += 100 * price - all; far = Math.max(far, most);
    const n = 100 * hundreds.length, box = Math.round(till);
    say.textContent = t(`The farthest spot of these hundred evenings was at ${num(most, 0)} ropes. Over all ${num(n, 0)} evenings the mean is ${num(sum / n)} coins. Your money box has ${box < 0 ? 'lost' : 'won'} ${num(box, 0)} coins.`, `Trong một trăm tối này, đốm sáng xa nhất ở ${num(most, 0)} cuộn dây. Tính cả ${num(n, 0)} tối thì trung bình là ${num(sum / n)} xu. Hộp tiền của bạn ${box < 0 ? 'lỗ' : 'lãi'} ${num(box, 0)} xu.`)
      + (hundreds.length >= 6 ? t(` One evening at ${num(far, 0)} ropes alone has moved the mean by ${num(far / n, 2)}. More evenings do not calm it down.`, ` Chỉ riêng một tối ở ${num(far, 0)} cuộn dây đã dời trung bình đi ${num(far / n, 2)}. Thêm nhiều tối nữa nó cũng không yên.`) : '');
    draw();
  }
  function let_go() {
    const d = BOARDS[job].at - at; tilt = d === 0 ? 0 : Math.sign(d) * Math.min(9, 3 + 4 * Math.abs(d));
    if (d === 0) { done = true; say.textContent = t(...BOARDS[job].yes); }
    else say.textContent = d > 0 ? t('It tips to the right. Too much wood lies on the right of the finger, or too far away.', 'Nó nghiêng sang phải. Bên phải ngón tay có quá nhiều gỗ, hoặc gỗ ở quá xa.') : t('It tips to the left. Too much wood lies on the left of the finger, or too far away.', 'Nó nghiêng sang trái. Bên trái ngón tay có quá nhiều gỗ, hoặc gỗ ở quá xa.');
    draw();
  }
  slider.addEventListener('input', () => { if (lamp()) price = Number(slider.value); else { at = Number(slider.value); tilt = 0; } draw(); });
  const go = button('', () => lamp() ? hundred() : let_go()), next = button('', () => { job += 1; begin(); });
  box.append(svg, say, label, el('div', { class: 'row' }, go, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
