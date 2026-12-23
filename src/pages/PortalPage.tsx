import { FormEvent, ReactNode, useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Book, Car, Check, Copy, ExternalLink, Eye, EyeOff, Gauge, KeyRound, LogOut } from 'lucide-react';
import { EnquiryButton } from '../components/EnquiryButton';
import { useCopy } from '../copy';
import { visitorIds } from '../lib/analytics';
import { openPortal, Portal, PortalError, PortalSection } from '../lib/portal';
import { session } from '../lib/storage';
import { useLanguageStore } from '../store';

// Customers enter the API key we gave them and get their catalogue, documentation and limits.
// The key is kept for this browser tab only. A link /portal#key=<key> signs in directly.
const KEY = 'ah-portal-key';

export function PortalPage() {
  const c = useCopy().portal;
  const { hash } = useLocation();
  const navigate = useNavigate();
  const [key, setKey] = useState('');
  const [portal, setPortal] = useState<Portal | null>(null);
  const [error, setError] = useState<PortalError | null>(null);
  const [loading, setLoading] = useState(false);

  const signIn = useCallback(async (value: string, refresh = false) => {
    setLoading(true);
    setError(null);
    const result = await openPortal(value, refresh);
    setLoading(false);
    if ('portal' in result) {
      session.set(KEY, value);
      setKey(value);
      setPortal(result.portal);
    } else {
      if (result.error === 'invalid') session.set(KEY, null);
      setPortal(null);
      setError(result.error);
    }
  }, []);

  useEffect(() => {
    const fromLink = new URLSearchParams(hash.replace(/^#/, '')).get('key');
    if (fromLink) {
      // Take the key out of the address bar and the browser history.
      navigate('/portal', { replace: true });
      setKey(fromLink);
      void signIn(fromLink);
      return;
    }
    const saved = session.get(KEY);
    if (saved && !hash) {
      setKey(saved);
      void signIn(saved, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- signing in must not run again after the key is taken out of the address
  }, [hash.includes('key=')]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (key.trim()) void signIn(key.trim());
  };

  const signOut = () => {
    session.set(KEY, null);
    setKey('');
    setPortal(null);
  };

  if (portal) return <PortalHome portal={portal} apiKey={key} onSignOut={signOut} />;

  return (
    <div className="bg-gray-50 px-4 py-20 sm:py-28">
      <div className="mx-auto max-w-lg">
        <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">{c.title}</h1>
        <p className="mt-3 text-lg text-gray-600">{c.subtitle}</p>
        <form onSubmit={submit} className="mt-8 rounded-2xl bg-white p-6 shadow-lg">
          <label htmlFor="portal-key" className="block text-sm font-medium text-gray-700">
            {c.keyLabel}
          </label>
          <input
            id="portal-key"
            type="text"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            required
            aria-describedby="portal-key-hint"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-3 font-mono text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
          <p id="portal-key-hint" className="mt-2 text-sm text-gray-500">
            {c.keyHint}
          </p>
          {error && (
            <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800">
              {c.errors[error]}
            </p>
          )}
          <button type="submit" disabled={loading} className="btn-primary mt-5 w-full py-3 disabled:opacity-60">
            {loading ? c.opening : c.open}
          </button>
        </form>
        <p className="mt-6 text-gray-600">
          {c.noKey}{' '}
          <EnquiryButton className="font-semibold text-primary-700 underline-offset-4 hover:underline">{c.askKey}</EnquiryButton>
        </p>
      </div>
    </div>
  );
}

function PortalHome({ portal, apiKey, onSignOut }: { portal: Portal; apiKey: string; onSignOut: () => void }) {
  const c = useCopy().portal;
  const { language } = useLanguageStore();
  const [shown, setShown] = useState(false);
  const { catalogue, docs, requests, lookups } = portal;

  const markets = new Map<string, PortalSection[]>();
  for (const section of portal.sections) {
    const market = section.market || '';
    markets.set(market, [...(markets.get(market) || []), section]);
  }
  // Our own team's visits are left out of the catalogue's statistics too.
  const openUrl = (url: string) => (visitorIds().staff ? `${url}?wa_staff=1` : url);

  return (
    <div className="bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{portal.customer}</h1>
            <p className="mt-1 text-gray-600">
              {c.plan[portal.plan]}
              {portal.expiresAt &&
                `, ${c.validUntil.toLowerCase()} ${new Date(portal.expiresAt).toLocaleDateString(language === 'bg' ? 'bg-BG' : 'en-GB', { dateStyle: 'long' })}`}
            </p>
          </div>
          <button type="button" onClick={onSignOut} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200">
            <LogOut className="h-4 w-4" /> {c.signOut}
          </button>
        </div>

        <section className="mt-8 rounded-2xl bg-primary-900 p-6 text-white sm:p-10">
          <h2 className="flex items-center gap-3 text-2xl font-bold">
            <Car className="h-7 w-7 text-primary-300" /> {c.catalogue}
          </h2>
          {catalogue ? (
            <>
              <p className="mt-3 max-w-2xl text-primary-100">{c.catalogueText}</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={openUrl(catalogue.url)}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-primary-900 hover:bg-primary-50"
                >
                  {c.openCatalogue} <ExternalLink className="h-4 w-4" />
                </a>
                <CopyButton
                  text={catalogue.url}
                  label={c.copyLink}
                  track="Copy catalogue link"
                  className="border border-primary-300 px-6 py-3 text-white hover:bg-primary-800"
                />
              </div>
              <p className="mt-5 text-sm text-primary-100">
                {catalogue.limit === null ? c.viewsUnlimited : c.viewsLeft(Math.max(0, catalogue.limit - catalogue.used), catalogue.limit)}
              </p>
            </>
          ) : (
            <p className="mt-3 text-primary-100">{portal.sections.length ? c.noCatalogue : c.noInventory}</p>
          )}
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900">{c.inventory}</h2>
            {portal.sections.length === 0 && <p className="mt-3 text-gray-600">{c.noInventory}</p>}
            {[...markets].map(([market, sections]) => (
              <div key={market} className="mt-5">
                <h3 className="text-sm font-semibold text-gray-500">{market}</h3>
                <ul className="mt-2 divide-y divide-gray-200 rounded-xl bg-white shadow-sm">
                  {sections.map((s) => (
                    <li key={s.key} className="p-4">
                      <p className="font-semibold text-gray-900">{s.label}</p>
                      <p className="mt-0.5 text-sm text-gray-600">{s.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <div className="space-y-6">
            <Panel icon={<KeyRound className="h-5 w-5" />} title={c.yourKey}>
              <p className="break-all rounded-md bg-gray-100 px-3 py-2 font-mono text-sm text-gray-800">
                {shown ? apiKey : `${apiKey.slice(0, 4)}${'•'.repeat(12)}${apiKey.slice(-4)}`}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShown(!shown)}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {shown ? c.hide : c.show}
                </button>
                <CopyButton text={apiKey} label={c.copyKey} track="Copy API key" className="border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50" />
              </div>
              <p className="mt-3 text-sm text-gray-600">{c.yourKeyText}</p>
              {docs && (
                <a href={openUrl(docs.url)} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary-700 hover:underline">
                  <Book className="h-4 w-4" /> {c.docs}
                </a>
              )}
            </Panel>

            <Panel icon={<Gauge className="h-5 w-5" />} title={c.limits}>
              <Usage label={c.requests} used={requests.used ?? 0} limit={requests.limit} note={c.period[requests.period]} />
              <Usage label={c.lookups} used={lookups.used} limit={lookups.limit} />
            </Panel>

            <div>
              <h2 className="font-semibold text-gray-900">{c.more}</h2>
              <p className="mt-1 text-sm text-gray-600">{c.moreText}</p>
              <EnquiryButton className="mt-3 text-sm font-semibold text-primary-700 hover:underline">{c.contact}</EnquiryButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Panel({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
        <span className="text-primary-600">{icon}</span> {title}
      </h2>
      {children}
    </section>
  );
}

function Usage({ label, used, limit, note }: { label: string; used: number; limit: number | null; note?: string }) {
  const c = useCopy().portal;
  return (
    <div className="mt-3 text-sm">
      <div className="flex justify-between gap-3">
        <span className="text-gray-700">{label}</span>
        <span className="font-semibold tabular-nums text-gray-900">
          {limit === null ? c.unlimited : `${used} ${c.of} ${limit}${note ? ` ${note}` : ''}`}
        </span>
      </div>
      {limit !== null && (
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-200">
          <div
            className={`h-full ${used >= limit ? 'bg-red-600' : 'bg-primary-600'}`}
            style={{ width: `${limit > 0 ? Math.min(100, (used / limit) * 100) : 100}%` }}
          />
        </div>
      )}
    </div>
  );
}

function CopyButton({ text, label, track, className }: { text: string; label: string; track: string; className: string }) {
  const c = useCopy().portal;
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The browser blocks the clipboard: let the visitor copy it by hand.
      window.prompt(label, text);
    }
  };
  return (
    <button type="button" data-track={track} onClick={onCopy} className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold ${className}`}>
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} <span aria-live="polite">{copied ? c.copied : label}</span>
    </button>
  );
}
