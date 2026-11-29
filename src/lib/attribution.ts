/**
 * First-touch UTM capture. Reads utm_source / utm_medium / utm_campaign from
 * the landing URL once per browser session, so attribution survives in-app
 * navigation before the visitor signs up. Nothing is stored when no UTM is present.
 */

import { normalizeAttribution, type WaitlistAttribution } from './waitlist-contract';

const STORAGE_KEY = 'asimply_utm';

function fromUrl(): WaitlistAttribution | null {
  const params = new URLSearchParams(window.location.search);
  const utm = normalizeAttribution({
    source: params.get('utm_source') ?? undefined,
    medium: params.get('utm_medium') ?? undefined,
    campaign: params.get('utm_campaign') ?? undefined,
  });
  return utm.source || utm.medium || utm.campaign ? utm : null;
}

export function captureAttribution(): void {
  try {
    const utm = fromUrl();
    if (utm && !sessionStorage.getItem(STORAGE_KEY)) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(utm));
  } catch {
    // Storage can be unavailable (private mode); attribution is optional.
  }
}

export function getAttribution(): WaitlistAttribution | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) return normalizeAttribution(JSON.parse(stored));
  } catch {
    // Fall through to the current URL.
  }
  return fromUrl();
}
