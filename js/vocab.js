// ===== Vocabulary: browse, flashcards (Leitner), gap-fill quiz, collocations, phrase bank =====
Modules.vocab = v => {
  v.innerHTML = `<div class="kicker">Academic Word List · B2–C1</div><h1>Academic Vocabulary</h1>
  <p class="muted">${VOCAB.length} слов с переводом, коллокациями, академическим примером и тем, <b>где именно</b> слово используется в работе.</p>
  <div class="tabs" id="vt"></div><div id="vb"></div>`;
  tabs($('#vt', v), [['list', '📚 Словарь'], ['cards', '🃏 Карточки'], ['quiz', '✍️ Вставь слово'], ['coll', '🔗 Коллокации'], ['phr', '💬 Фразы для эссе']], 'vocab', t => VocabViews[t]($('#vb', v)));
};
const box = () => Store.get('vocab.box', {});
const setBox = (w, b) => { const s = box(); s[w] = b; Store.set('vocab.box', s); };

function wordCard(x) {
  const b = box()[x.w] || 0;
  return `<div class="card word-card">
    <div class="row"><span class="w">${esc(x.w)}</span><span class="muted small">${esc(x.pos)}</span><span class="tag ${x.lvl.toLowerCase()}">${x.lvl}</span><span class="grow"></span>${spk(x.w)}</div>
    <div class="ru">${esc(x.ru)}</div>
    <div class="small">${esc(x.def)}</div>
    <div class="colls">${x.col.map(c => `<span>${esc(c)}</span>`).join('')}</div>
    <div class="example small">${hl(x.ex, x.w)} ${spk(x.ex)}</div>
    <div class="small muted">📍 ${esc(x.use)}</div>
    <div class="row small"><span class="tag sage">${esc(x.cat)}</span><span class="grow"></span><span class="${b >= 4 ? 'known' : 'muted'}">${b >= 4 ? '✓ выучено' : b ? '📦 ' + b + '/5' : 'новое'}</span></div>
  </div>`;
}

