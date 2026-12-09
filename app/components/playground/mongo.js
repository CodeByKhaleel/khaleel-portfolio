// A small, dependency-free MongoDB shell emulator for the playground.
// Supports db.<collection>.find / findOne / countDocuments / distinct / aggregate with the common operators.
// Queries are parsed as data (relaxed JSON), never evaluated as code.

function relaxedJson(src) {
  let out = "";
  let i = 0;
  const n = src.length;
  while (i < n) {
    const ch = src[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let s = "";
      i++;
      while (i < n && src[i] !== quote) {
        if (src[i] === "\\" && i + 1 < n) { s += src[i] + src[i + 1]; i += 2; continue; }
        s += src[i] === '"' && quote === "'" ? '\\"' : src[i];
        i++;
      }
      if (i >= n) throw new Error("Unterminated string");
      i++;
      out += `"${s}"`;
    } else if (/[A-Za-z_$]/.test(ch)) {
      let id = "";
      while (i < n && /[A-Za-z0-9_$.]/.test(src[i])) id += src[i++];
      let j = i;
      while (j < n && /\s/.test(src[j])) j++;
      if (src[j] === ":") out += `"${id}"`;
      else if (id === "true" || id === "false" || id === "null") out += id;
      else if (id === "undefined") out += "null";
      else throw new Error(`Unexpected identifier "${id}" - use quoted strings for text values`);
    } else out += ch;
    if (ch !== '"' && ch !== "'" && !/[A-Za-z_$]/.test(ch)) i++;
  }
  out = out.replace(/,\s*([}\]])/g, "$1");
  try { return JSON.parse(out); } catch (e) { throw new Error(`Could not read the query document: ${e.message}`); }
}

function splitTopLevel(str) {
  const parts = [];
  let depth = 0, cur = "", quote = null;
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (quote) { cur += c; if (c === "\\") { cur += str[++i] ?? ""; } else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; cur += c; continue; }
    if ("{[(".includes(c)) depth++;
    if ("}])".includes(c)) depth--;
    if (c === "," && depth === 0) { parts.push(cur); cur = ""; continue; }
    cur += c;
  }
  if (cur.trim()) parts.push(cur);
  return parts.map((p) => p.trim()).filter(Boolean);
}

