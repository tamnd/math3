Tales.start('cup-man', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36';
  const COLOURS = ['#4f7f9b', '#d9a41c', '#8c5a78', '#5f8f6b', '#c26a3a', '#6b6aa0'];
  // the tables of sums.py: n cups, k at a time, at least low of them upside down; safe = a setting exists that the guest cannot win
  const JOBS = [
    { n: 3, k: 2, low: 1, safe: true, end: ['With an odd number upside down, two hands never bring it to nought.', 'Khi số cốc úp là số lẻ thì hai bàn tay không bao giờ đưa nó về không được.'] },
    { n: 6, k: 2, low: 4, safe: true, end: ['Five is odd, although it looks harmless between four and six.', 'Năm là số lẻ, dù nó đứng hiền lành giữa bốn và sáu.'] },
    { n: 5, k: 4, low: 1, safe: true, end: ['Four at a time change the number by 4, 2 or 0, and an odd number stays odd.', 'Lật bốn chiếc thì số cốc úp thay đổi 4, 2 hoặc 0, nên số lẻ vẫn lẻ.'] },
    { n: 5, k: 3, low: 1, safe: false },
  ];
  let job = 0, cups, step, tries, run = 0;                    // step: set, guest, done, won
  const svg = el('svg', { viewBox: '0 0 418 292', role: 'group', 'aria-label': t('A table with cups', 'Một cái bàn có những chiếc cốc') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s), down = () => cups.filter(Boolean).length;
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + t(' and ', ' và ') + a.at(-1);
  function draw(hands = []) {
    const { n, k } = JOBS[job], gap = n > 5 ? 64 : 70, x0 = 200 - gap * (n - 1) / 2, s = n > 5 ? .82 : .92;
    svg.replaceChildren(el('rect', { x: 4, y: 214, width: 410, height: 13, fill: '#b98a55', stroke: '#6b4526', 'stroke-width': 2 }), el('path', { d: 'M36 227 V288 M382 227 V288', stroke: '#6b4526', 'stroke-width': 10 }),
      el('text', { x: 209, y: 62, 'text-anchor': 'middle', 'font-size': 40, fill: '#c2410c' }, String(k)), ...Array.from({ length: k }, (_, i) => el('circle', { cx: 209 + 18 * (i - (k - 1) / 2), cy: 80, r: 5, fill: '#c2410c' })));
    cups.forEach((over, i) => {
      const x = x0 + gap * i, c = COLOURS[i], on = hands.includes(i);
      const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', transform: `translate(${x} 214) scale(${s})`, 'aria-label': t(`Cup ${i + 1}, ${over ? 'upside down' : 'upright'}`, `Cốc ${i + 1}, đang ${over ? 'úp' : 'ngửa'}`) },
        el('rect', { x: -36, y: -112, width: 78, height: 150, fill: 'transparent' }),
        el('path', { d: over ? 'M26 -16 C52 -14 50 -52 20 -50' : 'M26 -56 C52 -58 50 -20 20 -22', fill: 'none', stroke: c, 'stroke-width': 7 }),
        el('path', { d: over ? 'M-32 -3 L-19 -66 H19 L32 -3 Z M-13 -66 V-72 H13 V-66' : 'M-32 -68 L-19 -3 H19 L32 -68 Z', fill: c, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }),
        over ? '' : el('ellipse', { cx: 0, cy: -68, rx: 32, ry: 7, fill: '#f6efe0', stroke: INK, 'stroke-width': 2 }),
        el('text', { x: 0, y: 34, 'text-anchor': 'middle', 'font-size': 20, fill: '#fff', stroke: '#6b4526', 'stroke-width': 4, 'paint-order': 'stroke' }, String(i + 1)),
        on ? el('path', { d: 'M-13 -92 L0 -80 L13 -92', fill: 'none', stroke: '#c2410c', 'stroke-width': 5, 'stroke-linecap': 'round' }) : '');
      g.addEventListener('click', () => touch(i));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(i); } });
      svg.append(g);
    });
    go.style.display = shut.style.display = step === 'set' ? '' : 'none';
    next.style.display = step === 'won' && job < JOBS.length - 1 ? '' : 'none';
  }
  function touch(i) {
    if (step === 'done') step = 'set';
    if (step !== 'set') return;
    cups[i] = !cups[i];
    say.textContent = t(`Upside down: ${down()} of ${cups.length}.`, `Số cốc úp: ${down()} trên ${cups.length}.`);
    draw();
  }
  // the guest makes no mistake: a search through all states, the shortest way first
  function way(k) {
    const n = cups.length, start = cups.reduce((a, c, i) => a + (c ? 1 << i : 0), 0), from = new Map([[start, null]]), queue = [start], moves = [];
    for (let m = 0; m < 1 << n; m++) if ([...Array(n).keys()].filter(i => m >> i & 1).length === k) moves.push(m);
    for (const s of queue) for (const m of moves) if (!from.has(s ^ m)) { from.set(s ^ m, [s, m]); queue.push(s ^ m); }
    if (!from.has(0)) return null;
    const out = [];
    for (let s = 0; from.get(s); s = from.get(s)[0]) out.unshift([...Array(n).keys()].filter(i => from.get(s)[1] >> i & 1));
    return out;
  }
  function guest() {
    const { k, low, end } = JOBS[job], mine = ++run;
    if (down() < low) { say.textContent = low > 1 ? t(`At this table at least ${low} cups must be upside down. Otherwise the guest laughs and does not pay.`, `Ở bàn này phải có ít nhất ${low} chiếc úp. Nếu không, khách cười và không trả tiền.`) : t('All the cups stand upright already, and the guest takes the lamp home. Turn some over first.', 'Cốc đã ngửa hết cả rồi, và khách mang cây đèn về nhà. Trước hết hãy úp vài chiếc xuống.'); return; }
    const path = way(k);
    if (!path) {
      step = 'won';
      say.textContent = t(`The guest turns and turns, and at midnight one still sees an odd number upside down. ${end[0]} You keep your lamp.`, `Khách lật mãi, đến nửa đêm số cốc úp vẫn là số lẻ. ${end[1]} Bạn giữ được cây đèn.`);
      draw(); return;
    }
    step = 'guest'; tries += 1;
    const show = i => {
      if (mine !== run) return;
      if (i === path.length) {
        step = 'done';
        const told = path.map(p => list(p.map(j => j + 1))).join(t('; then ', '; rồi '));
        say.textContent = t(`All of them stand, after ${path.length} ${path.length > 1 ? 'turns' : 'turn'}: ${told}. The guest takes your lamp. Set the cups in another way.`, `Tất cả đều ngửa sau ${path.length} lần lật: ${told}. Khách lấy mất cây đèn. Hãy đặt cốc theo cách khác.`)
          + (tries > 2 && !JOBS[job].safe ? t(' Or is there no safe way at this table?', ' Hay là ở bàn này không có cách nào an toàn?') : '');
        draw(); go.style.display = shut.style.display = ''; return;
      }
      draw(path[i]); say.textContent = t(`The guest turns ${list(path[i].map(j => j + 1))}.`, `Khách lật ${list(path[i].map(j => j + 1))}.`);
      setTimeout(() => { if (mine !== run) return; path[i].forEach(j => { cups[j] = !cups[j]; }); draw(); setTimeout(() => show(i + 1), 350); }, 650);
    };
    show(0);
  }
  function close() {
    const { safe } = JOBS[job];
    if (safe) { say.textContent = t('Not yet. The old man shakes his head. At this table there is a setting that no guest can win.', 'Khoan đã. Ông cụ lắc đầu. Ở bàn này có một cách đặt mà không người khách nào thắng được.'); return; }
    step = 'won';
    say.textContent = t('Right, close it. With three at a time the number upside down is odd now and even then, and nothing stays. From each setting the guest finds a way. This was the last table.', 'Đúng rồi, đóng bàn thôi. Lật ba chiếc một lần thì số cốc úp lúc lẻ lúc chẵn, chẳng có gì ở lại cả. Đặt thế nào khách cũng tìm ra đường. Đây là cái bàn cuối cùng.');
    draw();
  }
  function begin() {
    const { n, k, low } = JOBS[job];
    run += 1; step = 'set'; tries = 0; cups = Array(n).fill(false);
    say.textContent = t(`Table ${job + 1}. There are ${n} cups, and the guest turns ${k} at a time. Set them so that the guest can never win.`, `Bàn ${job + 1}. Có ${n} chiếc cốc, và khách lật mỗi lần ${k} chiếc. Hãy đặt cốc sao cho khách không bao giờ thắng được.`)
      + (low > 1 ? t(` At least ${low} must be upside down.`, ` Phải có ít nhất ${low} chiếc úp.`) : '');
    draw();
  }
  const go = button(t('Now you, please', 'Bây giờ mời khách'), guest), shut = button(t('Close this table', 'Đóng bàn này'), close), next = button(t('Next table', 'Bàn tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, go, shut, next, button(t('This table again', 'Làm lại bàn này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
