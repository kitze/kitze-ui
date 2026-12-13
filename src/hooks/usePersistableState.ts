import { useState, useEffect, useRef } from "react";

export function usePersistableState<T>(
  key: string,
  initialValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const storageKey = `persisted_state_${key}`;

  // Always start with initialValue so SSR and initial client hydration match.
  const [state, setState] = useState<T>(initialValue);
  const loadedKeyRef = useRef<string | null>(null);
  const initialValueRef = useRef(initialValue);
  initialValueRef.current = initialValue;

  // Load persisted value on mount and whenever storageKey changes.
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    loadedKeyRef.current = null;
    try {
      const item = window.localStorage.getItem(storageKey);
      if (item !== null) {
        setState(JSON.parse(item));
      } else {
        setState(initialValueRef.current);
      }
    } catch (error) {
      console.warn(`Error reading localStorage key "${storageKey}":`, error);
      setState(initialValueRef.current);
    }
    loadedKeyRef.current = storageKey;
  }, [storageKey]);

  // Write only after the active storageKey has finished loading so key changes
  // never overwrite the new key with stale state from the previous key.
  useEffect(() => {
    if (typeof window === "undefined" || loadedKeyRef.current !== storageKey) {
      return;
    }
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
      console.warn(`Error setting localStorage key "${storageKey}":`, error);
    }
  }, [storageKey, state]);

  return [state, setState];
}
