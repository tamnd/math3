Tales.start('two-lamps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 150, N = 5;
  // Doors 1 to 3 are red and doors 4 and 5 are blue. A sentence is a test of a row of five "it opens".
  const all = r => r.every(Boolean), none = r => !r.some(Boolean), red = r => r.slice(0, 3), blue = r => r.slice(3);
  const rounds = [
    { boast: vi ? 'Chìa của tôi mở được mọi cửa.' : 'My key opens every door.', ok: all, tries: [
      { t: vi ? 'Nó không mở được cửa nào.' : 'It opens no door.', ok: none }, { t: vi ? 'Có một cửa nó không mở được.' : 'There is a door that it does not open.', ok: r => !all(r) },
      { t: vi ? 'Có một cửa nó mở được.' : 'There is a door that it opens.', ok: r => !none(r) }, { t: vi ? 'Nó mở được đúng một cửa.' : 'It opens exactly one door.', ok: r => r.filter(Boolean).length === 1 }] },
    { boast: vi ? 'Có một cửa mà chìa của tôi mở được.' : 'There is a door that my key opens.', ok: r => !none(r), tries: [
      { t: vi ? 'Có một cửa nó không mở được.' : 'There is a door that it does not open.', ok: r => !all(r) }, { t: vi ? 'Nó mở được mọi cửa.' : 'It opens every door.', ok: all },
      { t: vi ? 'Mọi cửa đều đóng im trước nó.' : 'Every door stays shut for it.', ok: none }, { t: vi ? 'Cửa số 1 đóng im trước nó.' : 'Door 1 stays shut for it.', ok: r => !r[0] }] },
    { boast: vi ? 'Chìa của tôi mở được mọi cửa đỏ.' : 'My key opens every red door.', ok: r => all(red(r)), tries: [
      { t: vi ? 'Có một cửa xanh nó không mở được.' : 'There is a blue door that it does not open.', ok: r => !all(blue(r)) }, { t: vi ? 'Nó không mở được cửa đỏ nào.' : 'It opens no red door.', ok: r => none(red(r)) },
      { t: vi ? 'Có một cửa đỏ nó không mở được.' : 'There is a red door that it does not open.', ok: r => !all(red(r)) }, { t: vi ? 'Nó mở được mọi cửa xanh.' : 'It opens every blue door.', ok: r => all(blue(r)) }] }];
  let q = 0, pick = 0, row = Array(N).fill(true), won = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), head = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), menu = el('div', { class: 'row' });
  const btn = (name, f) => el('button', { type: 'button', onclick: f }, name);
  const locks = row.map((_, i) => btn('', () => { row[i] = !row[i]; draw(); tell(); }));
  const sure = btn(vi ? 'Tôi chắc chắn' : 'I am sure', () => claim()), next = btn(vi ? 'Lời khoe tiếp theo' : 'Next boast', () => { q = (q + 1) % rounds.length; pick = 0; won = false; row = Array(N).fill(true); draw(); tell(); });
  const lamp = (x, on) => [on ? el('circle', { cx: x, cy: 70, r: 46, fill: '#ffd36b', opacity: .45 }) : el('g'), el('circle', { cx: x, cy: 70, r: 28, fill: on ? '#ffd36b' : '#8d8a82', stroke: '#3b3a36', 'stroke-width': 2 }), el('rect', { x: x - 12, y: 96, width: 24, height: 20, fill: '#5b6472', stroke: '#3b3a36' })];
  function draw() {
    const R = rounds[q], a = R.ok(row), b = R.tries[pick].ok(row), kids = [el('rect', { width: W, height: H, fill: '#e9e2d0' }), ...lamp(56, a), ...lamp(364, b)];
    row.forEach((open, i) => {
      const x = 138 + i * 36, g = el('g', { onclick: () => locks[i].click() }); g.style.cursor = 'pointer';
      g.append(el('rect', { x: x - 15, y: 40, width: 30, height: 74, rx: 3, fill: i < 3 ? '#8f2f3f' : '#35557a', stroke: '#3b3a36', 'stroke-width': 1.6 }), el('text', { x, y: 62, 'font-size': 17, 'text-anchor': 'middle', fill: '#fffdf7' }, String(i + 1)),
        el('path', { d: open ? `M${x - 8} 88 l6 7 l10 -15` : `M${x - 7} 80 l14 14 M${x + 7} 80 l-14 14`, fill: 'none', stroke: open ? '#ffd36b' : '#fffdf7', 'stroke-width': 3.6 }));
      kids.push(g); locks[i].textContent = `${i + 1}: ${open ? (vi ? 'mở' : 'opens') : (vi ? 'đóng' : 'shut')}`; locks[i].setAttribute('aria-pressed', open);
    });
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', vi ? `Đèn trái ${a ? 'sáng' : 'tắt'}, đèn phải ${b ? 'sáng' : 'tắt'}` : `Left lamp ${a ? 'on' : 'off'}, right lamp ${b ? 'on' : 'off'}`);
    head.replaceChildren(el('strong', {}, `${vi ? 'Lời khoe' : 'Boast'} ${q + 1}/3: `), `"${R.boast}"`);
    menu.replaceChildren(...R.tries.map((s, i) => { const b2 = btn(s.t, () => { pick = i; won = false; draw(); tell(); }); b2.setAttribute('aria-pressed', i === pick); return b2; }));
    next.disabled = !won;
  }
  function tell() {
    const R = rounds[q], a = R.ok(row), b = R.tries[pick].ok(row);
    say.textContent = a !== b ? (vi ? 'Đúng một đèn sáng. Hãy thử những hàng khác.' : 'Exactly one lamp is on. Try other rows.') : a ? (vi ? 'Cả hai đèn cùng sáng. Câu này không phải câu trái ngược.' : 'Both lamps are on. This sentence is not the opposite.') : (vi ? 'Cả hai đèn cùng tắt. Câu này không phải câu trái ngược.' : 'Both lamps are off. This sentence is not the opposite.');
  }
  function claim() {
    const R = rounds[q], s = R.tries[pick];
    for (let k = 0; k < 2 ** N; k++) {
      const r = Array.from({ length: N }, (_, i) => !(k >> i & 1));
      if (R.ok(r) === s.ok(r)) { row = r; draw(); say.textContent = (vi ? 'Trang bắt được bạn. Với hàng này, ' : 'The page has caught you. With this row ') + (R.ok(r) ? (vi ? 'cả hai câu đều đúng.' : 'both sentences are true.') : (vi ? 'cả hai câu đều sai.' : 'both sentences are false.')); return; }
    }
    won = true; draw(); say.textContent = (vi ? 'Đã thử cả 32 hàng, lần nào cũng đúng một đèn sáng. ' : 'All 32 rows have been tried, and each time exactly one lamp was on. ') + (q === 2 ? (vi ? 'Cửa xanh không dính dáng gì ở đây. Bạn đã bắt bẻ được cả ba lời khoe.' : 'The blue doors do not matter here. You have caught all three boasts.') : (vi ? 'Đó là câu trái ngược.' : 'This is the opposite.'));
  }
  box.append(head, svg, say, menu, el('div', { class: 'row' }, ...locks), el('div', { class: 'row' }, sure, next));
  draw(); tell();
});
