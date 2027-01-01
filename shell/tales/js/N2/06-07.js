Tales.start('quiet-pond', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e;
  const W = 360, INK = '#2b2b2b', GREY = '#8a8a8a', ORANGE = '#d9730d', BLUE = '#2a6fbb';
  let n = 2, warm = false, ice = [], touches = 0, last = null;
  const at = (c, r) => r < 0 ? 16 : c < 0 || c >= n || r >= n ? 0 : ice[r][c];
  const mean = (c, r) => (at(c + 1, r) + at(c - 1, r) + at(c, r + 1) + at(c, r - 1)) / 4;
  const begin = () => { ice = Array.from({ length: n }, () => Array(n).fill(warm ? 16 : 0)); touches = 0; last = null; };
  const touch = (c, r) => { ice[r][c] = mean(c, r); touches++; last = [c, r]; };
  const svg = el('svg', { role: 'group', 'aria-label': T('A pond with a warm south bank and inner poles that you can touch', 'Cái ao có bờ nam ấm và các cọc phía trong để chạm vào') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (label, f, on) => { const b = el('button', { type: 'button', onclick: () => { f(); draw(); } }, label); if (on) b.on = on; return b; };
  const picks = [button(T('Small pond', 'Ao nhỏ'), () => { n = 2; begin(); }, () => n === 2), button(T('Large pond', 'Ao lớn'), () => { n = 3; begin(); }, () => n === 3),
    button(T('Begin with 0', 'Bắt đầu với 0'), () => { warm = false; begin(); }, () => !warm), button(T('Begin with 16', 'Bắt đầu với 16'), () => { warm = true; begin(); }, () => warm)];
  const round = button(T('Touch each pole once', 'Chạm mỗi cọc một lần'), () => { for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) touch(c, r); last = null; });
  function draw() {
    const side = W / (n + 2), kids = [el('rect', { width: W, height: W + 26, fill: '#fff', rx: 8 })], left = [], focus = document.activeElement?.dataset?.pole;
    svg.setAttribute('viewBox', `0 0 ${W} ${W + 26}`);
    for (let r = -1; r <= n; r++) for (let c = -1; c <= n; c++) {
      const bankC = c < 0 || c >= n, bankR = r < 0 || r >= n;
      if (bankC && bankR) continue;
      const v = at(c, r), x = (c + 1) * side + 4, y = (n - r) * side + 4, w = side - 8, bank = bankC || bankR, off = !bank && Math.abs(mean(c, r) - v) >= .001;
      if (off) left.push([c, r]);
      const face = el('rect', { x, y, width: w, height: w, rx: bank ? 2 : 10, fill: v > 0 ? ORANGE : '#fff', 'fill-opacity': v > 0 ? .08 + .7 * v / 16 : 1, stroke: bank ? GREY : off ? BLUE : INK, 'stroke-width': bank ? 1 : off ? 4 : 2, ...(bank ? { 'stroke-dasharray': '4 4' } : {}) });
      const words = el('text', { x: x + w / 2, y: y + w / 2 + 8, 'text-anchor': 'middle', 'font-size': bank ? 18 : 23, 'font-weight': bank ? 400 : 700, fill: INK }, bank ? String(v) : num(v, 1));
      if (bank) { kids.push(face, words); continue; }
      const go = () => { touch(c, r); draw(); };
      kids.push(el('g', { role: 'button', tabindex: 0, 'data-pole': `${c} ${r}`, style: 'cursor:pointer', 'aria-label': T(`Pole in column ${c + 1}, row ${r + 1} from the south, ${num(v, 1)}`, `Cọc ở cột ${c + 1}, hàng ${r + 1} tính từ nam, số ${num(v, 1)}`), onclick: go, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } } }, face, words));
    }
    kids.push(el('text', { x: W / 2, y: W + 18, 'text-anchor': 'middle', 'font-size': 15, fill: GREY }, T('south, the warm bank', 'phía nam, bờ ấm')));
    svg.replaceChildren(...kids);
    if (focus) svg.querySelector(`[data-pole="${focus}"]`)?.focus();
    for (const b of picks) b.setAttribute('aria-pressed', b.on());
    const rows = ice.map(row => row.map(v => num(v, 1)).join(vi ? '; ' : ', ')).reverse().join(T(' / ', ' / '));
    const moved = last ? T(`The pole in column ${last[0] + 1}, row ${last[1] + 1} from the south now has the mean of its neighbours, ${num(ice[last[1]][last[0]], 1)}. `, `Cọc ở cột ${last[0] + 1}, hàng ${last[1] + 1} tính từ nam bây giờ mang trung bình của bốn số bên cạnh, ${num(ice[last[1]][last[0]], 1)}. `) : '';
    say.textContent = moved + T(`From north to south: ${rows}. Touched ${touches} times. `, `Từ bắc xuống nam: ${rows}. Đã chạm ${touches} lần. `)
      + (left.length ? T(`Poles that are not at rest: ${left.length}. They have a blue frame.`, `Số cọc chưa yên: ${left.length}. Các cọc ấy có khung xanh.`)
        : T('The ice is at rest. Begin again and take another order, or begin with the other number. Do you come to the same end?', 'Mặt băng đã yên. Hãy làm lại theo thứ tự khác, hoặc bắt đầu với số kia. Kết cục có như cũ không?'));
  }
  begin();
  box.append(svg, say, el('div', { class: 'row' }, round), el('div', { class: 'row' }, ...picks));
  draw();
});
