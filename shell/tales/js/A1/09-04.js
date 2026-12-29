Tales.start('two-teapots', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GOLD = '#c79a2b', BLUE = '#1d4ed8';
  const SHARES = [1 / 2, 2 / 3, 3 / 4, 4 / 5];
  let share = 0.5, first = 2, glasses = 0, done = false, before = '';
  const diff = g => 60 * share ** g;
  const now = () => first + glasses;
  function fresh() {
    let key;
    do { share = SHARES[Math.floor(Math.random() * 4)]; first = 2 + Math.floor(Math.random() * 4); key = `${share} ${first}`; } while (key === before);
    before = key; glasses = 0; done = false;
  }
  const tint = t => { const s = (t - 20) / 60, a = [74, 134, 184], b = [205, 78, 36]; return `rgb(${a.map((p, i) => Math.round(p + (b[i] - p) * s)).join(',')})`; };
  function pot(x, t, look) {
    const y = 280, top = 156 - (t - 20) * 1.7;
    return [
      el('path', { d: `M${x + look * 52} ${y - 60} q${look * 34} -6 ${look * 46} -44 l${look * 11} 8 q${look * -12} 46 ${look * -57} 62 Z`, fill: GOLD, stroke: INK, 'stroke-width': 2.4 }),
      el('path', { d: `M${x - 42} ${y - 100} C${x - 70} ${y - 80} ${x - 70} ${y - 16} ${x - 40} ${y} h80 C${x + 70} ${y - 16} ${x + 70} ${y - 80} ${x + 42} ${y - 100} Z`, fill: GOLD, stroke: INK, 'stroke-width': 2.6 }),
      el('path', { d: `M${x - 35} ${y - 83} C${x - 54} ${y - 68} ${x - 54} ${y - 24} ${x - 32} ${y - 9} h64 C${x + 54} ${y - 24} ${x + 54} ${y - 68} ${x + 35} ${y - 83} Z`, fill: tint(t), stroke: INK, 'stroke-width': 1.8 }),
      el('rect', { x: x - 6, y: 40, width: 12, height: 190, rx: 6, fill: '#fff', stroke: INK, 'stroke-width': 2 }),
      el('rect', { x: x - 3, y: top, width: 6, height: 234 - top, fill: RED }), el('circle', { cx: x, cy: 234, r: 9, fill: RED, stroke: INK, 'stroke-width': 2 }),
      el('text', { x, y: 318, 'text-anchor': 'middle', 'font-size': 25, fill: t > 50 ? RED : '#2f6fae' }, num(t, 2)),
    ];
  }
  const svg = el('svg', { viewBox: '0 0 640 400', role: 'img', 'aria-label': vi ? 'Hai ấm trà nối với nhau bằng một thanh đồng, mỗi ấm có một nhiệt kế, và một cái đồng hồ đứng im ở ba giờ.' : 'Two teapots joined by a copper rod, each with a thermometer, and a clock that stands at three.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function show(note) {
    const d = diff(now()), kids = [el('rect', { width: 640, height: 400, fill: '#f4ecdb' }), el('rect', { y: 278, width: 640, height: 122, fill: '#cda877' })];
    if (done) {
      const g = now(), X = t => 60 + t * 520 / g, Y = v => 262 - v * 3.7;
      kids[1].setAttribute('y', 400);
      kids.push(el('line', { x1: 50, y1: 262, x2: 600, y2: 262, stroke: INK, 'stroke-width': 2 }));
      kids.push(el('path', { d: 'M' + Array.from({ length: 81 }, (_, i) => `${X(g * i / 80).toFixed(1)} ${Y(diff(g * i / 80)).toFixed(1)}`).join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 4 }));
      const back = Math.min(g, (60 - d) / (diff(g - 1) - d));
      kids.push(el('path', { d: `M${X(g)} ${Y(d)} L${X(g - back)} ${Y(d + back * (diff(g - 1) - d))}`, fill: 'none', stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '2 9', 'stroke-linecap': 'round' }));
      for (let i = 0; i <= g; i++) {
        kids.push(el('circle', { cx: X(i), cy: Y(diff(i)), r: 6, fill: BLUE }), el('text', { x: X(i) + 8, y: Y(diff(i)) - 12, 'text-anchor': 'middle', 'font-size': 18, fill: INK }, num(diff(i), 1)),
          el('text', { x: X(i), y: 290, 'text-anchor': 'middle', 'font-size': 18, fill: INK }, `${i * 10}`));
      }
      kids.push(el('text', { x: 320, y: 340, 'text-anchor': 'middle', 'font-size': 20, fill: INK }, vi ? 'chỗ chênh, cứ mười phút một lần' : 'the difference, every ten minutes'));
    } else {
      kids.push(el('rect', { x: 226, y: 218, width: 188, height: 16, rx: 4, fill: '#c97b4a', stroke: INK, 'stroke-width': 2 }), ...pot(180, 50 + d / 2, -1), ...pot(460, 50 - d / 2, 1),
        el('circle', { cx: 320, cy: 90, r: 50, fill: '#fff', stroke: INK, 'stroke-width': 3 }), el('path', { d: 'M320 52 V90 H346', fill: 'none', stroke: INK, 'stroke-width': 4 }), el('text', { x: 320, y: 184, 'text-anchor': 'middle', 'font-size': 38, fill: RED }, '?'));
      for (let i = 0; i <= Math.min(glasses, 5); i++) {
        const text = `${num(diff(now() - i), 2)}`;
        kids.push(el('text', { x: 320 - i * 96, y: 372, 'text-anchor': 'middle', 'font-size': i ? 21 : 27, fill: INK, opacity: i ? 0.75 : 1 }, text));
        if (i) kids.push(el('text', { x: 320 - i * 96 + 48, y: 371, 'text-anchor': 'middle', 'font-size': 20, fill: INK, opacity: 0.6 }, '→'));
      }
    }
    svg.replaceChildren(...kids);
    say.textContent = (note ? note + ' ' : '') + (done ? '' : vi ? `Bây giờ chênh ${num(d, 2)} độ.` : `The difference is now ${num(d, 2)} degrees.`);
  }
  const guess = el('input', { type: 'number', min: 10, max: 300, step: 10, 'aria-label': vi ? 'Số phút từ ba giờ' : 'Minutes since three o\'clock' });
  const over = () => show(vi ? 'Ấm này xong rồi. Hãy bấm "Ấm mới".' : 'These pots are done. Press "New pots".');
  function turn() {
    if (done) return over();
    if (glasses > 4) return show(vi ? 'Chờ thế là đủ rồi, thừng đang ướt. Hãy trả lời đi.' : 'You have waited long enough, and the rope is getting wet. Give an answer.');
    glasses++;
    show(vi ? `Đồng hồ cát vừa chảy hết, mười phút đã qua. Lúc nãy chênh ${num(diff(now() - 1), 2)} độ.` : `The sandglass is empty, and ten minutes have passed. The difference was ${num(diff(now() - 1), 2)} degrees.`);
  }
  function check() {
    if (done) return over();
    if (!glasses) return show(vi ? 'Mới đọc một lần thì chưa biết thanh đồng dày hay mỏng. Hãy lật đồng hồ cát.' : 'One reading does not tell how fast this rod works. Turn the sandglass first.');
    const m = Number(guess.value), right = now() * 10, d = diff(now()), line = 10 * (60 - d) / (diff(now() - 1) - d);
    if (!guess.value) return show(vi ? 'Từ ba giờ đến giờ là bao nhiêu phút? Hãy viết vào ô.' : 'How many minutes have passed since three? Write the number in the box.');
    if (Math.abs(m - right) <= 2) {
      done = true;
      const h = 3 + Math.floor(right / 60), r = right % 60;
      return show(vi ? `Đúng, ${right} phút. Bây giờ là ${h} giờ${r ? ` ${r} phút` : ''}. Đường chấm đỏ là nơi mà phép trừ đều dẫn tới.` : `Right, ${right} minutes. It is ${h}:${String(r).padStart(2, '0')}. The dotted red line is what you get if you take away the same amount each time.`);
    }
    if (Math.abs(m - line) <= 6) return show(vi ? 'Đó là cách tính của Oliver: lần nào cũng trừ một lượng như nhau. Nhưng lúc trước chỗ chênh lớn hơn, nên nhiệt chảy nhanh hơn. Trong mười phút nó còn lại mấy phần?' : 'That is Oliver\'s way, with the same amount for each glass. But earlier the difference was larger, so the heat ran faster. Which share of it is left after one glass?');
    show(m < right ? (vi ? 'Ít quá. Hãy đi ngược từng mười phút: trước đó chỗ chênh lớn gấp mấy lần?' : 'Too few. Go back one glass at a time: how many times larger was the difference before?') : (vi ? 'Nhiều quá. Mới ngần ấy phút thì chỗ chênh đã về đến 60 rồi.' : 'Too many. If you count back, the difference reaches 60 sooner than that.'));
  }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  guess.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
  box.append(svg, say, el('div', { class: 'row' },
    button(vi ? 'Lật đồng hồ cát' : 'Turn the sandglass', turn),
    el('label', {}, vi ? 'Số phút từ ba giờ: ' : 'Minutes since three: ', guess),
    button(vi ? 'Kiểm tra' : 'Check', check),
    button(vi ? 'Ấm mới' : 'New pots', () => { fresh(); guess.value = ''; show(); })));
  fresh(); show();
});
