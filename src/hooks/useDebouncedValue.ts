import { useEffect, useState } from 'react';

/**
 * Debounce : ne propage la valeur qu'après `delayMs` sans changement.
 * Le `return` du useEffect annule le timer à chaque frappe (sinon une recherche serait
 * lancée par lettre) et au démontage de l'écran (sinon fuite mémoire).
 */
export function useDebouncedValue<T>(value: T, delayMs = 400): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}
