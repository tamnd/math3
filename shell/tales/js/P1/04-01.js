Tales.start('own-finger', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', GOLD = '#c79a2b', WOOD = '#b08a5b', PAPER = '#fffdf7';
  const JOBS = [
    { rings: [2, 2, 8], start: 5, at: 4, ask: ['Two rings hang at 2 and one at 8. Where does the finger go?', 'Hai chiếc vòng ở 2 và một chiếc ở 8. Ngón tay đặt vào đâu?'],
      yes: ['It lies still at 4. The single ring is twice as far away as the two others.', 'Đòn nằm yên ở 4. Chiếc vòng lẻ ở xa gấp đôi hai chiếc kia.'] },
    { rings: [0, 0, 0, 0, 2, 2, 4, 16], start: 8, at: 3, ask: ['These are the eight windy days. Move the finger.', 'Đây là tám ngày gió. Hãy dời ngón tay.'],
      yes: ['It lies still at 3. No windy day has ever cost three coins.', 'Đòn nằm yên ở 3. Chưa có ngày gió nào tốn đúng ba xu.'] },
    { rings: [1, 2, 3, 4, 5, 6], start: 6, at: 3.5, ask: ['One ring for each side of a die. Where is the point?', 'Mỗi mặt của con xúc xắc một chiếc vòng. Điểm ấy ở đâu?'],
      yes: ['It lies still at 3½. There is not even a mark.', 'Đòn nằm yên ở 3½. Ở đó đến cái vạch cũng không có.'] },
    { rings: [1, 1, 1, 1], finger: 4, start: 7, at: 16, ask: ['Now the finger stays under the 4. Four rings hang at 1. Where do you hang the fifth one?', 'Bây giờ ngón tay ở yên dưới số 4. Bốn chiếc vòng ở 1. Bạn treo chiếc thứ năm vào đâu?'],
      yes: ['At 16, right at the end. One ring far out holds four near ones.', 'Ở 16, tận cuối đòn. Một chiếc vòng ở xa giữ được bốn chiếc ở gần.'] }];
  let job = 0, at = 8, tilt = 0, done = false, shown = false;
  const svg = el('svg', { viewBox: '0 0 520 250', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const slider = el('input', { type: 'range', min: 0, max: 16, step: .5, value: 8, 'aria-label': t('Place on the rod', 'Chỗ trên đòn'), style: 'width:100%;min-height:44px' }), sliderText = el('span'), label = el('label', {}, sliderText, slider);
  const X = v => 36 + 28 * v, Y = 128, half = v => Number.isInteger(v) ? `${v}` : `${v ? Math.floor(v) : ''}½`, show = v => v === .5 ? '½' : half(v);
  const rings = () => JOBS[job].finger === undefined ? JOBS[job].rings : [...JOBS[job].rings, at], finger = () => JOBS[job].finger ?? at;
  const pulls = () => { const m = finger(); return [rings().reduce((s, v) => s + Math.max(0, m - v), 0), rings().reduce((s, v) => s + Math.max(0, v - m), 0)]; };
  function draw() {
    const m = finger(), g = el('g', { transform: `rotate(${tilt} ${X(m)} ${Y})` }), high = {};
    g.append(el('path', { d: `M18 ${Y} H502`, stroke: INK, 'stroke-width': 10, 'stroke-linecap': 'round' }), el('path', { d: `M18 ${Y} H502`, stroke: WOOD, 'stroke-width': 6.4, 'stroke-linecap': 'round' }));
    for (let v = 0; v <= 16; v++) g.append(el('path', { d: `M${X(v)} ${Y - 4} v8`, stroke: PAPER, 'stroke-width': 1.8 }), el('text', { x: X(v), y: Y + 23, 'text-anchor': 'middle', 'font-size': 13, fill: INK }, v));
    rings().forEach((v, i) => {
      const y = Y - 13 - 19 * (high[v] || 0), mine = JOBS[job].finger !== undefined && i === rings().length - 1; high[v] = (high[v] || 0) + 1;
      g.append(el('circle', { cx: X(v), cy: y, r: 9, fill: 'none', stroke: INK, 'stroke-width': 7 }), el('circle', { cx: X(v), cy: y, r: 9, fill: 'none', stroke: mine ? RED : GOLD, 'stroke-width': 4 }));
    });
    svg.replaceChildren(g, el('path', { d: `M${X(m) - 7} ${Y + 14} C${X(m) - 7} ${Y + 3} ${X(m) + 7} ${Y + 3} ${X(m) + 7} ${Y + 14} V${Y + 62} H${X(m) - 7} Z`, fill: '#f0cba8', stroke: INK, 'stroke-width': 1.8, opacity: .88 }));
    if (shown) {
      const [l, r] = pulls();
      svg.append(el('text', { x: 14, y: 236, 'font-size': 17, 'font-weight': 700, fill: BLUE }, t(`left: ${show(l)}`, `trái: ${show(l)}`)), el('text', { x: 506, y: 236, 'text-anchor': 'end', 'font-size': 17, 'font-weight': 700, fill: BLUE }, t(`right: ${show(r)}`, `phải: ${show(r)}`)));
    }
    svg.setAttribute('aria-label', t(`Rings at ${rings().map(show).join(', ')}. The finger is under ${show(m)}.`, `Các vòng ở ${rings().map(show).join('; ')}. Ngón tay ở dưới số ${show(m)}.`));
    slider.value = at; slider.disabled = go.disabled = done; next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
    sliderText.textContent = JOBS[job].finger === undefined ? t(`The finger is under ${show(at)}`, `Ngón tay ở dưới số ${show(at)}`) : t(`The red ring hangs at ${show(at)}`, `Chiếc vòng đỏ treo ở ${show(at)}`);
  }
  function begin() { at = JOBS[job].start; tilt = 0; done = shown = false; say.textContent = t(...JOBS[job].ask); draw(); }
  function let_go() {
    const [l, r] = pulls(); shown = true;
    tilt = l === r ? 0 : Math.sign(r - l) * Math.min(9, 2 + Math.abs(r - l) / 3);
    if (l === r) { done = true; say.textContent = t(...JOBS[job].yes); }
    else if (l > r) say.textContent = t(`It tips to the left. The steps on the left add up to ${show(l)}, on the right only to ${show(r)}.`, `Đòn nghiêng sang trái. Cộng số bước bên trái được ${show(l)}, bên phải chỉ được ${show(r)}.`);
    else say.textContent = t(`It tips to the right. The steps on the right add up to ${show(r)}, on the left only to ${show(l)}.`, `Đòn nghiêng sang phải. Cộng số bước bên phải được ${show(r)}, bên trái chỉ được ${show(l)}.`);
    draw();
  }
  slider.addEventListener('input', () => { at = Number(slider.value); tilt = 0; shown = false; draw(); });
  const go = button(t('Let go', 'Buông tay'), let_go), next = button(t('Next rod', 'Cái đòn tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, label, el('div', { class: 'row' }, go, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
