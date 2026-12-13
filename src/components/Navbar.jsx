import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';

export default function Navbar() {
  const { site } = portfolioData;
  const [menuOpen, setMenuOpen] = useState(false);
  const [showResumeNotice, setShowResumeNotice] = useState(false);
  const [catchTick, setCatchTick] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onStarCatch = () => {
      setCatchTick((prev) => prev + 1);
    };

    window.addEventListener('riya-star-catch', onStarCatch);
    return () => window.removeEventListener('riya-star-catch', onStarCatch);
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
                key={`catch-${catchTick}`}
                className={`brand-star-catcher ${catchTick > 0 ? 'is-catching' : ''}`}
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
                {catchTick > 0 && (
                  <span
                    className="brand-star-sparkles"
                    style={{ '--burst-rot': `${(catchTick * 37) % 360}deg` }}
                  >
                    <svg
                      viewBox="0 0 88 88"
                      width="68"
                      height="68"
                      fill="none"
                      aria-hidden="true"
                    >
                      {/* Hand-drawn zine/graffiti burst rays */}
                      <path
                        d="M44 10 C44.5 14, 43.8 17, 44 20"
                        stroke="#C85A3A"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <path
                        d="M72 24 C68 26.5, 65 28.5, 62 30.5"
                        stroke="#C85A3A"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M74 58 C70 56, 67 54.5, 63.5 53"
                        stroke="#C85A3A"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M43 78 C43.5 74, 44 71, 43.5 67.5"
                        stroke="#C85A3A"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                      />
                      <path
                        d="M15 61 C18.5 58.5, 21.5 56.5, 24.5 54.5"
                        stroke="#C85A3A"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M14 27 C18 29, 21.5 30.5, 25 32"
                        stroke="#C85A3A"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                      />

                      {/* 4-point hand-drawn pastel-yellow & terracotta mini sparkles */}
                      <path
                        d="M64 10 L65.8 14.8 L70.5 16.5 L65.8 18.2 L64 23 L62.2 18.2 L57.5 16.5 L62.2 14.8 Z"
                        fill="#FCE588"
                        stroke="#C85A3A"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M21 67 L22.5 71 L26.5 72.5 L22.5 74 L21 78 L19.5 74 L15.5 72.5 L19.5 71 Z"
                        fill="#FCE588"
                        stroke="#C85A3A"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M75 39 L76.2 42 L79 43 L76.2 44 L75 47 L73.8 44 L71 43 L73.8 42 Z"
                        fill="#FCE588"
                        stroke="#C85A3A"
                        strokeWidth="1.3"
                        strokeLinejoin="round"
                      />

                      {/* Playful zine confetti dots */}
                      <circle cx="23" cy="17" r="2.2" fill="#FCE588" stroke="#C85A3A" strokeWidth="1.2" />
                      <circle cx="66" cy="70" r="2" fill="#C85A3A" />
                      <circle cx="11" cy="44" r="1.8" fill="#C85A3A" />
                    </svg>
                  </span>
                )}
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
