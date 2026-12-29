Tales.start('five-cards', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INKS = ['#c2410c', '#1d4ed8', '#4d7c5a', '#7a5aa0', '#a87c10'];
  const SECRET = [19, 6, 25, 0, 14, 31, 9, 22];           // what Alice thinks of, one after the other
  const on = (n, k) => (n >> k & 1) === 1;
  const NTH = vi ? ['thứ nhất', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm'] : ['first', 'second', 'third', 'fourth', 'fifth'];
  const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (vi ? ' và ' : ' and ') + a[a.length - 1];
  let mode = 'alice', yes = [0, 0, 0, 0, 0], turn = 0, wins = 0, open = true;
  const svg = el('svg', { viewBox: '0 0 418 262', role: 'group', 'aria-label': vi ? 'Năm tấm thẻ, mỗi thẻ có mười sáu số' : 'Five cards with sixteen numbers each' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const cards = INKS.map((c, k) => {
    const x = 6 + 137 * (k % 3), y = 6 + 128 * Math.floor(k / 3);
    const back = el('rect', { x, y, width: 132, height: 122, rx: 8, stroke: c, 'stroke-width': 3 });
    const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer' }, back);
    for (let n = 0, i = 0; n < 32; n++) if (on(n, k)) { g.append(el('text', { x: x + 21 + 30 * (i % 4), y: y + 29 + 26 * Math.floor(i / 4), 'text-anchor': 'middle', 'font-size': 18, fill: c }, String(n))); i++; }
    g.addEventListener('click', () => touch(k));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(k); } });
    svg.append(g); return { g, back, c };
  });
  const mark = el('text', { x: 347, y: 190, 'text-anchor': 'middle', 'font-size': 60, fill: '#3b3a36' }, '?');
  svg.append(mark);
  const list = a => { const t = a.map(k => 2 ** k); return t.join(' + '); };
  function draw() {
    cards.forEach(({ g, back, c }, k) => {
      back.setAttribute('fill', yes[k] ? c : '#fff'); back.setAttribute('fill-opacity', yes[k] ? .2 : 1); back.setAttribute('stroke-width', yes[k] ? 6 : 2);
      g.setAttribute('aria-pressed', yes[k] ? 'true' : 'false');
      g.setAttribute('aria-label', vi ? `Thẻ ${k + 1}, bắt đầu bằng ${2 ** k}: ${yes[k] ? 'có' : 'không'}` : `Card ${k + 1}, it begins with ${2 ** k}: ${yes[k] ? 'yes' : 'no'}`);
    });
    const show = (node, yes) => { node.style.display = yes ? '' : 'none'; };
    show(first, mode === 'alice'); show(second, mode !== 'alice'); show(more, !open);
  }
  function touch(k) {
    if (mode !== 'alice') { say.textContent = vi ? 'Bây giờ Alice trả lời. Thẻ tô màu là thẻ có số của cô ấy.' : 'Now Alice gives the answers. Her number is on the coloured cards.'; return; }
    yes[k] = yes[k] ? 0 : 1; mark.textContent = '?'; draw();
    say.textContent = vi ? `Thẻ ${NTH[k]}: ${yes[k] ? 'có' : 'không'}. Xong cả năm thẻ thì hỏi Alice.` : `The ${NTH[k]} card: ${yes[k] ? 'yes' : 'no'}. When all five are right, ask Alice.`;
  }
  function read() {
    const n = yes.reduce((s, v, k) => s + v * 2 ** k, 0); mark.textContent = n;
    say.textContent = n === 0 ? (vi ? 'Alice nói: "Số 0. Nó không nằm trên thẻ nào. Đó là nắm rỗng."' : 'Alice says: "Nought. It is on no card. That is the empty handful."')
      : (vi ? `Alice nói: "Bạn nghĩ tới số ${n}." Cô ấy làm thế nào vậy? Nghĩ một số khác, hoặc đổi vai.` : `Alice says: "You thought of ${n}." How does she do it? Try another number, or change places.`);
  }
  function ask() {
    mode = 'you'; open = true; const n = SECRET[turn % SECRET.length]; yes = INKS.map((_, k) => on(n, k) ? 1 : 0); mark.textContent = '?'; guess.value = ''; draw();
    const q = yes.map((v, k) => v ? NTH[k] : 0).filter(Boolean);
    say.textContent = q.length ? (vi ? `Alice nghĩ tới một số. Nó nằm trên thẻ ${and(q)}, không nằm trên thẻ nào khác. Số nào vậy?` : `Alice thinks of a number. It is on the ${and(q)} card and on no other one. Which number is it?`)
      : (vi ? 'Alice nghĩ tới một số từ 0 đến 31, và nói năm lần: "Không có." Số nào vậy?' : 'Alice thinks of a number from 0 to 31, and says five times: "Not there." Which number is it?');
  }
  function tell() {
    if (!open) return;
    const g = guess.value.trim() === '' ? NaN : Number(guess.value), n = SECRET[turn % SECRET.length];
    if (!Number.isInteger(g) || g < 0 || g > 31) { say.textContent = vi ? 'Hãy viết một số từ 0 đến 31.' : 'Write a number from 0 to 31.'; return; }
    if (g !== n) {
      const k = INKS.findIndex((_, i) => on(g, i) !== on(n, i));
      say.textContent = on(g, k) ? (vi ? `Không phải. Số ${g} có trên thẻ ${NTH[k]}, mà Alice nói thẻ ấy không có.` : `No. ${g} is on the ${NTH[k]} card, and Alice said no to that card.`) : (vi ? `Không phải. Alice nói thẻ ${NTH[k]} có, mà số ${g} không nằm trên đó.` : `No. Alice said yes to the ${NTH[k]} card, and ${g} is not on it.`);
      return;
    }
    open = false; wins += 1; turn += 1; mark.textContent = n; const a = INKS.map((_, k) => k).filter(k => on(n, k));
    say.textContent = n === 0 ? (vi ? 'Đúng, số 0. Năm lần "không" cũng là một câu trả lời, như nắm đinh rỗng. Có 2 · 2 · 2 · 2 · 2 = 32 cách trả lời, và từ 0 đến 31 có 32 số.' : 'Yes, nought. Five times "no" is an answer too, like the empty handful. There are 2 · 2 · 2 · 2 · 2 = 32 ways to answer, and from 0 to 31 there are 32 numbers.')
      : wins === 1 ? (vi ? `Đúng, ${n}. Bạn có phải tìm trên cả năm thẻ không? Hãy thử nhìn số đầu tiên của mỗi thẻ.` : `Yes, ${n}. Did you search on all the cards? Look at the first number of each card.`)
        : (vi ? `Đúng, ${n} = ${list(a)}. Đó là những số đầu tiên của các thẻ tô màu.` : `Yes, ${n} = ${list(a)}. These are the first numbers of the coloured cards.`);
    draw();
  }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const guess = el('input', { type: 'number', min: 0, max: 31, inputmode: 'numeric', 'aria-label': vi ? 'Số bạn đoán' : 'Your guess', style: 'width:4.5em;font:inherit;padding:.4em' });
  guess.addEventListener('keydown', e => { if (e.key === 'Enter') tell(); });
  const more = button(vi ? 'Số tiếp theo' : 'Next number', ask);
  const first = el('div', { class: 'row' }, button(vi ? 'Alice, số của tôi là số nào?' : 'Alice, what is my number?', read), button(vi ? 'Đổi vai' : 'Change places', ask));
  const reset = () => { mode = 'alice'; yes = [0, 0, 0, 0, 0]; turn = wins = 0; open = true; mark.textContent = '?'; draw(); say.textContent = vi ? 'Hãy nghĩ tới một số từ 0 đến 31, đừng nói ra. Chạm vào từng tấm thẻ có số ấy.' : 'Think of a number from 0 to 31 and keep it to yourself. Touch each card that has it.'; };
  const second = el('div', { class: 'row' }, guess, button(vi ? 'Số này đây' : 'It is this one', tell), more, button(vi ? 'Đổi vai lại' : 'Change back', reset));
  box.append(svg, say, first, second);
  reset();
});
