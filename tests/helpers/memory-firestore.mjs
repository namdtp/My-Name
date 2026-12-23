import { FieldValue, Timestamp } from "firebase-admin/firestore";

function cloneVal(v) {
  if (v === null || v === undefined || typeof v !== "object") return v;
  if (v instanceof Timestamp) return Timestamp.fromMillis(v.toMillis());
  if (Array.isArray(v)) return v.map(cloneVal);
  const out = {};
  for (const [k, val] of Object.entries(v)) out[k] = cloneVal(val);
  return out;
}

function toComparable(v) {
  if (v && typeof v.toMillis === "function") return v.toMillis();
  return v;
}

function isIncrement(v) {
  return Boolean(v && typeof v === "object" && v.constructor?.name === "NumericIncrementTransform");
}

function isDeleteField(v) {
  return Boolean(v && typeof v === "object" && v.constructor?.name === "DeleteTransform");
}

function applyTransforms(base, patch, merge) {
  const target = merge && base ? cloneVal(base) : {};
  for (const [k, v] of Object.entries(patch)) {
    if (isDeleteField(v) || v === FieldValue.delete()) {
      delete target[k];
    } else if (isIncrement(v)) {
      const operand = v.operand ?? 0;
      const cur = typeof target[k] === "number" ? target[k] : 0;
      target[k] = cur + operand;
    } else {
      target[k] = cloneVal(v);
    }
  }
  return target;
}

/**
 * Minimal Firestore-compatible in-memory store for fast unit tests
 * when running `npm test` without Java/Emulator.
 * Supports serialized `runTransaction`, `.create()`, `.set({ merge })`, `.update()`,
 * `.delete()`, `.where('==' | '<=').orderBy().limit()`, and `.batch()`.
 */
export function createMemoryFirestore() {
  const collections = new Map();
  let txQueue = Promise.resolve();

  function getCol(name) {
    if (!collections.has(name)) collections.set(name, new Map());
    return collections.get(name);
  }

  function makeDocRef(colName, id) {
    return {
      _col: colName,
      id,
      path: `${colName}/${id}`,
      async get() {
        const data = getCol(colName).get(id);
        return {
          id,
          ref: this,
          exists: data !== undefined,
          data: () => (data !== undefined ? cloneVal(data) : undefined)
        };
      },
      async create(data) {
        const col = getCol(colName);
        if (col.has(id)) {
          const err = new Error(`ALREADY_EXISTS: ${colName}/${id}`);
          err.code = 6;
          throw err;
        }
        col.set(id, applyTransforms(null, data, false));
      },
      async set(data, opts = {}) {
        const col = getCol(colName);
        col.set(id, applyTransforms(col.get(id), data, Boolean(opts.merge)));
      },
      async update(data) {
        const col = getCol(colName);
        if (!col.has(id)) {
          const err = new Error(`NOT_FOUND: ${colName}/${id}`);
          err.code = 5;
          throw err;
        }
        col.set(id, applyTransforms(col.get(id), data, true));
      },
      async delete() {
        getCol(colName).delete(id);
      }
    };
  }

  function makeQuery(colName, filters = [], lim = Infinity, order = null) {
    return {
      where(field, op, value) {
        return makeQuery(colName, [...filters, { field, op, value }], lim, order);
      },
      limit(n) {
        return makeQuery(colName, filters, n, order);
      },
      orderBy(field, dir = "asc") {
        return makeQuery(colName, filters, lim, { field, sign: dir === "desc" ? -1 : 1 });
      },
      async get() {
        const col = getCol(colName);
        const docs = [];
        for (const [id, data] of col.entries()) {
          let match = true;
          for (const f of filters) {
            const left = toComparable(data[f.field]);
            const right = toComparable(f.value);
            if (f.op === "==" && left !== right) match = false;
            else if (f.op === "<=" && !(left <= right)) match = false;
            else if (f.op === "<" && !(left < right)) match = false;
            else if (f.op === ">=" && !(left >= right)) match = false;
            if (!match) break;
          }
          if (match) {
            docs.push({
              id,
              ref: makeDocRef(colName, id),
              exists: true,
              data: () => cloneVal(data)
            });
            if (!order && docs.length >= lim) break;
          }
        }
        if (order) {
          const key = (doc) => toComparable(doc.data()[order.field]);
          docs.sort((a, b) => order.sign * (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
          docs.splice(lim);
        }
        return {
          empty: docs.length === 0,
          size: docs.length,
          docs
        };
      }
    };
  }

  return {
    collection(name) {
      return {
        doc: (id) => makeDocRef(name, id),
        where: (field, op, value) => makeQuery(name, [{ field, op, value }]),
        limit: (n) => makeQuery(name, [], n),
        orderBy: (field, dir) => makeQuery(name).orderBy(field, dir),
        get: () => makeQuery(name).get()
      };
    },
    batch() {
      const ops = [];
      return {
        set(ref, data, opts) { ops.push(() => ref.set(data, opts)); },
        update(ref, data) { ops.push(() => ref.update(data)); },
        delete(ref) { ops.push(() => ref.delete()); },
        async commit() {
          for (const op of ops) await op();
        }
      };
    },
    async runTransaction(fn) {
      // Serialize transactions so concurrent tab race tests behave accurately
      let release;
      const prev = txQueue;
      txQueue = new Promise((r) => { release = r; });
      await prev;
      try {
        const writes = [];
        const tx = {
          get: (ref) => ref.get(),
          set: (ref, data, opts) => { writes.push(() => ref.set(data, opts)); },
          update: (ref, data) => { writes.push(() => ref.update(data)); },
          delete: (ref) => { writes.push(() => ref.delete()); }
        };
        const res = await fn(tx);
        for (const w of writes) await w();
        return res;
      } finally {
        release();
      }
    },
    _dump(colName) {
      const out = {};
      for (const [k, v] of getCol(colName).entries()) out[k] = cloneVal(v);
      return out;
    }
  };
}
