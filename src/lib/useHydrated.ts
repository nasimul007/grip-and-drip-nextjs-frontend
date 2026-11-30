import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false on the server and during hydration, true once the component is live in the browser.
 * Use it to hold back markup that depends on browser-only state (the cart loaded from
 * localStorage, the signed-in user) so the first client render matches the server HTML.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
