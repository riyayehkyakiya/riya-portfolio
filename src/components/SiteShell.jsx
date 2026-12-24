import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';
import AmbientPixelCanvas from './AmbientPixelCanvas';
import VikiLink from './VikiLink';

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

const MENU_ITEMS = [
  {
    id: 'top',
    label: 'Home',
    num: '01',
    glyphStyle: { background: '#c85a3a', borderRadius: '50%' },
  },
  {
    id: 'work-section',
    label: 'Work',
    num: '02',
    glyphStyle: { background: '#fce588', borderRadius: '20px 20px 0 0' },
  },
  {
    id: 'practice-section',
    label: 'Practice',
    num: '03',
    glyphStyle: { background: '#e8e1d5' },
  },
  {
    id: 'about-section',
    label: 'About',
    num: '04',
    glyphStyle: { background: '#c85a3a' },
  },
];

function formatIST() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return 'IST';
  }
}

export default function SiteShell({ children }) {
  const { site } = portfolioData;
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';

  const siteRef = useRef(null);
  const shellRef = useRef(null);
  const topbarRef = useRef(null);
  const diffCursorRef = useRef(null);
  const savedScrollYRef = useRef(0);
  const closeTimerRef = useRef(0);
  const isOpenRef = useRef(false);

  const [isLocked, setIsLocked] = useState(false);
  const [isShown, setIsShown] = useState(false);
  const [activeNav, setActiveNav] = useState('top');
  const [istTime, setIstTime] = useState(formatIST);
  const [showResumeNotice, setShowResumeNotice] = useState(false);
  const [isCatchingStar, setIsCatchingStar] = useState(false);
  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);

  // Live Delhi NCR — IST clock
  useEffect(() => {
    const tick = () => setIstTime(formatIST());
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Preserve CaseStudyRating star-catch celebration on top-left spark
  useEffect(() => {
    let timer = 0;
    const onCatch = () => {
      setIsCatchingStar(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIsCatchingStar(false), 750);
    };
    window.addEventListener('riya-star-catch', onCatch);
    return () => {
      window.removeEventListener('riya-star-catch', onCatch);
      window.clearTimeout(timer);
    };
  }, []);

  // Global Viki 11x11px square difference cursor over `.viki-raw-link` elements
  useEffect(() => {
    const cursorEl = diffCursorRef.current;
    if (!cursorEl) return undefined;

    let activeLink = null;

    const onMove = (e) => {
      const link = e.target?.closest?.('.viki-raw-link');
      if (link) {
        if (activeLink !== link) {
          activeLink = link;
          cursorEl.classList.add('is-active');
        }
        cursorEl.style.transform = `translate3d(${e.clientX - 5.5}px, ${e.clientY - 5.5}px, 0)`;
      } else if (activeLink) {
        activeLink = null;
        cursorEl.classList.remove('is-active');
      }
    };

    const onLeave = () => {
      activeLink = null;
      cursorEl.classList.remove('is-active');
    };

    document.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  // Sync topbar fade choreography during the 340vh hero scroll, and keep visible elsewhere
  useEffect(() => {
    const topbar = topbarRef.current;
    if (!topbar) return undefined;

    if (!isHome) {
      topbar.style.opacity = '1';
      topbar.style.transform = 'translateY(0px)';
      topbar.style.pointerEvents = 'auto';
      setIsScrolledPastHero(true);
      setActiveNav('work-section');
      return undefined;
    }

    const updateTopbar = () => {
      if (isOpenRef.current) return;
      const track = document.getElementById('scrollTrack');
      if (!track) {
        topbar.style.opacity = '1';
        topbar.style.transform = 'translateY(0px)';
        topbar.style.pointerEvents = 'auto';
        return;
      }

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const p = clamp(-rect.top / scrollable, 0, 1);

      const topAlpha = 1 - smoothstep(0.03, 0.12, p);
      const bottomAlpha = smoothstep(0.86, 0.96, p);
      const headerAlpha = Math.max(topAlpha, bottomAlpha);

      topbar.style.opacity = headerAlpha.toFixed(3);
      topbar.style.transform = `translateY(${(-((1 - headerAlpha) * 10)).toFixed(2)}px)`;
      topbar.style.pointerEvents = headerAlpha > 0.5 ? 'auto' : 'none';

      setIsScrolledPastHero(rect.bottom <= window.innerHeight * 0.2);

      // Highlight current section in menu
      const workEl = document.getElementById('work-section');
      const practiceEl = document.getElementById('practice-section');
      const aboutEl = document.getElementById('about-section');
      const probeY = window.innerHeight * 0.35;

      if (aboutEl && aboutEl.getBoundingClientRect().top <= probeY) {
        setActiveNav('about-section');
      } else if (practiceEl && practiceEl.getBoundingClientRect().top <= probeY) {
        setActiveNav('practice-section');
      } else if (workEl && workEl.getBoundingClientRect().top <= probeY) {
        setActiveNav('work-section');
      } else {
        setActiveNav('top');
      }
    };

    updateTopbar();
    window.addEventListener('scroll', updateTopbar, { passive: true });
    window.addEventListener('resize', updateTopbar, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateTopbar);
      window.removeEventListener('resize', updateTopbar);
    };
  }, [isHome]);

  const scrollToTarget = useCallback((targetId) => {
    const perform = () => {
      if (targetId === 'top') {
        if (window.__lenis) {
          window.__lenis.scrollTo(0, { duration: 1.1 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      const el = document.getElementById(targetId);
      if (!el) return;
      if (window.__lenis) {
        window.__lenis.scrollTo(el, { offset: -16, duration: 1.15 });
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    };

    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(perform, 90);
    } else {
      perform();
    }
  }, [location.pathname, navigate]);

  const openMenu = useCallback(() => {
    if (isOpenRef.current || !shellRef.current) return;
    window.clearTimeout(closeTimerRef.current);
    isOpenRef.current = true;
    savedScrollYRef.current = window.scrollY;

    if (window.__lenis) {
      window.__lenis.stop();
    }

    document.documentElement.style.overflow = 'hidden';
    setIsLocked(true);

    requestAnimationFrame(() => {
      if (shellRef.current) {
        shellRef.current.scrollTop = savedScrollYRef.current;
      }
      requestAnimationFrame(() => {
        if (isOpenRef.current) {
          setIsShown(true);
        }
      });
    });
  }, []);

  const closeMenu = useCallback((scrollTarget = null) => {
    if (!isOpenRef.current) return;
    isOpenRef.current = false;
    setIsShown(false);

    const shell = shellRef.current;

    const finishUnlock = () => {
      window.clearTimeout(closeTimerRef.current);
      if (shell) shell.removeEventListener('transitionend', onEnd);
      if (isOpenRef.current) return;

      setIsLocked(false);
      document.documentElement.style.overflow = '';
      window.scrollTo({ top: savedScrollYRef.current, behavior: 'instant' });

      if (window.__lenis) {
        window.__lenis.start();
      }

      if (scrollTarget) {
        requestAnimationFrame(() => scrollToTarget(scrollTarget));
      }
    };

    const onEnd = (e) => {
      if (e.target === shell && e.propertyName === 'transform') {
        finishUnlock();
      }
    };

    if (shell) {
      shell.addEventListener('transitionend', onEnd);
    }
    closeTimerRef.current = window.setTimeout(finishUnlock, 920);
  }, [scrollToTarget]);

  // Escape closes the Keny menu
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpenRef.current) {
        closeMenu();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeMenu]);

  // Cleanup scroll lock if component unmounts
  useEffect(() => {
    return () => {
      window.clearTimeout(closeTimerRef.current);
      document.documentElement.style.overflow = '';
    };
  }, []);

  const handleResumeClick = (e) => {
    if (!site.resumeUrl) {
      e.preventDefault();
      if (isOpenRef.current) closeMenu();
      setShowResumeNotice(true);
    } else if (isOpenRef.current) {
      closeMenu();
    }
  };

  const handleBrandClick = (e) => {
    if (isHome) {
      e.preventDefault();
      scrollToTarget('top');
    }
  };

  return (
    <>
      <div
        ref={siteRef}
        id="siteRoot"
        className={`rd-site ${isLocked ? 'is-locked' : ''} ${isShown ? 'is-shown' : ''}`}
      >
        <div className="rd-site-dark" aria-hidden="true" />

        {/* Keny Zachelin Revealed Dark Right Navigation Panel */}
        <aside
          className="rd-panel"
          id="menuPanel"
          aria-hidden={!isShown}
          aria-label="Site navigation"
        >
          <button
            type="button"
            className="keny-menu-btn rd-panel-close"
            onClick={() => closeMenu()}
          >
            <span className="keny-menu-slot">
              <span>Close</span>
              <span aria-hidden="true">Close</span>
            </span>
            <span className="keny-menu-sq" aria-hidden="true" />
          </button>

          <ul className="rd-panel-nav">
            {MENU_ITEMS.map((item, idx) => (
              <li key={item.id} style={{ '--i': idx }}>
                <a
                  href={item.id === 'top' ? '#top' : `#${item.id}`}
                  className={`rd-panel-link ${activeNav === item.id ? 'is-current' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    closeMenu(item.id);
                  }}
                >
                  <span className="rd-panel-glyph" aria-hidden="true">
                    <i style={item.glyphStyle} />
                  </span>
                  <span>{item.label}</span>
                  <span className="rd-panel-num">{item.num}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="rd-panel-foot">
            <div className="rd-panel-meta">
              <span className="rd-panel-meta-k">Based in</span>
              <span className="rd-panel-meta-v">Delhi NCR, India</span>
            </div>
            <div className="rd-panel-meta">
              <span className="rd-panel-meta-k">Open to</span>
              <span className="rd-panel-meta-v">PM · AI-PM · Analytics</span>
            </div>
            <div className="rd-panel-meta">
              <span className="rd-panel-meta-k">Say hello</span>
              <a href={`mailto:${site.email}`} className="rd-panel-mail">
                {site.email}
              </a>
            </div>
            <div className="rd-panel-meta">
              <span className="rd-panel-meta-k">Currently</span>
              <span className="rd-panel-meta-v">IIT Roorkee · Final Sem</span>
            </div>
          </div>
        </aside>

        {/* Physical Shifted & Tilted Page Shell */}
        <div ref={shellRef} className="rd-shell" id="pageShell">
          <button
            type="button"
            className="rd-shell-scrim"
            aria-label="Close menu"
            onClick={() => closeMenu()}
          />

          {/* Shared Living Moving-Pixel Halftone Wave Across All Sections */}
          <AmbientPixelCanvas subtle={!isHome} />

          {/* Transparent Editorial Topbar */}
          <header
            ref={topbarRef}
            className={`rd-topbar ${isScrolledPastHero || !isHome ? 'is-scrolled' : ''}`}
            id="topbar"
          >
            <div className="rd-topbar-inner">
              <Link
                to="/"
                className="rd-topbar-mark"
                aria-label="Riya Nigam — Back to top"
                onClick={handleBrandClick}
              >
                <span className="rd-topbar-mark-mono">rn</span>
                <span
                  id="navbar-brand-star"
                  className={`rd-topbar-spark-wrap ${isCatchingStar ? 'is-catching' : ''}`}
                  aria-hidden="true"
                >
                  <svg className="rd-topbar-mark-spark" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 2 C12.9 7.8 16.2 11.1 22 12 C16.2 12.9 12.9 16.2 12 22 C11.1 16.2 7.8 12.9 2 12 C7.8 11.1 11.1 7.8 12 2 Z"
                      fill="#C85A3A"
                    />
                    <circle cx="12" cy="12" r="2.2" fill="#FCE588" />
                  </svg>
                </span>
              </Link>

              <div className="rd-topbar-clock">
                Delhi NCR <span>— {istTime} IST</span>
              </div>

              <nav className="rd-nav-links" aria-label="Main navigation">
                <VikiLink
                  label="RESUME ↗"
                  srLabel="Resume"
                  href={site.resumeUrl || '#resume'}
                  target={site.resumeUrl ? '_blank' : undefined}
                  rel={site.resumeUrl ? 'noopener noreferrer' : undefined}
                  onClick={handleResumeClick}
                />
                <button
                  type="button"
                  className="keny-menu-btn"
                  aria-expanded={isShown}
                  aria-controls="menuPanel"
                  onClick={openMenu}
                >
                  <span className="keny-menu-slot">
                    <span>Menu</span>
                    <span aria-hidden="true">Menu</span>
                  </span>
                  <span className="keny-menu-sq" aria-hidden="true" />
                </button>
              </nav>
            </div>
          </header>

          {/* Main Route Content */}
          <div className="rd-shell-content">{children}</div>
        </div>
      </div>

      {/* Global Viki 11x11px Square Difference Cursor */}
      <div ref={diffCursorRef} className="viki-diff-cursor" aria-hidden="true" />

      {/* Resume Notice Toast */}
      {showResumeNotice && (
        <div className="rd-resume-toast" role="status">
          <div>
            <strong>resume link ready</strong> — drop your PDF into <code>public/resume.pdf</code>{' '}
            and set <code>resumeUrl: &apos;/resume.pdf&apos;</code> in{' '}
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
