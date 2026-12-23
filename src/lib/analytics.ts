// First-party visitor statistics, shown in the admin panel. Records page views, time on page, clicks
// and form steps. It never reads what is typed, and only the path of an address is sent: portal links
// carry the API key after "#".
import { API_BASE } from './config';
import { local, session } from './storage';

const VISITOR_KEY = 'ah-visitor';
const SESSION_KEY = 'ah-session';
const STAFF_KEY = 'ah-staff';
const SESSION_IDLE_MS = 30 * 60 * 1000;
const SEND_EVERY_MS = 10_000;
const MAX_BATCH = 40;

type Step = {
  type: 'start' | 'view' | 'time' | 'click' | 'form';
  path: string;
  label?: string;
  detail?: string;
  ms?: number;
  depth?: number;
  at: number;
};

const randomId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');

let visitorId = '';
let sessionId = '';
let staff = false;
let started = false;
const queue: Step[] = [];
let path = window.location.pathname;
let viewed = '';
let activeMs = 0;
let depth = 0;
let lastTick = 0;
let source: { ref?: string; utm?: Record<string, string> } = {};

function readSource() {
  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  for (const key of ['source', 'medium', 'campaign']) {
    const value = params.get(`utm_${key}`);
    if (value) utm[key] = value;
  }
  let ref: string | undefined;
  try {
    const host = document.referrer ? new URL(document.referrer).host : '';
    if (host && host !== window.location.host) ref = host;
  } catch { /* not an address */ }
  source = { ref, utm };
}

function push(step: Omit<Step, 'at' | 'path'>) {
  if (!started) return;
  // Time on a page belongs to the visit it was spent in, however long ago that started.
  if (step.type !== 'time') touchSession();
  queue.push({ ...step, path, at: Date.now() });
  if (queue.length >= MAX_BATCH) send();
}

// A visit ends after 30 minutes without activity.
function touchSession() {
  const now = Date.now();
  const [id, seen] = (session.get(SESSION_KEY) || '').split('.');
  if (id && now - Number(seen) < SESSION_IDLE_MS) {
    sessionId = id;
  } else if (!sessionId || id) {
    if (queue.length) send();
    sessionId = randomId();
    queue.push({ type: 'start', path, at: now });
  }
  session.set(SESSION_KEY, `${sessionId}.${now}`);
}

function tick() {
  const now = Date.now();
  if (document.visibilityState === 'visible') activeMs += Math.min(now - lastTick, 5000);
  lastTick = now;
}

function measureDepth() {
  const page = document.documentElement;
  const seen = ((window.scrollY + window.innerHeight) / Math.max(1, page.scrollHeight)) * 100;
  depth = Math.max(depth, Math.min(100, Math.round(seen)));
}

function closeTime() {
  tick();
  if (activeMs >= 1000) push({ type: 'time', ms: Math.round(activeMs), depth });
  activeMs = 0;
}

function send() {
  if (!queue.length) return;
  const now = Date.now();
  const events = queue.splice(0, MAX_BATCH).map(({ at, ...step }) => ({ ...step, ago: now - at }));
  const body = JSON.stringify({
    v: visitorId,
    s: sessionId,
    staff,
    screen: `${window.screen.width}x${window.screen.height}`,
    lang: navigator.language,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    ...source,
    events,
  });
  // text/plain needs no CORS preflight, so it also gets out while the page is closing.
  fetch(`${API_BASE}/api/site/t`, {
    method: 'POST',
    body,
    headers: { 'Content-Type': 'text/plain' },
    keepalive: true,
    credentials: 'omit',
  }).catch(() => undefined);
}

function onClick(event: MouseEvent) {
  const el = (event.target as Element | null)?.closest?.('a, button, [role="button"], summary');
  if (!el) return;
  const label = (el.getAttribute('data-track') || el.getAttribute('aria-label') || el.textContent || '')
    .replace(/\s+/g, ' ')
    .trim();
  let detail: string | undefined;
  if (el instanceof HTMLAnchorElement && el.href) {
    // Outside links are reported by host only.
    detail = el.host && el.host !== window.location.host ? el.host : el.protocol.startsWith('http') ? el.pathname : el.protocol;
  }
  push({ type: 'click', label: (label || el.getAttribute('title') || 'icon').slice(0, 80), detail });
}

export function startAnalytics() {
  if (started) return;
  started = true;
  if (new URLSearchParams(window.location.search).get('wa_staff') === '1') local.set(STAFF_KEY, '1');
  staff = local.get(STAFF_KEY) === '1';
  visitorId = local.get(VISITOR_KEY) || randomId();
  local.set(VISITOR_KEY, visitorId);
  readSource();
  touchSession();
  lastTick = Date.now();
  setInterval(tick, 1000);
  setInterval(send, SEND_EVERY_MS);
  document.addEventListener('click', onClick, true);
  window.addEventListener('scroll', measureDepth, { passive: true });
  const leave = () => { closeTime(); send(); };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') leave();
    else lastTick = Date.now();
  });
  window.addEventListener('pagehide', leave);
}

export function trackPage(nextPath: string) {
  if (!started || nextPath === viewed) return;
  closeTime();
  viewed = nextPath;
  path = nextPath;
  depth = 0;
  push({ type: 'view' });
  requestAnimationFrame(measureDepth);
}

export function trackForm(form: string, step: 'opened' | 'started' | 'sent' | 'failed') {
  push({ type: 'form', label: step, detail: form });
}

// Sent with a portal sign-in, so the admin panel can name the visitor.
export const visitorIds = () => ({ v: visitorId, s: sessionId, staff });
