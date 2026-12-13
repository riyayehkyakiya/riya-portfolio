import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';

export default function Navbar() {
  const { site } = portfolioData;
  const [menuOpen, setMenuOpen] = useState(false);
  const [showResumeNotice, setShowResumeNotice] = useState(false);
  const [sparkleBursts, setSparkleBursts] = useState([]);
  const [isGlowing, setIsGlowing] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let glowTimer = null;
    const onStarCatch = () => {
      const id = Date.now() + Math.random();
      const driftShift = Math.round((Math.random() - 0.5) * 10);
      setSparkleBursts((prev) => [...prev.slice(-4), { id, driftShift }]);
      setIsGlowing(true);

      if (glowTimer) window.clearTimeout(glowTimer);
      glowTimer = window.setTimeout(() => setIsGlowing(false), 700);

      window.setTimeout(() => {
        setSparkleBursts((prev) => prev.filter((b) => b.id !== id));
      }, 1500);
    };

    window.addEventListener('riya-star-catch', onStarCatch);
    return () => {
      window.removeEventListener('riya-star-catch', onStarCatch);
      if (glowTimer) window.clearTimeout(glowTimer);
    };
  }, []);

  const handleSectionClick = (sectionId) => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const target = document.getElementById(sectionId);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      const target = document.getElementById(sectionId);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBrandClick = (e) => {
    setMenuOpen(false);
    if (location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }, 0);
    }
  };

  const handleResumeClick = (e) => {
    setMenuOpen(false);
    if (!site.resumeUrl) {
      e.preventDefault();
      setShowResumeNotice(true);
    }
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand-name" onClick={handleBrandClick}>
            <span>{site.name}</span>
            <span
              id="navbar-brand-star"
              className="brand-star-wrap"
              aria-hidden="true"
            >
              <span
                className={`brand-star-catcher ${isGlowing ? 'is-catching' : ''}`}
              >
                <svg
                  className="brand-star"
                  viewBox="0 0 64 64"
                  width="24"
                  height="24"
                  fill="none"
                >
                  {/* Slightly offset soft pastel-yellow fill (risograph / doodle style) */}
                  <path
                    d="M35.5 7.5 L41.5 24 L59 24.5 L45 35 L50.5 52.5 L35 42 L20 52 L25 35 L12.5 24.5 L29.5 23.5 Z"
                    fill="#FCE588"
                  />
                  {/* Hand-drawn rounded terracotta outline with organic charm */}
                  <path
                    d="M32.5 9.5 C34.8 14.5, 37.2 21.2, 39 25.2 C44.5 25, 51.8 25.2, 56.5 26 C52.2 30.2, 46.8 34.4, 42.8 37.2 C44.6 43.2, 46.4 49.8, 47.4 54.4 C42.8 51.4, 37.2 46.6, 33.4 43.2 C28.6 47.2, 23.8 51.4, 19.6 54.2 C20.8 48.2, 22.8 41.8, 24.4 37.2 C19.8 34.2, 14.2 30.8, 10.2 28.2 C15.8 26.8, 22.5 26.2, 27.6 25.8 C29.2 20.5, 30.8 14.2, 32.5 9.5"
                    stroke="#C85A3A"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {sparkleBursts.map((burst) => (
                  <span
                    key={burst.id}
                    className="brand-star-shimmer-fall"
                    style={{ '--drift-x': `${burst.driftShift}px` }}
                  >
                    {/* Tiny colorless needle-fine sparkles drifting gently downward */}
                    <svg
                      className="shimmer-mote shimmer-mote--1"
                      viewBox="0 0 16 16"
                      width="10"
                      height="10"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 1 L8.8 7.2 L15 8 L8.8 8.8 L8 15 L7.2 8.8 L1 8 L7.2 7.2 Z"
                        fill="#B5AFA6"
                      />
                    </svg>
                    <svg
                      className="shimmer-mote shimmer-mote--2"
                      viewBox="0 0 16 16"
                      width="8"
                      height="8"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 1.5 L8.7 7.3 L14.5 8 L8.7 8.7 L8 14.5 L7.3 8.7 L1.5 8 L7.3 7.3 Z"
                        fill="#A8A29A"
                      />
                    </svg>
                    <svg
                      className="shimmer-mote shimmer-mote--3"
                      viewBox="0 0 16 16"
                      width="7"
                      height="7"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 2 L8.6 7.4 L14 8 L8.6 8.6 L8 14 L7.4 8.6 L2 8 L7.4 7.4 Z"
                        fill="#C4BFB6"
                      />
                    </svg>
                    <span className="shimmer-dot shimmer-dot--1" />
                    <span className="shimmer-dot shimmer-dot--2" />
                    <span className="shimmer-dot shimmer-dot--3" />
                  </span>
                ))}
              </span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            <button
              type="button"
              className="nav-link"
              onClick={() => handleSectionClick('work-section')}
            >
              work
            </button>
            <button
              type="button"
              className="nav-link"
              onClick={() => handleSectionClick('skills-section')}
            >
              skills
            </button>
            <button
              type="button"
              className="nav-link"
              onClick={() => handleSectionClick('about-section')}
            >
              about
            </button>
            <a
              href={site.resumeUrl || '#resume'}
              target={site.resumeUrl ? '_blank' : undefined}
              rel={site.resumeUrl ? 'noopener noreferrer' : undefined}
              className="nav-link nav-link--resume"
              onClick={handleResumeClick}
            >
              resume ↗
            </a>
          </nav>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? 'close ×' : 'menu ≡'}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu">
          <button
            type="button"
            className="nav-link"
            style={{ textAlign: 'left' }}
            onClick={() => handleSectionClick('work-section')}
          >
            work
          </button>
          <button
            type="button"
            className="nav-link"
            style={{ textAlign: 'left' }}
            onClick={() => handleSectionClick('skills-section')}
          >
            skills
          </button>
          <button
            type="button"
            className="nav-link"
            style={{ textAlign: 'left' }}
            onClick={() => handleSectionClick('about-section')}
          >
            about
          </button>
          <a
            href={site.resumeUrl || '#resume'}
            target={site.resumeUrl ? '_blank' : undefined}
            rel={site.resumeUrl ? 'noopener noreferrer' : undefined}
            className="nav-link nav-link--resume"
            style={{ width: 'fit-content' }}
            onClick={handleResumeClick}
          >
            resume ↗
          </a>
        </div>
      )}

      {showResumeNotice && (
        <div className="resume-toast" role="status">
          <div>
            <strong>resume link ready!</strong> drop your PDF into{' '}
            <code>public/resume.pdf</code> and set{' '}
            <code>resumeUrl: '/resume.pdf'</code> in{' '}
            <code>src/data/portfolio.js</code>.
          </div>
          <button type="button" onClick={() => setShowResumeNotice(false)}>
            ok
          </button>
        </div>
      )}
    </>
  );
}
