/**
 * Lets any page open the global Search tab without prop-drilling: the app shell (`index.tsx`)
 * registers the handler, pages call `openGlobalSearch()`.
 */
let handler: (() => void) | null = null;

export const setOpenSearchHandler = (fn: (() => void) | null) => {
  handler = fn;
};

export const openGlobalSearch = () => {
  handler?.();
};
