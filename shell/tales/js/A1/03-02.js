Tales.start('belt', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 300, u = 21, ox = 210, oy = 200;
  const hook = [[0, 0], [0, 4], [-1, 4], [-1, 3], [-0.5, 3], [-0.5, 0]];
  const all = { S: [2, 0, 0, 1], Q: [0, -1, 1, 0], M: [0, 1, 1, 0] };
  const names = vi ? { S: 'Máy kéo dài', Q: 'Máy xoay', M: 'Tấm gương' } : { S: 'Stretcher', Q: 'Turner', M: 'Mirror' };
  const go = (m, [x, y]) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
  const jobs = [
    { name: vi ? 'Hạ cầu xuống' : 'Lay the bridge down', m: [0, -2, 1, 0], done: vi ? 'Đổi thứ tự hai cỗ máy xem cầu còn tới bờ không.' : 'Change the order of the two, and see where it ends.' },
    { name: vi ? 'Cầu cao gấp đôi' : 'The bridge twice as high', m: [1, 0, 0, 2], done: vi ? 'Máy kéo dài chỉ biết kéo sang ngang. Muốn kéo lên cao thì phải cho nó một cây cầu đang nằm.' : 'The stretcher pulls only to the side. To make something higher, you must give it a bridge that lies down.' },
    { name: vi ? 'Lộn ngược và béo' : 'Upside down and fat', m: [-2, 0, 0, -1], done: vi ? 'Lần này máy kéo dài đứng đầu hay đứng cuối đều được. Bạn thử xem.' : 'This time the stretcher may go first or last, and it is the same. Try it.' },
    { name: vi ? 'Cầu mỏng một nửa' : 'Half as thick', m: [0.5, 0, 0, 1], no: true }];
  let j = 0, belt = [];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Cây cầu của bạn và cây cầu nét đứt trên giấy ô vuông' : 'Your bridge and the dashed bridge on squared paper' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), line = el('p', { class: 'say' });
  const run = p => belt.reduce((q, k) => go(all[k], q), p);
  const pts = l => l.map(([x, y]) => `${ox + u * x},${oy - u * y}`).join(' ');
  const same = () => hook.every(p => { const a = run(p), b = go(jobs[j].m, p); return a[0] === b[0] && a[1] === b[1]; });
  const add = Object.keys(all).map(k => el('button', { type: 'button', onclick: () => { if (belt.length < 4) { belt.push(k); draw(); tell(); } else say.textContent = vi ? 'Băng chuyền chỉ đủ chỗ cho bốn cỗ máy. Hãy nhấc bớt một cỗ xuống.' : 'There is room for four machines. Take one off.'; } }, `+ ${names[k]}`));
  const off = el('button', { type: 'button', onclick: () => { belt.pop(); draw(); tell(); } }, vi ? 'Bỏ cỗ cuối' : 'Take the last one off');
  const never = el('button', { type: 'button', onclick: refuse }, vi ? 'Không thể làm được' : 'It cannot be done');
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  function reset() { belt = []; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); draw(); tell(); }
  function tell() {
    const stops = [[0, 4]]; for (const k of belt) stops.push(go(all[k], stops[stops.length - 1]));
    line.textContent = `${vi ? 'Băng chuyền' : 'The belt'}: ${belt.length ? belt.map(k => names[k]).join(' → ') : (vi ? 'còn trống' : 'empty')}`;
    const way = (vi ? 'Đầu cầu: ' : 'The tip of the bridge: ') + stops.map(p => `(${p.join(', ')})`).join(' → ').replace(/-/g, '−') + '.';
    say.textContent = same() ? `${vi ? 'Khớp rồi.' : 'It fits.'} ${way} ${jobs[j].done}` : way;
  }
  function refuse() {
    say.textContent = jobs[j].no ? (vi ? 'Đúng thế. Máy xoay và tấm gương giữ nguyên diện tích, máy kéo dài thì nhân đôi nó. Không cỗ nào làm cho cái gì nhỏ đi, nên có xếp bao nhiêu cỗ cũng vậy.' : 'You are right. The turner and the mirror keep the area, and the stretcher doubles it. None of them makes anything smaller, and so no row of them does.')
      : (vi ? 'Làm được đấy. Trước khi vào máy kéo dài, cây cầu phải nằm hay đứng?' : 'It can be done. Must the bridge stand or lie when it goes into the stretcher?');
  }
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#fff' })];
    for (let x = -10; x <= 10; x++) kids.push(el('line', { x1: ox + u * x, x2: ox + u * x, y1: 0, y2: H, stroke: x ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.2 }));
    for (let y = -4; y <= 9; y++) kids.push(el('line', { x1: 0, x2: W, y1: oy - u * y, y2: oy - u * y, stroke: y ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.2 }));
    kids.push(el('polygon', { points: pts(hook.map(run)), fill: '#c79a2b', 'fill-opacity': 0.5, stroke: '#3b3a36', 'stroke-width': 2 }));
    kids.push(el('polygon', { points: pts(hook.map(p => go(jobs[j].m, p))), fill: 'none', stroke: '#c2410c', 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }));
    svg.replaceChildren(...kids);
  }
  box.append(svg, line, say, el('div', { class: 'row' }, ...add), el('div', { class: 'row' }, off, never), el('div', { class: 'row' }, ...modes)); reset();
});
