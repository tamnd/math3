// The play of the workshop: lay skins round rectangles of a land, guess where the springs and the holes are, then look.
Tales.start('hidden-springs', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a', PALE = '#dce8f5';
  const LANDS = [{ B2: 3, B3: -3, D4: 2 }, { A4: 2, C3: -1, C1: 1 }, { A1: 1, B2: -2, C2: 3, D3: -3, C4: 1 }];
  const CELLS = [4, 3, 2, 1].flatMap(r => [...'ABCD'].map(c => c + r));
  const sign = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
  let land = 0, first = null, skin = [], done = [], marks = {}, marking = false, open = false, fooled = false;
  const inside = (a, b) => CELLS.filter(k => k[0] >= (a[0] < b[0] ? a[0] : b[0]) && k[0] <= (a[0] > b[0] ? a[0] : b[0]) && +k[1] >= Math.min(a[1], b[1]) && +k[1] <= Math.max(a[1], b[1]));
  const value = k => LANDS[land][k] || 0;
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p', {});
  function press(k) {
    if (open) return;
    if (marking) { marks[k] = { undefined: '+', '+': '−' }[marks[k]]; return show(); }
    if (first === null) { first = k; skin = [k]; return show(); }
    skin = inside(first, k);
    const sum = skin.reduce((s, c) => s + value(c), 0);
    if (sum === 0 && skin.some(c => value(c))) fooled = true;
    done.push([skin[skin.length - 1 - [...skin].reverse().findIndex(c => c[0] === skin[0][0])], skin.find(c => c[0] === skin[skin.length - 1][0]), sum]);
    first = null;
    show();
  }
  function fresh(next) { land = next; first = null; skin = []; done = []; marks = {}; marking = open = fooled = false; show(); }
  function words() {
    if (open) {
      const good = CELLS.filter(k => value(k) && marks[k] === (value(k) > 0 ? '+' : '−')).length, all = Object.keys(LANDS[land]).length;
      const bad = CELLS.filter(k => marks[k]).length - good;
      let s = vi ? `Bạn tìm được ${good} trong ${all} chỗ, đánh dấu sai ${bad} ô, và dùng ${done.length} lớp vỏ. ` : `You found ${good} of ${all} places, marked ${bad} squares wrongly, and used ${done.length} skins. `;
      if (fooled) s += vi ? 'Ít nhất một lớp vỏ cho 0 mà bên trong vẫn có mạch nước và hố nuốt nước.' : 'At least one skin gave 0 and had springs and holes inside.';
      return s;
    }
    if (marking) return vi ? 'Bấm vào một ô: một lần là dấu + cho mạch nước, hai lần là dấu − cho hố, ba lần là xóa.' : 'Press a square: once for a + (a spring), twice for a − (a hole), three times to take the mark away.';
    if (first !== null) return vi ? `Góc thứ nhất: ${first}. Bây giờ bấm ô ở góc đối diện, hoặc bấm lại chính ô ấy.` : `The first corner is ${first}. Now press the square in the opposite corner, or the same square again.`;
    if (!done.length) return vi ? 'Bấm hai ô ở hai góc đối diện để đặt một lớp vỏ. Hãy thử nửa phía tây trước: A1 rồi B4. Bạn đoán nó cho bao nhiêu?' : 'Press two squares in opposite corners to lay a skin. Try the west half first: A1, then B4. What do you think it gives?';
    const [a, b, v] = done[done.length - 1];
    let s = vi ? `Qua lớp vỏ từ ${a} tới ${b}, tổng lượng chảy ra là ${sign(v)} lít mỗi giây. ` : `Through the skin from ${a} to ${b} flows out ${sign(v)} litres a second in all. `;
    if (v === 0) s += vi ? 'Vậy bên trong có trống không?' : 'Is it empty inside, then?';
    return s;
  }
  function show() {
    for (const k of CELLS) {
      const b = squares[k], v = value(k), mark = marks[k] || '';
      b.textContent = open ? (v ? sign(v) : mark ? '0' : '·') : mark || k;
      b.setAttribute('aria-label', `${k}${mark ? ' ' + mark : ''}${open ? ': ' + sign(v) : ''}`);
      b.style.cssText = `min-width:0;padding:.3rem 0;font-weight:${mark || open ? 700 : 400};color:${open && v ? (v > 0 ? BLUE : ORANGE) : mark === '+' ? BLUE : mark ? ORANGE : GREY};background:${skin.includes(k) && !marking && !open ? PALE : '#fff'};border-color:${open && mark ? '#3b3a36' : GREY}`;
    }
    lay.setAttribute('aria-pressed', String(!marking)); mark.setAttribute('aria-pressed', String(marking));
    lay.disabled = mark.disabled = open; look.disabled = open || !Object.values(marks).some(Boolean);
    lands.forEach((b, i) => b.setAttribute('aria-pressed', String(i === land)));
    say.textContent = words();
    list.textContent = done.length ? (vi ? 'Đã đo: ' : 'Measured: ') + done.map(([a, b, v]) => `${a} ${vi ? 'tới' : 'to'} ${b}: ${sign(v)}`).join('; ') : (vi ? 'Chưa đo lớp vỏ nào.' : 'No skin measured yet.');
  }
  const squares = Object.fromEntries(CELLS.map(k => [k, el('button', { type: 'button', onclick: () => press(k) }, k)]));
  const lay = el('button', { type: 'button', onclick: () => { marking = false; show(); } }, vi ? 'Đặt lớp vỏ' : 'Lay a skin');
  const mark = el('button', { type: 'button', onclick: () => { marking = true; first = null; show(); } }, vi ? 'Đánh dấu' : 'Mark');
  const look = el('button', { type: 'button', onclick: () => { open = true; show(); } }, vi ? 'Mở ra xem' : 'Look');
  const lands = LANDS.map((_, i) => el('button', { type: 'button', onclick: () => fresh(i) }, `${vi ? 'Vùng đất' : 'Land'} ${i + 1}`));
  const grid = el('div', { role: 'group', 'aria-label': vi ? 'Vùng đất có mười sáu ô, phía bắc ở trên' : 'The land with sixteen squares, north is up' }, ...CELLS.map(k => squares[k]));
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;max-width:20rem;margin:0 auto';
  box.append(grid, say, list, el('div', { class: 'row' }, lay, mark, look), el('div', { class: 'row' }, ...lands));
  show();
});
