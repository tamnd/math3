Tales.start('same-hook', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', t = (en, v) => vi ? v : en;
  // Four rules for the guests 1 to 12. All hooks are checked in sums.py. "least" is the smallest number of plates one must open.
  const RULES = [
    { f: n => 2 * n, least: 0, shares: false,
      rule: ['Guest n hangs the coat on hook 2 · n.', 'Khách n treo áo lên móc 2 · n.'],
      why: ['because then twice a is twice b', 'vì khi đó hai lần a bằng hai lần b'],
      yes: ['Halve both sides, and a is b. The clerk needs no guest for that.', 'Chia đôi cả hai bên thì a bằng b. Người thư ký chẳng cần đến khách nào.'] },
    { f: n => Math.abs(n - 5) + 1, least: 2, shares: true,
      rule: ['Guest n counts how far it is from 5, and adds 1.', 'Khách n đếm xem mình cách số 5 bao xa, rồi cộng 1.'],
      why: ['because both are equally far from 5', 'vì cả hai cách số 5 xa như nhau'],
      no: ['Equally far from 5 is true. But one can stand on the left of 5 and the other on the right.', 'Cách số 5 xa như nhau thì đúng. Nhưng một người có thể đứng bên trái số 5, người kia đứng bên phải.'] },
    { f: n => n % 2 ? n + 1 : n - 1, least: 0, shares: false,
      rule: ['Neighbours swap: odd n takes n + 1, even n takes n − 1.', 'Hai người cạnh nhau đổi chỗ: n lẻ lấy n + 1, n chẵn lấy n − 1.'],
      why: ['because the same rule, used again, brings each guest back', 'vì dùng lại đúng quy tắc ấy thì khách nào cũng về chỗ cũ'],
      yes: ['From one hook the way back leads to one guest only. So a is b.', 'Từ một cái móc, đường về chỉ dẫn đến một khách. Vậy a bằng b.'] },
    { f: n => n * n % 13, least: 2, shares: true,
      rule: ['Guest n takes n · n, divides by 13 and keeps the remainder.', 'Khách n lấy n · n, chia cho 13 và giữ lại số dư.'],
      why: ['because one can take the root on both sides', 'vì có thể lấy căn cả hai bên'],
      no: ['The remainders agree, but n · n and the remainder are not the same thing. So there is no root to take.', 'Các số dư bằng nhau, nhưng n · n và số dư là hai thứ khác nhau. Vậy chẳng có căn nào mà lấy.'] },
  ];
  let k, open, used, over, tries;
  const L = () => vi ? 1 : 0, rule = () => RULES[k];
  const head = el('p', {}), svg = el('svg', { viewBox: '0 0 420 236', role: 'group' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), claims = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (s, f) => el('button', { type: 'button', onclick: f }, s);
  function pair() {
    for (const a of open) for (const b of open) if (a < b && rule().f(a) === rule().f(b)) return [a, b];
    return null;
  }
  function draw() {
    const p = pair(), kids = [el('rect', { width: 420, height: 236, fill: '#e9dcc3' })];
    for (let n = 1; n <= 12; n++) {
      const x = 40 + (n - 1) % 6 * 68, y = 24 + (n > 6 ? 112 : 0), on = open.includes(n), hit = over && p && p.includes(n);
      const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': t(`Guest ${n}`, `Khách ${n}`) + (on ? t(`, hook ${rule().f(n)}`, `, móc ${rule().f(n)}`) : t(', closed', ', chưa mở')), onclick: () => look(n), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); look(n); } } },
        el('rect', { x: x - 33, y: y - 4, width: 66, height: 100, fill: '#e9dcc3' }),
        el('circle', { cx: x, cy: y + 18, r: 17, fill: '#fffdf7', stroke: INK, 'stroke-width': 2 }), el('text', { x, y: y + 25, 'font-size': 19, 'text-anchor': 'middle', fill: INK }, String(n)),
        el('path', { d: `M${x} ${y + 36} V${y + 50}`, stroke: INK, 'stroke-width': 2 }),
        el('rect', { x: x - 24, y: y + 50, width: 48, height: 38, rx: 5, fill: on ? '#f3d9a0' : '#b9ab8d', stroke: hit ? '#c2410c' : INK, 'stroke-width': hit ? 5 : 2 }),
        el('text', { x, y: y + 77, 'font-size': 22, 'text-anchor': 'middle', fill: INK }, on ? String(rule().f(n)) : '?'));
      kids.push(g);
    }
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', t('Twelve guests, each with a plate', 'Mười hai vị khách, mỗi vị có một tấm biển'));
    head.replaceChildren(el('strong', {}, t(`Rule ${k + 1} of 4. `, `Quy tắc ${k + 1} trên 4. `)), rule().rule[L()]);
    claims.replaceChildren(...(over ? [] : [
      btn(t('Two of them share', 'Có hai người chung móc'), share),
      btn(t('Nobody shares: I have looked at all of them', 'Không ai chung: tôi đã xem hết mọi người'), all),
      btn(t('Nobody shares: if a = b, the hooks agree', 'Không ai chung: nếu a = b thì hai móc bằng nhau'), converse),
      btn(t('Nobody shares: if the hooks agree, then a = b, ', 'Không ai chung: nếu hai móc bằng nhau thì a = b, ') + rule().why[L()], reason)]));
    tools.replaceChildren(...(over ? [btn(k < 3 ? t('The next rule', 'Quy tắc tiếp theo') : t('Play again', 'Chơi lại'), () => k < 3 ? begin(k + 1) : restart())] : []));
  }
  function look(n) {
    if (over || open.includes(n)) return;
    open.push(n); used++; draw();
    say.textContent = t(`Guest ${n} hangs on hook ${rule().f(n)}. Plates open: ${open.length}.`, `Khách ${n} treo ở móc ${rule().f(n)}. Số biển đã mở: ${open.length}.`);
    const again = svg.querySelectorAll('g')[n - 1]; if (again) again.focus({ preventScroll: true });
  }
  const no = s => { tries++; say.textContent = t('No. ', 'Không. ') + s; };
  function done(s) {
    over = true; draw();
    say.textContent = t('Yes. ', 'Có. ') + s + (k < 3 ? '' : t(` That was the last rule. In all four rounds you opened ${used} plates and heard No ${tries} times. Four plates are enough: two for each rule where somebody shares, and none for the others.`, ` Đó là quy tắc cuối cùng. Qua cả bốn lượt, số biển bạn đã mở là ${used}, số lần nghe chữ Không là ${tries}. Chỉ cần bốn tấm biển: hai tấm cho mỗi quy tắc có người chung móc, còn những quy tắc kia thì không cần tấm nào.`));
  }
  function share() {
    const p = pair();
    if (p) return done(t(`Guests ${p[0]} and ${p[1]} both hang on hook ${rule().f(p[0])}. Two guests are enough to finish off a rule.`, `Khách ${p[0]} và khách ${p[1]} cùng treo ở móc ${rule().f(p[0])}. Chỉ hai vị khách là đủ để bác bỏ một quy tắc.`));
    no(open.length < 2 ? t('Show the clerk two guests. Tap on them.', 'Hãy cho người thư ký xem hai vị khách. Chạm vào họ.') : t('All the plates that you have opened are different.', 'Mọi tấm biển bạn đã mở đều khác nhau.'));
  }
  function all() {
    const p = pair();
    if (p) return no(t(`Look at guests ${p[0]} and ${p[1]} again.`, `Hãy nhìn lại khách ${p[0]} và khách ${p[1]}.`));
    if (open.length < 12) return no(t(`Plates still closed: ${12 - open.length}. A few are not all.`, `Số biển còn đóng: ${12 - open.length}. Vài người chưa phải là tất cả.`));
    done(t('Twelve plates are 66 pairs, and all of them are different. It is a proof, but with 312 guests it would be 48,516 pairs.', 'Mười hai tấm biển là 66 cặp, và cặp nào cũng khác nhau. Đó là một chứng minh, nhưng với 312 vị khách thì sẽ là 48.516 cặp.'));
  }
  function converse() { no(t('True, but it holds for every rule. It only says that each guest has one hook. Read it from the other end.', 'Câu ấy đúng, nhưng quy tắc nào cũng vậy. Nó chỉ nói rằng mỗi khách có một cái móc. Hãy đọc nó từ đầu kia.')); }
  function reason() { if (rule().shares) no(rule().no[L()]); else done(rule().yes[L()]); }
  function begin(i) { k = i; open = []; over = false; draw(); say.textContent = t('Do two of them share a hook? Tap on a guest, or hand in a reason at once.', 'Có hai người nào chung móc không? Chạm vào một vị khách, hoặc nộp luôn một lý do.'); }
  function restart() { used = 0; tries = 0; begin(0); }
  box.append(head, svg, say, claims, tools);
  restart();
});
