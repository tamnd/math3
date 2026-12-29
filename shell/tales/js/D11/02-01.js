Tales.start('last-number', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en;
  // the slates of sums.py: n = the largest number, want = what must be left, no = why it cannot be done (1 odd and even, 2 too large)
  const JOBS = [
    { n: 6, want: 3, no: 0 }, { n: 6, want: 4, no: 1 }, { n: 8, want: 6, no: 0 }, { n: 7, want: 8, no: 2 },
  ];
  const WHY = [
    ['Because the sum of the slate is odd, and it stays odd', 'Vì tổng trên bảng là số lẻ, và nó cứ lẻ mãi'],
    ['Because no number on the slate ever gets larger than the largest one', 'Vì trên bảng không bao giờ có số nào lớn hơn số lớn nhất lúc đầu'],
    ['Because I have tried it often', 'Vì tôi thử nhiều lần rồi'],
  ];
  let job = 0, row, picked, step;                              // step: play, end, why, won
  const svg = el('svg', { viewBox: '0 0 418 292', role: 'group', 'aria-label': t('A slate with numbers', 'Một tấm bảng đá có các con số') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s), pick = el('div', { class: 'row' });
  const sum = () => row.reduce((a, b) => a + b, 0), odd = n => n % 2 ? t('odd', 'lẻ') : t('even', 'chẵn');
  const write = (x, y, s, size, fill = '#fff') => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill }, String(s));
  function draw() {
    svg.replaceChildren(el('rect', { x: 7, y: 7, width: 404, height: 278, fill: '#33403c', stroke: '#8a5a2b', 'stroke-width': 10 }),
      el('circle', { cx: 366, cy: 52, r: 26, fill: 'none', stroke: '#c79a2b', 'stroke-width': 3.5 }), write(366, 63, JOBS[job].want, 32));
    row.forEach((n, i) => {
      const on = picked === i, x = 66 + 88 * (i % 4), y = 136 + 84 * Math.floor(i / 4);
      const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-pressed': on ? 'true' : 'false', 'aria-label': t(`Number ${n}`, `Số ${n}`) },
        el('rect', { x: x - 34, y: y - 34, width: 68, height: 66, rx: 10, fill: on ? '#5b6d66' : '#3f4f4a', stroke: on ? '#ff9d7a' : '#8fa39c', 'stroke-width': on ? 4 : 2 }), write(x, y + 11, n, 32));
      g.addEventListener('click', () => touch(i));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(i); } });
      svg.append(g);
    });
    pick.style.display = step === 'why' ? '' : 'none';
    never.style.display = step === 'play' || step === 'end' ? '' : 'none';
    next.style.display = step === 'won' && job < JOBS.length - 1 ? '' : 'none';
  }
  function touch(i) {
    const { want } = JOBS[job];
    if (step !== 'play') return;
    if (picked === null) { picked = i; say.textContent = t(`${row[i]}, and which one goes with it?`, `Số ${row[i]}, và số nào đi cùng nó?`); draw(); return; }
    if (picked === i) { picked = null; say.textContent = t('Two different places, please.', 'Phải chọn hai chỗ khác nhau.'); draw(); return; }
    const a = Math.max(row[i], row[picked]), b = Math.min(row[i], row[picked]);
    row = row.filter((_, k) => k !== i && k !== picked); row.push(a - b); picked = null;
    if (row.length > 1) say.textContent = t(`${a} minus ${b} is ${a - b}. Together the slate now has ${sum()}, which is ${odd(sum())}.`, `${a} trừ ${b} là ${a - b}. Cả bảng bây giờ có tổng là ${sum()}, một số ${odd(sum())}.`);
    else if (row[0] === want) { step = 'won'; say.textContent = t(`${want} is left, as the slate wants. `, `Còn lại số ${want}, đúng như bảng muốn. `) + last(); }
    else { step = 'end'; say.textContent = t(`${row[0]} is left, and the slate wants ${want}. Do you try it again, or do you say that it cannot be done?`, `Còn lại số ${row[0]}, mà bảng muốn số ${want}. Bạn thử lại, hay bạn nói là không làm được?`); }
    draw();
  }
  const last = () => job < JOBS.length - 1 ? '' : t('That was the last slate. An odd sum says no to an even number. An even sum says only that it does not know a reason against it.', 'Đó là tấm bảng cuối cùng. Tổng lẻ thì nói "không" với số chẵn. Còn tổng chẵn chỉ nói rằng nó không thấy có gì cản trở.');
  function refuse() {
    const { n, want, no } = JOBS[job];
    picked = null;
    if (!no) {
      say.textContent = t(`"I can do it," says the old man at the sugar. Both the sum of the slate and ${want} are ${odd(want)}. Keep a ${want} early, and let the others get small.`, `"Tôi làm được đấy," ông cụ bên hũ đường nói. Tổng của bảng và số ${want} đều là số ${odd(want)}. Hãy giữ một số ${want} từ sớm, rồi làm cho các số khác nhỏ dần.`);
      if (step === 'end') { step = 'play'; row = numbers(); }
      draw(); return;
    }
    step = 'why'; row = numbers();
    say.textContent = t(`The numbers go from 1 to ${n}, and you say that ${want} can never be left. "Why?" asks Alice.`, `Các số chạy từ 1 đến ${n}, và bạn nói không bao giờ còn lại số ${want}. "Vì sao?" Alice hỏi.`);
    pick.replaceChildren(...[2, 0, 1].map(i => button(t(...WHY[i]), () => answer(i))));
    draw();
  }
  function answer(i) {
    const { n, want, no } = JOBS[job], all = n * (n + 1) / 2;
    if (i === no - 1) {
      step = 'won';
      say.textContent = (no === 1 ? t(`Yes. The sum is ${all} at the start. An even number goes in each move, so an odd number is left at the end.`, `Đúng. Lúc đầu tổng là ${all}. Mỗi bước nó mất đi một số chẵn, nên cuối cùng còn lại một số lẻ.`)
        : t(`Yes. A difference is never larger than the larger number, and here nothing is above ${n}. The sum ${all} is even, and it had nothing against ${want}. `, `Đúng. Hiệu không bao giờ lớn hơn số lớn trong hai số, mà ở đây không có gì quá ${n}. Tổng ${all} là số chẵn, và nó chẳng phản đối gì số ${want}. `) + last());
    } else if (i === 2) say.textContent = t('"The others say that too," says Alice. "But perhaps they had bad luck."', '"Người khác cũng nói thế," Alice nói. "Nhưng biết đâu họ chỉ không may."');
    else if (i === 0) say.textContent = t(`Add up once more. The sum is ${all}. Is that odd?`, `Cộng lại lần nữa xem. Tổng là ${all}. Số ấy có lẻ không?`);
    else say.textContent = t(`That is true, but ${want} is not larger than ${n}. Look for another reason.`, `Điều ấy đúng, nhưng ${want} đâu có lớn hơn ${n}. Hãy tìm lý do khác.`);
    draw();
  }
  const numbers = () => Array.from({ length: JOBS[job].n }, (_, i) => i + 1);
  function begin() {
    const { n, want } = JOBS[job];
    step = 'play'; row = numbers(); picked = null;
    say.textContent = t(`Slate ${job + 1}. The numbers go from 1 to ${n}. Leave the ${want}. Touch two numbers, and their difference takes their place.`, `Bảng ${job + 1}. Các số chạy từ 1 đến ${n}. Hãy để lại số ${want}. Chạm vào hai số, và hiệu của chúng sẽ thay chỗ chúng.`);
    draw();
  }
  const never = button(t('It cannot be done', 'Không làm được'), refuse), next = button(t('Next slate', 'Bảng tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, pick, el('div', { class: 'row' }, never, next, button(t('This slate again', 'Làm lại bảng này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
