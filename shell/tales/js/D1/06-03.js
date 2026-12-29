Tales.start('two-neighbours', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36';
  const STEP = [1, .5, .25, .1, .01], TRUE = [1, 4, 12, 32, 80], num = v => { const s = String(Math.round(v * 100) / 100); return vi ? s.replace('.', ',') : s; };
  let i = 0, guess = null, end = false;
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rule = el('p', {}), row = el('div', { class: 'row' }), table = el('table', {});
  const pic = el('svg', { viewBox: '0 0 440 80', width: '100%', style: 'max-width:520px', 'aria-hidden': 'true' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const line = h => [1, 2, 3, 4, 5].map(n => ((2 + h) ** n - 2 ** n) / h);
  function begin() {
    i = 0; guess = null; end = false; draw();
    say.textContent = t('The roots are 2 and 3. The row shows the powers of 3 less the powers of 2. It ends with 211. Move the 3 closer to the 2.', 'Hai nghiệm là 2 và 3. Hàng dưới là lũy thừa của 3 trừ lũy thừa của 2. Số cuối là 211. Hãy kéo số 3 lại gần số 2.');
  }
  function closer() {
    i++; draw();
    const h = STEP[i], r = num(2 + h);
    say.textContent = i < 4 ? t(`The roots are 2 and ${r}. The differences are smaller, so we divide by the distance, ${num(h)}. The last number is ${num(line(h)[4])} now.`, `Hai nghiệm là 2 và ${r}. Hiệu nhỏ đi, nên ta chia cho khoảng cách, là ${num(h)}. Số cuối bây giờ là ${num(line(h)[4])}.`)
      : t(`The roots are 2 and ${r}, and one can hardly tell them apart. Say it now: where does the last number go?`, `Hai nghiệm là 2 và ${r}, gần như không phân biệt được nữa. Bạn đoán đi: số cuối sẽ tiến đến đâu?`);
  }
  function think(g) {
    guess = g; end = true; draw();
    say.textContent = t(`${g === 80 ? 'Yes.' : `You said ${g}.`} It goes to 80, and the row becomes 1, 4, 12, 32, 80. That is 1 times 1, 2 times 2, 3 times 4, 4 times 8, 5 times 16: a power of 2, and beside it somebody counts.`, `${g === 80 ? 'Đúng.' : `Bạn đoán ${g}.`} Nó tiến đến 80, và cả hàng thành 1, 4, 12, 32, 80. Đó là 1 nhân 1, 2 nhân 2, 3 nhân 4, 4 nhân 8, 5 nhân 16: một lũy thừa của 2, và bên cạnh có người đang đếm.`);
  }
  function draw() {
    const h = end ? 0 : STEP[i], x = v => 40 + (v - 2) * 360, a = end ? TRUE : line(h);
    pic.replaceChildren(el('line', { x1: 20, y1: 34, x2: 420, y2: 34, stroke: 'currentColor', 'stroke-width': 2 }));
    for (const v of [2, 3]) { const s = el('text', { x: x(v), y: 70, 'text-anchor': 'middle', 'font-size': 18, fill: 'currentColor' }); s.textContent = v; pic.append(s); }
    pic.append(el('circle', { cx: x(2 + h), cy: 34, r: 11, fill: '#b8372e', stroke: INK, 'stroke-width': 1.5 }), el('circle', { cx: x(2), cy: 34, r: 11, fill: '#1d4ed8', stroke: INK, 'stroke-width': 1.5, opacity: .75 }));
    rule.textContent = t(`Rule: ${num(4 + h)} times the last, less ${num(4 + 2 * h)} times the one before.`, `Quy tắc: ${num(4 + h)} lần số trước, trừ ${num(4 + 2 * h)} lần số trước nữa.`);
    table.replaceChildren(el('tr', {}, el('th', { scope: 'row' }, 'n'), ...a.map((_, k) => el('td', {}, String(k + 1)))), el('tr', {}, el('th', { scope: 'row' }, t('the row', 'hàng số')), ...a.map(v => el('td', {}, num(v)))));
    row.replaceChildren();
    if (!end && i < 4) row.append(button(t('closer', 'lại gần hơn'), closer));
    if (!end && i === 4) row.append(...[64, 80, 81].map(g => button(String(g), () => think(g))));
    if (i > 0) row.append(button(t('from the start', 'từ đầu'), begin));
  }
  box.append(pic, rule, el('div', { style: 'overflow-x:auto' }, table), say, row);
  begin();
});
