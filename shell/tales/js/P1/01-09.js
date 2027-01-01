// The play of the workshop of P1 1: say how sure you are, then look, and count the slips in the tin.
Tales.start('wrong-tin', (box, lang) => {
  const { el, num } = Tales, T = (e, v) => lang === 'vi' ? v : e, W = 440, H = 250, X = p => 40 + 360 * p;
  const INK = '#1f2430', BLUE = '#1d4ed8', ORANGE = '#c2410c', TRIALS = 1000;
  const toss = () => Math.random() < .5, die = () => 1 + Math.floor(6 * Math.random()), throws = n => Array.from({ length: n }, die);
  const slips = [
    { p: 3 / 4, ask: T(['You throw both coins.', 'At least one shows heads.'], ['Bạn tung cả hai đồng xu.', 'Có ít nhất một mặt ngửa.']), run: () => toss() | toss(),
      why: T('Four cells, and only tails with tails has no head. That makes 3 of 4.', 'Có bốn ô, chỉ ô sấp và sấp là không có mặt ngửa. Vậy là 3 trong 4.') },
    { p: 1 / 2, ask: T(['You cut a strip of paper in two.', 'One piece is at least three', 'times as long as the other.'], ['Bạn cắt một dải giấy làm hai.', 'Một mảnh dài ít nhất', 'gấp ba mảnh kia.']), run: () => { const c = Math.random(); return Math.max(c, 1 - c) >= 3 * Math.min(c, 1 - c); },
      why: T('The cut may lie in the first quarter or in the last quarter. Two quarters are a half.', 'Nhát kéo có thể rơi vào một phần tư đầu, cũng có thể vào một phần tư cuối. Hai phần tư là một nửa.') },
    { p: 1 - (5 / 6) ** 6, ask: T(['You throw the die six times.', 'There is a six among the throws.'], ['Bạn gieo con xúc xắc sáu lần.', 'Trong các lần ấy có mặt 6.']), run: () => throws(6).includes(6),
      why: T('No six in six throws has the chance (5/6)⁶, about 0.335. The rest is left for at least one six.', 'Sáu lần không lần nào ra 6 có xác suất (5/6)⁶, chừng 0,335. Phần còn lại là của ít nhất một mặt 6.') },
    { p: 1 / 5, ask: T(['You throw both coins until at least', 'one shows heads. This happens', 'in an even round.'], ['Bạn tung hai đồng xu đến khi có', 'ít nhất một mặt ngửa. Việc ấy', 'xảy ra ở một lượt chẵn.']), run: () => { let n = 1; while (!(toss() | toss())) n++; return n % 2 === 0; },
      why: T('Round 1 weighs 3/4 and round 2 weighs 3/16. That is 4 to 1, and it stays so in every later pair of rounds.', 'Lượt 1 nặng 3/4, lượt 2 nặng 3/16. Đó là 4 so với 1, và mọi cặp lượt sau cũng vậy.') },
    { p: 13 / 18, ask: T(['You throw the die four times.', 'Some number comes more than once.'], ['Bạn gieo con xúc xắc bốn lần.', 'Có một số ra nhiều hơn một lần.']), run: () => new Set(throws(4)).size < 4,
      why: T('All four different: 6 · 5 · 4 · 3 of 1296 cells, that is 5/18. The rest is 13/18.', 'Bốn số khác nhau hết: 6 · 5 · 4 · 3 trong 1296 ô, tức là 5/18. Phần còn lại là 13/18.') },
    { p: 0, ask: T(['You throw the die for ever.', 'A six never comes.'], ['Bạn gieo con xúc xắc mãi mãi.', 'Không bao giờ ra mặt 6.']), run: null,
      why: T('It is at most (5/6)ⁿ for every n, and this runs to 0.', 'Với mọi n, nó không quá (5/6)ⁿ, mà số này chạy tới 0.') }];
  const short = (x, d) => { const w = num(x, d); return /[.,]/.test(w) ? w.replace(/[.,]?0+$/, '') : w; };
  let k = 0, moved = false, sure = .5, open = false, wrong = [], count = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T('A slip of paper, a tin for wrong guesses, and a scale from 0 to 1', 'Một mẩu giấy, cái hộp thiếc đựng lần đoán sai, và một cái thước từ 0 đến 1') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, words, o = {}) => el('text', { x, y, 'font-size': 15, 'text-anchor': 'middle', fill: INK, ...o }, words);
  const upright = (x, y1, y2, colour, w) => el('line', { x1: x, x2: x, y1, y2, stroke: colour, 'stroke-width': w });
  function draw() {
    const s = slips[k], kids = [el('rect', { width: W, height: H, fill: '#f1e4c8' }), el('rect', { x: 20, y: 18, width: 272, height: 112, fill: '#fffdf5', stroke: INK, rx: 3 })];
    kids.push(text(156, 42, `${k + 1} / ${slips.length}`, { 'font-weight': 700 }), ...s.ask.map((w, i) => text(156, 68 + 22 * i, w)));
    wrong.forEach((w, i) => kids.push(el('circle', { cx: 330 + 27 * (i % 3), cy: 116 - 22 * Math.floor(i / 3), r: 11, fill: '#fffdf5', stroke: INK }), text(330 + 27 * (i % 3), 121 - 22 * Math.floor(i / 3), w, { 'font-size': 13 })));
    kids.push(el('path', { d: 'M310 50 V130 H404 V50', fill: 'none', stroke: INK, 'stroke-width': 3 }), text(357, 38, T('wrong guesses', 'đoán sai')));
    kids.push(el('rect', { x: X(0), y: 186, width: X(1) - X(0), height: 14, fill: '#fffdf5', stroke: INK }));
    if (open) {
      const a = Math.max(0, s.p - .1), b = Math.min(1, s.p + .1);
      kids.push(el('rect', { x: X(a), y: 186, width: X(b) - X(a), height: 14, fill: '#7fa65a', 'fill-opacity': .6 }), upright(X(s.p), 176, 210, ORANGE, 4), text(Math.max(X(s.p), 62), 170, T('chance ', 'xác suất ') + short(s.p, 3), { fill: ORANGE, 'font-weight': 700 }));
    }
    for (const q of [0, .25, .5, .75, 1]) kids.push(upright(X(q), 200, 206, INK, 1.5), text(X(q), 242, short(q, 2)));
    kids.push(el('polygon', { points: `${X(sure)},202 ${X(sure) - 9},222 ${X(sure) + 9},222`, fill: moved ? BLUE : '#9aa3b2' }));
    svg.replaceChildren(...kids);
    slider.disabled = open; look.disabled = open || !moved; trial.disabled = !open;
  }
  const guess = () => T(`You are ${short(sure, 2)} sure.`, `Bạn chắc ${short(sure, 2)}.`);
  const slider = el('input', { type: 'range', name: 'sure', min: 0, max: 1, step: .05, value: .5, 'aria-label': T('How sure are you?', 'Bạn chắc đến đâu?'), oninput: e => { sure = +e.target.value; moved = true; draw(); say.textContent = guess(); } });
  const look = el('button', { type: 'button', onclick: () => {
    const s = slips[k], good = Math.abs(sure - s.p) <= .1 + 1e-9;
    open = true; if (!good) wrong.push(String(k + 1));
    draw();
    const end = k < slips.length - 1 ? '' : T(` That was the last slip. The tin holds ${wrong.length} of ${slips.length}.`, ` Hết giấy rồi. Trong hộp có ${wrong.length} trên ${slips.length} mẩu.`);
    say.textContent = `${guess()} ${T('The chance is', 'Xác suất là')} ${short(s.p, 3)}. ${good ? T('Near enough, the slip stays on the table.', 'Đủ gần rồi, mẩu giấy ở lại trên bàn.') : T('The slip goes into the tin.', 'Mẩu giấy vào hộp.')} ${s.why}${end}`;
  } }, T('Look', 'Xem'));
  const trial = el('button', { type: 'button', onclick: () => {
    const s = slips[k];
    if (s.run) {
      count = 0; for (let i = 0; i < TRIALS; i++) if (s.run()) count++;
      say.textContent = T(`The computer tried it ${TRIALS} times. It happened ${count} times. The chance speaks for about ${Math.round(s.p * TRIALS)}. Press again, and it will be another count.`, `Máy tính đã thử ${TRIALS} lần. Việc ấy xảy ra ${count} lần, còn tính theo xác suất thì chừng ${Math.round(s.p * TRIALS)} lần. Bấm lần nữa thì số đếm lại khác.`);
    } else {
      let long = 0; for (let i = 0; i < TRIALS; i++) { let n = 1; while (die() !== 6) n++; long = Math.max(long, n); }
      say.textContent = T(`Nobody can throw for ever. The computer waited for a six ${TRIALS} times, and it came each time. The longest wait was ${long} throws.`, `Không ai gieo mãi mãi được. Máy tính đã ngồi đợi ${TRIALS} lần, và lần nào rồi mặt 6 cũng ra. Lần đợi lâu nhất là ${long} lần gieo.`);
    }
  } }, T('Try it 1000 times', 'Thử 1000 lần'));
  const next = el('button', { type: 'button', onclick: () => { k = (k + 1) % slips.length; if (!k) wrong = []; start(); } }, T('Next slip', 'Mẩu tiếp theo'));
  function start() {
    open = moved = false; sure = .5; slider.value = .5; draw();
    say.textContent = T('How sure are you that this happens? Move the mark, and then look.', 'Việc này xảy ra: bạn chắc đến đâu? Hãy kéo cái mốc trên thước, rồi mới xem.');
  }
  box.append(svg, say, el('div', { class: 'row' }, slider), el('div', { class: 'row' }, look, trial, next));
  start();
});
