// Minimal D1-shaped interface used by shop logic. Runtime-neutral (no Workers types) so the same code
// is tested against node:sqlite and runs against Cloudflare D1.

export interface DbResultMeta {
  changes: number;
}

export interface DbStatement {
  bind(...values: unknown[]): DbStatement;
  all<T = unknown>(): Promise<{ results: T[] }>;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<{ meta: DbResultMeta }>;
}

export interface ShopDb {
  prepare(sql: string): DbStatement;
  /** Executes all statements atomically (one transaction) and returns one result per statement. */
  batch(statements: DbStatement[]): Promise<{ meta: DbResultMeta }[]>;
}
