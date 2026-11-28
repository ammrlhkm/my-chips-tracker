"""Recording stand-in for supabase-py; shares the JSON store with fake_supabase.js."""
import json, os, re, uuid

STORE = os.environ["REPLAY_STORE"]
Client = object


def _load():
    return json.load(open(STORE)) if os.path.exists(STORE) else {"semiconductor_facilities": []}


def _save(db):
    json.dump(db, open(STORE, "w"), indent=1)


def _like(v, pat):
    rx = "^" + re.escape(pat).replace("%", ".*") + "$"
    return re.match(rx, str(v or ""), re.I) is not None


class _Res:
    def __init__(self, data):
        self.data = data
        self.count = len(data) if isinstance(data, list) else (1 if data else 0)


class _Query:
    def __init__(self, table):
        self.table, self.filters, self.op, self.payload = table, [], "select", None

    def select(self, *a, **k): return self
    def eq(self, c, v): self.filters.append(lambda r: r.get(c) == v); return self
    def neq(self, c, v): self.filters.append(lambda r: r.get(c) != v); return self
    def ilike(self, c, p): self.filters.append(lambda r: _like(r.get(c), p)); return self
    def order(self, *a, **k): return self
    def limit(self, *a, **k): return self
    def single(self): self.single_ = True; return self
    def delete(self): self.op = "delete"; return self
    def update(self, obj): self.op, self.payload = "update", obj; return self
    def upsert(self, rows, **k): self.op, self.payload = "upsert", rows; return self
    insert = upsert

    def execute(self):
        db = _load()
        rows = db.setdefault(self.table, [])
        m = lambda r: all(f(r) for f in self.filters)
        data = None
        if self.op == "select":
            data = [r for r in rows if m(r)]
        elif self.op == "delete":
            data = [r for r in rows if m(r)]
            db[self.table] = [r for r in rows if not m(r)]
        elif self.op == "update":
            data = [r for r in rows if m(r)]
            for r in data:
                r.update(self.payload)
        elif self.op == "upsert":
            for r in (self.payload if isinstance(self.payload, list) else [self.payload]):
                key = r.get("slug") or r.get("source_url")
                hit = next((x for x in rows if key and (x.get("slug") or x.get("source_url")) == key), None)
                if hit: hit.update(r)
                else: rows.append({"id": str(uuid.uuid4()), **r})
            data = self.payload
        if self.op != "select":
            _save(db)
        if getattr(self, "single_", False):
            data = data[0] if data else None
        return _Res(data)


class _Rpc:
    def __init__(self, name, p): self.name, self.p = name, p

    def execute(self):
        if self.name != "agent_upsert_facility":
            raise RuntimeError(f"unknown rpc {self.name}")
        p, db = self.p, _load()
        rows = db["semiconductor_facilities"]
        row = {
            "name": p["p_name"], "slug": p["p_slug"], "parent_company": p.get("p_parent_company"),
            "ownership_type": p.get("p_ownership_type", "LOCAL_MNC"), "segment": p.get("p_segment", "OSAT_ATP"),
            "address": p.get("p_address", ""), "state": p.get("p_state", ""), "industrial_zone": p.get("p_industrial_zone"),
            "location": {"type": "Point", "coordinates": [float(p.get("p_longitude", 0)), float(p.get("p_latitude", 0))]},
            "description": p.get("p_description"), "website_url": p.get("p_website_url"),
            "year_established": p.get("p_year_established"), "estimated_workforce": p.get("p_estimated_workforce"),
            "capabilities": p.get("p_capabilities", []), "is_nss_champion": bool(p.get("p_is_nss_champion")),
        }
        old = next((r for r in rows if r["slug"] == row["slug"]), None)
        if old is None:
            rows.append({"id": str(uuid.uuid4()), **row})
        else:
            for k in ("parent_company", "industrial_zone", "description", "website_url", "year_established", "estimated_workforce"):
                if row[k] is None: row[k] = old.get(k)
            old.update(row)
        _save(db)
        return _Res(row["slug"])


class _Client:
    def table(self, t): return _Query(t)
    from_ = table
    def rpc(self, name, p): return _Rpc(name, p)


def create_client(*a, **k):
    return _Client()
