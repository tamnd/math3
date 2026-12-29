Tales.start('two-lines', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en;
  const RULES = [[1, 2], [2, 3], [1, 6], [3, 4]], TRY = [-3, -2, -1, 1, 2, 3, 4, 5], num = v => String(v).replace('-', '−');
  let k = 0, found = [], mix = [1, 1];
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), row1 = el('div', { class: 'row' }), row2 = el('div', { class: 'row' }), table = el('table', {});
  const button = (s, f, on) => el('button', { type: 'button', onclick: f, ...(on === undefined ? {} : { 'aria-pressed': String(on) }) }, s);
  const counts = () => { const [p, q] = RULES[k], a = [1, p]; while (a.length < 6) a.push(p * a.at(-1) + q * a.at(-2)); return a; };
  const rule = () => { const [p, q] = RULES[k]; return `${p === 1 ? '' : p + '·'}${t('the last', 'số trước')} + ${q}·${t('the one before', 'số trước nữa')}`; };
  function start(i) {
    k = i; found = []; mix = [1, 1];
    const [p, q] = RULES[k];
    say.textContent = t(`Short stones have ${p} ${p === 1 ? 'colour' : 'colours'}, long stones have ${q}. Two numbers keep this rule when you multiply by them each time. Look for them.`, `Viên ngắn có ${p} màu, viên dài có ${q} màu. Có hai số mà cứ nhân mãi với nó thì dãy vẫn theo đúng quy tắc. Hãy tìm hai số ấy.`);
    draw();
  }
  function test(r) {
    const [p, q] = RULES[k], want = p * r + q, is = r * r;
    if (want !== is) say.textContent = t(`1, ${num(r)}, ${num(is)}. But after 1 and ${num(r)} the rule wants ${num(want)}. So ${num(r)} does not keep it.`, `1, ${num(r)}, ${num(is)}. Nhưng sau 1 và ${num(r)} thì quy tắc đòi ${num(want)}. Vậy số ${num(r)} không theo.`);
    else {
      if (!found.includes(r)) found = [...found, r].sort((a, b) => b - a);
      say.textContent = t(`1, ${num(r)}, ${num(is)}. The rule wants ${num(want)} as well. The powers of ${num(r)} keep the rule. ${found.length === 2 ? 'Now you have both. Mix them.' : 'There is one more.'}`, `1, ${num(r)}, ${num(is)}. Quy tắc cũng đòi ${num(want)}. Các lũy thừa của ${num(r)} theo đúng quy tắc. ${found.length === 2 ? 'Vậy là đủ hai số. Bây giờ hãy trộn.' : 'Còn một số nữa.'}`);
    }
    draw();
  }
  const sum = () => [0, 1, 2, 3, 4, 5].map(n => mix[0] * found[0] ** n + mix[1] * found[1] ** n);
  function change(i, d) {
    mix[i] = Math.min(5, Math.max(0, mix[i] + d));
    const s = sum(), a = counts();
    if (s[0] === 0) say.textContent = t('Now there is nothing in the pot.', 'Bây giờ chẳng có gì để trộn.');
    else if (s[1] === s[0] * a[1]) say.textContent = t(`The start is right, only ${s[0]} times too large. Then it is ${s[0]} times too large everywhere. Divide by ${s[0]}, and these are the counts. You took ${mix[0]} and ${mix[1]}, and the two numbers were ${num(found[0])} and ${num(found[1])}.`, `Hai số đầu đã đúng, chỉ lớn gấp ${s[0]} lần. Vậy số nào cũng lớn gấp ${s[0]} lần. Chia cho ${s[0]} là ra số kiểu. Bạn đã lấy ${mix[0]} và ${mix[1]}, còn hai số kia là ${num(found[0])} và ${num(found[1])}.`);
    else say.textContent = t(`The mixture begins with ${num(s[0])} and ${num(s[1])}. It should begin with ${s[0]} times ${a[0]} and ${s[0]} times ${a[1]}, and that is ${s[0]} and ${s[0] * a[1]}.`, `Dãy trộn bắt đầu bằng ${num(s[0])} và ${num(s[1])}. Đáng lẽ phải là ${s[0]} lần ${a[0]} và ${s[0]} lần ${a[1]}, tức là ${s[0]} và ${s[0] * a[1]}.`);
    draw();
  }
  function draw() {
    task.textContent = `${t('Rule', 'Quy tắc')}: ${rule()}`;
    rules.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
    row1.replaceChildren(...TRY.map(r => button(num(r), () => test(r), found.includes(r))));
    row2.replaceChildren(); table.replaceChildren();
    if (found.length < 2) return;
    found.forEach((r, i) => row2.append(button(t(`less of ${num(r)}`, `bớt dãy ${num(r)}`), () => change(i, -1)), button(t(`more of ${num(r)}`, `thêm dãy ${num(r)}`), () => change(i, 1))));
    const line = (name, a) => table.append(el('tr', {}, el('th', { scope: 'row' }, name), ...a.map(v => el('td', {}, num(v)))));
    found.forEach((r, i) => line(t(`${mix[i]} times powers of ${num(r)}`, `${mix[i]} lần lũy thừa của ${num(r)}`), [0, 1, 2, 3, 4, 5].map(n => mix[i] * r ** n)));
    line(t('together', 'cộng lại'), sum()); line(t('true counts', 'số kiểu thật'), counts());
  }
  const rules = RULES.map(([p, q], i) => button(t(`${p} short, ${q} long`, `${p} ngắn, ${q} dài`), () => start(i)));
  box.append(el('div', { class: 'row' }, ...rules), task, row1, say, row2, el('div', { style: 'overflow-x:auto' }, table));
  start(0);
});
