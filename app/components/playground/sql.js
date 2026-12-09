// A small, dependency-free SQL engine for the playground. It supports the PostgreSQL-style
// subset used in the examples: SELECT [DISTINCT], JOIN ... ON, WHERE, GROUP BY, HAVING,
// ORDER BY, LIMIT/OFFSET, aggregates (COUNT/SUM/AVG/MIN/MAX with FILTER), ROUND, UPPER/LOWER/LENGTH.

const KEYWORDS = new Set(["select", "distinct", "from", "where", "group", "by", "having", "order", "limit", "offset", "as", "and", "or", "not", "in", "like", "ilike", "is", "null", "join", "inner", "left", "on", "asc", "desc", "filter", "true", "false", "between"]);

function tokenize(sql) {
  const tokens = [];
  const re = /\s+|--[^\n]*|('(?:[^']|'')*')|(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)?)|(<=|>=|<>|!=|[=<>+\-*/%(),;])/gy;
  let m;
  let pos = 0;
  while (pos < sql.length) {
    re.lastIndex = pos;
    m = re.exec(sql);
    if (!m) throw new Error(`Unexpected character "${sql[pos]}" at position ${pos + 1}`);
    pos = re.lastIndex;
    if (m[1]) tokens.push({ t: "str", v: m[1].slice(1, -1).replace(/''/g, "'") });
    else if (m[2]) tokens.push({ t: "num", v: Number(m[2]) });
    else if (m[3]) tokens.push({ t: "id", v: m[3], k: m[3].toLowerCase() });
    else if (m[4]) tokens.push({ t: "op", v: m[4] });
  }
  return tokens;
}

