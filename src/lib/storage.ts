/**
 * Typed localStorage utility with SSR safety.
 * All mock services use this for data persistence.
 */

function isClient(): boolean {
  return typeof window !== "undefined";
}

/**
 * Get a typed item from localStorage.
 * Returns null if the key doesn't exist, parsing fails, or running on server.
 */
export function getItem<T>(key: string): T | null {
  if (!isClient()) return null;

  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Set a typed item in localStorage.
 * No-op on server.
 */
export function setItem<T>(key: string, value: T): void {
  if (!isClient()) return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silently fail if storage is full or unavailable
  }
}

/**
 * Remove an item from localStorage.
 * No-op on server.
 */
export function removeItem(key: string): void {
  if (!isClient()) return;

  try {
    localStorage.removeItem(key);
  } catch {
    // Silently fail
  }
}
