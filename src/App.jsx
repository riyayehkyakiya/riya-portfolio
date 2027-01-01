import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import SmoothScroll from './components/SmoothScroll';
import SiteShell from './components/SiteShell';
import Footer from './components/Footer';
import WorkSection from './components/WorkSection';
import ProcessSection from './components/ProcessSection';
import AboutSection from './components/AboutSection';
import HomePage from './pages/HomePage';
import CaseStudyPage from './pages/CaseStudyPage';
import { trackPageView } from './utils/analytics';
import { DEFAULT_IMAGE, SITE_NAME, resolveRouteSeo } from './seo/routes';

function setMetaTag(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetaTag(attrName, attrValue) {
  const el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (el) el.remove();
}

function syncDocumentSeo(meta) {
  const isPreview = (import.meta.env.BASE_URL || '/') !== '/';
  const robots = isPreview ? 'noindex, nofollow' : meta.robots || 'index, follow';

  document.title = meta.title;
  setMetaTag('name', 'description', meta.description);
  setMetaTag('name', 'robots', robots);

  let canonicalEl = document.head.querySelector('link[rel="canonical"]');
  if (meta.canonical) {
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', meta.canonical);
    setMetaTag('property', 'og:url', meta.canonical);
  } else {
    if (canonicalEl) canonicalEl.remove();
    removeMetaTag('property', 'og:url');
  }

  setMetaTag('property', 'og:type', meta.ogType || 'website');
  setMetaTag('property', 'og:site_name', SITE_NAME);
  setMetaTag('property', 'og:locale', 'en_IN');
  setMetaTag('property', 'og:title', meta.title);
  setMetaTag('property', 'og:description', meta.description);
  setMetaTag('property', 'og:image', meta.ogImage || DEFAULT_IMAGE);
  setMetaTag('name', 'twitter:card', meta.twitterCard || 'summary');
  setMetaTag('name', 'twitter:title', meta.title);
  setMetaTag('name', 'twitter:description', meta.description);
  setMetaTag('name', 'twitter:image', meta.ogImage || DEFAULT_IMAGE);
}

function RouteSync() {
  const location = useLocation();

  useEffect(() => {
    const meta = resolveRouteSeo(location.pathname);
    syncDocumentSeo(meta);
    trackPageView(location.pathname, location.search);
  }, [location.pathname, location.search]);

  return null;
}

function SectionPage({ children, className = '' }) {
  return (
    <div className={className || undefined}>
      <main className="rd-page-main">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <RouteSync />
      <SmoothScroll>
        <SiteShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/work"
              element={
                <SectionPage className="rd-page-work">
                  <WorkSection />
                </SectionPage>
              }
            />
            <Route
              path="/process"
              element={
                <SectionPage>
                  <ProcessSection />
                </SectionPage>
              }
            />
            <Route
              path="/practice"
              element={
                <SectionPage>
                  <ProcessSection />
                </SectionPage>
              }
            />
            <Route
              path="/about"
              element={
                <SectionPage>
                  <AboutSection />
                </SectionPage>
              }
            />
            <Route
              path="/work/:slug"
              element={
                <>
                  <CaseStudyPage />
                  <Footer />
                </>
              }
            />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </SiteShell>
      </SmoothScroll>
    </BrowserRouter>
  );
}