const VocabViews = {
  list(h) {
    const cats = Object.keys(VOCAB_GROUPS);
    h.innerHTML = `<div class="row" style="margin-bottom:16px"><input id="vq" placeholder="Поиск: слово или перевод…" class="grow" style="min-width:200px">
      <select id="vc"><option value="">Все темы</option>${cats.map(c => `<option>${c}</option>`).join('')}</select>
      <select id="vl"><option value="">B2 + C1</option><option>B2</option><option>C1</option></select>
      <select id="vk"><option value="">Все</option><option value="new">Не выучены</option><option value="known">Выучены</option></select></div>
      <div class="small muted" id="vn"></div><div class="grid" id="vg" style="margin-top:10px"></div>`;
    const draw = () => {
      const q = $('#vq', h).value.toLowerCase(), c = $('#vc', h).value, l = $('#vl', h).value, k = $('#vk', h).value, B = box();
      const L = VOCAB.filter(x => (!q || (x.w + ' ' + x.ru).toLowerCase().includes(q)) && (!c || x.cat === c) && (!l || x.lvl === l) && (!k || (k === 'known') === ((B[x.w] || 0) >= 4)));
      $('#vn', h).textContent = `Показано: ${L.length}`; $('#vg', h).innerHTML = L.map(wordCard).join('');
    };
    $$('input,select', h).forEach(e => e.oninput = draw); draw();
  },

  cards(h) {
    let cat = '', rev = false, cur, flipped = false, seen = 0, ok = 0;
    h.innerHTML = `<div class="card"><div class="row small"><select id="fc"><option value="">Все темы</option>${Object.keys(VOCAB_GROUPS).map(c => `<option>${c}</option>`).join('')}</select>
      <label><input type="checkbox" id="fr"> RU → EN</label><span class="grow"></span><span id="fs" class="muted"></span></div>
      <div class="flash" id="ff" tabindex="0"></div>
      <div class="row" style="justify-content:center"><button class="btn bad" id="fn">✗ Не помню <span class="small">(1)</span></button><button class="btn ok" id="fy">✓ Помню <span class="small">(2)</span></button></div>
      <p class="small muted" style="text-align:center">Пробел — перевернуть. Система Лейтнера: «помню» → карточка в следующую коробку (реже), «не помню» → в коробку 1.</p></div>`;
    const pool = () => VOCAB.filter(x => !cat || x.cat === cat);
    const stats = () => { const B = box(), P = pool(), n = [0, 0, 0, 0, 0, 0]; P.forEach(x => n[B[x.w] || 0]++); $('#fs', h).innerHTML = `новые ${n[0]} · ` + [1, 2, 3, 4, 5].map(i => `📦${i}: ${n[i]}`).join(' · ') + ` · сессия ${ok}/${seen}`; };
    const next = () => {
      const B = box(), P = pool(), w = P.map(x => [6, 8, 4, 2, 1, .3][B[x.w] || 0]); let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
      for (; i < P.length - 1; i++) { r -= w[i]; if (r <= 0) break; }
      cur = P[i] === cur && P.length > 1 ? P[(i + 1) % P.length] : P[i]; flipped = false; draw(); stats();
    };
    const draw = () => {
      const f = $('#ff', h);
      if (!flipped) f.innerHTML = rev ? `<div class="front" style="font-size:30px">${esc(cur.ru)}</div><div class="muted small">${esc(cur.pos)} · ${cur.lvl} · нажми, чтобы увидеть</div>` : `<div class="front">${esc(cur.w)}</div><div class="muted small">${esc(cur.pos)} · ${cur.lvl} · нажми, чтобы перевернуть</div>`;
      else f.innerHTML = `<div class="front" style="font-size:30px">${esc(cur.w)} ${spk(cur.w)}</div><div class="ru" style="font-size:18px">${esc(cur.ru)}</div><div class="back">${esc(cur.def)}</div><div class="colls" style="justify-content:center">${cur.col.map(c => `<span>${esc(c)}</span>`).join('')}</div><div class="example back" style="text-align:left">${hl(cur.ex, cur.w)}</div>`;
      if (!rev && !flipped) Speech.say(cur.w);
    };
    const grade = good => { seen++; ok += good; const b = box()[cur.w] || 0; setBox(cur.w, good ? Math.min(5, b + 1) : 1); track('vocab'); next(); };
    $('#ff', h).onclick = e => { if (e.target.closest('.spk')) return; flipped = !flipped; draw(); };
    $('#fy', h).onclick = () => grade(1); $('#fn', h).onclick = () => grade(0);
    $('#fc', h).onchange = e => { cat = e.target.value; next(); }; $('#fr', h).onchange = e => { rev = e.target.checked; draw(); };
    h.tabIndex = 0; h.onkeydown = e => { if (e.target.tagName === 'SELECT') return; if (e.key === ' ') { e.preventDefault(); flipped = !flipped; draw(); } if (e.key === '1') grade(0); if (e.key === '2') grade(1); };
    next(); h.focus();
  },

  quiz(h) {
    let score = 0, n = 0;
    const round = () => {
      const x = pick(VOCAB), re = new RegExp('\\b' + x.w.split(' ')[0].replace(/(e|y)$/, '').slice(0, Math.max(4, x.w.length - 2)) + '[a-z]*( [a-z]+)?', 'i');
      const m = x.ex.match(re); if (!m) return round();
      const real = x.w.includes(' ') ? m[0] : m[0].split(' ')[0];
      const gapped = esc(x.ex.replace(real, '\u0000')).replace('\u0000', '<span class="gap">?</span>');
      const opts = shuffle([x, ...shuffle(VOCAB.filter(y => y !== x && y.pos === x.pos)).slice(0, 3)]);
      h.innerHTML = `<div class="card"><div class="row small muted"><span>Выбери слово, которое подходит по смыслу и коллокации</span><span class="grow"></span><span>Счёт: <b>${score}/${n}</b></span></div>
        <div class="q">${gapped}</div><div class="small muted">Подсказка: ${esc(x.ru)}</div>
        ${opts.map(o => `<button class="opt" data-w="${esc(o.w)}">${esc(o.w)}</button>`).join('')}<div id="qr"></div></div>`;
      $$('.opt', h).forEach(b => b.onclick = () => {
        n++; const good = b.dataset.w === x.w; score += good; track('vocab');
        $$('.opt', h).forEach(o => { o.disabled = true; if (o.dataset.w === x.w) o.classList.add('right'); });
        if (!good) b.classList.add('wrong');
        const bx = box()[x.w] || 0; setBox(x.w, good ? Math.min(5, bx + 1) : 1);
        $('#qr', h).innerHTML = `<p class="res ${good ? 'good' : 'bad'}">${good ? '✓ Верно!' : '✗ Правильно: ' + esc(x.w)}</p><div class="example">${hl(x.ex, x.w)} ${spk(x.ex)}</div><p class="small muted">📍 ${esc(x.use)}</p><button class="btn" id="qn">Дальше →</button>`;
        $('#qn', h).onclick = round; $('#qn', h).focus();
      });
    };
    round();
  },

  coll(h) {
    let score = 0, n = 0;
    const round = () => {
      const x = pick(VOCAB.filter(y => y.col.length >= 2)), c = pick(x.col);
      const others = shuffle(VOCAB.filter(y => y !== x && y.pos === x.pos)).slice(0, 3);
      const blank = c.replace(new RegExp(x.w.split(' ')[0].slice(0, 4) + '[a-z\']*', 'i'), '_____');
      if (blank === c) return round();
      const opts = shuffle([x, ...others]);
      h.innerHTML = `<div class="card"><div class="row small muted"><span>Какое слово образует эту устойчивую коллокацию?</span><span class="grow"></span><span>Счёт: <b>${score}/${n}</b></span></div>
        <div class="q" style="font-size:28px">${esc(blank)}</div>
        ${opts.map(o => `<button class="opt" data-w="${esc(o.w)}">${esc(o.w)} <span class="muted small">— ${esc(o.ru)}</span></button>`).join('')}<div id="cr"></div></div>`;
      $$('.opt', h).forEach(b => b.onclick = () => {
        n++; const good = b.dataset.w === x.w; score += good; track('vocab');
        $$('.opt', h).forEach(o => { o.disabled = true; if (o.dataset.w === x.w) o.classList.add('right'); }); if (!good) b.classList.add('wrong');
        $('#cr', h).innerHTML = `<p class="res ${good ? 'good' : 'bad'}">${good ? '✓' : '✗'} <b>${esc(c)}</b></p><div class="colls">${x.col.map(k => `<span>${esc(k)}</span>`).join('')}</div><div class="example small">${hl(x.ex, x.w)}</div><button class="btn" id="cn">Дальше →</button>`;
        $('#cn', h).onclick = round; $('#cn', h).focus();
      });
    };
    round();
  },

  phr(h) {
    h.innerHTML = Object.entries(PHRASES).map(([cat, L]) => `<div class="card"><h3 style="margin-top:0">${esc(cat)}</h3><div class="tbl"><table><tr><th>Phrase</th><th>Перевод</th><th>Где использовать</th><th></th></tr>
      ${L.map(p => `<tr><td><b>${esc(p[0])}</b></td><td class="ru">${esc(p[1])}</td><td class="small muted">${esc(p[2])}</td><td>${spk(p[0].replace(/…/g, ''))}</td></tr>`).join('')}</table></div></div>`).join('');
  }
};
