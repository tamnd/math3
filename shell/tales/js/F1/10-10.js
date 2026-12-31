Tales.start('missing-drum', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', N = 6, INK = '#3b3a36', BLUE = '#2a6fbb', RED = '#c2410c', GREEN = '#4d7c5a';
  const FIRST = ['101101', '110010', '011011', '001001', '100111', '010100'];
  let cards = FIRST, seen = new Set(), own = Array(N).fill(1), open = false, looks = 0;
  const svg = el('svg', { viewBox: '0 -8 640 408', role: 'group', 'aria-label': vi ? 'Sáu tấm thẻ, mỗi thẻ sáu nhịp bị che, và hàng của bạn ở dưới cùng.' : 'Six cards with six covered beats each, and your own row at the bottom.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), X = k => 150 + 78 * k, Y = r => 40 + 48 * r;
  const text = (x, y, s, c = INK, size = 18, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const word = b => b ? (vi ? 'gõ' : 'strike') : (vi ? 'nghỉ' : 'rest');
  // a strike is a full dot, a rest is an empty ring
  const beat = (x, y, b, c) => el('circle', { cx: x, cy: y, r: 11, fill: b ? c : '#fff', stroke: c, 'stroke-width': 3 });
  function cell(r, k, label, act, ...kids) {
    const g = el('g', act ? { role: 'button', tabindex: 0, 'aria-label': label, 'data-at': `${r}-${k}`, style: 'cursor:pointer' } : {}, ...kids);
    if (act) {
      g.addEventListener('click', act);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); svg.querySelector(`[data-at="${r}-${k}"]`)?.focus(); } });
    }
    return g;
  }
  const turn = el('button', { type: 'button', onclick: () => { open = true; draw(); } }, vi ? 'Lật hết mọi thẻ' : 'Turn up all cards');
  const again = el('button', { type: 'button', onclick: () => {
    cards = Array.from({ length: N }, () => Array.from({ length: N }, () => Math.random() < 0.5 ? '0' : '1').join(''));
    seen = new Set(); own = Array(N).fill(1); open = false; looks = 0; draw();
  } }, vi ? 'Sáu thẻ mới' : 'Six new cards');
  function draw() {
    const kids = [];
    for (let k = 0; k < N; k++) kids.push(text(X(k), 8, String(k), INK, 16));
    kids.push(text(104, 8, vi ? 'nhịp' : 'beat', INK, 16, 'end'));
    const same = r => own.every((b, k) => b === +cards[r][k]), checked = r => own.some((b, k) => seen.has(`${r}-${k}`) && b !== +cards[r][k]);
    for (let r = 0; r < N; r++) {
      kids.push(text(104, Y(r) + 6, (vi ? 'thẻ ' : 'card ') + r, open && same(r) ? RED : INK, 17, 'end'));
      for (let k = 0; k < N; k++) {
        const b = +cards[r][k], known = seen.has(`${r}-${k}`), show = known || open;
        const frame = el('rect', { x: X(k) - 34, y: Y(r) - 20, width: 68, height: 40, rx: 6, fill: show ? '#fffaf0' : '#cbb994', stroke: known ? BLUE : INK, 'stroke-width': known ? 3.5 : 1.3 });
        kids.push(cell(r, k, `${vi ? 'thẻ' : 'card'} ${r}, ${vi ? 'nhịp' : 'beat'} ${k}: ${show ? word(b) : (vi ? 'đang che' : 'covered')}`,
          show ? null : () => { seen.add(`${r}-${k}`); looks++; draw(); }, frame, ...(show ? [beat(X(k), Y(r), b, INK)] : [])));
      }
    }
    kids.push(text(104, 362, vi ? 'của bạn' : 'yours', GREEN, 17, 'end'));
    for (let k = 0; k < N; k++) {
      kids.push(cell('own', k, `${vi ? 'điệu của bạn, nhịp' : 'your pattern, beat'} ${k}: ${word(own[k])}`, open ? null : () => { own[k] = 1 - own[k]; draw(); },
        el('rect', { x: X(k) - 34, y: 334, width: 68, height: 46, rx: 6, fill: '#eef5ee', stroke: GREEN, 'stroke-width': 2.4 }), beat(X(k), 357, own[k], GREEN)));
    }
    svg.replaceChildren(...kids);
    turn.disabled = open;
    const row = own.map(word).join(', ');
    if (!open) {
      say.textContent = vi ? `Đã mở ${looks} nhịp. Điệu của bạn: ${row}. Bấm vào một nhịp bị che để mở, bấm vào hàng của bạn để đổi.` : `Beats uncovered: ${looks}. Your pattern: ${row}. Press a covered beat to uncover it, and a beat in your own row to change it.`;
      return;
    }
    const all = [...Array(N).keys()], hit = all.filter(same), sure = all.filter(checked), rest = all.filter(r => !checked(r)).join(', ');
    const first = hit.length ? (vi ? `Điệu của bạn có trên thẻ ${hit.join(', ')}.` : `Your pattern stands on card ${hit.join(', ')}.`) : (vi ? 'Điệu của bạn không có trên thẻ nào.' : 'Your pattern is on none of the cards.');
    const second = sure.length === N ? (vi ? ` Bạn đã biết chắc từ trước: thẻ nào cũng khác điệu của bạn ở một nhịp đã mở. Số nhịp đã mở: ${looks}.` : ` You could be sure of it: each card differs from yours at a beat that you had uncovered. Beats uncovered: ${looks}.`)
      : (vi ? ` Nhưng chưa thể biết chắc trước khi lật. Những thẻ chưa kiểm tra xong: ${rest}.` : ` But you could not be sure before. Cards that were still open: ${rest}.`);
    say.textContent = first + (hit.length ? '' : second);
  }
  box.append(svg, say, el('div', { class: 'row' }, turn, again)); draw();
});
