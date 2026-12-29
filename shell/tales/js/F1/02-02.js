Tales.start('some-or-every', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 150, N = 8;
  const some = vi ? 'Có một cánh cửa dẫn vào phòng.' : 'Some door leads to a room.', every = vi ? 'Mọi cánh cửa đều dẫn vào phòng.' : 'Every door leads to a room.';
  // want: what lies behind the doors as long as nobody speaks too early (1 = a room, 0 = bricks)
  const rounds = [{ kind: 'some', rooms: () => 3 }, { kind: 'every', rooms: () => 6 }, { kind: 'every', rooms: () => N }, { kind: 'some', rooms: () => 0 }, { kind: 'every', rooms: () => N, note: true }];
  const note = vi ? 'Trên tường có tờ giấy, và nó nói thật: "Mọi cánh cửa ở phố này do một người lắp, và người ấy không bao giờ lắp cửa trước tường gạch."'
    : 'A note hangs on the wall, and it is true: "One person has hung every door in this street, and this person never hangs a door in front of bricks."';
  let r = 0, behind = [], open = [], over = false, total = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), head = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (name, f, label) => el('button', label ? { type: 'button', onclick: f, 'aria-label': label } : { type: 'button', onclick: f }, name);
  const doors = Array.from({ length: N }, (_, i) => btn(String(i + 1), () => look(i), (vi ? 'Mở cửa ' : 'Open door ') + (i + 1)));
  const yes = btn(vi ? 'Đúng' : 'True', () => speak(true)), no = btn(vi ? 'Sai' : 'False', () => speak(false)), next = btn(vi ? 'Câu tiếp theo' : 'Next sentence', () => { r = (r + 1) % rounds.length; if (!r) total = 0; deal(); });
  function deal() {
    behind = Array(N).fill(false); let k = rounds[r].rooms();
    while (k) { const i = Math.floor(Math.random() * N); if (!behind[i]) { behind[i] = true; k--; } }
    open = Array(N).fill(false); over = false; draw(); say.textContent = vi ? 'Chưa mở cửa nào.' : 'No door is open yet.';
  }
  const seen = () => behind.filter((_, i) => open[i]), opened = () => open.filter(Boolean).length;
  // What must be the case whatever stands behind the shut doors; null if both are still possible.
  function settled() {
    const q = rounds[r], s = seen(); if (q.note) return true;
    if (q.kind === 'some' && s.includes(true)) return true;
    if (q.kind === 'every' && s.includes(false)) return false;
    return s.length === N ? q.kind === 'every' : null;
  }
  function look(i) {
    if (over || open[i]) return; open[i] = true; draw();
    const n = opened();
    say.textContent = (behind[i] ? (vi ? `Sau cửa ${i + 1} là một căn phòng.` : `Behind door ${i + 1} is a room.`) : (vi ? `Sau cửa ${i + 1} là gạch.` : `Behind door ${i + 1} there are bricks.`)) + (vi ? ` Đã mở ${n} cửa.` : ` Doors opened: ${n}.`);
  }
  function speak(v) {
    if (over) return; const truth = settled(), n = opened(), q = rounds[r]; over = true;
    let t;
    if (truth === null) {
      const i = open.indexOf(false); behind = behind.map((b, j) => open[j] ? b : !v); open = Array(N).fill(true);
      t = vi ? `Bạn nói sớm quá. Bạn chưa nhìn sau cửa ${i + 1}, và ở đó là ${v ? 'gạch' : 'một căn phòng'}.` : `You spoke too early. You had not looked behind door ${i + 1}, and there ${v ? 'were bricks' : 'was a room'}.`;
    } else if (truth !== v) { t = vi ? 'Không phải. Hãy đọc lại câu và nhìn những cánh cửa đang mở.' : 'No. Read the sentence again and look at the open doors.'; over = false; } else {
      total++; const least = q.note ? 0 : (q.kind === 'some') === v ? 1 : N;
      t = vi ? `Đúng thế, sau ${n} cánh cửa.` : `Right, after ${n} ${n === 1 ? 'door' : 'doors'}.`;
      t += q.note ? (vi ? ' Không cần mở cửa nào cả, vì tờ giấy là một lý do.' : ' Nobody has to open one here, because the note is a reason.') : least === 1 ? (vi ? ' Một cánh cửa hợp là đủ, nếu gặp may.' : ' One door settles it, if you are lucky.') : (vi ? ' Ở đây không có đường tắt.' : ' Here all eight were needed.');
      if (r === rounds.length - 1) t += vi ? ` Bạn thắng ${total} trên 5 câu.` : ` You have won ${total} of 5 sentences.`;
    }
    draw(); say.textContent = t;
  }
  function draw() {
    const q = rounds[r], kids = [el('rect', { width: W, height: H, fill: '#e9e2d0' }), el('rect', { y: 122, width: W, height: 28, fill: '#b9b1a0' })];
    behind.forEach((room, i) => {
      const x = 10 + i * 51, g = el('g', { onclick: () => look(i) }); g.style.cursor = 'pointer';
      g.append(el('rect', { x, y: 24, width: 42, height: 98, rx: 2, fill: open[i] ? (room ? '#ffd36b' : '#8f3f2b') : '#7a4a2b', stroke: '#3b3a36', 'stroke-width': 2 }));
      if (!open[i]) g.append(el('circle', { cx: x + 34, cy: 80, r: 3, fill: '#c79a2b' }), el('text', { x: x + 21, y: 62, 'font-size': 20, 'text-anchor': 'middle', fill: '#fffdf7' }, String(i + 1)));
      else if (!room) for (let k = 0; k < 8; k++) g.append(el('rect', { x: x + 2, y: 26 + k * 12, width: k % 2 ? 12 : 24, height: 10, fill: '#b4593f' }), el('rect', { x: x + (k % 2 ? 16 : 28), y: 26 + k * 12, width: k % 2 ? 24 : 12, height: 10, fill: '#b4593f' }));
      else g.append(el('rect', { x: x + 9, y: 98, width: 24, height: 5, fill: '#7a4a2b' }), el('path', { d: `M${x + 12} 103 V121 M${x + 30} 103 V121 M${x + 11} 98 V76`, stroke: '#7a4a2b', 'stroke-width': 4 }));
      kids.push(g);
    });
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', behind.map((room, i) => `${i + 1}: ${open[i] ? (room ? (vi ? 'phòng' : 'room') : (vi ? 'gạch' : 'bricks')) : (vi ? 'đóng' : 'shut')}`).join(', '));
    head.replaceChildren(el('strong', {}, `${vi ? 'Câu' : 'Sentence'} ${r + 1}/5: ${q.kind === 'some' ? some : every}`), q.note ? ` ${note}` : '');
    doors.forEach((b, i) => { b.disabled = over || open[i]; }); yes.disabled = no.disabled = over; next.disabled = !over;
  }
  box.append(head, svg, say, el('div', { class: 'row' }, ...doors), el('div', { class: 'row' }, yes, no, next));
  deal();
});
