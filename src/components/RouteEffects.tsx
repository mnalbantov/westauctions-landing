import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useCopy } from '../copy';
import { trackPage } from '../lib/analytics';
import { useLanguageStore } from '../store';

// Runs on every page change: statistics, tab title, page language and scroll position.
export function RouteEffects() {
  const { pathname, hash } = useLocation();
  const { language } = useLanguageStore();
  const c = useCopy();

  useEffect(() => trackPage(pathname), [pathname]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${c.titles[pathname] || c.notFound.title} | AutoHub Pro`;
  }, [pathname, language, c]);

  useEffect(() => {
    if (/^#[\w-]+$/.test(hash)) {
      // The page may still be loading its code.
      const timer = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 100);
      return () => clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}
