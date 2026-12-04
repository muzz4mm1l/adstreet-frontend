import React, { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';
import * as Haptics from 'expo-haptics';
import { darkTheme, lightTheme } from '@/theme/colors';
import { getThemePreference } from '@/theme/themePreference';

export type ToastVariant =
  | 'default'
  | 'success'
  | 'error'
  | 'warning'
  | 'info'
  | 'action'
  | 'loading'
  | 'custom';

export type ToastPosition = 'top-center' | 'bottom-center';

export interface ToastButton {
  title: string;
  /** Standard React Native handler */
  onPress?: () => void;
  /** Sileo web compatibility alias */
  onClick?: () => void;
  /** Automatically dismiss toast when button is pressed (default: true) */
  dismissOnPress?: boolean;
}

export interface ToastAutopilot {
  /** Delay (ms) after mount before automatically expanding body/actions */
  expand?: number;
  /** Delay (ms) before automatically collapsing back (0 disables auto-collapse) */
  collapse?: number;
}

export interface ToastOptions {
  id?: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  position?: ToastPosition;
  /** Auto-dismiss timeout in ms (use Infinity for persistent/loading/confirm) */
  duration?: number;
  /** Override surface fill hex explicitly (defaults to active light/dark theme surface) */
  fill?: string;
  /** Expand/collapse behavior (`{ expand: 0, collapse: 0 }` opens immediately and stays open) */
  autopilot?: boolean | ToastAutopilot;
  /** Primary action button */
  button?: ToastButton;
  /** Optional secondary cancel button (used by appToast.confirm) */
  cancelButton?: ToastButton;
  /** Custom JSX renderer when using toast.custom(...) */
  render?: (id: string, dismiss: () => void) => React.ReactNode;
  /** Disable haptic trigger for this toast */
  silent?: boolean;
}

export interface ToastRecord extends ToastOptions {
  id: string;
  title: string;
  variant: ToastVariant;
  position: ToastPosition;
  duration: number;
  fill: string;
  createdAt: number;
  /** True while the toast plays its shrink-into-the-bell exit; removed right after. */
  leaving?: boolean;
}

export interface ConfirmToastOptions {
  id?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  cancelLabel?: string;
  variant?: Extract<ToastVariant, 'action' | 'warning' | 'error' | 'info'>;
  fill?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export interface PromiseToastMessages<T> {
  loading: string | { title: string; description?: string };
  success: string | ((data: T) => string | { title: string; description?: string });
  error: string | ((err: unknown) => string | { title: string; description?: string });
  position?: ToastPosition;
  fill?: string;
}

const MAX_STACK = 3;
export const TOAST_LEAVE_MS = 460;
let counter = 0;
let toasts: ToastRecord[] = [];
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const deadlines = new Map<string, number>();
const paused = new Map<string, number>(); // id -> ms left when paused
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

export function isDarkAppearance(): boolean {
  const pref = getThemePreference();
  const scheme = pref === 'system' ? Appearance.getColorScheme() : pref;
  return scheme === 'dark';
}

export function resolveToastFill(override?: string): string {
  if (override) return override;
  return isDarkAppearance() ? darkTheme.surface : lightTheme.surface;
}

function generateId(): string {
  counter += 1;
  return `adstreet-toast-${Date.now().toString(36)}-${counter}`;
}

function triggerVariantHaptic(variant: ToastVariant, silent?: boolean) {
  if (silent) return;
  switch (variant) {
    case 'success':
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      break;
    case 'error':
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      break;
    case 'warning':
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      break;
    case 'info':
    case 'action':
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      break;
    default:
      break;
  }
}

function clearTimer(id: string) {
  const existing = timers.get(id);
  if (existing) {
    clearTimeout(existing);
    timers.delete(id);
  }
  deadlines.delete(id);
  paused.delete(id);
}

function normalizeInput(
  input: string | ToastOptions,
  maybeOptions?: Omit<ToastOptions, 'title'>,
  forcedVariant?: ToastVariant,
): ToastRecord {
  const opts: ToastOptions =
    typeof input === 'string'
      ? { ...(maybeOptions ?? {}), title: input }
      : { ...(maybeOptions ?? {}), ...input };

  const variant = forcedVariant ?? opts.variant ?? 'default';
  const hasExpandableBody = Boolean(opts.description || opts.button || opts.cancelButton);
  const defaultDuration =
    variant === 'loading' ? Infinity : hasExpandableBody ? 4600 : 3200;

  return {
    ...opts,
    id: opts.id ?? generateId(),
    title: opts.title ?? '',
    variant,
    position: opts.position ?? 'top-center',
    duration: opts.duration ?? defaultDuration,
    fill: resolveToastFill(opts.fill),
    createdAt: Date.now(),
  };
}

function upsertToast(record: ToastRecord): string {
  clearTimer(record.id);

  const withoutSame = toasts.filter((t) => t.id !== record.id);
  const next = [record, ...withoutSame].slice(0, MAX_STACK);
  // Clear timers for dropped stack overflow items
  const keptIds = new Set(next.map((t) => t.id));
  toasts.forEach((t) => {
    if (!keptIds.has(t.id)) clearTimer(t.id);
  });

  toasts = next;
  triggerVariantHaptic(record.variant, record.silent);
  emit();

  if (Number.isFinite(record.duration) && record.duration > 0) {
    const timerId = setTimeout(() => {
      dismissToast(record.id);
    }, record.duration);
    timers.set(record.id, timerId);
    deadlines.set(record.id, Date.now() + record.duration);
  }

  return record.id;
}

/** Pauses a toast's auto-dismiss timer (e.g. while the user has it expanded). */
export function pauseToast(id: string): void {
  const end = deadlines.get(id);
  if (end === undefined) return;
  const left = Math.max(0, end - Date.now());
  clearTimer(id);
  paused.set(id, left);
}

/** Continues a paused timer from where it stopped (with a short floor so it never vanishes instantly). */
export function resumeToast(id: string): void {
  const left = paused.get(id);
  if (left === undefined) return;
  paused.delete(id);
  const ms = Math.max(left, 1200);
  timers.set(id, setTimeout(() => dismissToast(id), ms));
  deadlines.set(id, Date.now() + ms);
}

export function dismissToast(id?: string, opts?: { instant?: boolean }): void {
  if (!id) {
    const first = toasts.find((t) => !t.leaving);
    if (first) dismissToast(first.id, opts);
    return;
  }
  clearTimer(id);
  const current = toasts.find((t) => t.id === id);
  if (!current) return;
  if (opts?.instant) {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
    return;
  }
  if (current.leaving) return;
  // Let the card shrink back into the bell first, then drop it.
  toasts = toasts.map((t) => (t.id === id ? { ...t, leaving: true } : t));
  emit();
  setTimeout(() => {
    const still = toasts.filter((t) => t.id !== id);
    if (still.length !== toasts.length) {
      toasts = still;
      emit();
    }
  }, TOAST_LEAVE_MS);
}

export function clearToasts(position?: ToastPosition): void {
  if (!position) {
    timers.forEach((timerId) => clearTimeout(timerId));
    timers.clear();
    if (toasts.length > 0) {
      toasts = [];
      emit();
    }
    return;
  }
  toasts.forEach((t) => {
    if (t.position === position) clearTimer(t.id);
  });
  const next = toasts.filter((t) => t.position !== position);
  if (next.length !== toasts.length) {
    toasts = next;
    emit();
  }
}

export function useToasts(): ToastRecord[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => toasts,
    () => toasts,
  );
}

type ToastArgFn = (
  input: string | ToastOptions,
  options?: Omit<ToastOptions, 'title'>,
) => string;

interface ToastFn extends ToastArgFn {
  success: ToastArgFn;
  error: ToastArgFn;
  warning: ToastArgFn;
  info: ToastArgFn;
  action: ToastArgFn;
  loading: ToastArgFn;
  custom: (
    render: (id: string, dismiss: () => void) => React.ReactNode,
    options?: Omit<ToastOptions, 'render'>,
  ) => string;
  promise: <T>(
    promiseOrFn: Promise<T> | (() => Promise<T>),
    messages: PromiseToastMessages<T>,
  ) => Promise<T>;
  dismiss: (id?: string) => void;
  clear: (position?: ToastPosition) => void;
}

const baseToast: ToastArgFn = (input, options) =>
  upsertToast(normalizeInput(input, options));

export const toast: ToastFn = Object.assign(baseToast, {
  success: (input: string | ToastOptions, options?: Omit<ToastOptions, 'title'>) =>
    upsertToast(normalizeInput(input, options, 'success')),
  error: (input: string | ToastOptions, options?: Omit<ToastOptions, 'title'>) =>
    upsertToast(normalizeInput(input, options, 'error')),
  warning: (input: string | ToastOptions, options?: Omit<ToastOptions, 'title'>) =>
    upsertToast(normalizeInput(input, options, 'warning')),
  info: (input: string | ToastOptions, options?: Omit<ToastOptions, 'title'>) =>
    upsertToast(normalizeInput(input, options, 'info')),
  action: (input: string | ToastOptions, options?: Omit<ToastOptions, 'title'>) =>
    upsertToast(normalizeInput(input, options, 'action')),
  loading: (input: string | ToastOptions, options?: Omit<ToastOptions, 'title'>) =>
    upsertToast(normalizeInput(input, { ...options, duration: options?.duration ?? Infinity }, 'loading')),
  custom: (
    render: (id: string, dismiss: () => void) => React.ReactNode,
    options?: Omit<ToastOptions, 'render'>,
  ) =>
    upsertToast(
      normalizeInput(
        {
          ...(options ?? {}),
          title: options?.title ?? '',
          render,
        },
        undefined,
        'custom',
      ),
    ),
  promise: async <T,>(
    promiseOrFn: Promise<T> | (() => Promise<T>),
    messages: PromiseToastMessages<T>,
  ): Promise<T> => {
    const loadObj =
      typeof messages.loading === 'string' ? { title: messages.loading } : messages.loading;
    const id = upsertToast(
      normalizeInput(
        {
          ...loadObj,
          position: messages.position,
          fill: messages.fill,
          duration: Infinity,
        },
        undefined,
        'loading',
      ),
    );
    try {
      const target = typeof promiseOrFn === 'function' ? promiseOrFn() : promiseOrFn;
      const result = await target;
      const resolved =
        typeof messages.success === 'function' ? messages.success(result) : messages.success;
      const successObj = typeof resolved === 'string' ? { title: resolved } : resolved;
      upsertToast(
        normalizeInput(
          {
            id,
            ...successObj,
            position: messages.position,
            fill: messages.fill,
          },
          undefined,
          'success',
        ),
      );
      return result;
    } catch (err) {
      const resolved =
        typeof messages.error === 'function' ? messages.error(err) : messages.error;
      const errorObj = typeof resolved === 'string' ? { title: resolved } : resolved;
      upsertToast(
        normalizeInput(
          {
            id,
            ...errorObj,
            position: messages.position,
            fill: messages.fill,
          },
          undefined,
          'error',
        ),
      );
      throw err;
    }
  },
  dismiss: dismissToast,
  clear: clearToasts,
});

export const appToast = {
  success: (title: string, description?: string, options?: Omit<ToastOptions, 'title' | 'description'>) =>
    toast.success({ title, description, ...options }),
  error: (title: string, description?: string, options?: Omit<ToastOptions, 'title' | 'description'>) =>
    toast.error({ title, description, ...options }),
  warning: (title: string, description?: string, options?: Omit<ToastOptions, 'title' | 'description'>) =>
    toast.warning({ title, description, ...options }),
  info: (title: string, description?: string, options?: Omit<ToastOptions, 'title' | 'description'>) =>
    toast.info({ title, description, ...options }),
  confirm: ({
    id,
    title,
    description,
    actionLabel = 'Confirm',
    cancelLabel,
    variant = 'action',
    fill,
    onConfirm,
    onCancel,
  }: ConfirmToastOptions) =>
    upsertToast(
      normalizeInput(
        {
          id,
          title,
          description,
          fill,
          duration: Infinity,
          autopilot: { expand: 0, collapse: 0 },
          button: {
            title: actionLabel,
            onPress: onConfirm,
            dismissOnPress: true,
          },
          cancelButton: cancelLabel
            ? {
                title: cancelLabel,
                onPress: onCancel,
                dismissOnPress: true,
              }
            : undefined,
        },
        undefined,
        variant,
      ),
    ),
  promise: toast.promise,
};
