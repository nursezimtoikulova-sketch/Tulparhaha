// ===== Core: helpers, storage + cloud sync, auth, speech, router =====
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const today = () => new Date().toISOString().slice(0, 10);
const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }

const CFG = window.SCHOLAR_CONFIG || {};
const CLOUD = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);

// ---------- Store: every key keeps {v, t}; merge across devices = newest wins per key ----------
const Store = {
  uid: null, data: {}, sb: null, timer: null,
  lk() { return 'scholar.data.' + this.uid; },
  loadLocal() { try { this.data = JSON.parse(localStorage.getItem(this.lk()) || '{}'); } catch (e) { this.data = {}; } },
  saveLocal() { try { localStorage.setItem(this.lk(), JSON.stringify(this.data)); } catch (e) {} },
  get(k, d) { const e = this.data[k]; return e ? e.v : d; },
  set(k, v) { this.data[k] = { v, t: Date.now() }; this.saveLocal(); this.schedule(); },
  merge(remote) {
    let changed = false;
    for (const k in remote || {}) { const r = remote[k], l = this.data[k]; if (!l || r.t > l.t) { this.data[k] = r; changed = true; } }
    if (changed) this.saveLocal(); return changed;
  },
  schedule() { if (!this.sb) return; clearTimeout(this.timer); syncBadge('…сохраняю', ''); this.timer = setTimeout(() => this.push(), 1200); },
  async pull() {
    if (!this.sb) return false;
    const { data, error } = await this.sb.from('progress').select('data').eq('user_id', this.uid).maybeSingle();
    if (error) { syncBadge('● ошибка синхронизации', 'err'); console.warn(error); return false; }
    const ch = data ? this.merge(data.data) : false; return ch;
  },
  async push() {
    if (!this.sb) return;
    // merge newest remote first, so two devices never overwrite each other
    await this.pull();
    const { error } = await this.sb.from('progress').upsert({ user_id: this.uid, data: this.data, updated_at: new Date().toISOString() });
    if (error) { syncBadge('● ошибка синхронизации', 'err'); console.warn(error); } else syncBadge('● синхронизировано', 'ok');
  }
};
function syncBadge(text, cls) { const b = $('#syncBadge'); if (b) { b.textContent = text; b.className = 'sync ' + cls; } }

// Daily activity → streak & dashboard
function track(kind, n = 1) {
  const days = Store.get('days', {}), d = days[today()] || {};
  d[kind] = (d[kind] || 0) + n; days[today()] = d; Store.set('days', days);
}
function streak() {
  const days = Store.get('days', {}); let s = 0; const dt = new Date();
  if (!days[today()]) dt.setDate(dt.getDate() - 1);
  while (days[dt.toISOString().slice(0, 10)]) { s++; dt.setDate(dt.getDate() - 1); }
  return s;
}

