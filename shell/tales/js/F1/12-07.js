// One play: six pages with a fault in each. Find the earliest line that does not follow from the lines above it, and name the fault.
Tales.start('broken-line', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GOOD = '#398d76', RED = '#b5382c', GREY = '#a8a49a';
  const FAULTS = vi ? ['mệnh đề đảo', 'lấy ví dụ thay cho "mọi"', 'vòng tròn', 'bỏ sót trường hợp', 'đổi thứ tự', 'chia cho 0']
    : ['the converse', 'examples for "all"', 'the circle', 'a missing case', 'the swapped order', 'a division by 0'];
  // a page: name, claim, lines, the first bad line, the fault, the reasons of the lines before it, what is said at the end
  const PAGES = vi ? [
    ['Bốn bằng hai', '4 = 2.', ['Gọi x là số 2. Khi đó x² = 2x.', 'Bớt 4 ở cả hai vế: x² − 4 = 2x − 4.', 'Vế trái là (x + 2)(x − 2), còn vế phải là 2(x − 2).', 'Vậy (x + 2)(x − 2) = 2(x − 2).', 'Vậy x + 2 = 2.', 'Với x = 2, ta được 4 = 2.'], 5, 5,
      ['x² là 4, mà 2x cũng là 4', 'hai vế cùng bớt một số', 'nhân cả hai ra thì lại được x² − 4 và 2x − 4', 'dòng 2 và dòng 3'], 'Dòng 5 chia cho x − 2, mà x − 2 bằng 0.'],
    ['Số lẻ', 'Số lẻ nào lớn hơn 1 cũng là số nguyên tố.', ['Số nguyên tố là số lớn hơn 1, chỉ có hai ước: 1 và chính số đó.', '3, 5 và 7 là số lẻ và lớn hơn 1.', '3, 5 và 7 là số nguyên tố.', 'Vậy số lẻ nào lớn hơn 1 cũng là số nguyên tố.'], 4, 1,
      ['đây là định nghĩa', 'đó là 1, 2 và 3 đôi, cộng thêm một', 'thử các số nhỏ hơn thì không có ước nào khác 1'], 'Ba ví dụ chưa phải là mọi số. Số 9 lẻ, và 9 = 3 · 3.'],
    ['Âm ba', '−3 = 3.', ['(−3)² = 9.', '3² = 9.', 'Vậy (−3)² = 3².', 'Hai số bằng nhau thì có bình phương bằng nhau.', 'Vậy −3 = 3.'], 5, 0,
      ['âm nhân âm là dương', '3 · 3 là 9', 'dòng 1 và dòng 2', 'nhân cùng một số với chính nó thì ra cùng một kết quả'], 'Dòng 4 đi từ số tới bình phương. Dòng 5 đi ngược lại.'],
    ['Bình phương lớn hơn', 'Với mọi số tự nhiên n, n² lớn hơn n.', ['Gọi n là một số tự nhiên.', 'Nếu n từ 2 trở lên thì n · n ≥ 2 · n.', 'Khi ấy 2 · n > n, nên n² > n.', 'Vậy n² > n với mọi số tự nhiên n.'], 4, 3,
      ['dòng này giới thiệu chữ n', 'thay một thừa số bằng số 2 không lớn hơn thừa số ấy', 'n lớn hơn 0, nên hai lần n lớn hơn n'], 'Còn số 0 và số 1 thì sao? 0 · 0 = 0 và 1 · 1 = 1.'],
    ['Cục tẩy', 'Có một số m sao cho n + m = 0 với mọi số n.', ['Gọi n là một số bất kỳ.', 'Khi đó −n cũng là số, và n + (−n) = 0.', 'Vậy với mỗi số n có một số m sao cho n + m = 0.', 'Vậy có một số m sao cho n + m = 0 với mọi số n.'], 4, 4,
      ['dòng này giới thiệu chữ n', 'một số cộng với số đối của mình thì ra 0', 'lấy m là −n'], 'Mỗi số n có một m riêng: với 1 là −1, với 2 là −2.'],
    ['Bình phương lẻ', 'Số lẻ nào cũng có bình phương lẻ.', ['Gọi n là một số lẻ.', 'n² lẻ, vì bình phương của số lẻ là số lẻ.', 'Vậy có số tự nhiên k sao cho n² = 2k + 1.', 'Vậy số lẻ nào cũng có bình phương lẻ.'], 2, 2,
      ['dòng này giới thiệu chữ n'], 'Sau chữ "vì" chính là khẳng định. Nhưng khẳng định này thì đúng! Trang giấy hỏng, còn bờ bên kia vẫn ở đó.']
  ] : [
    ['Four is two', '4 = 2.', ['Let x be the number 2. Then x² = 2x.', 'Take 4 from both sides: x² − 4 = 2x − 4.', 'The left side is (x + 2)(x − 2), and the right side is 2(x − 2).', 'So (x + 2)(x − 2) = 2(x − 2).', 'So x + 2 = 2.', 'With x = 2 this says 4 = 2.'], 5, 5,
      ['x² is 4, and 2x is 4 too', 'the same number is taken from both sides', 'multiply both out, and you get x² − 4 and 2x − 4 again', 'lines 2 and 3'], 'Line 5 divides by x − 2, and x − 2 is 0.'],
    ['Odd numbers', 'Each odd number larger than 1 is prime.', ['A prime is a number larger than 1 whose only divisors are 1 and itself.', '3, 5 and 7 are odd and larger than 1.', '3, 5 and 7 are primes.', 'So each odd number larger than 1 is prime.'], 4, 1,
      ['it is the definition', 'they are 1, 2 and 3 pairs and one more', 'try the smaller numbers: only 1 divides them'], 'Three examples are not all numbers. 9 is odd, and 9 = 3 · 3.'],
    ['Minus three', '−3 = 3.', ['(−3)² = 9.', '3² = 9.', 'So (−3)² = 3².', 'Equal numbers have equal squares.', 'So −3 = 3.'], 5, 0,
      ['minus times minus is plus', '3 · 3 is 9', 'lines 1 and 2', 'the same number times itself gives the same result'], 'Line 4 goes from the numbers to the squares. Line 5 goes back.'],
    ['Larger squares', 'For each whole number n, n² is larger than n.', ['Let n be a whole number.', 'If n is 2 or more, then n · n ≥ 2 · n.', 'In that case 2 · n > n, so n² > n.', 'So n² > n for each whole number n.'], 4, 3,
      ['it introduces the letter n', 'one factor is replaced by 2, which is not larger', 'n is more than 0, so two of it are more than one'], 'And what about 0 and 1? 0 · 0 = 0 and 1 · 1 = 1.'],
    ['The eraser', 'There is a number m with n + m = 0 for each number n.', ['Let n be any number.', 'Then −n is a number, and n + (−n) = 0.', 'So for each number n there is a number m with n + m = 0.', 'So there is a number m with n + m = 0 for each number n.'], 4, 4,
      ['it introduces the letter n', 'a number and its opposite add up to 0', 'take −n for m'], 'Each n has its own m: for 1 it is −1, for 2 it is −2.'],
    ['Odd squares', 'Each odd number has an odd square.', ['Let n be an odd number.', 'n² is odd, because odd numbers have odd squares.', 'So there is a whole number k with n² = 2k + 1.', 'So each odd number has an odd square.'], 2, 2,
      ['it introduces the letter n'], 'After "because" stands the claim itself. But this claim is true! The page is broken, and the far bank is there all the same.']
  ];
  const held = PAGES.map(() => new Set()), found = PAGES.map(() => 0);
  let p = 0, wet = 0, note = '';
  const svg = el('svg', { viewBox: '0 0 640 130', role: 'img' });
  const head = el('p', { style: 'font-size:1rem' }), lines = el('div', {}), faults = el('div', { class: 'row' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (label, f, attrs = {}) => el('button', { type: 'button', onclick: f, ...attrs }, label);
  function look(k) {
    const [, , , bad, , why] = PAGES[p];
    if (found[p]) return;
    if (k < bad) {
      if (!held[p].has(k)) { held[p].add(k); wet++; }
      note = vi ? `Dòng ${k} vững: ${why[k - 1]}. Tiếc quá, thêm một đôi tất ướt.` : `Line ${k} holds: ${why[k - 1]}. That was a pair of dry socks.`;
    } else if (k > bad) {
      wet++;
      note = vi ? `Trước dòng ${k} đã có dòng gãy rồi. Hãy tìm ở phía trên.` : `Something breaks before line ${k} already. Look further up.`;
    } else {
      found[p] = 1;
      note = vi ? `Đúng, dòng ${k} là dòng sớm nhất không suy ra được từ các dòng trên. Đây là lỗi nào? Hãy chọn ở dưới.` : `Yes, line ${k} is the earliest that does not follow from the lines above it. Which fault is it? Choose below.`;
    }
    show(k);
  }
  function name(i) {
    const [, , , bad, fault, , end] = PAGES[p];
    if (i === fault) {
      found[p] = 2;
      const done = found.filter(f => f === 2).length;
      note = (vi ? `Đúng, dòng ${bad}: ${FAULTS[i]}. ` : `Yes, line ${bad}: ${FAULTS[i]}. `) + end + (done < 6 ? '' : vi ? ' Bạn đã đọc xong cả sáu trang.' : ' You have read all six pages.');
    } else {
      wet++;
      note = vi ? `Không phải lỗi "${FAULTS[i].replaceAll('"', '')}". Hãy hỏi: từ những dòng ở trên, muốn tới dòng ${bad} thì phải làm gì?` : `It is not ${FAULTS[i]}. Ask what one must do to get from the lines above to line ${bad}.`;
    }
    show();
  }
  function bridge() {
    const [, , text, bad] = PAGES[p], n = text.length, w = 460 / n, kids = [];
    for (const [x, words] of [[0, vi ? 'đã cho' : 'given'], [550, vi ? 'khẳng định' : 'claim']])
      kids.push(el('rect', { x, y: 52, width: 90, height: 78, fill: '#b9a27e' }), el('text', { x: x + 45, y: 40, 'text-anchor': 'middle', 'font-size': 17, fill: INK }, words));
    text.forEach((_, i) => {
      const k = i + 1, x = 90 + i * w, down = found[p] && k === bad, ok = held[p].has(k) || (found[p] && k < bad);
      const g = el('g', down ? { transform: `translate(0 22) rotate(18 ${x + w / 2} 58)` } : {});
      g.append(el('rect', { x: x + 2, y: 52, width: w - 4, height: 13, rx: 3, fill: down ? RED : ok ? GOOD : '#fff', stroke: down ? RED : ok ? GOOD : GREY, 'stroke-width': 2 }));
      kids.push(g, el('text', { x: x + w / 2, y: 40, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: down ? RED : ok ? GOOD : INK }, String(k)));
    });
    kids.push(el('path', { d: 'M92 116 q20 -9 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0', fill: 'none', stroke: '#2a6fbb', 'stroke-width': 2.5 }));
    svg.setAttribute('aria-label', vi ? `Chiếc cầu có ${n} tấm ván, mỗi dòng một tấm.` : `A bridge with ${n} planks, one for each line.`);
    svg.replaceChildren(...kids);
  }
  function show(focus) {
    const [title, claim, text, bad] = PAGES[p];
    head.replaceChildren(el('b', {}, vi ? `Trang ${p + 1} trong 6: ${title}.` : `Page ${p + 1} of 6: ${title}.`), (vi ? ' Khẳng định: ' : ' Claim: ') + claim);
    lines.replaceChildren(...text.map((words, i) => {
      const k = i + 1, down = found[p] && k === bad, ok = held[p].has(k) || (found[p] && k < bad);
      const mark = down ? (vi ? ' (gãy)' : ' (breaks)') : ok ? (vi ? ' (vững)' : ' (holds)') : '';
      return button(`${k}. ${words}${mark}`, () => look(k), { style: `display:block;width:100%;text-align:left;margin:.35rem 0;border-color:${down ? RED : ok ? GOOD : INK}` });
    }));
    if (focus) lines.children[focus - 1].focus({ preventScroll: true });
    faults.hidden = found[p] !== 1;
    faults.replaceChildren(...FAULTS.map((f, i) => button(f, () => name(i))));
    faults.style.display = found[p] === 1 ? '' : 'none';
    const done = found.filter(f => f === 2).length;
    say.textContent = `${note} ` + (vi ? `Xong ${done} trong 6 trang. Tất ướt: ${wet} đôi.` : `Pages done: ${done} of 6. Wet socks: ${wet} ${wet === 1 ? 'pair' : 'pairs'}.`);
    bridge();
  }
  const go = d => () => {
    p = (p + d + 6) % 6;
    note = found[p] === 2 ? (vi ? 'Trang này bạn đã đọc xong.' : 'You have done this page.') : found[p] ? (vi ? 'Đây là lỗi nào? Hãy chọn ở dưới.' : 'Which fault is it? Choose below.') : (vi ? 'Hãy bấm vào dòng sớm nhất không suy ra được từ các dòng trên.' : 'Press the earliest line that does not follow from the lines above it.');
    show();
  };
  box.append(head, lines, svg, say, faults, el('div', { class: 'row' },
    button(vi ? 'Trang trước' : 'Page before', go(-1)), button(vi ? 'Trang sau' : 'Next page', go(1))));
  go(0)();
});
