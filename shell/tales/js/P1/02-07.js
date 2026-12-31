Tales.start('another-witness', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GOLD = '#f0c02a', BLUE = '#1d4ed8', PALEG = '#fbf0cf', PALEB = '#dfe8f6';
  let yellow = 10, a = 9, b = 5, counted = false;
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Một trăm chiếc taxi là một hình chữ nhật, chia thành phần vàng và phần xanh. Sau khi đếm, phần tô đậm là những xe được gọi là vàng.' : 'A hundred cabs as a rectangle, divided into a yellow and a blue part. After counting, the dark areas are the cabs that he calls yellow.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), X = 30, W = 580, Y = 44, H = 190;
  const text = (x, y, s, size = 16, at = 'middle', c = INK, bold = false) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': at, 'font-weight': bold ? 'bold' : 'normal' }, s);
  const rect = (x, y, width, height, fill, stroke = INK) => el('rect', { x, y, width: Math.max(width, 0), height: Math.max(height, 0), fill, stroke, 'stroke-width': stroke === 'none' ? 0 : 1.4 });
  const show = v => num(v, Number.isInteger(Math.round(v * 10) / 10) ? 0 : 1);
  const slider = (min, max, get, set, label) => {
    const out = el('span'), input = el('input', { type: 'range', min, max, step: 1, value: get(), 'aria-label': label });
    const name = () => { out.textContent = `${label}: ${get()}`; };
    input.addEventListener('input', () => { set(Number(input.value)); counted = false; name(); draw(); });
    name();
    return el('label', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px' }, out, input);
  };
  const button = el('button', { type: 'button', onclick: () => { counted = true; draw(); } }, vi ? 'Đếm' : 'Count');
  function draw() {
    const w = W * yellow / 100, yes = yellow * a / 10, no = (100 - yellow) * b / 10, sum = yes + no, kids = [];
    kids.push(rect(X, Y, w, H, PALEG), rect(X + w, Y, W - w, H, PALEB));
    kids.push(text(X, 28, vi ? `${yellow} xe vàng` : `${yellow} yellow`, 16, 'start', INK, true), text(X + W, 28, vi ? `${100 - yellow} xe xanh` : `${100 - yellow} blue`, 16, 'end', BLUE, true));
    if (counted) {
      if (yes) kids.push(rect(X, Y + H * (1 - a / 10), w, H * a / 10, GOLD));
      if (no) kids.push(rect(X + w, Y + H * (1 - b / 10), W - w, H * b / 10, '#7fa3e0'));
      kids.push(text(X, 264, vi ? `gọi là vàng: ${show(yes)} vàng, ${show(no)} xanh` : `called yellow: ${show(yes)} yellow, ${show(no)} blue`, 16, 'start'));
      if (sum) kids.push(rect(X, 278, W * yes / sum, 34, GOLD), rect(X + W * yes / sum, 278, W * no / sum, 34, '#7fa3e0'));
    } else kids.push(rect(X, 278, W, 34, 'white'), text(X + W / 4, 301, '?', 22, 'middle', INK, true));
    kids.push(el('line', { x1: X + W / 2, x2: X + W / 2, y1: 270, y2: 320, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '6 4' }), text(X + W / 2, 340, vi ? 'một nửa' : 'one half', 15));
    svg.replaceChildren(...kids);
    if (!counted) say.textContent = vi ? 'Bạn đoán sao: khi người ấy nói "vàng" thì xe vàng có được ít nhất một nửa không? Đoán xong hãy bấm "Đếm".' : 'What do you say: when he calls "yellow", is a yellow cab at least one half likely? Press "Count" after your guess.';
    else if (!sum) say.textContent = vi ? 'Người này không bao giờ nói "vàng", nên không có gì để đếm.' : 'This witness never says "yellow", so there is nothing to count.';
    else {
      const p = yes / sum, enough = 2 * yes >= sum;
      say.textContent = vi
        ? `Người ấy nói "vàng" ở ${show(sum)} trên 100 xe, trong đó ${show(yes)} xe đúng là vàng. Biết rằng nghe nói "vàng", xác suất xe vàng là ${num(p, 2)}. ${enough ? 'Được ít nhất một nửa.' : 'Chưa được một nửa.'}`
        : `He says "yellow" for ${show(sum)} of 100 cabs, and ${show(yes)} of them are yellow. Given his word, a yellow cab has the chance ${num(p, 2)}. ${enough ? 'That is at least one half.' : 'That is less than one half.'}`;
    }
  }
  box.append(svg, say,
    el('div', { class: 'row' }, slider(1, 99, () => yellow, v => { yellow = v; }, vi ? 'Xe vàng trong 100 xe' : 'Yellow cabs of 100')),
    el('div', { class: 'row' }, slider(0, 10, () => a, v => { a = v; }, vi ? 'Trong mười xe vàng, gọi là vàng' : 'Of ten yellow ones he calls yellow')),
    el('div', { class: 'row' }, slider(0, 10, () => b, v => { b = v; }, vi ? 'Trong mười xe xanh, gọi là vàng' : 'Of ten blue ones he calls yellow')),
    el('div', { class: 'row' }, button));
  draw();
});
