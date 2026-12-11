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

/** Same idea for the AdCoins wallet: the coin pill in any header can open it. */
let walletHandler: (() => void) | null = null;

export const setOpenWalletHandler = (fn: (() => void) | null) => {
  walletHandler = fn;
};

export const openWallet = () => {
  walletHandler?.();
};

/** Notifications tab: the bell in any module's sticky bar can open it. */
let notificationsHandler: (() => void) | null = null;

export const setOpenNotificationsHandler = (fn: (() => void) | null) => {
  notificationsHandler = fn;
};

export const openNotifications = () => {
  notificationsHandler?.();
};