function parse(sql) {
  const toks = tokenize(sql);
  let i = 0;
  const peek = () => toks[i];
  const kw = (word) => peek() && peek().t === "id" && peek().k === word;
  const op = (o) => peek() && peek().t === "op" && peek().v === o;
  const eatKw = (word) => (kw(word) ? (i++, true) : false);
  const eatOp = (o) => (op(o) ? (i++, true) : false);
  const expectKw = (word) => { if (!eatKw(word)) throw new Error(`Expected ${word.toUpperCase()}${peek() ? ` near "${peek().v}"` : " at end of query"}`); };
  const expectOp = (o) => { if (!eatOp(o)) throw new Error(`Expected "${o}"${peek() ? ` near "${peek().v}"` : " at end of query"}`); };

  function parseExpr() { return parseOr(); }
  function parseOr() { let left = parseAnd(); while (eatKw("or")) left = { type: "bin", op: "or", left, right: parseAnd() }; return left; }
  function parseAnd() { let left = parseNot(); while (eatKw("and")) left = { type: "bin", op: "and", left, right: parseNot() }; return left; }
  function parseNot() { if (eatKw("not")) return { type: "not", arg: parseNot() }; return parseCompare(); }
  function parseCompare() {
    let left = parseAdd();
    for (;;) {
      const t = peek();
      if (t && t.t === "op" && ["=", "<>", "!=", "<", ">", "<=", ">="].includes(t.v)) { i++; left = { type: "bin", op: t.v, left, right: parseAdd() }; continue; }
      let negate = false;
      const save = i;
      if (kw("not")) { i++; negate = true; }
      if (kw("like") || kw("ilike")) { const ci = peek().k === "ilike"; i++; left = { type: "like", ci, negate, left, right: parseAdd() }; continue; }
      if (eatKw("in")) {
        expectOp("(");
        const list = [parseExpr()];
        while (eatOp(",")) list.push(parseExpr());
        expectOp(")");
        left = { type: "in", negate, left, list };
        continue;
      }
      if (eatKw("between")) { const lo = parseAdd(); expectKw("and"); const hi = parseAdd(); left = { type: "between", negate, left, lo, hi }; continue; }
      if (negate) i = save;
      if (kw("is")) { i++; const neg = eatKw("not"); expectKw("null"); left = { type: "isnull", negate: neg, arg: left }; continue; }
      return left;
    }
  }
  function parseAdd() { let left = parseMul(); while (op("+") || op("-")) { const o = toks[i++].v; left = { type: "bin", op: o, left, right: parseMul() }; } return left; }
  function parseMul() { let left = parseUnary(); while (op("*") || op("/") || op("%")) { const o = toks[i++].v; left = { type: "bin", op: o, left, right: parseUnary() }; } return left; }
  function parseUnary() { if (eatOp("-")) return { type: "neg", arg: parseUnary() }; return parsePrimary(); }
  function parsePrimary() {
    const t = peek();
    if (!t) throw new Error("Unexpected end of query");
    if (t.t === "num") { i++; return { type: "lit", v: t.v }; }
    if (t.t === "str") { i++; return { type: "lit", v: t.v }; }
    if (eatOp("(")) { const e = parseExpr(); expectOp(")"); return e; }
    if (t.t === "id") {
      if (t.k === "null") { i++; return { type: "lit", v: null }; }
      if (t.k === "true" || t.k === "false") { i++; return { type: "lit", v: t.k === "true" }; }
      const next = toks[i + 1];
      if (next && next.t === "op" && next.v === "(") {
        i += 2;
        const name = t.k;
        if (["count", "sum", "avg", "min", "max"].includes(name)) {
          let distinct = false;
          let arg = null;
          if (eatKw("distinct")) distinct = true;
          if (op("*")) { i++; } else arg = parseExpr();
          expectOp(")");
          let filter = null;
          if (eatKw("filter")) { expectOp("("); expectKw("where"); filter = parseExpr(); expectOp(")"); }
          return { type: "agg", name, distinct, arg, filter };
        }
        const args = [];
        if (!op(")")) { args.push(parseExpr()); while (eatOp(",")) args.push(parseExpr()); }
        expectOp(")");
        if (!["round", "upper", "lower", "length", "coalesce", "abs"].includes(name)) throw new Error(`Function ${name}() is not supported in this playground`);
        return { type: "func", name, args };
      }
      if (KEYWORDS.has(t.k) && !t.v.includes(".")) throw new Error(`Unexpected keyword ${t.v.toUpperCase()}`);
      i++;
      return { type: "col", name: t.v };
    }
    throw new Error(`Unexpected "${t.v}"`);
  }

  expectKw("select");
  const distinct = eatKw("distinct");
  const select = [];
  do {
    if (op("*")) { i++; select.push({ star: true }); continue; }
    const expr = parseExpr();
    let alias = null;
    if (eatKw("as")) alias = toks[i++].v;
    else if (peek() && peek().t === "id" && !KEYWORDS.has(peek().k)) alias = toks[i++].v;
    select.push({ expr, alias });
  } while (eatOp(","));

  expectKw("from");
  const tableRef = () => {
    const name = toks[i++]?.v;
    if (!name) throw new Error("Expected a table name after FROM");
    let alias = name;
    if (eatKw("as")) alias = toks[i++].v;
    else if (peek() && peek().t === "id" && !KEYWORDS.has(peek().k)) alias = toks[i++].v;
    return { name, alias };
  };
  const from = tableRef();
  const joins = [];
  for (;;) {
    let left = false;
    if (kw("left")) { i++; left = true; }
    else if (kw("inner")) i++;
    if (!eatKw("join")) break;
    const ref = tableRef();
    expectKw("on");
    joins.push({ ...ref, left, on: parseExpr() });
  }
  const where = eatKw("where") ? parseExpr() : null;
  let groupBy = null;
  if (eatKw("group")) { expectKw("by"); groupBy = [parseExpr()]; while (eatOp(",")) groupBy.push(parseExpr()); }
  const having = eatKw("having") ? parseExpr() : null;
  let orderBy = null;
  if (eatKw("order")) {
    expectKw("by");
    orderBy = [];
    do {
      const expr = parseExpr();
      let dir = 1;
      if (eatKw("desc")) dir = -1; else eatKw("asc");
      orderBy.push({ expr, dir });
    } while (eatOp(","));
  }
  let limit = null;
  let offset = 0;
  if (eatKw("limit")) { const n = toks[i++]; if (!n || n.t !== "num") throw new Error("LIMIT needs a number"); limit = n.v; }
  if (eatKw("offset")) { const n = toks[i++]; if (!n || n.t !== "num") throw new Error("OFFSET needs a number"); offset = n.v; }
  eatOp(";");
  if (i < toks.length) throw new Error(`Unexpected "${toks[i].v}" - this playground supports a single SELECT statement`);
  return { distinct, select, from, joins, where, groupBy, having, orderBy, limit, offset };
}

const hasAgg = (node) => {
  if (!node || typeof node !== "object") return false;
  if (node.type === "agg") return true;
  return Object.values(node).some((v) => (Array.isArray(v) ? v.some(hasAgg) : hasAgg(v)));
};

