// ===== Writing: timed essay editor + style analyser, history, paraphrasing, formal register, structures =====
Modules.writing = v => {
  v.innerHTML = `<div class="kicker">Academic Writing</div><h1>Writing</h1>
  <p class="muted">Пиши эссе с таймером — анализатор подсветит разговорные слова, сокращения, повторы, длинные предложения и посчитает академическую лексику. Все эссе сохраняются в историю.</p>
  <div class="tabs" id="wt"></div><div id="wb"></div>`;
  tabs($('#wt', v), [['write', '✎ Написать'], ['hist', '🗂 История'], ['para', '🔄 Перефразирование'], ['formal', '🎩 Формальный стиль'], ['struct', '🏛 Структуры эссе']], 'writing', t => WritingViews[t]($('#wb', v)));
};

const STOP = new Set('the a an and or but of to in on for with as at by from is are was were be been being this that these those it its their they them which who whom whose what not no can will would should could may might has have had do does did than then there also more most such into about over between within through both each other some any all one two our we us he she his her i my me also however'.split(' '));

function analyse(text) {
  const words = text.match(/[A-Za-z][A-Za-z'’-]*/g) || [], low = words.map(w => w.toLowerCase().replace(/’/g, "'"));
  const sents = text.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => /[a-z]/i.test(s));
  const paras = text.split(/\n\s*\n/).filter(p => p.trim()).length;
  const lt = ' ' + low.join(' ') + ' ';
  const issues = [], marks = [];
  // contractions
  const contr = text.match(/\b\w+(n['’]t|['’]re|['’]ll|['’]ve|['’]m|['’]d)\b|\b(it|that|there|what|let|he|she)['’]s\b/gi) || [];
  if (contr.length) { issues.push(['warn', `Сокращения (${contr.length}): ${[...new Set(contr)].slice(0, 6).join(', ')} — в академическом тексте пиши полностью (do not, it is).`]); contr.forEach(c => marks.push([c, 'Без сокращений'])); }
  // informal words
  const inf = [];
  for (const k in INFORMAL) { const re = new RegExp(' ' + k.replace(/ /g, ' ') + ' ', 'g'), n = (lt.match(re) || []).length; if (n) { inf.push(`<b>${k}</b> (${n}) → ${INFORMAL[k]}`); marks.push([k, INFORMAL[k]]); } }
  if (inf.length) issues.push(['warn', 'Разговорные / неточные слова:<br>' + inf.join('<br>')]);
  // sentence starters
  const bad = sents.filter(s => /^(and|but|so|also|because)\b/i.test(s));
  if (bad.length) issues.push(['warn', `${bad.length} предлож. начинаются с And / But / So / Because — замени на Moreover / However / Therefore / This is because.`]);
  // long sentences
  const lens = sents.map(s => (s.match(/[A-Za-z]+/g) || []).length), avg = lens.length ? lens.reduce((a, b) => a + b, 0) / lens.length : 0;
  const long = sents.filter((s, i) => lens[i] > 40);
  if (long.length) issues.push(['warn', `${long.length} очень длинных предложения (>40 слов) — раздели для ясности.`]);
  if (sents.length > 3 && avg < 12) issues.push(['info', `Средняя длина предложения ${avg.toFixed(1)} слов — для академического стиля маловато. Соединяй идеи: which, whereas, although, participle clauses.`]);
  // repetition
  const freq = {}; low.forEach(w => { if (w.length > 3 && !STOP.has(w)) freq[w] = (freq[w] || 0) + 1; });
  const rep = Object.entries(freq).filter(([w, n]) => n >= Math.max(4, words.length / 60)).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (rep.length) issues.push(['info', 'Частые повторы: ' + rep.map(([w, n]) => `<b>${w}</b>×${n}`).join(', ') + ' — используй синонимы или местоимения (this, such, the latter).']);
  // positives
  const link = LINKERS.filter(l => lt.includes(' ' + l + ' ')), hed = HEDGES.filter(l => lt.includes(' ' + l + ' '));
  const acad = VOCAB.filter(x => { if (x.w.includes(' ')) return lt.includes(' ' + x.w + ' '); const st = x.w.split(' ')[0].replace(/(e|y)$/, '').slice(0, Math.max(4, x.w.length - 2)).toLowerCase(); return low.some(w => w.startsWith(st)); }).map(x => x.w);
  issues.push([link.length >= 4 ? 'good' : 'info', `Связки (${link.length}): ${link.join(', ') || '—'}${link.length < 4 ? ' — добавь больше: however, furthermore, consequently…' : ''}`]);
  issues.push([hed.length ? 'good' : 'warn', `Хеджирование (${hed.length}): ${hed.join(', ') || 'нет! Добавь may / suggest / tend to / likely.'}`]);
  issues.push([acad.length >= 6 ? 'good' : 'info', `Академическая лексика из словаря (${acad.length}): ${acad.slice(0, 20).join(', ') || '—'}`]);
  if (words.length > 120 && paras < 3) issues.push(['warn', `Абзацев: ${paras}. Раздели текст на абзацы пустой строкой (введение – тело – вывод).`]);
  const fp = (text.match(/\bI\b/g) || []).length; if (fp > 2) issues.push(['info', `«I» встречается ${fp} раз. В научной работе лучше безличные конструкции (It could be argued…, This essay argues…).`]);
  const score = Math.max(0, Math.min(100, Math.round(60 + link.length * 3 + hed.length * 3 + acad.length * 1.5 - contr.length * 4 - inf.length * 4 - bad.length * 3 - long.length * 3 + (paras >= 4 ? 5 : 0))));
  return { words: words.length, sents: sents.length, paras, avg, issues, marks, score, acad: acad.length };
}
function markText(text, marks) {
  let h = esc(text);
  marks.forEach(([w, tip]) => { h = h.replace(new RegExp('(?<![\\w>])(' + esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![\\w<])', 'gi'), `<mark title="${esc(tip)}">$1</mark>`); });
  return h.replace(/\n/g, '<br>');
}

const WritingViews = {
  write(h, preset) {
    const d = preset || Store.get('writing.draft', { prompt: PROMPTS[0][1], type: PROMPTS[0][0], text: '' });
    let t0 = null, tick = null;
    h.innerHTML = `<div class="card"><div class="row"><select id="wp" class="grow" style="min-width:240px">${PROMPTS.map((p, i) => `<option value="${i}">[${p[0]}] ${esc(p[1].slice(0, 90))}…</option>`).join('')}<option value="own">✏️ Своя тема…</option></select>
        <button class="chip" id="wrand">🎲</button></div>
      <p class="q" id="wq" style="margin:14px 0 4px">${esc(d.prompt)}</p><div class="small muted" id="wtype">${esc(d.type)} · рекомендуемо 250+ слов (IELTS Task 2: 40 мин)</div></div>
    <div class="card"><div class="row" style="margin-bottom:10px"><div class="meter grow" id="wm"></div>
      <select id="wmin"><option value="0">без таймера</option><option value="20">20 мин</option><option value="40" selected>40 мин</option><option value="60">60 мин</option></select><button class="btn ghost" id="wtimer">⏱ Старт</button><span class="timer" id="wclock"></span></div>
      <textarea class="editor" id="wtext" placeholder="Start writing here… Пустая строка = новый абзац." spellcheck="true">${esc(d.text)}</textarea>
      <div class="row" style="margin-top:12px"><button class="btn gold" id="wcheck">🔍 Проверить стиль</button><button class="btn" id="wsave">💾 Сохранить в историю</button><button class="btn ghost" id="wnew">Новый текст</button></div></div>
    <div id="wres"></div>`;
    const ta = $('#wtext', h), meter = () => { const a = analyse(ta.value); $('#wm', h).innerHTML = `<span><b>${a.words}</b> слов</span><span><b>${a.sents}</b> предл.</span><span><b>${a.paras}</b> абз.</span><span><b>${a.avg.toFixed(1)}</b> слов/предл.</span>`; };
    const save = () => Store.set('writing.draft', { prompt: $('#wq', h).textContent, type: $('#wtype', h).dataset.t || d.type, text: ta.value, id: d.id });
    let deb; ta.oninput = () => { meter(); clearTimeout(deb); deb = setTimeout(save, 800); }; meter();
    const setP = (p, type) => { $('#wq', h).textContent = p; $('#wtype', h).dataset.t = type; $('#wtype', h).textContent = type + ' · рекомендуемо 250+ слов'; save(); };
    $('#wp', h).onchange = e => { if (e.target.value === 'own') { const p = prompt('Твоя тема / вопрос эссе:'); if (p) setP(p, 'Own topic'); } else setP(PROMPTS[e.target.value][1], PROMPTS[e.target.value][0]); };
    $('#wrand', h).onclick = () => { const i = Math.floor(Math.random() * PROMPTS.length); $('#wp', h).value = i; setP(PROMPTS[i][1], PROMPTS[i][0]); };
    $('#wtimer', h).onclick = () => {
      const m = +$('#wmin', h).value; if (!m) return; clearInterval(tick); t0 = Date.now();
      tick = setInterval(() => { if (!document.body.contains(h)) return clearInterval(tick); const left = m * 60 - (Date.now() - t0) / 1000; if (left <= 0) { clearInterval(tick); $('#wclock', h).textContent = '⏰ Время!'; toast('Время вышло! Проверь текст.'); return; } $('#wclock', h).textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`; }, 500);
    };
    $('#wcheck', h).onclick = () => {
      const a = analyse(ta.value); if (a.words < 20) return toast('Напиши хотя бы 20 слов');
      $('#wres', h).innerHTML = `<div class="card fade"><div class="row"><div><div class="kicker">Academic style score</div><div class="stat">${a.score}<span class="small muted">/100</span></div></div><span class="grow"></span><span class="small muted">Это эвристика стиля, не оценка IELTS. Содержание и логику оцени по чек-листу ниже.</span></div>
        ${a.issues.map(([c, m]) => `<div class="fb ${c}">${m}</div>`).join('')}
        <h3>Текст с подсветкой</h3><p class="small muted">Наведи на выделенное слово — увидишь замену.</p><div class="card" style="box-shadow:none;line-height:1.8">${markText(ta.value, a.marks)}</div>
        <h3>Самопроверка (критерии IELTS / академического письма)</h3>
        ${['Есть чёткий тезис во введении, и вывод ему соответствует', 'Каждый абзац начинается с topic sentence', 'Каждая идея подкреплена примером или доказательством', 'Есть контраргумент и его опровержение', 'Нет новых идей в заключении', 'Использованы хеджирование и академические коллокации', 'Проверены артикли и согласование (data are, research is)'].map((c, i) => `<label class="row small" style="margin:6px 0"><input type="checkbox" class="chk"> ${c}</label>`).join('')}</div>`;
      track('writing');
    };
    $('#wsave', h).onclick = () => {
      const a = analyse(ta.value); if (a.words < 20) return toast('Слишком короткий текст');
      const E = Store.get('essays', []), id = d.id || Date.now();
      const rec = { id, date: new Date().toISOString(), prompt: $('#wq', h).textContent, type: $('#wtype', h).dataset.t || d.type, text: ta.value, words: a.words, score: a.score };
      const i = E.findIndex(e => e.id === id); i >= 0 ? E[i] = rec : E.unshift(rec); d.id = id;
      Store.set('essays', E); save(); track('writing', 5); toast('Сохранено в историю ✓ (видно на всех устройствах)');
    };
    $('#wnew', h).onclick = () => { if (ta.value && !confirm('Начать новый текст? Несохранённый черновик будет очищен.')) return; Store.set('writing.draft', { prompt: $('#wq', h).textContent, type: d.type, text: '' }); WritingViews.write(h); };
  },

  hist(h) {
    const E = Store.get('essays', []);
    if (!E.length) { h.innerHTML = `<div class="card">Пока пусто. Напиши эссе и нажми «Сохранить в историю».</div>`; return; }
    h.innerHTML = `<div class="card">${E.map((e, i) => `<div class="essay-item"><div class="row"><b class="grow">${esc(e.prompt.slice(0, 110))}${e.prompt.length > 110 ? '…' : ''}</b><span class="tag">${esc(e.type)}</span></div>
      <div class="row small muted"><span>${new Date(e.date).toLocaleString('ru-RU')}</span><span>${e.words} слов</span><span>style ${e.score}/100</span><span class="grow"></span><a data-o="${i}">Открыть</a><a data-x="${i}" style="color:var(--rose)">Удалить</a></div></div>`).join('')}</div>
      <div class="card"><h3 style="margin-top:0">Прогресс стиля</h3><div style="display:flex;align-items:flex-end;gap:6px;height:120px">${E.slice(0, 20).reverse().map(e => `<div title="${e.score}" style="flex:1;height:${e.score}%;background:linear-gradient(var(--gold2),var(--gold));border-radius:6px 6px 0 0"></div>`).join('')}</div></div>`;
    h.onclick = e => {
      const o = e.target.dataset.o, x = e.target.dataset.x;
      if (o != null) { h.onclick = null; const es = E[o]; Store.set('tab.writing', 'write'); $$('#wt button').forEach(b => b.classList.toggle('on', b.dataset.t === 'write')); WritingViews.write(h, { ...es }); }
      if (x != null && confirm('Удалить это эссе?')) { E.splice(x, 1); Store.set('essays', E); WritingViews.hist(h); }
    };
  },

  para(h) {
    h.onclick = null;
    const x = pick(PARAPHRASE);
    h.innerHTML = `<div class="card"><div class="kicker">Перефразируй по-академически</div><p class="q">${esc(x[0])}</p>
      <textarea id="pt" rows="3" placeholder="Your paraphrase…"></textarea>
      <div class="row" style="margin-top:10px"><button class="btn gold" id="pc">Сравнить с образцом</button><button class="btn ghost" id="pn">Другое →</button></div><div id="pr"></div></div>
      <div class="card tip">Техники: синонимы · смена части речи (номинализация) · актив ↔ пассив · смена порядка (причина ↔ следствие) · хеджирование. Нельзя оставлять 3+ слова подряд из оригинала.</div>`;
    $('#pn', h).onclick = () => WritingViews.para(h);
    $('#pc', h).onclick = () => {
      const u = norm($('#pt', h).value), o = norm(x[0]).split(' '); if (!u) return toast('Сначала напиши свой вариант');
      let copied = 0; const uw = u.split(' '); for (let i = 0; i < uw.length - 2; i++) if (norm(x[0]).includes(uw.slice(i, i + 3).join(' '))) copied++;
      const same = uw.filter(w => o.includes(w) && !STOP.has(w)).length;
      $('#pr', h).innerHTML = `<div class="fb ${copied ? 'warn' : 'good'}">${copied ? `⚠️ ${copied} фрагм. по 3+ слова совпадают с оригиналом — это ещё не перефраз.` : '✓ Нет длинных совпадений с оригиналом.'} Общих значимых слов: ${same}.</div>
        <div class="example"><b>Model:</b> ${esc(x[1])} ${spk(x[1])}</div><p class="small muted">Техника: ${esc(x[2])}</p>`;
      track('writing');
    };
  },

  formal(h) {
    h.onclick = null; let n = 0, ok = 0; const L = shuffle(FORMAL);
    const show = () => {
      const x = L[n % L.length];
      h.innerHTML = `<div class="card"><div class="row small muted"><span>Выбери самый академичный вариант</span><span class="grow"></span><span>${ok}/${n}</span></div>
        <p class="q">«${esc(x[0])}»</p>${x[1].map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}<div id="fr"></div></div>`;
      $$('.opt', h).forEach(b => b.onclick = () => {
        const good = +b.dataset.i === x[2]; n++; ok += good; track('writing');
        $$('.opt', h).forEach(o => { o.disabled = true; if (+o.dataset.i === x[2]) o.classList.add('right'); }); if (!good) b.classList.add('wrong');
        $('#fr', h).innerHTML = `<div class="tip">${esc(x[3])}</div><button class="btn" id="fn">Дальше →</button>`; $('#fn', h).onclick = show;
      });
    };
    show();
  },

  struct(h) {
    h.onclick = null;
    h.innerHTML = STRUCTURES.map(s => `<div class="card"><h3 style="margin-top:0">${esc(s.t)} <span class="muted small">· ${esc(s.ru)}</span></h3><div class="tbl"><table><tr><th>Part</th><th>What to do</th><th>Useful language</th></tr>
      ${s.p.map(p => `<tr><td><b>${esc(p[0])}</b></td><td class="small">${esc(p[1])}</td><td><i>${esc(p[2])}</i></td></tr>`).join('')}</table></div></div>`).join('');
  }
};
