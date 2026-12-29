Tales.start('last-stone', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', U = 32;
  const T = [1, 1]; while (T.length < 8) T.push(T.at(-1) + T.at(-2));
  let n = 4, now = [], found = [], guess = null, cover = false;
  const sum = p => p.reduce((a, b) => a + b, 0);
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), info = el('p', {});
  const pic = el('svg', { viewBox: '0 0 440 60', width: '100%', style: 'max-width:520px', 'aria-hidden': 'true' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const guesses = el('div', { class: 'row' }), work = el('div', { class: 'row' });
  const word = p => p.map(k => k === 1 ? t('short', 'ngắn') : t('long', 'dài')).join(', ');
  function start(k) {
    n = k; now = []; found = []; guess = null; cover = false; draw();
    say.textContent = t(`A path of ${n} steps. How many patterns do you think there are?`, `Lối đi dài ${n} bước. Bạn đoán có bao nhiêu kiểu lát?`);
  }
  function think(g) {
    guess = g; draw();
    say.textContent = t(`You say ${g}. Now lay them, one after the other.`, `Bạn đoán ${g}. Bây giờ hãy lát từng kiểu một.`);
  }
  function put(k) {
    if (sum(now) + k > n) { say.textContent = t('A long stone does not fit there. Only one step is left.', 'Viên dài không vừa nữa. Chỉ còn trống một bước.'); return; }
    now = [...now, k]; cover = false;
    const left = n - sum(now);
    if (left) say.textContent = t(`${word(now)}. ${left} ${left === 1 ? 'step is' : 'steps are'} left.`, `${word(now)}. Còn trống ${left} bước.`);
    else {
      const key = now.join('');
      if (found.some(p => p.join('') === key)) say.textContent = t(`${word(now)}. You have that one already.`, `${word(now)}. Kiểu này có rồi.`);
      else {
        found.push(now);
        say.textContent = t(`${word(now)}. New! It goes to the ${now.at(-1) === 1 ? 'left, because its last stone is short' : 'right, because its last stone is long'}. You have ${found.length}.`, `${word(now)}. Kiểu mới! Nó sang bên ${now.at(-1) === 1 ? 'trái, vì viên cuối ngắn' : 'phải, vì viên cuối dài'}. Đã có ${found.length} kiểu.`);
      }
      now = [];
    }
    draw();
  }
  function all() {
    const a = found.filter(p => p.at(-1) === 1).length, b = found.length - a; cover = true; draw();
    if (found.length < T[n]) say.textContent = t(`Not all yet. Under the short stones there are ${a} paths of ${n - 1} ${n === 2 ? 'step' : 'steps'}, and under the long ones ${b} of ${n - 2}. On one side something is missing.`, `Chưa đủ. Che viên cuối đi thì bên trái còn ${a} lối đi dài ${n - 1} bước, bên phải còn ${b} lối đi dài ${n - 2} bước. Có một bên còn thiếu.`);
    else say.textContent = t(`That is all of them. Cover the last stones: ${a} paths of ${n - 1} steps on the left, and ${b} of ${n - 2} on the right. ${a} + ${b} = ${T[n]}. You said ${guess}.`, `Đủ rồi đấy. Che viên cuối đi: bên trái ${a} lối đi dài ${n - 1} bước, bên phải ${b} lối đi dài ${n - 2} bước. ${a} + ${b} = ${T[n]}. Bạn đã đoán ${guess}.`);
  }
  function lay(p, x, y, hide) {
    let at = 0;
    p.forEach((k, i) => {
      const last = hide && i === p.length - 1;
      pic.append(el('rect', { x: x + at * U + 1, y: y + 1, width: k * U - 2, height: 22, rx: 4, fill: last ? '#f0c75e' : k === 1 ? '#c9c3b4' : '#8f9ba6', stroke: INK, 'stroke-width': 1.2, 'stroke-dasharray': last && cover ? '4 3' : 'none', opacity: last && cover ? .35 : 1 }));
      at += k;
    });
  }
  function draw() {
    const L = found.filter(p => p.at(-1) === 1), R = found.filter(p => p.at(-1) === 2), rows = Math.max(L.length, R.length, 1), H = 46 + rows * 29;
    pic.setAttribute('viewBox', `0 0 440 ${H}`); pic.replaceChildren();
    pic.append(el('rect', { x: 8, y: 7, width: n * U, height: 24, rx: 4, fill: 'none', stroke: '#8a7a55', 'stroke-dasharray': '3 4' }));
    lay(now, 8, 7, false);
    pic.append(el('line', { x1: 220, y1: 40, x2: 220, y2: H - 4, stroke: '#a89878' }));
    L.forEach((p, i) => lay(p, 8, 44 + i * 29, true)); R.forEach((p, i) => lay(p, 232, 44 + i * 29, true));
    guesses.replaceChildren(); work.replaceChildren();
    if (guess === null) guesses.append(...[T[n] - 1, T[n], T[n] + 2].sort((a, b) => (a * 7) % 5 - (b * 7) % 5).map(g => button(String(g), () => think(g))));
    else work.append(button(t('short stone', 'viên ngắn'), () => put(1)), button(t('long stone', 'viên dài'), () => put(2)), button(t('take it back', 'bỏ đi'), () => { now = []; draw(); say.textContent = t('The path is empty again.', 'Lối đi lại trống.'); }), button(t('I have them all', 'tôi có đủ rồi'), all));
    info.textContent = guess === null ? '' : t(`Found: ${found.length}.`, `Đã tìm được: ${found.length}.`);
    lengths.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 2 === n)));
  }
  const lengths = [2, 3, 4, 5, 6].map(k => button(t(`${k} steps`, `${k} bước`), () => start(k)));
  box.append(el('div', { class: 'row' }, ...lengths), say, guesses, work, pic, info);
  start(4);
});
