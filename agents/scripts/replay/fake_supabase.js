// Recording stand-in for @supabase/supabase-js used to replay historical seed
// scripts into a local JSON store (REPLAY_STORE). Loaded via `node -r`.
const fs = require('fs');
const Module = require('module');
const crypto = require('crypto');
const STORE = process.env.REPLAY_STORE;

const load = () => (fs.existsSync(STORE) ? JSON.parse(fs.readFileSync(STORE, 'utf8')) : { semiconductor_facilities: [] });
const save = (db) => fs.writeFileSync(STORE, JSON.stringify(db, null, 1));
const like = (v, pat) => new RegExp('^' + pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*') + '$', 'i').test(String(v ?? ''));

function upsertFacility(db, p) {
  const rows = db.semiconductor_facilities;
  const row = {
    name: p.p_name, slug: p.p_slug, parent_company: p.p_parent_company ?? null,
    ownership_type: p.p_ownership_type ?? 'LOCAL_MNC', segment: p.p_segment ?? 'OSAT_ATP',
    address: p.p_address ?? '', state: p.p_state ?? '', industrial_zone: p.p_industrial_zone ?? null,
    location: { type: 'Point', coordinates: [Number(p.p_longitude ?? 0), Number(p.p_latitude ?? 0)] },
    description: p.p_description ?? null, website_url: p.p_website_url ?? null,
    year_established: p.p_year_established ?? null, estimated_workforce: p.p_estimated_workforce ?? null,
    capabilities: p.p_capabilities ?? [], is_nss_champion: !!p.p_is_nss_champion,
  };
  const i = rows.findIndex((r) => r.slug === row.slug);
  if (i < 0) { rows.push({ id: crypto.randomUUID(), ...row }); return rows[rows.length - 1].id; }
  const old = rows[i];
  for (const k of ['parent_company', 'industrial_zone', 'description', 'website_url', 'year_established', 'estimated_workforce']) row[k] = row[k] ?? old[k];
  rows[i] = { ...old, ...row };
  return old.id;
}

class Query {
  constructor(table) { this.table = table; this.filters = []; this.op = 'select'; }
  select() { if (this.op === 'select') this.op = 'select'; this.returning = true; return this; }
  eq(c, v) { this.filters.push((r) => r[c] == v); return this; }
  neq(c, v) { this.filters.push((r) => r[c] != v); return this; }
  ilike(c, p) { this.filters.push((r) => like(r[c], p)); return this; }
  or(expr) {
    const parts = expr.split(',').map((s) => s.split('.'));
    this.filters.push((r) => parts.some(([c, op, ...v]) => (op === 'ilike' || op === 'like') ? like(r[c], v.join('.')) : op === 'eq' ? r[c] == v.join('.') : false));
    return this;
  }
  single() { this.isSingle = true; return this; }
  order() { return this; } limit() { return this; }
  delete() { this.op = 'delete'; return this; }
  update(obj) { this.op = 'update'; this.payload = obj; return this; }
  upsert(rows) { this.op = 'upsert'; this.payload = rows; return this; }
  insert(rows) { this.op = 'upsert'; this.payload = rows; return this; }
  run() {
    const db = load();
    db[this.table] = db[this.table] || [];
    const rows = db[this.table];
    const match = (r) => this.filters.every((f) => f(r));
    let data = null;
    if (this.op === 'select') data = rows.filter(match);
    if (this.op === 'delete') { data = rows.filter(match); db[this.table] = rows.filter((r) => !match(r)); }
    if (this.op === 'update') { data = rows.filter(match); data.forEach((r) => Object.assign(r, this.payload)); }
    if (this.op === 'upsert') {
      for (const r of [].concat(this.payload)) {
        const key = r.slug ?? r.source_url;
        const i = key ? rows.findIndex((x) => (x.slug ?? x.source_url) === key) : -1;
        if (i >= 0) Object.assign(rows[i], r); else rows.push({ id: crypto.randomUUID(), ...r });
      }
      data = [].concat(this.payload);
    }
    if (this.op !== 'select') save(db);
    if (this.isSingle) data = data?.[0] ?? null;
    return { data, error: null, count: Array.isArray(data) ? data.length : data ? 1 : 0 };
  }
  then(res, rej) { try { res(this.run()); } catch (e) { rej(e); } }
}

const fake = {
  createClient: () => ({
    from: (t) => new Query(t),
    rpc: async (name, p) => {
      if (name !== 'agent_upsert_facility') return { data: null, error: { message: `unknown rpc ${name}` } };
      const db = load(); const id = upsertFacility(db, p); save(db); return { data: id, error: null };
    },
  }),
};

const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === '@supabase/supabase-js') return fake;
  return origLoad.call(this, req, ...rest);
};