// ---------- Auth ----------
const Auth = {
  async hash(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); },
  email(login) { login = login.trim().toLowerCase(); return login.includes('@') ? login : login.replace(/[^a-z0-9._-]/g, '') + '@scholar-hub.app'; },
  async loadSdk() {
    if (window.supabase) return;
    await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  },
  async init() {
    if (CLOUD) {
      await this.loadSdk();
      Store.sb = supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true } });
      const { data } = await Store.sb.auth.getSession();
      if (data.session) return this.start(data.session.user.id, data.session.user.email.replace('@scholar-hub.app', ''));
      return false;
    }
    const s = localStorage.getItem('scholar.session'); if (s) return this.start(s, s);
    return false;
  },
  async signIn(login, pass, isNew) {
    if (CLOUD) {
      const fn = isNew ? 'signUp' : 'signInWithPassword';
      const { data, error } = await Store.sb.auth[fn]({ email: this.email(login), password: pass });
      if (error) throw new Error(/Invalid login/i.test(error.message) ? 'Неверный логин или пароль' : /registered/i.test(error.message) ? 'Такой логин уже есть — нажми «Вход»' : error.message);
      if (!data.session) throw new Error('Аккаунт создан, но нужно подтверждение email. Выключи «Confirm email» в Supabase (см. README).');
      return this.start(data.user.id, login.trim());
    }
    const acc = JSON.parse(localStorage.getItem('scholar.accounts') || '{}'), key = login.trim().toLowerCase();
    if (isNew) { if (acc[key]) throw new Error('Такой логин уже есть — нажми «Вход»'); const salt = Math.random().toString(36).slice(2); acc[key] = { salt, h: await this.hash(salt + pass) }; localStorage.setItem('scholar.accounts', JSON.stringify(acc)); }
    else if (!acc[key] || acc[key].h !== await this.hash(acc[key].salt + pass)) throw new Error('Неверный логин или пароль');
    localStorage.setItem('scholar.session', key);
    return this.start(key, key);
  },
  async start(uid, name) {
    Store.uid = uid; Store.loadLocal(); Store.name = name;
    if (Store.sb) { syncBadge('…загружаю', ''); await Store.pull(); await Store.push(); }
    else syncBadge('● локальный режим', 'local');
    return true;
  },
  async signOut() { if (Store.sb) await Store.sb.auth.signOut(); localStorage.removeItem('scholar.session'); location.hash = ''; location.reload(); }
};
// pull changes made on another device when you come back to this tab
window.addEventListener('focus', async () => { if (Store.sb && Store.uid && await Store.pull()) Router.go(Router.cur, true); });

// ---------- Speech (English) ----------
const Speech = {
  voices: [],
  load() { this.voices = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang)); },
  pick() {
    const want = Store.get('accent', 'en-GB'), saved = Store.get('voice', '');
    const V = this.voices, ex = V.filter(v => v.lang.replace('_', '-') === want);
    return V.find(v => v.name === saved) || ex.find(v => /natural|online|neural/i.test(v.name)) || ex.find(v => /google/i.test(v.name)) || ex[0] || V.find(v => /natural|online/i.test(v.name)) || V[0] || null;
  },
  say(text, opts = {}) {
    if (!('speechSynthesis' in window)) return toast('Браузер не поддерживает озвучку');
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text), v = this.pick();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.rate = opts.rate || Store.get('rate', 0.95);
    if (opts.onboundary) u.onboundary = opts.onboundary;
    if (opts.onend) u.onend = opts.onend;
    speechSynthesis.speak(u); return u;
  },
  stop() { speechSynthesis.cancel(); }
};
if ('speechSynthesis' in window) { Speech.load(); speechSynthesis.onvoiceschanged = () => Speech.load(); }
const spk = text => `<button class="spk" title="Послушать" onclick='Speech.say(${esc(JSON.stringify(text))})'>🔊</button>`;

// ---------- Router ----------
const Modules = {};
const Router = {
  cur: 'home',
  go(r, force) {
    r = Modules[r] ? r : 'home';
    if (r === this.cur && !force && $('#view').childElementCount) return;
    this.cur = r; Speech.stop();
    $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === r));
    const v = $('#view'); v.innerHTML = ''; v.className = 'fade'; void v.offsetWidth;
    Modules[r](v); window.scrollTo(0, 0);
    if (location.hash !== '#' + r) history.replaceState(null, '', '#' + r);
  }
};

// Small tab helper: tabs(host, [[id,label]], key, onPick)
function tabs(host, items, key, onPick) {
  const cur = Store.get('tab.' + key, items[0][0]);
  host.innerHTML = items.map(i => `<button class="chip" data-t="${i[0]}">${i[1]}</button>`).join('');
  const sel = id => { $$('button', host).forEach(b => b.classList.toggle('on', b.dataset.t === id)); Store.set('tab.' + key, id); onPick(id); };
  host.onclick = e => { const b = e.target.closest('button'); if (b) sel(b.dataset.t); };
  sel(items.some(i => i[0] === cur) ? cur : items[0][0]);
}
