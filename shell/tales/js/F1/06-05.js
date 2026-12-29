Tales.start('two-speakers', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c0392b', C = ['#f0cf8a', '#bcd3dd', '#e2b19f', '#c0d4b0', '#d3c3e2', '#f2d0de'];
  const yes = b => b ? (vi ? 'có' : 'yes') : (vi ? 'không' : 'no'), sq = a => Number.isInteger(Math.sqrt(a));
  // The question, what a number answers, a pair that breaks it (or null), and the reason. See sums.py.
  const Q = vi ? [
    ['Bạn có chẵn không?', a => yes(a % 2 === 0), null, 'Cộng 6 thì chẵn vẫn chẵn, lẻ vẫn lẻ.'],
    ['Bạn có chia hết cho 4 không?', a => yes(a % 4 === 0), [4, 10], '6 không phải là bội của 4.'],
    ['Bạn chia cho 3 dư mấy?', a => a % 3, null, '6 là bội của 3, nên cộng 6 không đổi số dư.'],
    ['Bạn có mấy chữ số?', a => String(a).length, [5, 11], 'Đi thêm 6 bước là có lúc qua số 10.'],
    ['Gấp đôi bạn lên rồi chia cho 6 thì dư mấy?', a => 2 * a % 6, null, 'Cộng 6 thì gấp đôi tăng 12.'],
    ['Bạn có phải số chính phương không?', a => yes(sq(a)), [4, 10], '4 là số chính phương, 10 thì không.'],
    ['Bình phương bạn lên rồi chia cho 6 thì dư mấy?', a => a * a % 6, null, 'Hai bình phương hơn kém nhau hiệu nhân tổng, mà hiệu là bội của 6.'],
    ['Lấy một nửa của bạn, bỏ phần lẻ, thì được mấy?', a => Math.floor(a / 2), [0, 6], 'Cộng 6 thì một nửa tăng 3.'],
  ] : [
    ['Are you even?', a => yes(a % 2 === 0), null, 'If one adds 6, even stays even and odd stays odd.'],
    ['Can you be divided by 4?', a => yes(a % 4 === 0), [4, 10], '6 is not a multiple of 4.'],
    ['What is left if you are divided by 3?', a => a % 3, null, '6 is a multiple of 3, so adding 6 does not change what is left.'],
    ['How many digits do you have?', a => String(a).length, [5, 11], 'With steps of 6 one walks past the 10 at some time.'],
    ['What is left if your double is divided by 6?', a => 2 * a % 6, null, 'If one adds 6, the double grows by 12.'],
    ['Are you a square number?', a => yes(sq(a)), [4, 10], '4 is a square and 10 is not.'],
    ['What is left if your square is divided by 6?', a => a * a % 6, null, 'Two squares differ by the difference times the sum, and the difference is a multiple of 6.'],
    ['What is half of you, without the rest?', a => Math.floor(a / 2), [0, 6], 'If one adds 6, the half grows by 3.'],
  ];
  let q = 0, pick = [], state = Q.map(() => 0);
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Các số từ 0 đến 23, mỗi cột là một phường' : 'The numbers from 0 to 23, each column is a guild' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), who = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t);
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#cfc6b4' })];
    for (let n = 0; n < 24; n++) {
      const x = 52 + n % 6 * 63, y = 34 + Math.floor(n / 6) * 48, on = pick.includes(n);
      kids.push(el('g', { style: 'cursor:pointer', onclick: () => tap(n) }, el('circle', { cx: x, cy: y, r: 19, fill: C[n % 6], stroke: on ? RED : INK, 'stroke-width': on ? 4.5 : 1.6 }), el('text', { x, y: y + 6.5, 'font-size': 18, 'text-anchor': 'middle', fill: INK }, String(n))));
    }
    Q.forEach((_, i) => kids.push(el('circle', { cx: 147 + i * 18, cy: 222, r: 6, fill: state[i] === 1 ? '#5b7a4a' : state[i] === 2 ? RED : '#fffdf4', stroke: INK, 'stroke-width': i === q ? 3 : 1.2 })));
    svg.replaceChildren(...kids);
    task.textContent = `${q + 1}/${Q.length}. ${Q[q][0]}`;
    who.replaceChildren(el('span', {}, vi ? 'Hỏi:' : 'Ask:'), ...Array.from({ length: 24 }, (_, n) => btn(String(n), () => tap(n), pick.includes(n))));
    tools.replaceChildren(btn(vi ? 'Không cặp nào làm gãy được' : 'No pair can break it', whole), btn(vi ? 'Câu hỏi khác' : 'Next question', next), btn(vi ? 'Đổi câu trả lời của một số' : 'Change the answer of one number', cheat));
  }
  const end = () => state.every(Boolean) ? (vi ? ' Xong cả tám câu: bốn câu hỏi phường được, bốn câu thì không.' : ' All eight are done. Four are questions for a guild, and four are not.') : '';
  function tap(n) {
    if (pick.length === 2) pick = [];
    if (pick[0] === n) { pick = []; draw(); say.textContent = vi ? 'Một số thì chỉ có một câu trả lời. Phải hỏi hai số.' : 'One number has only one answer. You need two.'; return; }
    pick.push(n); const a = Q[q][1];
    if (pick.length === 1) { draw(); say.textContent = vi ? `Số ${n} đáp: ${a(n)}. Hỏi thêm một số cùng cột đi.` : `${n} says: ${a(n)}. Ask one more in the same column.`; return; }
    const [x, y] = pick, t = vi ? `Số ${x} đáp: ${a(x)}. Số ${y} đáp: ${a(y)}.` : `${x} says: ${a(x)}. ${y} says: ${a(y)}.`;
    if (x % 6 !== y % 6) { draw(); say.textContent = vi ? `${t} Nhưng hai số này khác phường, thì trả lời khác nhau cũng được.` : `${t} But they are from two guilds. Those may say what they like.`; return; }
    if (a(x) !== a(y)) { state[q] = 2; draw(); say.textContent = (vi ? `${t} Gãy rồi! Đây không phải câu để hỏi một phường. ${Q[q][3]}` : `${t} Broken! This is not a question for a guild. ${Q[q][3]}`) + end(); return; }
    draw(); say.textContent = vi ? `${t} Lần này khớp. Hai số khớp nhau chưa phải là cả phường.` : `${t} They agree this time. Two who agree are not yet a guild.`;
  }
  function whole() {
    const b = Q[q][2];
    if (b) { pick = b; state[q] = 2; draw(); say.textContent = (vi ? `Có đấy: số ${b[0]} đáp ${Q[q][1](b[0])}, còn số ${b[1]} đáp ${Q[q][1](b[1])}. ${Q[q][3]}` : `There is one. ${b[0]} says ${Q[q][1](b[0])}, and ${b[1]} says ${Q[q][1](b[1])}. ${Q[q][3]}`) + end(); return; }
    pick = []; state[q] = 1; draw(); say.textContent = (vi ? `Đúng, câu này hỏi cả phường được. Lý do: ${Q[q][3]}` : `Right, this is a question for a guild. The reason: ${Q[q][3]}`) + end();
  }
  function next() { q = (q + 1) % Q.length; pick = []; draw(); say.textContent = vi ? 'Mỗi cột là một phường. Hãy hỏi hai số trong cùng một cột.' : 'Each column is a guild. Ask two numbers in one column.'; }
  // The impossible job: a broken question cannot be repaired by talking to a member.
  function cheat() { say.textContent = vi ? 'Không số nào chịu nói dối. Số 4 là 4, đâu phải tại nó đứng chung cột với 10. Phải đổi câu hỏi, không đổi được người trả lời.' : 'No number will lie for you. 4 is what it is, whoever stands below it in the column. You can change the question, but not the one who answers.'; }
  box.append(task, svg, who, say, tools);
  draw(); say.textContent = vi ? 'Mỗi cột là một phường. Hãy hỏi hai số trong cùng một cột.' : 'Each column is a guild. Ask two numbers in one column.';
});
