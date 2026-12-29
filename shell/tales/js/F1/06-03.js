Tales.start('fewest-questions', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c0392b', L = 'ABCDEFGH', C = ['#f0cf8a', '#bcd3dd', '#e2b19f', '#c0d4b0', '#d3c3e2', '#f3ecd9', '#c9c9c9', '#f2d0de'];
  const P = [[210, 38], [296, 60], [338, 118], [296, 176], [210, 198], [124, 176], [82, 118], [124, 60]];
  // Each town gives the guild of each person. The fewest questions: one yes less than people in each guild, and one no for each two guilds (sums.py).
  const towns = ['12113232', '12341212', '11212122', '12324143', '12131141'], best = [8, 10, 7, 10, 10];
  let town = 0, first = null, root = [], no = new Set(), ropes = [], asked = 0, done = false;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Tám người từ A đến H đứng thành vòng' : 'Eight people A to H in a ring' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), who = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t);
  const key = (a, b) => [root[a], root[b]].sort().join('-'), all = [...L].map((_, i) => i);
  const known = (a, b) => root[a] === root[b] ? 'yes' : no.has(key(a, b)) ? 'no' : null;
  const finished = () => all.every(a => all.every(b => known(a, b)));
  const guilds = () => [...new Set(root)].map(r => all.filter(i => root[i] === r).map(i => L[i]).join(' ')).join(' | ');
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#cfc6b4' })];
    for (const [a, b, yes] of ropes) kids.push(el('path', { d: `M${P[a]} L${P[b]}`, stroke: yes ? '#8a6a35' : RED, 'stroke-width': yes ? 6 : 2, ...(yes ? {} : { 'stroke-dasharray': '5 7' }), fill: 'none' }));
    all.forEach(i => kids.push(el('g', { style: 'cursor:pointer', onclick: () => tap(i) }, el('circle', { cx: P[i][0], cy: P[i][1], r: 22, fill: all.some(j => j !== i && root[j] === root[i]) || done ? C[root[i]] : '#fffdf4', stroke: INK, 'stroke-width': first === i ? 5 : 2 }), el('text', { x: P[i][0], y: P[i][1] + 8, 'font-size': 23, 'text-anchor': 'middle', fill: INK }, L[i]))));
    svg.replaceChildren(...kids);
    task.textContent = vi ? `Thị trấn ${town + 1}/${towns.length}. Đã hỏi ${asked} câu. Dây thừng: cùng phường. Nét đứt: khác phường.` : `Town ${town + 1} of ${towns.length}. Questions asked: ${asked}. A rope means the same guild, a dashed line means two guilds.`;
    who.replaceChildren(el('span', {}, first === null ? (vi ? 'Hỏi về:' : 'Ask about:') : (vi ? `${L[first]} và:` : `${L[first]} and:`)), ...all.map(i => btn(L[i], () => tap(i), first === i)));
    tools.replaceChildren(btn(vi ? 'Ghi một người vào hai phường' : 'Write one person into two guilds', twice), btn(vi ? 'Thị trấn khác' : 'Another town', () => begin((town + 1) % towns.length)), btn(vi ? 'Làm lại' : 'Again', () => begin(town)));
  }
  function tap(i) {
    if (done) { say.textContent = vi ? 'Ở đây đã rõ cả rồi. Sang thị trấn khác nhé?' : 'Everything is known here. Another town?'; return; }
    if (first === null) { first = i; draw(); say.textContent = vi ? `${L[i]} và ai nữa?` : `${L[i]} and who else?`; return; }
    const a = first, k = known(a, i), t = vi ? `${L[a]} và ${L[i]}` : `${L[a]} and ${L[i]}`; first = null;
    if (a === i) { draw(); say.textContent = vi ? `${L[a]} ở cùng với chính mình. Câu này khỏi phải hỏi.` : `${L[a]} is together with ${L[a]}. You need not ask that.`; return; }
    if (k) { draw(); say.textContent = k === 'yes' ? (vi ? `${t}: "Bạn chẳng biết rồi à?" Có dây thừng nối hai người, đi qua người khác cũng được. Câu này không tính.` : `${t}: "Don't you know that already?" There is a rope between them, if only through others. This one is not counted.`) : (vi ? `${t}: "Bạn chẳng biết rồi à?" Hai phường của họ đã có một câu trả lời là không. Câu này không tính.` : `${t}: "Don't you know that already?" There has been a no between their two guilds. This one is not counted.`); return; }
    asked++; const yes = towns[town][a] === towns[town][i]; ropes.push([a, i, yes]);
    if (yes) { const from = root[i], to = root[a], pairs = [...no].map(s => s.split('-').map(Number).map(r => r === from ? to : r).sort().join('-')); root = root.map(r => r === from ? to : r); no = new Set(pairs); } else no.add(key(a, i));
    done = finished(); draw();
    const n = vi ? `${t}: ${yes ? 'có, cùng một phường.' : 'không, hai phường khác nhau.'}` : `${t}: ${yes ? 'yes, one guild.' : 'no, two guilds.'}`;
    if (!done) { say.textContent = n; return; }
    say.textContent = vi ? `${n} Xong: ${guilds()}. Bạn hỏi ${asked} câu thay cho 28. ${asked === best[town] ? 'Không thể ít hơn được nữa.' : `Nếu may thì ${best[town]} câu là đủ.`}` : `${n} Done: ${guilds()}. You asked ${asked} questions instead of 28. ${asked === best[town] ? 'Fewer is not possible.' : `With luck, ${best[town]} would have been enough.`}`;
  }
  // The impossible job: one person in two guilds. It needs a no between two people, and then a third one who is with both.
  function twice() {
    first = null; const s = ropes.find(r => !r[2]); draw();
    if (!s) { say.textContent = vi ? 'Muốn thế thì phải biết hai phường khác nhau đã. Hỏi tiếp đến khi có một câu trả lời là không.' : 'For that you must first know two guilds. Ask until there is a no.'; return; }
    const [a, b] = s; say.textContent = vi ? `Ví dụ một người ở cùng ${L[a]} và ở cùng ${L[b]}. Thế thì có dây từ ${L[a]} qua người ấy đến ${L[b]}, và ${L[a]} ở cùng ${L[b]}. Nhưng câu trả lời ở đó đã là không. Bác gác cửa trả lại tờ giấy.` : `Say that somebody is with ${L[a]} and with ${L[b]}. Then a rope goes from ${L[a]} through them to ${L[b]}, and ${L[a]} is with ${L[b]}. But the answer there was no. The doorkeeper hands the sheet back.`;
  }
  function begin(n) { town = n; first = null; root = all.slice(); no = new Set(); ropes = []; asked = 0; done = false; draw(); say.textContent = vi ? 'Ai cùng phường với ai? Hãy chạm vào hai người.' : 'Who is in one guild with whom? Tap two people.'; }
  box.append(task, svg, who, say, tools);
  begin(0);
});
