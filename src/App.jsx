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

function RouteAnalytics() {
  const location = useLocation();

  useEffect(() => {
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
      <RouteAnalytics />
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

