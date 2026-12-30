// ===== 保存とデータ =====
// いつでもまず端末（IndexedDB）に保存し、Claude のアカウントで開いているときは本人だけの領域にも同期する。
// ブラウザ版（index.html の <html data-web>）か、Claude の中で動く版か
const WEB = 'web' in document.documentElement.dataset;
const COLS = ['me', 'tasks', 'days', 'notes', 'ink', 'mocks', 'decks', 'past', 'books', 'pics', 'study'];
const M = {}; COLS.forEach(c => M[c] = new Map());
const TOMB = {}; COLS.forEach(c => TOMB[c] = new Map());
const uid = () => Date.now().toString(36).slice(-6) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 日付（いつも端末の時刻。'2026-12-25' の形）
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ymd(new Date());
const addD = (s, n) => { const d = toD(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffD = (a, b) => Math.round((toD(b) - toD(a)) / 864e5);
const WD = '日月火水木金土';
const md = s => { const d = toD(s); return `${d.getMonth() + 1}/${d.getDate()}`; };
const mdw = s => { const d = toD(s); return `${d.getMonth() + 1}月${d.getDate()}日(${WD[d.getDay()]})`; };
const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && !isNaN(toD(s)) && ymd(toD(s)) === s;
const hm = min => { min = Math.round(min); const h = Math.floor(min / 60), m = min % 60; return h ? (m ? `${h}時間${m}分` : `${h}時間`) : `${m}分`; };

const SUBJ0 = [
  { id: 'ja', name: '国語', c: '#d63d74' }, { id: 'ma', name: '数学', c: '#2576d8' }, { id: 'en', name: '英語', c: '#d07c00' },
  { id: 'sc', name: '理科', c: '#12976b' }, { id: 'so', name: '社会', c: '#8a5bd0' }, { id: 'etc', name: 'その他', c: '#6b7c93' }
];
const PROFILE0 = () => ({ id: 'profile', name: '', grade: 'j3', goal: 120, caps: [180, 120, 120, 120, 120, 120, 180], subjects: clone(SUBJ0), folders: [{ id: 'f1', name: '授業ノート' }, { id: 'f2', name: 'まちがい直し' }], auto: true, sound: true, chain: true, pomo: [25, 5, 15], lastRe: '', done: false });
const PET0 = () => ({ id: 'pet', own: ['glasses', 'w:sky', 'f:cloud'], wear: {}, room: { w: 'w:sky', f: 'f:cloud' }, spent: 0, bag: {}, bo: [], p2: [], tb: [], gd: [], sk: 0 });     // bag：持っているアイテムの数、bo：のぼる速さが2倍の日、p2：ポイントが2倍の日、tb：のぼる速さが3倍の日、wx：今日の空 { d, k }、gd：おまもりで守った日、sk：とびこえた高さ

const Store = {
  demo: false, status: 'local', idb: null, remote: null, synced: {}, subs: [],
  onChange(f) { this.subs.push(f); },
  emit(col) { this.subs.forEach(f => f(col)); },

  async open() {
    try {
      this.idb = await new Promise((ok, ng) => {
        const r = indexedDB.open('study-fuwari', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error);
        setTimeout(() => ng(new Error('timeout')), 4000);
      });
      await new Promise((ok, ng) => {
        // img/ には写真の中身（大きい）が入っているので、起動のときは読まない
        const s = this.idb.transaction('kv').objectStore('kv'), read = (range, next) => { const q = s.openCursor(range); q.onsuccess = () => { const c = q.result; if (!c) return next(); const col = String(c.key).split('/')[0]; if (M[col]) this.load(col, c.value); c.continue(); }; q.onerror = () => ng(q.error); };
        read(IDBKeyRange.upperBound('img/', true), () => read(IDBKeyRange.lowerBound('img0'), ok));
      });
    } catch (e) { this.idb = null; this.status = 'memory'; }
  },
  load(col, doc) { if (doc.del) { TOMB[col].set(doc.id, doc); M[col].delete(doc.id); } else { TOMB[col].delete(doc.id); M[col].set(doc.id, doc); } },
  disk(col, doc) {
    if (this.demo || !this.idb) return;
    try { this.idb.transaction('kv', 'readwrite').objectStore('kv').put(doc, col + '/' + doc.id); } catch (e) { this.idb = null; this.status = 'memory'; }
  },
  put(col, doc, quiet) {
    doc.u = Math.max(Date.now(), (M[col].get(doc.id)?.u || 0) + 1);
    this.load(col, doc); this.disk(col, doc); this.queue(col, doc.id);
    if (!quiet) this.emit(col);
    return doc;
  },
  del(col, id) { const t = { id, del: 1, u: Date.now() }; this.load(col, t); this.disk(col, t); this.queue(col, id); this.emit(col); },

  // ---- Claude アカウントへの同期 ----
  q: new Map(), busy: false,
  queue(col, id) {
    if (this.demo || !this.remote || !this.synced[col]) return;
    this.q.set(col + '/' + id, [col, id]);
    clearTimeout(this.qt); this.qt = setTimeout(() => this.flush(), 700);
  },
  async flush() {
    if (this.busy || !this.remote || this.demo) return;
    this.busy = true;
    while (this.q.size) {
      const [k, [col, id]] = this.q.entries().next().value; this.q.delete(k);
      const doc = M[col].get(id) || TOMB[col].get(id); if (!doc) continue;
      const { fresh, ...body } = doc;
      try { await this.remote[col].doc(id).set(clone(body)); this.status = 'sync'; }
      catch (e) {
        if (e.code === 'quota_exceeded') { this.status = 'full'; break; }
        if (e.code === 'unavailable' || e.code === 'resource_exhausted') { this.q.set(k, [col, id]); setTimeout(() => this.flush(), 8000 + Math.random() * 4000); break; }
        this.status = 'local'; if (e.code !== 'transform_error') this.remote = null; break;
      }
    }
    this.busy = false;
  },
  async connect() {
    if (!window.claude?.use) return false;
    let db, user, id;
    try { [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); id = db && user && await user.id(); } catch (e) { }
    if (!id) return false;
    this.remote = {}; this.status = 'connecting';
    for (const col of COLS) {
      const ref = this.remote[col] = db.collection(`data/users/${id}/lists/${col}`);
      ref.onSnapshot(s => this.merge(col, s), () => { this.status = 'local'; this.remote = null; this.emit('status'); });
    }
    return true;
  },
  merge(col, snap) {
    if (this.demo) { this.parked = this.parked || {}; this.parked[col] = snap; return; }
    let hit = false; const seen = new Set();
    for (const d of snap.docs) {
      const r = d.data(); if (!r || !r.id) continue; seen.add(r.id);
      const mine = M[col].get(r.id) || TOMB[col].get(r.id);
      if (!mine || mine.fresh || (r.u || 0) > (mine.u || 0)) { const c = clone(r); this.load(col, c); this.disk(col, c); hit = true; }
    }
    if (!snap.metadata.fromCache && !this.synced[col]) {
      this.synced[col] = true; this.status = 'sync';
      const rem = new Map(snap.docs.map(d => [d.id, d.data()]));
      for (const doc of [...M[col].values(), ...TOMB[col].values()]) {
        if (doc.fresh) { delete doc.fresh; this.disk(col, doc); }
        const r = rem.get(doc.id); if (!r ? !doc.del : (doc.u || 0) > (r.u || 0)) this.queue(col, doc.id);
      }
      hit = true;
    }
    if (hit) this.emit(col);
  },
  async wipe() {
    for (const c of COLS) for (const id of [...M[c].keys()]) this.del(c, id);
    await this.flush();
  },
  export() { const o = { app: 'StudyFuwari', v: 1, at: new Date().toISOString() }; COLS.forEach(c => o[c] = c === 'me' ? admBase() : [...M[c].values()]); return o; },
  import(o) {
    if (o?.app !== 'StudyFuwari') throw new Error('このアプリのバックアップではありません');
    let n = 0; COLS.forEach(c => (Array.isArray(o[c]) ? o[c] : []).forEach(d => { if (d && typeof d.id === 'string' && !d.del && d.id !== 'adm') { this.put(c, clone(d), true); n++; } }));
    this.emit('me'); return n;
  }
};

// ---- よく使う読み出し ----
const P = () => M.me.get('profile') || PROFILE0();
const setP = o => Store.put('me', { ...P(), ...o });
const Pet = () => ({ ...PET0(), ...(M.me.get('pet') || {}) });
const setPet = o => Store.put('me', { ...Pet(), ...o });
const targets = () => (M.me.get('targets') || { list: [] }).list || [];
const setTargets = list => Store.put('me', { id: 'targets', list });
const subj = id => P().subjects.find(s => s.id === id) || { id, name: 'その他', c: '#6b7c93' };
const day = d => M.days.get(d) || { id: d, s: [], b: [] };
const daySec = d => day(d).s.reduce((a, x) => a + x.sec, 0);
const dayMin = d => Math.floor(daySec(d) / 60);
const tasks = () => [...M.tasks.values()];
const notes = () => [...M.notes.values()];
const mocks = () => [...M.mocks.values()].sort((a, b) => a.date < b.date ? -1 : 1);
const bonus = (d, key, on) => { const x = clone(day(d)); x.b = (x.b || []).filter(k => k !== key); if (on) x.b.push(key); Store.put('days', x); };
const addLog = (sj, sec, at, k, t) => { const d = ymd(new Date(at)), x = clone(day(d)), al = altitude(); x.s.push({ id: uid(), sj, sec: Math.round(sec), at, k, ...(t ? { t } : {}) }); Store.put('days', x); Arr.pass(al); bondSee(); };

// 管理者モードのあいだだけ、下の数にテスト用の数をまぜる（admin.js）
const adm = () => { const a = M.me.get('adm'); return a?.on ? a : null; };
// 高度とポイントは記録から計算する（どの端末で開いても同じになる）
const totalMin = () => { let s = 0; for (const d of M.days.values()) s += d.s.reduce((a, x) => a + x.sec, 0); return Math.floor(s / 60) + (adm()?.xm || 0); };
const minOn = l => (l || []).reduce((a, d) => a + dayMin(d), 0);                      // えらんだ日の、勉強した時間（分）
const points = () => { const co = adm()?.co; if (co) return co === 'inf' ? 999999 : 0; let b = 0; for (const d of M.days.values()) b += (d.b || []).length; const q = Pet(); return Math.max(0, totalMin() + b * 5 + minOn(q.p2) - q.spent); };
const altitude = () => { const q = Pet(); return (totalMin() + minOn(q.bo) + 2 * minOn(q.tb)) * 10 + (q.sk || 0); };
const isOff = d => !P().caps[toD(d).getDay()];                                     // お休みの曜日（上限が「なし」の日）
const goalOf = (d = today()) => { const p = P(); return toD(d).getDay() % 6 ? p.goal : p.gw || p.goal; };   // その日の目標（gw は土日。決めていなければ同じ）
// 続いた日数。お休みの曜日と、おまもりで守った日は、勉強しなくても切れない（数にも入れない）
const streak = d => { const t = adm()?.st; if (!d && t != null) return t; d ||= today(); const gd = Pet().gd || []; let n = 0, z = 0; if (!daySec(d)) d = addD(d, -1); for (; ; d = addD(d, -1)) if (daySec(d) >= 60) { n++; z = 0; } else if (!(isOff(d) || gd.includes(d)) || ++z > 6) return n; };
const minsBySubj = (from, to) => { const r = {}; for (const d of M.days.values()) if (d.id >= from && d.id <= to) d.s.forEach(x => r[x.sj] = (r[x.sj] || 0) + x.sec / 60); return r; };
