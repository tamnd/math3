Tales.start('button-table', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 320, INK = '#3b3a36';
  const WED = [...'0010001000001101100000111110000010101000001111100100011100010011111001011111110101111111100110110000'].map(Number);
  const NEW = [35, 40, 49, 50, 59, 60, 69, 70, 79], THU = WED.map((c, i) => NEW.includes(i) ? 1 - c : c);
  let j = 0, wide = 16, page = WED.slice(), at = 0;
  const jobs = [
    { name: vi ? 'Một hàng mấy chiếc?' : 'How long is a row?', ask: vi ? 'Đây là tin nhắn đêm thứ Tư. Hãy kéo thanh trượt, đổi số cúc trong một hàng, cho đến khi có ai đó nhìn bạn.' : 'This is the message of Wednesday. Move the slider and change the length of the rows until somebody looks at you.' },
    { name: vi ? 'Đêm thứ hai' : 'The second night', ask: vi ? 'Bên trái là thứ Tư, bên phải là thứ Năm. Bấm vào cúc bên trái, đổi từng chiếc một, cho đến khi khoảng cách bằng 0.' : 'On the left is Wednesday, on the right is Thursday. Press the buttons on the left, one at a time, until the distance is nought.' },
    { name: vi ? 'Bàn của bạn' : 'Your own', ask: vi ? 'Bàn trống rồi. Bấm vào cúc để vẽ. Bức tranh của bạn cũng là một mũi tên có một trăm con số.' : 'The table is empty. Press the buttons and draw. Your picture is an arrow with a hundred numbers too.' }];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': vi ? 'Một trăm chiếc cúc đen trắng trên bàn' : 'A hundred black and white buttons on a table' });
  const far = (a, b) => a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0), root = q => Number.isInteger(Math.sqrt(q)) ? num(Math.sqrt(q), 0) : num(Math.sqrt(q), 2);
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), msg = el('p', {});
  msg.style.fontFamily = 'monospace'; msg.style.overflowWrap = 'anywhere';
  const dots = page.map((c, i) => el('circle', { tabindex: i ? -1 : 0, role: 'button', onclick: () => turn(i), onkeydown: e => key(e, i) }));
  const goal = THU.map(c => el('circle', { r: 8, fill: c ? '#2f2e2b' : '#fffdf7', stroke: INK }));
  const boards = [0, 1].map(() => el('rect', { rx: 8, fill: '#b98d58', stroke: INK, 'stroke-width': 1.6 }));
  svg.append(el('rect', { width: W, height: H, fill: '#efe3cb' }), ...boards, ...goal, ...dots);
  const input = el('input', { type: 'range', name: 'wide', min: 5, max: 20, step: 1, 'aria-label': vi ? 'Số cúc trong một hàng' : 'Buttons in a row', oninput: e => { wide = +e.target.value; draw(); tell(); } });
  const count = el('b', {}), row = el('div', { class: 'row' }, el('span', {}, vi ? 'Số cúc trong một hàng: ' : 'Buttons in a row: ', count), input);
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  function reset() {
    page = j === 2 ? WED.map(() => 0) : WED.slice(); wide = j ? 10 : 16; input.value = wide;
    row.style.display = j ? 'none' : ''; msg.style.display = j === 2 ? '' : 'none';
    modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); draw(); say.textContent = jobs[j].ask;
  }
  function turn(i) { if (j === 0) return; page[i] = 1 - page[i]; draw(); tell(); }
  function key(e, i) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(i); return; }
    const to = i + ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -wide, ArrowDown: wide }[e.key] || 0);
    if (to === i || to < 0 || to > 99) return;
    e.preventDefault(); dots[at].setAttribute('tabindex', -1); at = to; dots[at].setAttribute('tabindex', 0); dots[at].focus();
  }
  function tell() {
    if (j === 0) {
      say.textContent = wide === 10 ? (vi ? 'Mười chiếc một hàng. Nó ngồi đó và nhìn bạn. Một trăm con số vẫn y nguyên, chỉ có hàng là đổi.' : 'Ten in a row. There it sits and looks at you. The hundred numbers are the same as before, and only the rows are new.')
        : wide === 5 || wide === 20 ? (vi ? 'Gần rồi đấy: các mảnh đều nguyên vẹn, nhưng nằm sai chỗ. Hãy nghĩ đến số 10.' : 'You are near: the pieces are whole, but they lie in the wrong places. Think of ten.')
        : wide === 9 || wide === 11 ? (vi ? 'Chỉ lệch một chiếc thôi! Hàng nào cũng trượt đi một chút, nên con vật bị xô nghiêng.' : 'Only one button off! Each row slips a little, and so the creature leans over.')
        : (vi ? 'Một bữa dã ngoại. Có kiến.' : 'A picnic. With ants.');
    } else if (j === 1) {
      const q = far(page, THU);
      say.textContent = q === 0 ? (vi ? 'Khoảng cách: 0. Hai danh sách đã là một. Cái đuôi ở bên kia rồi, và nó đang nháy mắt với bạn.' : 'Distance: 0. The two lists are one and the same. The tail is on the other side, and somebody winks at you.')
        : vi ? `Khác nhau ở ${q} chỗ. Khoảng cách: ${q === 1 ? '1' : `√${q} ${Number.isInteger(Math.sqrt(q)) ? '=' : '≈'} ${root(q)}`}.` : `Different in ${q} ${q === 1 ? 'place' : 'places'}. Distance: ${q === 1 ? '1' : `√${q} ${Number.isInteger(Math.sqrt(q)) ? '=' : '≈'} ${root(q)}`}.`;
    } else {
      const n = page.reduce((s, x) => s + x, 0), q = far(page, WED);
      say.textContent = vi ? `Cúc đen: ${n}. Độ dài mũi tên của bạn: ${root(n)}. Khoảng cách đến con mèo đêm thứ Tư: ${root(q)}.` : `Black buttons: ${n}. The length of your arrow: ${root(n)}. Its distance from the cat of Wednesday: ${root(q)}.`;
    }
  }
  function draw() {
    const two = j === 1, rows = Math.ceil(100 / wide), step = two ? 21 : Math.min(28, 436 / wide, 300 / rows), r = step * .4;
    const w = step * wide + 8, h = step * rows + 8, x0 = two ? 10 : (W - w) / 2, y0 = (H - h) / 2;
    const set = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); };
    set(boards[0], { x: x0, y: y0, width: w, height: h }); set(boards[1], { x: W - 10 - w, y: y0, width: w, height: h }); boards[1].style.display = two ? '' : 'none';
    dots.forEach((d, i) => {
      set(d, { cx: x0 + 4 + step * (i % wide + .5), cy: y0 + 4 + step * (Math.floor(i / wide) + .5), r, fill: page[i] ? '#2f2e2b' : '#fffdf7', stroke: INK, 'aria-pressed': page[i] === 1, 'aria-label': vi ? `Hàng ${Math.floor(i / wide) + 1}, chỗ ${i % wide + 1}: ${page[i] ? 'đen' : 'trắng'}` : `Row ${Math.floor(i / wide) + 1}, place ${i % wide + 1}: ${page[i] ? 'black' : 'white'}` });
      d.style.cursor = j ? 'pointer' : 'default';
    });
    goal.forEach((g, i) => { g.style.display = two ? '' : 'none'; if (two) set(g, { cx: W - 6 - w + step * (i % 10 + .5), cy: y0 + 4 + step * (Math.floor(i / 10) + .5) }); });
    count.textContent = wide; msg.textContent = page.join('');
  }
  box.append(svg, say, row, msg, el('div', { class: 'row' }, ...modes)); reset();
});
