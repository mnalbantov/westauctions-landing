import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { RouteEffects } from './components/RouteEffects';
import { HomePage } from './pages/HomePage';
import { ApiPage } from './pages/ApiPage';
import { CustomWebsite } from './pages/CustomWebsite';
import { AuctionExtension } from './pages/AuctionExtension';
import { AboutCompany } from './pages/AboutCompany';
import { PortalPage } from './pages/PortalPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Swagger UI is larger than the rest of the site: load it only on its own page.
const ApiDocsPage = lazy(() => import('./pages/ApiDocsPage').then((m) => ({ default: m.ApiDocsPage })));

function App() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <RouteEffects />
      <Header />
      <main className="flex-grow mt-16">
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/api" element={<ApiPage />} />
            <Route path="/custom-website" element={<CustomWebsite />} />
            <Route path="/auction-extension" element={<AuctionExtension />} />
            <Route path="/about" element={<AboutCompany />} />
            <Route path="/api-docs" element={<ApiDocsPage />} />
            <Route path="/portal" element={<PortalPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default App;
