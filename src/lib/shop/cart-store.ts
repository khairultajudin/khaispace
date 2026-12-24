import { CART_STORAGE_KEY, parseStoredCart } from "./cart";
import type { CartLine } from "./types";

const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedLines: CartLine[] = EMPTY;

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function emit() {
  for (const l of listeners) l();
}

export function subscribeCart(onChange: () => void): () => void {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY || e.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns the same array until the stored text changes, as useSyncExternalStore requires. */
export function getCartSnapshot(): CartLine[] {
  const raw = storage()?.getItem(CART_STORAGE_KEY) ?? null;
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedLines = parseStoredCart(raw);
  }
  return cachedLines;
}

export function getServerCartSnapshot(): CartLine[] {
  return EMPTY;
}

export function writeCart(lines: CartLine[]) {
  try {
    storage()?.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  } catch {
    /* storage blocked: nothing is persisted */
  }
  cachedRaw = undefined;
  emit();
}
