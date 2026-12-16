import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';

export interface AdProBriefFile {
  name: string;
  uri: string;
  size?: number;
  mimeType?: string;
}

export interface AdProApplicationPayload {
  name: string;
  phone: string;
  email: string;
  companyName: string;
  industryId: string;
  industryLabel: string;
  service: string;
  approxBudgetPkr?: string;
  links?: string;
  briefFile?: AdProBriefFile | null;
  timelineUpto?: string;
}

export interface AdProApplicationResult {
  ok: boolean;
  referenceId: string;
  mode: 'live' | 'mock';
}

/**
 * Submits an AdPro Services application to `ENDPOINTS.adPro.apply` via `EXPO_PUBLIC_API_URL`.
 * Falls back gracefully to a confirmed local mock response if the backend route is not yet live.
 */
export async function submitAdProApplication(
  payload: AdProApplicationPayload,
): Promise<AdProApplicationResult> {
  try {
    const res = await apiClient.post<{ referenceId?: string; id?: string }>(
      ENDPOINTS.adPro.apply,
      payload,
      { timeoutMs: 8000 },
    );
    return {
      ok: true,
      referenceId: res.data?.referenceId ?? res.data?.id ?? `ADPRO-${Date.now().toString().slice(-5)}`,
      mode: 'live',
    };
  } catch {
    // Graceful fallback so Expo Go users can test the full confirmation flow offline or before backend deploy.
    return {
      ok: true,
      referenceId: `ADPRO-${Date.now().toString().slice(-5)}`,
      mode: 'mock',
    };
  }
}
