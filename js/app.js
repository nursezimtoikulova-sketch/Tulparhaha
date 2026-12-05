// ===== App shell: login screen, dashboard, theme =====
const theme = t => { document.documentElement.dataset.theme = t; localStorage.setItem('scholar.theme', t); };
theme(localStorage.getItem('scholar.theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

Modules.home = v => {
  const days = Store.get('days', {}), t = days[today()] || {};
  const vs = Store.get('vocab.box', {}), learned = Object.values(vs).filter(b => b >= 4).length;
  const gs = Store.get('grammar.score', {}), gDone = Object.keys(gs).length;
  const essays = Store.get('essays', []), lis = Store.get('listen.done', {});
  const chessBest = Store.get('chess.best', {});
  const total = Object.values(t).reduce((a, b) => a + b, 0);
  const goal = Store.get('goal', 30), pct = Math.min(100, Math.round(total / goal * 100));
  const wod = VOCAB[Math.floor(Date.now() / 864e5) % VOCAB.length];
  const h = new Date().getHours(), hi = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  // last 28 days heat strip
  const strip = [...Array(28)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 27 + i); const k = d.toISOString().slice(0, 10), n = Object.values(days[k] || {}).reduce((a, b) => a + b, 0);
    return `<i title="${k}: ${n}" style="display:block;height:26px;border-radius:6px;background:${n ? `color-mix(in srgb,var(--gold) ${Math.min(100, 25 + n * 3)}%,transparent)` : 'var(--bg2)'}"></i>`; }).join('');
  const mods = [
    ['vocab', 'Aa', '#4a74c9', 'Academic Vocabulary', `${learned} / ${VOCAB.length} слов выучено`, learned / VOCAB.length],
    ['grammar', '§', '#c4566a', 'Grammar for Writing', `${gDone} / ${GRAMMAR.length} тем пройдено`, gDone / GRAMMAR.length],
    ['writing', '✎', '#3f8f74', 'Academic Writing', `${essays.length} эссе в истории`, Math.min(1, essays.length / 12)],
    ['listening', '♪', '#c9973a', 'Listening & Dictation', `${Object.keys(lis).length} / ${LISTENING.length} лекций`, Object.keys(lis).length / LISTENING.length],
    ['chess', '♞', '#1e2a4a', 'Chess Mind', `рекорд: ${chessBest.find || 0} полей / 30 с`, Math.min(1, (chessBest.find || 0) / 30)]
  ];
  v.innerHTML = `
  <div class="hero">
    <div class="kicker" style="color:var(--gold2)">${new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
    <h1>${hi}, ${esc(Store.name)}.</h1>
    <p class="muted" style="max-width:560px">Сегодня: ${total} действий из цели ${goal}. Серия: <b style="color:#fff">${streak()} 🔥</b> дней подряд.</p>
    <div class="bar" style="max-width:420px;background:rgba(255,255,255,.15)"><i style="width:${pct}%"></i></div>
  </div>
  <div class="grid2" style="margin-top:18px">
    <div class="card">
      <div class="kicker">Word of the day · ${wod.lvl}</div>
      <div class="row" style="margin-top:6px"><span class="serif" style="font-size:30px;font-weight:600">${esc(wod.w)}</span><span class="muted">${esc(wod.pos)}</span>${spk(wod.w)}</div>
      <div class="ru">${esc(wod.ru)}</div>
      <p style="margin:8px 0">${esc(wod.def)}</p>
      <div class="example">${hl(wod.ex, wod.w)}</div>
    </div>
    <div class="card">
      <div class="kicker">Последние 4 недели</div>
      <div style="display:grid;grid-template-columns:repeat(14,1fr);gap:5px;margin-top:12px">${strip}</div>
      <div class="row" style="margin-top:16px;justify-content:space-between">
        <div><div class="stat">${streak()}</div><span class="small muted">серия дней</span></div>
        <div><div class="stat">${learned}</div><span class="small muted">слов</span></div>
        <div><div class="stat">${essays.length}</div><span class="small muted">эссе</span></div>
        <div><div class="stat">${Object.keys(days).length}</div><span class="small muted">дней учёбы</span></div>
      </div>
    </div>
  </div>
  <h2>Модули</h2>
  <div class="grid">${mods.map(m => `<div class="card mod" data-go="${m[0]}"><div class="ic" style="background:${m[2]}">${m[1]}</div><h3 style="margin:0 0 4px">${m[3]}</h3><div class="small muted" style="margin-bottom:10px">${m[4]}</div><div class="bar"><i style="width:${Math.round(m[5] * 100)}%"></i></div></div>`).join('')}</div>
  <h2>Настройки</h2>
  <div class="card row">
    <label class="small">Дневная цель <input type="number" id="goal" min="5" max="300" value="${goal}" style="width:90px"></label>
    <label class="small">Акцент <select id="accent"><option value="en-GB">British 🇬🇧</option><option value="en-US">American 🇺🇸</option><option value="en-AU">Australian 🇦🇺</option></select></label>
    <label class="small">Голос <select id="voice" style="max-width:260px"><option value="">авто (лучший)</option>${Speech.voices.map(x => `<option>${esc(x.name)}</option>`).join('')}</select></label>
    <label class="small">Скорость <input type="range" id="rate" min="0.6" max="1.2" step="0.05" value="${Store.get('rate', 0.95)}"></label>
    <button class="btn ghost" onclick="Speech.say('Academic writing requires precision, clarity and a well-structured argument.')">🔊 Тест</button>
  </div>
  ${CLOUD ? '' : `<div class="card tip" style="margin-top:16px"><b>Локальный режим.</b> Прогресс сохраняется в этом браузере. Чтобы входить с телефона и видеть ту же историю — подключи бесплатную облачную базу (инструкция в README.md, 5 минут).</div>`}`;
  $('#accent', v).value = Store.get('accent', 'en-GB'); $('#voice', v).value = Store.get('voice', '');
  $('#goal', v).onchange = e => Store.set('goal', +e.target.value || 30);
  $('#accent', v).onchange = e => { Store.set('accent', e.target.value); Store.set('voice', ''); $('#voice', v).value = ''; };
  $('#voice', v).onchange = e => Store.set('voice', e.target.value);
  $('#rate', v).onchange = e => Store.set('rate', +e.target.value);
  v.onclick = e => { const m = e.target.closest('[data-go]'); if (m) Router.go(m.dataset.go); };
};

