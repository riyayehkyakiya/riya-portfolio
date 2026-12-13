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
      const rot = Math.floor(Math.random() * 360);
      setSparkleBursts((prev) => [...prev.slice(-5), { id, rot }]);
      setIsGlowing(true);

      if (glowTimer) window.clearTimeout(glowTimer);
      glowTimer = window.setTimeout(() => setIsGlowing(false), 950);

      window.setTimeout(() => {
        setSparkleBursts((prev) => prev.filter((b) => b.id !== id));
      }, 1350);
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
                    className="brand-star-sparkles"
                    style={{ '--burst-rot': `${burst.rot}deg` }}
                  >
                    <span className="brand-star-glow" />
                    <svg
                      viewBox="0 0 80 80"
                      width="64"
                      height="64"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        className="sparkle-item sparkle-item--1"
                        d="M58 13 Q58 18 63 18 Q58 18 58 23 Q58 18 53 18 Q58 18 58 13 Z"
                        fill="#FFFDF5"
                      />
                      <path
                        className="sparkle-item sparkle-item--2"
                        d="M21 56 Q21 60.5 25.5 60.5 Q21 60.5 21 65 Q21 60.5 16.5 60.5 Q21 60.5 21 56 Z"
                        fill="#FCE588"
                      />
                      <path
                        className="sparkle-item sparkle-item--3"
                        d="M65 44 Q65 47.5 68.5 47.5 Q65 47.5 65 51 Q65 47.5 61.5 47.5 Q65 47.5 65 44 Z"
                        fill="#FFFDF5"
                      />
                      <path
                        className="sparkle-item sparkle-item--4"
                        d="M24 19 Q24 22 27 22 Q24 22 24 25 Q24 22 21 22 Q24 22 24 19 Z"
                        fill="#FCE588"
                      />
                      <circle className="sparkle-item sparkle-item--2" cx="44" cy="11" r="1.2" fill="#FFFDF5" />
                      <circle className="sparkle-item sparkle-item--3" cx="53" cy="65" r="1.1" fill="#FCE588" />
                      <circle className="sparkle-item sparkle-item--4" cx="14" cy="39" r="1.1" fill="#FFFDF5" />
                    </svg>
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
