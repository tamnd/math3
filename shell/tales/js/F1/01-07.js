Tales.start('four-tickets', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a';
  const FRONT = vi ? ['mưa', 'nắng', 'ngập', 'khô'] : ['rain', 'sun', 'flooded', 'dry'];
  const BACK = vi ? ['ngập', 'khô', 'nắng', 'mưa'] : ['flooded', 'dry', 'sun', 'rain'];
  const NEEDED = [true, false, false, true], LIE = 3;
  const taken = [false, false, false, false]; let turned = false;
  const svg = el('svg', { viewBox: '0 0 640 270', role: 'img', 'aria-label': vi ? 'Bốn tấm vé. Mặt trước ghi mưa, nắng, ngập, khô.' : 'Four tickets. Their fronts say rain, sun, flooded and dry.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, c = INK, size = 16) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': 'middle' }, s);
  const picks = FRONT.map((s, i) => el('button', { type: 'button', onclick: () => { taken[i] = !taken[i]; draw(); } }, s));
  const turn = el('button', { type: 'button', onclick: () => { turned = !turned; if (!turned) taken.fill(false); draw(); } });
  function verdict() {
    const missing = NEEDED.some((n, i) => n && !taken[i]), extra = NEEDED.some((n, i) => !n && taken[i]);
    const found = taken[LIE] ? (vi ? 'Mặt sau tấm "khô" ghi "mưa": hôm ấy biển đã nói sai. ' : 'The back of "dry" says "rain": on that day the sign has lied. ') : (vi ? 'Trên những tấm đã lật, biển đều giữ lời. ' : 'On the tickets that you turned, the sign has kept its word. ');
    if (!missing && !extra) return found + (vi ? 'Bạn đã chọn đúng hai tấm cần lật, không thừa tấm nào.' : 'You took the two that are needed and none too many.');
    if (!missing) return found + (vi ? 'Nhưng bạn đã lật thừa. Tấm nào có mặt sau ghi gì cũng không làm biển sai?' : 'But you took too many. On which ticket can no back at all break the sign?');
    return found + (vi ? 'Nhưng còn một tấm chưa lật mà mặt sau có thể làm biển sai. Tấm nào?' : 'But there is still a ticket whose back could break the sign. Which one?');
  }
  function draw() {
    const kids = [text(320, 28, vi ? 'Nếu trời mưa thì đường bên trái ngập nước.' : 'If it rains, the left road is flooded.', INK, 20)];
    FRONT.forEach((s, i) => {
      const x = 14 + i * 156, open = turned && taken[i], bad = open && i === LIE;
      kids.push(el('rect', { x, y: taken[i] ? 52 : 66, width: 144, height: 180, rx: 10, fill: '#fffdf4', stroke: bad ? RED : taken[i] ? GREEN : INK, 'stroke-width': taken[i] ? 4 : 1.8 }));
      const y = taken[i] ? 52 : 66;
      kids.push(text(x + 72, y + 32, vi ? 'mặt trước' : 'front', INK, 15), text(x + 72, y + 64, s, INK, 23),
        el('line', { x1: x + 14, y1: y + 88, x2: x + 130, y2: y + 88, stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '3 6' }),
        text(x + 72, y + 116, vi ? 'mặt sau' : 'back', INK, 15), text(x + 72, y + 150, open ? BACK[i] : '?', bad ? RED : INK, 23));
    });
    svg.replaceChildren(...kids);
    picks.forEach((b, i) => { b.setAttribute('aria-pressed', String(taken[i])); b.disabled = turned; });
    turn.textContent = turned ? (vi ? 'Làm lại' : 'Start again') : (vi ? 'Lật vé đã chọn' : 'Turn them over');
    turn.disabled = !turned && !taken.some(Boolean);
    say.textContent = turned ? verdict() : (vi ? `Đã chọn ${taken.filter(Boolean).length} tấm. Chọn những tấm bạn muốn lật.` : `Chosen: ${taken.filter(Boolean).length}. Choose the tickets that you want to turn over.`);
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, turn)); draw();
});
