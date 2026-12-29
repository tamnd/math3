Tales.start('iron-plate', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 250, S = '#26211f', X = 210, Y = 125, R = 78, T = 34;
  const names = vi ? ['Cổng', 'Hiệu bánh mì', 'Thư viện', 'Tòa thị chính'] : ['Gate', 'Baker', 'Library', 'Town hall'];
  const three = i => [(i + 3) % 4, i, (i + 1) % 4], two = i => [i, (i + 1) % 4];
  const jobs = [
    { name: vi ? 'Từ bóng tối' : 'From the dark', start: [0, 0, 0, 0], list: [], turns: three, text: vi ? 'Làm cả bốn phía cùng sáng.' : 'Make all four sides light.' },
    { name: vi ? 'Chín giờ mười lăm' : 'A quarter past nine', start: [1, 0, 1, 1], list: [3], turns: three, text: vi ? 'Phía hiệu bánh mì đang tối. Làm cả bốn phía cùng sáng.' : "The baker's side is dark. Make all four sides light." },
    { name: vi ? 'Ngôi làng khác' : 'The other village', start: [1, 0, 0, 0], list: [], turns: two, text: vi ? 'Ở đây mỗi công tắc đổi phía của nó và phía kế tiếp. Phía cổng đang sáng. Làm cả bốn phía cùng sáng.' : 'Here each switch turns its own side and the next one. The gate is light. Make all four sides light.' }];
  let k = 0, s, list, mine;
  const button = (t, f, a = {}) => el('button', { type: 'button', onclick: f, ...a }, t);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Quảng trường nhìn từ trên xuống, bốn phía sáng hoặc tối' : 'The square from above, with four sides that are light or dark' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), log = el('p'), rest = el('p'), tabs = jobs.map((j, i) => button(j.name, () => { k = i; reset(); }));
  const parts = [[[-R, -R], [R, -R], [T, -T], [-T, -T]], [[R, -R], [R, R], [T, T], [T, -T]], [[R, R], [-R, R], [-T, T], [T, T]], [[-R, R], [-R, -R], [-T, -T], [-T, T]]];
  const spots = [[X, 34, 'middle'], [X + R + 10, Y + 5, 'start'], [X, H - 22, 'middle'], [X - R - 10, Y + 5, 'end']], mid = [[0, -56], [56, 0], [0, 56], [-56, 0]];
  const odd = () => names.filter((n, i) => list.filter(x => x === i).length % 2);
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#fffdf7' }), el('rect', { x: X - T, y: Y - T, width: 2 * T, height: 2 * T, fill: '#c9a878' })];
    parts.forEach((p, i) => {
      kids.push(el('polygon', { points: p.map(([a, b]) => `${X + a},${Y + b}`).join(' '), fill: s[i] ? '#ffcf5a' : '#222c42', stroke: S, 'stroke-width': 2 }));
      kids.push(el('text', { x: X + mid[i][0], y: Y + mid[i][1] + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: s[i] ? S : '#fffdf7' }, String(s[i])));
      kids.push(el('text', { x: spots[i][0], y: spots[i][1], 'text-anchor': spots[i][2], 'font-size': 14, 'font-weight': 700, fill: S }, names[i]));
    });
    svg.replaceChildren(...kids);
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === k));
    const none = vi ? 'chưa có gì' : 'nothing', o = odd();
    log.textContent = (vi ? 'Danh sách: ' : 'The list: ') + (list.length ? (list.length > 14 ? '... ' : '') + list.slice(-14).map(i => names[i]).join(', ') : none) + '.';
    rest.textContent = (vi ? 'Sau khi gạch từng cặp, còn: ' : 'When each pair has been crossed out: ') + (o.length ? o.join(', ') : (vi ? 'không còn gì' : 'nothing')) + '.';
  }
  function press(i) {
    const was = s.reduce((a, b) => a + b), twice = list[list.length - 1] === i && mine > 0;
    jobs[k].turns(i).forEach(j => { s[j] ^= 1; }); list.push(i); mine++; draw();
    const now = s.reduce((a, b) => a + b);
    if (now === 4) say.textContent = mine > 4 ? (vi ? 'Cả quảng trường sáng! Nhưng nhìn dòng cuối cùng đi: chừng ấy lần bấm là đủ rồi.' : 'The whole square is light! But look at the last line. That many presses would have been enough.') : (vi ? 'Cả quảng trường sáng! Bây giờ thử bấm đúng những công tắc ấy theo thứ tự khác.' : 'The whole square is light! Now try the same switches in another order.');
    else if (k === 2 && mine > 5) say.textContent = vi ? 'Không được đâu. Mỗi lần bấm đổi đúng hai phía, nên số phía sáng lúc nào cũng lẻ. Mà bốn là số chẵn.' : 'It cannot be done. Each press turns exactly two sides, so the number of light sides stays odd. And four is even.';
    else if (twice) say.textContent = vi ? 'Hai lần cùng một công tắc: y như trước đó.' : 'Twice the same switch, and it is as it was before.';
    else if (now === 1 && k < 2) say.textContent = vi ? 'Chỉ còn một phía sáng. Bạn đang ở gần hơn bạn tưởng.' : 'Only one side is light. You are nearer than you think.';
    else say.textContent = now < was ? (vi ? `Tối hơn lúc nãy: ${now} phía sáng.` : `Darker than before: light sides, ${now}.`) : (vi ? `Số phía đang sáng: ${now}.` : `Light sides: ${now}.`);
  }
  function reset() { s = jobs[k].start.slice(); list = jobs[k].list.slice(); mine = 0; draw(); say.textContent = jobs[k].text; }
  box.append(el('div', { class: 'row' }, ...tabs), svg, el('div', { class: 'row' }, ...names.map((n, i) => button(n, () => press(i), { 'aria-label': (vi ? 'Công tắc: ' : 'Switch: ') + n }))), say, log, rest, el('div', { class: 'row' }, button(vi ? 'Từ đầu' : 'From the start', reset)));
  reset();
});
