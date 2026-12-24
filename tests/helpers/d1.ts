import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

import type { DbStatement, ShopDb } from "../../functions/_lib/db.ts";

const read = (f: string) => readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");

/** D1-shaped wrapper over node:sqlite so the real SQL, CHECKs and transactions run in tests. */
export function wrapD1(db: DatabaseSync): ShopDb {
  const stmt = (sql: string, values: unknown[]): DbStatement => ({
    bind: (...v) => stmt(sql, v),
    all: async <T>() => ({ results: db.prepare(sql).all(...(values as never[])) as T[] }),
    first: async <T>() => ((db.prepare(sql).get(...(values as never[])) as T | undefined) ?? null),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...(values as never[])).changes) } }),
  });
  return {
    prepare: (sql) => stmt(sql, []),
    batch: async (statements) => {
      db.exec("BEGIN");
      try {
        const out = [];
        for (const s of statements) out.push(await s.run());
        db.exec("COMMIT");
        return out;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  };
}

export function seededSqlite(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(read("migrations/0001_shop_schema.sql"));
  db.exec(read("migrations/0002_shop_fasa1.sql"));
  db.exec(read("seeds/catalog.sql"));
  return db;
}
