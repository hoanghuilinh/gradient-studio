import { useCallback, useEffect, useRef, useState } from 'react';

const LIMIT = 100;
/** Changes closer together than this (a drag, a slider) count as one step. */
const GROUP_MS = 400;

/**
 * Undo and redo for a value held in React state. It watches the value, so every
 * way of changing it is covered without touching the setters.
 */
export function useHistory<T>(value: T, set: (v: T) => void) {
  const past = useRef<T[]>([]);
  const future = useRef<T[]>([]);
  const prev = useRef(value);
  const skip = useRef(false);
  const lastChange = useRef(0);
  const [, bump] = useState(0);

  useEffect(() => {
    if (Object.is(value, prev.current)) return;
    if (skip.current) {
      skip.current = false;
    } else {
      const now = performance.now();
      if (now - lastChange.current > GROUP_MS) {
        past.current.push(prev.current);
        if (past.current.length > LIMIT) past.current.shift();
      }
      future.current = [];
      lastChange.current = now;
      bump((n) => n + 1);
    }
    prev.current = value;
  }, [value]);

  const move = useCallback((from: React.MutableRefObject<T[]>, to: React.MutableRefObject<T[]>) => {
    const v = from.current.pop();
    if (v === undefined) return false;
    to.current.push(prev.current);
    skip.current = true;
    lastChange.current = 0;
    set(v);
    bump((n) => n + 1);
    return true;
  }, [set]);

  const undo = useCallback(() => move(past, future), [move]);
  const redo = useCallback(() => move(future, past), [move]);

  return { undo, redo, canUndo: past.current.length > 0, canRedo: future.current.length > 0 };
}