function parseCall(input) {
  const text = input.trim().replace(/;\s*$/, "");
  const head = text.match(/^db\.([A-Za-z_][A-Za-z0-9_]*)\.([A-Za-z]+)\(/);
  if (!head) throw new Error('Start with db.<collection>.find(...) or db.<collection>.aggregate([...])');
  const readParens = (from) => {
    let depth = 0, quote = null;
    for (let i = from; i < text.length; i++) {
      const c = text[i];
      if (quote) { if (c === "\\") i++; else if (c === quote) quote = null; continue; }
      if (c === '"' || c === "'") { quote = c; continue; }
      if (c === "(") depth++;
      if (c === ")") { depth--; if (depth === 0) return i; }
    }
    throw new Error("Unbalanced parentheses");
  };
  const open = head[0].length - 1;
  const close = readParens(open);
  const args = splitTopLevel(text.slice(open + 1, close)).map(relaxedJson);
  const chain = [];
  let pos = close + 1;
  while (pos < text.length) {
    const m = text.slice(pos).match(/^\.([A-Za-z]+)\(/);
    if (!m) throw new Error(`Unexpected text after the query: "${text.slice(pos, pos + 12)}"`);
    const o = pos + m[0].length - 1;
    const c = readParens(o);
    chain.push({ name: m[1], args: splitTopLevel(text.slice(o + 1, c)).map(relaxedJson) });
    pos = c + 1;
  }
  return { collection: head[1], method: head[2], args, chain };
}

const get = (doc, path) => path.split(".").reduce((v, k) => (v === null || v === undefined ? undefined : v[k]), doc);
const isOpObject = (v) => v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).some((k) => k.startsWith("$"));
const cmp = (a, b) => (a === b ? 0 : a < b ? -1 : 1);

function matchField(value, cond) {
  if (!isOpObject(cond)) return Array.isArray(value) ? value.includes(cond) : value === cond;
  return Object.entries(cond).every(([op, arg]) => {
    switch (op) {
      case "$eq": return value === arg;
      case "$ne": return value !== arg;
      case "$gt": return value !== undefined && value > arg;
      case "$gte": return value !== undefined && value >= arg;
      case "$lt": return value !== undefined && value < arg;
      case "$lte": return value !== undefined && value <= arg;
      case "$in": return arg.includes(value);
      case "$nin": return !arg.includes(value);
      case "$exists": return (value !== undefined) === Boolean(arg);
      case "$regex": return value !== undefined && new RegExp(arg, cond.$options || "").test(String(value));
      case "$options": return true;
      case "$not": return !matchField(value, arg);
      default: throw new Error(`Unsupported query operator ${op}`);
    }
  });
}

function matches(doc, filter = {}) {
  return Object.entries(filter).every(([key, cond]) => {
    if (key === "$and") return cond.every((f) => matches(doc, f));
    if (key === "$or") return cond.some((f) => matches(doc, f));
    if (key === "$nor") return !cond.some((f) => matches(doc, f));
    return matchField(get(doc, key), cond);
  });
}

function project(doc, spec) {
  if (!spec || !Object.keys(spec).length) return doc;
  const entries = Object.entries(spec);
  const include = entries.some(([k, v]) => k !== "_id" && v);
  if (!include) { const out = { ...doc }; entries.forEach(([k, v]) => { if (!v) delete out[k]; }); return out; }
  const out = {};
  if (spec._id !== 0 && spec._id !== false && "_id" in doc) out._id = doc._id;
  for (const [k, v] of entries) {
    if (k === "_id") continue;
    if (v === 1 || v === true) { if (get(doc, k) !== undefined) out[k] = get(doc, k); }
    else out[k] = evalExpr(v, doc);
  }
  return out;
}

function evalExpr(expr, doc) {
  if (typeof expr === "string") return expr.startsWith("$") ? get(doc, expr.slice(1)) : expr;
  if (Array.isArray(expr)) return expr.map((e) => evalExpr(e, doc));
  if (expr && typeof expr === "object") {
    const [op, arg] = Object.entries(expr)[0] || [];
    const a = () => (Array.isArray(arg) ? arg : [arg]).map((e) => evalExpr(e, doc));
    switch (op) {
      case "$add": return a().reduce((s, v) => s + v, 0);
      case "$subtract": { const [x, y] = a(); return x - y; }
      case "$multiply": return a().reduce((s, v) => s * v, 1);
      case "$divide": { const [x, y] = a(); return x / y; }
      case "$round": { const [x, p = 0] = a(); return Math.round(x * 10 ** p) / 10 ** p; }
      case "$toUpper": return String(a()[0]).toUpperCase();
      case "$toLower": return String(a()[0]).toLowerCase();
      case "$concat": return a().join("");
      case "$eq": { const [x, y] = a(); return x === y; }
      case "$ne": { const [x, y] = a(); return x !== y; }
      case "$gt": { const [x, y] = a(); return x > y; }
      case "$lt": { const [x, y] = a(); return x < y; }
      case "$gte": { const [x, y] = a(); return x >= y; }
      case "$lte": { const [x, y] = a(); return x <= y; }
      case "$cond": { const [c, t, f] = Array.isArray(arg) ? arg : [arg.if, arg.then, arg.else]; return evalExpr(c, doc) ? evalExpr(t, doc) : evalExpr(f, doc); }
      case "$size": return (a()[0] || []).length;
      default:
        if (op && op.startsWith("$")) throw new Error(`Unsupported expression operator ${op}`);
        return Object.fromEntries(Object.entries(expr).map(([k, v]) => [k, evalExpr(v, doc)]));
    }
  }
  return expr;
}

function sortDocs(docs, spec) {
  const keys = Object.entries(spec);
  return [...docs].sort((a, b) => {
    for (const [k, dir] of keys) {
      const c = cmp(get(a, k), get(b, k));
      if (c) return c * (dir < 0 ? -1 : 1);
    }
    return 0;
  });
}

function group(docs, spec) {
  const { _id, ...accs } = spec;
  const map = new Map();
  for (const d of docs) {
    const id = _id === null ? null : evalExpr(_id, d);
    const key = JSON.stringify(id);
    if (!map.has(key)) map.set(key, { id, docs: [] });
    map.get(key).docs.push(d);
  }
  return [...map.values()].map(({ id, docs: g }) => {
    const out = { _id: id };
    for (const [field, acc] of Object.entries(accs)) {
      const [op, arg] = Object.entries(acc)[0];
      const vals = g.map((d) => evalExpr(arg, d)).filter((v) => v !== undefined && v !== null);
      switch (op) {
        case "$sum": out[field] = typeof arg === "number" ? arg * g.length : vals.reduce((s, v) => s + (typeof v === "number" ? v : 0), 0); break;
        case "$avg": out[field] = vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : null; break;
        case "$min": out[field] = vals.length ? vals.reduce((m, v) => (v < m ? v : m)) : null; break;
        case "$max": out[field] = vals.length ? vals.reduce((m, v) => (v > m ? v : m)) : null; break;
        case "$first": out[field] = vals[0] ?? null; break;
        case "$push": out[field] = vals; break;
        case "$addToSet": out[field] = [...new Set(vals)]; break;
        case "$count": out[field] = g.length; break;
        default: throw new Error(`Unsupported accumulator ${op}`);
      }
    }
    return out;
  });
}

function aggregate(docs, pipeline, collections) {
  if (!Array.isArray(pipeline)) throw new Error("aggregate() needs an array of stages");
  let cur = docs;
  for (const stage of pipeline) {
    const [name, arg] = Object.entries(stage)[0] || [];
    switch (name) {
      case "$match": cur = cur.filter((d) => matches(d, arg)); break;
      case "$group": cur = group(cur, arg); break;
      case "$sort": cur = sortDocs(cur, arg); break;
      case "$limit": cur = cur.slice(0, arg); break;
      case "$skip": cur = cur.slice(arg); break;
      case "$project": cur = cur.map((d) => project(d, arg)); break;
      case "$addFields": cur = cur.map((d) => ({ ...d, ...Object.fromEntries(Object.entries(arg).map(([k, v]) => [k, evalExpr(v, d)])) })); break;
      case "$count": cur = [{ [arg]: cur.length }]; break;
      case "$unwind": {
        const path = (typeof arg === "string" ? arg : arg.path).replace(/^\$/, "");
        cur = cur.flatMap((d) => (Array.isArray(d[path]) ? d[path].map((v) => ({ ...d, [path]: v })) : []));
        break;
      }
      case "$lookup": {
        const from = collections[arg.from];
        if (!from) throw new Error(`Collection "${arg.from}" does not exist`);
        cur = cur.map((d) => ({ ...d, [arg.as]: from.filter((f) => get(f, arg.foreignField) === get(d, arg.localField)) }));
        break;
      }
      default: throw new Error(`Unsupported pipeline stage ${name}`);
    }
  }
  return cur;
}

export function runMongo(input, collections) {
  const call = parseCall(input);
  const docs = collections[call.collection];
  if (!docs) throw new Error(`Collection "${call.collection}" does not exist. Try: ${Object.keys(collections).join(", ")}`);
  let result;
  switch (call.method) {
    case "find": {
      let cur = docs.filter((d) => matches(d, call.args[0]));
      for (const step of call.chain) {
        if (step.name === "sort") cur = sortDocs(cur, step.args[0]);
        else if (step.name === "limit") cur = cur.slice(0, step.args[0]);
        else if (step.name === "skip") cur = cur.slice(step.args[0]);
        else throw new Error(`.${step.name}() is not supported after find()`);
      }
      result = cur.map((d) => project(d, call.args[1]));
      break;
    }
    case "findOne": { const d = docs.find((x) => matches(x, call.args[0])); result = d ? [project(d, call.args[1])] : []; break; }
    case "countDocuments": result = [{ count: docs.filter((d) => matches(d, call.args[0])).length }]; break;
    case "distinct": result = [{ [call.args[0]]: [...new Set(docs.filter((d) => matches(d, call.args[1])).map((d) => get(d, call.args[0])))] }]; break;
    case "aggregate": result = aggregate(docs, call.args[0], collections); break;
    default: throw new Error(`.${call.method}() is not supported. Use find, findOne, countDocuments, distinct or aggregate.`);
  }
  const columns = [];
  result.forEach((r) => Object.keys(r).forEach((k) => { if (!columns.includes(k)) columns.push(k); }));
  return { columns, rows: result.map((r) => columns.map((c) => (r[c] === undefined ? null : r[c]))) };
}
