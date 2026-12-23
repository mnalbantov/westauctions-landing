import { visitorIds } from './analytics';
import { API_BASE } from './config';

export type PortalSection = { key: string; label: string; description: string; market?: string; country?: string };

export type Portal = {
  customer: string;
  plan: 'customer' | 'demo';
  expiresAt: string | null;
  sections: PortalSection[];
  requests: { limit: number | null; used: number | null; period: 'total' | 'day' | 'month' };
  lookups: { limit: number | null; used: number };
  catalogue: { url: string; limit: number | null; used: number } | null;
  docs: { url: string } | null;
};

export type PortalError = 'invalid' | 'busy' | 'offline';

export async function openPortal(key: string, refresh = false): Promise<{ portal: Portal } | { error: PortalError }> {
  try {
    const response = await fetch(`${API_BASE}/api/site/portal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, refresh, ...visitorIds() }),
      credentials: 'omit',
    });
    if (response.ok) return { portal: await response.json() };
    if (response.status === 401) return { error: 'invalid' };
    if (response.status === 429) return { error: 'busy' };
    return { error: 'offline' };
  } catch {
    return { error: 'offline' };
  }
}
