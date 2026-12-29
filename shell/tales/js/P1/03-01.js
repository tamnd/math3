Tales.start('noon-heaps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, name = { W: t('washerwoman', 'cô thợ giặt'), T: t('tuner', 'ông thợ đàn'), G: t('geese', 'bà nuôi ngỗng') };
  const NOONS = ['', 'W', 'T', 'G', 'WT', 'WG', 'TG', 'WTG'], SACKS = { W: 2, T: 3, G: 4 }, LATE = { W: 0, T: 5, G: 10 }, list = n => [...n];
  const X = n => n.length, Y = n => list(n).reduce((s, p) => s + SACKS[p], 0), Z = n => Math.max(0, ...list(n).map(p => LATE[p]));
  const JOBS = [
    { rule: n => X(n) <= 1, col: X, ask: ['How many: at most one guest.', 'Bao nhiêu: nhiều nhất một khách.'] },
    { rule: n => Y(n) > 6, col: Y, ask: ['How heavy: more than six sacks. The washerwoman counts for 2, the tuner for 3, the geese for 4.', 'Nặng bao nhiêu: hơn sáu bao cát. Cô thợ giặt tính là 2, ông thợ đàn là 3, bà nuôi ngỗng là 4.'] },
    { rule: n => Z(n) === 5, col: Z, ask: ['How late: the last guest comes exactly 5 minutes after noon. The washerwoman is there at noon, the tuner needs 5 minutes, the geese need 10.', 'Muộn thế nào: người khách cuối cùng đến đúng 5 phút sau buổi trưa. Cô thợ giặt đến đúng trưa, ông thợ đàn muộn 5 phút, bà nuôi ngỗng muộn 10 phút.'] },
    { rule: n => X(n) === 2 && Y(n) <= 5, col: n => `${X(n)}; ${Y(n)}`, ask: ['Two questions at once: exactly two guests, and at most five sacks.', 'Hai câu hỏi cùng lúc: đúng hai khách, và nhiều nhất năm bao cát.'] },
    { flag: true, rule: n => X(n) === 1, col: X, ask: ['Now you are in the hut, and you see only the flag. It is black. So you can only touch whole heaps: all the odd noons, or all the even ones. The question is: exactly one guest.', 'Giờ bạn ở trong lều và chỉ thấy lá cờ. Cờ đang màu đen. Vì thế bạn chỉ chạm được cả đống: mọi buổi trưa lẻ, hoặc mọi buổi trưa chẵn. Câu hỏi là: đúng một khách.'] }];
  let job = 0, on, done;
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const slips = NOONS.map((n, i) => button('', () => toggle(i)));
  const label = n => n ? list(n).map(p => name[p]).join(', ') : t('nobody', 'không ai');
  function toggle(i) {
    if (done) return;
    const J = JOBS[job], group = J.flag ? NOONS.map((_, k) => k).filter(k => X(NOONS[k]) % 2 === X(NOONS[i]) % 2) : [i], put = !on.has(i);
    group.forEach(k => put ? on.add(k) : on.delete(k));
    if (J.flag) say.textContent = X(NOONS[i]) % 2 ? t('Four noons at once. In three of them there is one guest, and in the last one there are three.', 'Bốn buổi trưa cùng một lúc. Ba buổi có một khách, còn buổi cuối có tới ba.') : t('Four noons at once, and none of them has exactly one guest.', 'Bốn buổi trưa cùng một lúc, mà không buổi nào có đúng một khách.');
    draw();
  }
  function check() {
    const J = JOBS[job], want = NOONS.map((_, i) => i).filter(i => J.rule(NOONS[i]));
    const wrong = [...on].filter(i => !want.includes(i)), miss = want.filter(i => !on.has(i));
    if (J.flag) { say.textContent = t('That does not fit. The flag shows black for one guest and for three.', 'Chưa khớp. Lá cờ màu đen cả khi có một khách lẫn khi có ba khách.'); return; }
    if (wrong.length) say.textContent = t(`One slip does not belong to it: ${label(NOONS[wrong[0]])}.`, `Có một mảnh giấy không thuộc về câu hỏi: ${label(NOONS[wrong[0]])}.`);
    else if (miss.length) say.textContent = t(`All your slips are right, but ${miss.length === 1 ? 'one is' : `${miss.length} are`} still missing.`, `Mảnh nào bạn chọn cũng đúng, nhưng còn thiếu ${miss.length}.`);
    else { done = true; say.textContent = t(`Right. The question has ${want.length} of the 8 noons, so its chance is ${want.length}/8.`, `Đúng. Câu hỏi này gồm ${want.length} trong 8 buổi trưa, nên xác suất là ${want.length}/8.`); }
    draw();
  }
  function never() {
    if (JOBS[job].flag) { done = true; on.clear(); say.textContent = t('Right. No heap of the flag is the answer. The number of guests is there, but from the hut it is not a random variable. The bell rings once for each guest, and that helps.', 'Đúng. Không đống nào của lá cờ là câu trả lời. Số khách thì vẫn có đó, nhưng nhìn từ trong lều nó không phải là biến ngẫu nhiên. Chuông rung mỗi khách một lần thì mới giúp được.'); }
    else say.textContent = t('It can be done here. You see all eight slips.', 'Ở đây thì làm được. Bạn thấy cả tám mảnh giấy.');
    draw();
  }
  function draw() {
    const J = JOBS[job];
    slips.forEach((b, i) => { const n = NOONS[i]; b.textContent = label(n) + (done && !J.flag ? ` (${J.col(n)})` : ''); b.setAttribute('aria-pressed', String(on.has(i))); });
    next.style.display = done && job < JOBS.length - 1 ? '' : 'none'; ready.disabled = no.disabled = done;
  }
  function begin() { on = new Set(); done = false; say.textContent = t(...JOBS[job].ask); draw(); }
  const ready = button(t('That is my heap', 'Đây là đống của tôi'), check), no = button(t('No heap fits', 'Không đống nào khớp'), never), next = button(t('Next question', 'Câu hỏi tiếp theo'), () => { job += 1; begin(); });
  box.append(say, el('div', { class: 'row' }, ...slips), el('div', { class: 'row' }, ready, no, next, button(t('This question again', 'Hỏi lại câu này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