// highlight a word (and its forms) inside an example
function hl(text, w) { if (w.includes(' ')) return esc(text).replace(new RegExp('(' + w + ')', 'i'), '<b>$1</b>'); const stem = w.split(' ')[0].replace(/(e|y)$/, '').slice(0, Math.max(4, w.length - 2)); return esc(text).replace(new RegExp('\\b(' + stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[a-z]*)', 'i'), '<b>$1</b>'); }

// ---------- Boot ----------
(async function boot() {
  $('#themeBtn').onclick = () => theme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  $('#logoutBtn').onclick = () => Auth.signOut();
  $$('#nav a').forEach(a => a.onclick = () => Router.go(a.dataset.r));
  window.addEventListener('hashchange', () => Router.go(location.hash.slice(1)));
  let mode = 'in';
  $('#aMode').innerHTML = CLOUD ? '☁️ Облачная синхронизация включена: войди тем же логином на любом устройстве — вся история откроется.' : '💾 Локальный режим: данные хранятся в этом браузере. Облако подключается в js/config.js.';
  $('#authSeg').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; $$('#authSeg button').forEach(x => x.classList.toggle('on', x === b)); $('#aBtn').textContent = mode === 'in' ? 'Войти' : 'Создать аккаунт'; $('#aPass').autocomplete = mode === 'in' ? 'current-password' : 'new-password'; $('#aErr').textContent = ''; };
  $('#authForm').onsubmit = async e => {
    e.preventDefault(); $('#aErr').textContent = ''; $('#aBtn').disabled = true;
    try { await Auth.signIn($('#aLogin').value, $('#aPass').value, mode === 'up'); enter(); }
    catch (err) { $('#aErr').textContent = err.message || 'Ошибка входа'; }
    $('#aBtn').disabled = false;
  };
  let ok = false; try { ok = await Auth.init(); } catch (e) { console.warn(e); }
  ok ? enter() : $('#auth').classList.remove('hidden');
  function enter() { $('#auth').classList.add('hidden'); $('#app').classList.remove('hidden'); $('#who').textContent = '👤 ' + Store.name; Router.go(location.hash.slice(1) || 'home', true); }
})();
