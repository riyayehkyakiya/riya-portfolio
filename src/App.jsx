import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import SmoothScroll from './components/SmoothScroll';
import SiteShell from './components/SiteShell';
import Footer from './components/Footer';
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

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <RouteAnalytics />
      <SmoothScroll>
        <SiteShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/work/:slug" element={<CaseStudyPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
          <Footer />
        </SiteShell>
      </SmoothScroll>
    </BrowserRouter>
  );
}