function resolve(row, name) {
  if (name.includes(".")) {
    const [alias, col] = name.split(".");
    if (!(alias in row)) throw new Error(`Unknown table alias "${alias}"`);
    const rec = row[alias];
    if (rec === null) return null;
    if (!(col in rec)) throw new Error(`Column ${name} does not exist`);
    return rec[col];
  }
  const hits = Object.keys(row).filter((a) => row[a] && name in row[a]);
  const known = Object.keys(row).some((a) => row[a] === null || name in row[a]);
  if (hits.length > 1) throw new Error(`Column "${name}" is ambiguous - qualify it with a table alias`);
  if (!hits.length) {
    if (known) return null;
    throw new Error(`Column "${name}" does not exist`);
  }
  return row[hits[0]][name];
}

const truthy = (v) => v === true;
const like = (value, pattern, ci) => {
  if (value === null || pattern === null) return null;
  let s = String(value), p = String(pattern);
  if (ci) { s = s.toLowerCase(); p = p.toLowerCase(); }
  const re = new RegExp("^" + p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$", "s");
  return re.test(s);
};

function evalExpr(node, row, group) {
  switch (node.type) {
    case "lit": return node.v;
    case "col": return resolve(row, node.name);
    case "neg": return -evalExpr(node.arg, row, group);
    case "not": { const v = evalExpr(node.arg, row, group); return v === null ? null : !v; }
    case "bin": {
      if (node.op === "and") { const l = evalExpr(node.left, row, group); if (l === false) return false; const r = evalExpr(node.right, row, group); if (r === false) return false; return l === null || r === null ? null : true; }
      if (node.op === "or") { const l = evalExpr(node.left, row, group); if (l === true) return true; const r = evalExpr(node.right, row, group); if (r === true) return true; return l === null || r === null ? null : false; }
      const l = evalExpr(node.left, row, group);
      const r = evalExpr(node.right, row, group);
      if (l === null || r === null) return null;
      switch (node.op) {
        case "=": return l === r;
        case "<>": case "!=": return l !== r;
        case "<": return l < r;
        case ">": return l > r;
        case "<=": return l <= r;
        case ">=": return l >= r;
        case "+": return l + r;
        case "-": return l - r;
        case "*": return l * r;
        case "/": if (r === 0) throw new Error("division by zero"); return l / r;
        case "%": return l % r;
        default: throw new Error(`Unsupported operator ${node.op}`);
      }
    }
    case "like": { const v = like(evalExpr(node.left, row, group), evalExpr(node.right, row, group), node.ci); return v === null ? null : node.negate ? !v : v; }
    case "in": { const v = evalExpr(node.left, row, group); if (v === null) return null; const hit = node.list.some((e) => evalExpr(e, row, group) === v); return node.negate ? !hit : hit; }
    case "between": { const v = evalExpr(node.left, row, group); const lo = evalExpr(node.lo, row, group); const hi = evalExpr(node.hi, row, group); if ([v, lo, hi].includes(null)) return null; const hit = v >= lo && v <= hi; return node.negate ? !hit : hit; }
    case "isnull": { const v = evalExpr(node.arg, row, group) === null; return node.negate ? !v : v; }
    case "func": {
      const a = node.args.map((x) => evalExpr(x, row, group));
      switch (node.name) {
        case "round": { if (a[0] === null) return null; const f = 10 ** (a[1] ?? 0); return Math.round(a[0] * f) / f; }
        case "upper": return a[0] === null ? null : String(a[0]).toUpperCase();
        case "lower": return a[0] === null ? null : String(a[0]).toLowerCase();
        case "length": return a[0] === null ? null : String(a[0]).length;
        case "abs": return a[0] === null ? null : Math.abs(a[0]);
        case "coalesce": return a.find((v) => v !== null && v !== undefined) ?? null;
        default: throw new Error(`Unsupported function ${node.name}`);
      }
    }
    case "agg": {
      if (!group) throw new Error("Aggregate functions are not allowed here");
      let rows = group;
      if (node.filter) rows = rows.filter((r) => truthy(evalExpr(node.filter, r, null)));
      if (node.name === "count" && !node.arg) return rows.length;
      let values = rows.map((r) => evalExpr(node.arg, r, null)).filter((v) => v !== null);
      if (node.distinct) values = [...new Set(values)];
      if (node.name === "count") return values.length;
      if (!values.length) return null;
      if (node.name === "sum") return values.reduce((s, v) => s + v, 0);
      if (node.name === "avg") return values.reduce((s, v) => s + v, 0) / values.length;
      if (node.name === "min") return values.reduce((m, v) => (v < m ? v : m));
      return values.reduce((m, v) => (v > m ? v : m));
    }
    default: throw new Error(`Unsupported expression ${node.type}`);
  }
}

function nameOf(item) {
  if (item.alias) return item.alias;
  const e = item.expr;
  if (e.type === "col") return e.name.split(".").pop();
  if (e.type === "agg") return e.name;
  if (e.type === "func") return e.name;
  return "?column?";
}

export function runSql(sql, tables) {
  const q = parse(sql);
  const base = tables[q.from.name];
  if (!base) throw new Error(`relation "${q.from.name}" does not exist`);
  let rows = base.map((r) => ({ [q.from.alias]: r }));
  for (const j of q.joins) {
    const right = tables[j.name];
    if (!right) throw new Error(`relation "${j.name}" does not exist`);
    const next = [];
    for (const row of rows) {
      let matched = false;
      for (const r of right) {
        const merged = { ...row, [j.alias]: r };
        if (truthy(evalExpr(j.on, merged, null))) { next.push(merged); matched = true; }
      }
      if (!matched && j.left) next.push({ ...row, [j.alias]: null });
    }
    rows = next;
  }
  if (q.where) rows = rows.filter((r) => truthy(evalExpr(q.where, r, null)));

  const aggregate = q.groupBy || q.select.some((s) => s.expr && hasAgg(s.expr)) || hasAgg(q.having) || (q.orderBy || []).some((o) => hasAgg(o.expr));
  let units;
  if (aggregate) {
    const map = new Map();
    for (const r of rows) {
      const key = q.groupBy ? JSON.stringify(q.groupBy.map((g) => evalExpr(g, r, null))) : "all";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(r);
    }
    if (!q.groupBy && !map.size) map.set("all", []);
    units = [...map.values()].map((g) => ({ row: g[0] || {}, group: g }));
    if (q.having) units = units.filter((u) => truthy(evalExpr(q.having, u.row, u.group)));
  } else {
    units = rows.map((r) => ({ row: r, group: null }));
  }

  const columns = [];
  for (const item of q.select) {
    if (item.star) {
      if (aggregate) throw new Error("SELECT * cannot be combined with GROUP BY or aggregates");
      for (const alias of [q.from.alias, ...q.joins.map((j) => j.alias)]) {
        const sample = tables[alias === q.from.alias ? q.from.name : q.joins.find((j) => j.alias === alias).name][0] || {};
        Object.keys(sample).forEach((c) => columns.push({ name: c, star: [alias, c] }));
      }
    } else columns.push({ name: nameOf(item), item });
  }
  let out = units.map((u) => ({
    u,
    values: columns.map((c) => (c.star ? resolve(u.row, `${c.star[0]}.${c.star[1]}`) : evalExpr(c.item.expr, u.row, u.group))),
  }));

  if (q.distinct) {
    const seen = new Set();
    out = out.filter((o) => { const k = JSON.stringify(o.values); if (seen.has(k)) return false; seen.add(k); return true; });
  }
  if (q.orderBy) {
    const keyOf = (o, spec) => {
      const e = spec.expr;
      if (e.type === "lit" && typeof e.v === "number") return o.values[e.v - 1];
      if (e.type === "col" && !e.name.includes(".")) {
        const idx = columns.findIndex((c) => c.name === e.name && (c.item?.alias === e.name || c.star || c.item?.expr?.type === "col"));
        const aliasIdx = columns.findIndex((c) => c.item?.alias === e.name);
        if (aliasIdx >= 0) return o.values[aliasIdx];
        if (idx >= 0 && !q.joins.length) return o.values[idx];
      }
      return evalExpr(e, o.u.row, o.u.group);
    };
    out.sort((a, b) => {
      for (const spec of q.orderBy) {
        const x = keyOf(a, spec), y = keyOf(b, spec);
        if (x === y) continue;
        if (x === null) return 1;
        if (y === null) return -1;
        return (x < y ? -1 : 1) * spec.dir;
      }
      return 0;
    });
  }
  out = out.slice(q.offset, q.limit === null ? undefined : q.offset + q.limit);
  return { columns: columns.map((c) => c.name), rows: out.map((o) => o.values) };
}
