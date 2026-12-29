import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';
import { useVikiScramble } from '../utils/vikiScramble';
import AmbientPixelCanvas from './AmbientPixelCanvas';
import VikiLink from './VikiLink';

function MenuNavLink({ item, isCurrent, onSelect }) {
  const { display, trigger, style } = useVikiScramble(item.label);
  return (
    <Link
      to={item.to}
      className={`rd-panel-link ${isCurrent ? 'is-current' : ''}`}
      onMouseEnter={trigger}
      onFocus={trigger}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          return;
        }
        e.preventDefault();
        onSelect(item.to);
      }}
    >
      <span className="rd-panel-glyph" aria-hidden="true">
        <svg
          className="rd-panel-px"
          viewBox="0 0 9 9"
          width="18"
          height="18"
          shapeRendering="crispEdges"
        >
          <rect x="3" y="0" width="3" height="3" fill="#C85A3A" />
          <rect x="0" y="3" width="3" height="3" fill="#C85A3A" />
          <rect x="6" y="3" width="3" height="3" fill="#C85A3A" />
          <rect x="3" y="6" width="3" height="3" fill="#C85A3A" />
          <rect x="3" y="3" width="3" height="3" fill="#FCE588" />
        </svg>
      </span>
      <span className="sr-only">{item.label}</span>
      <span style={style} aria-hidden="true">
        {display}
      </span>
    </Link>
  );
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

const MENU_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/work', label: 'Work' },
  { to: '/process', label: 'Process' },
  { to: '/about', label: 'About' },
];

function getActiveNav(pathname) {
  if (pathname === '/work' || pathname.startsWith('/work/')) return '/work';
  if (pathname === '/process' || pathname === '/practice') return '/process';
  if (pathname === '/about') return '/about';
  return '/';
}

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

  const normalizedPath =
    location.pathname.length > 1 && location.pathname.endsWith('/')
      ? location.pathname.slice(0, -1)
      : location.pathname;
  const isCaseStudyRoute = normalizedPath.startsWith('/work/');
  const isSectionRoute =
    normalizedPath === '/work' ||
    normalizedPath === '/process' ||
    normalizedPath === '/practice' ||
    normalizedPath === '/about';
  const isHome = !isSectionRoute && !isCaseStudyRoute;
  const pageKind = isHome
    ? 'home'
    : isCaseStudyRoute
      ? 'case-study'
      : normalizedPath === '/work'
        ? 'work'
        : 'content';
  const activeNav = getActiveNav(normalizedPath);

  const siteRef = useRef(null);
  const shellRef = useRef(null);
  const scrollRef = useRef(null);
  const topbarRef = useRef(null);
  const diffCursorRef = useRef(null);
  const savedScrollYRef = useRef(0);
  const closeTimerRef = useRef(0);
  const isOpenRef = useRef(false);
  const isLockedRef = useRef(false);

  const [isLocked, setIsLocked] = useState(false);
  const [isShown, setIsShown] = useState(false);
  const [istTime, setIstTime] = useState(formatIST);
  const [showResumeNotice, setShowResumeNotice] = useState(false);
  const [isCatchingStar, setIsCatchingStar] = useState(false);
  const [isScrolledPastHero, setIsScrolledPastHero] = useState(!isHome);

  // Live Delhi NCR — IST clock (Home only)
  useEffect(() => {
    if (!isHome) return undefined;
    const tick = () => setIstTime(formatIST());
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, [isHome]);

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

  // Global 11x11px square difference cursor over interactive CTAs (normal cursor everywhere else)
  const activeCursorLinkRef = useRef(null);

  useEffect(() => {
    const cursorEl = diffCursorRef.current;
    if (!cursorEl) return undefined;

    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const CTA_SELECTOR =
      '.viki-raw-link, [data-cta-cursor], a[href], button:not(:disabled):not([data-no-cta-cursor]), [role="button"]:not([data-no-cta-cursor])';
    const lastPos = { x: -999, y: -999 };

    const resolveCta = (el) => {
      if (!el || typeof el.closest !== 'function') return null;
      const noCta = el.closest('[data-no-cta-cursor]');
      const cta = el.closest(CTA_SELECTOR);
      if (!cta) return null;
      if (noCta && (noCta === cta || cta.contains(noCta))) return null;
      return cta;
    };

    const deactivate = () => {
      activeCursorLinkRef.current = null;
      cursorEl.classList.remove('is-active');
    };

    const onMove = (e) => {
      if (!finePointerMq.matches || e.pointerType === 'touch') {
        deactivate();
        return;
      }
      lastPos.x = e.clientX;
      lastPos.y = e.clientY;
      const cta = resolveCta(e.target);
      if (cta) {
        if (activeCursorLinkRef.current !== cta) {
          activeCursorLinkRef.current = cta;
          cursorEl.classList.add('is-active');
        }
        cursorEl.style.transform = `translate3d(${e.clientX - 5.5}px, ${e.clientY - 5.5}px, 0)`;
      } else if (activeCursorLinkRef.current) {
        deactivate();
      }
    };

    const syncUnderPointer = () => {
      if (!activeCursorLinkRef.current) return;
      if (lastPos.x < 0 || lastPos.y < 0) {
        deactivate();
        return;
      }
      const el = document.elementFromPoint(lastPos.x, lastPos.y);
      if (!resolveCta(el)) {
        deactivate();
      }
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', deactivate);
    document.addEventListener('mouseleave', deactivate);
    window.addEventListener('scroll', syncUnderPointer, { passive: true });
    window.addEventListener('wheel', syncUnderPointer, { passive: true });
    window.addEventListener('blur', deactivate);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', deactivate);
      document.removeEventListener('mouseleave', deactivate);
      window.removeEventListener('scroll', syncUnderPointer);
      window.removeEventListener('wheel', syncUnderPointer);
      window.removeEventListener('blur', deactivate);
    };
  }, []);

  // Reset difference cursor on route navigation or menu toggle so it never sticks
  useEffect(() => {
    activeCursorLinkRef.current = null;
    diffCursorRef.current?.classList.remove('is-active');
  }, [normalizedPath, isShown]);

  // Sync topbar fade choreography during the 340vh hero scroll, and keep visible elsewhere
  useEffect(() => {
    const topbar = topbarRef.current;
    if (!topbar) return undefined;

    if (!isHome) {
      topbar.style.opacity = '1';
      topbar.style.transform = 'translateY(0px)';
      topbar.style.pointerEvents = 'auto';
      const syncScrolled = () => {
        if (isOpenRef.current || isLockedRef.current) return;
        setIsScrolledPastHero(window.scrollY > 12);
      };
      syncScrolled();
      window.addEventListener('scroll', syncScrolled, { passive: true });
      return () => window.removeEventListener('scroll', syncScrolled);
    }

    const updateTopbar = () => {
      if (isOpenRef.current || isLockedRef.current) return;
      const track = document.getElementById('scrollTrack');
      if (!track) {
        topbar.style.opacity = '1';
        topbar.style.transform = 'translateY(0px)';
        topbar.style.pointerEvents = 'auto';
        setIsScrolledPastHero(false);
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
    };

    if (isLockedRef.current) {
      topbar.style.opacity = '1';
      topbar.style.transform = 'translateY(0px)';
      topbar.style.pointerEvents = 'auto';
      setIsScrolledPastHero(false);
    } else {
      updateTopbar();
    }

    window.addEventListener('scroll', updateTopbar, { passive: true });
    window.addEventListener('resize', updateTopbar, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateTopbar);
      window.removeEventListener('resize', updateTopbar);
    };
  }, [isHome]);

  const scrollToTopSmooth = useCallback(() => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openMenu = useCallback(() => {
    if (isOpenRef.current || !shellRef.current) return;
    window.clearTimeout(closeTimerRef.current);
    isOpenRef.current = true;
    isLockedRef.current = true;
    savedScrollYRef.current = window.scrollY;

    if (window.__lenis) {
      window.__lenis.stop();
    }

    siteRef.current?.classList.add('is-locked');
    document.documentElement.style.overflow = 'hidden';
    setIsLocked(true);

    requestAnimationFrame(() => {
      if (shellRef.current) {
        shellRef.current.scrollTop = 0;
      }
      if (scrollRef.current) {
        scrollRef.current.scrollTop = savedScrollYRef.current;
      }
      requestAnimationFrame(() => {
        if (isOpenRef.current) {
          setIsShown(true);
        }
      });
    });
  }, []);

  const closeMenu = useCallback(
    (targetPath = null) => {
      if (!isOpenRef.current) return;
      isOpenRef.current = false;
      setIsShown(false);

      const shell = shellRef.current;
      const isRouteChange = Boolean(targetPath && targetPath !== normalizedPath);
      const isSameRouteScrollTop = Boolean(targetPath && targetPath === normalizedPath);

      if (isRouteChange) {
        savedScrollYRef.current = 0;
        if (scrollRef.current) {
          scrollRef.current.scrollTop = 0;
        }
        navigate(targetPath);
      }

      const finishUnlock = () => {
        window.clearTimeout(closeTimerRef.current);
        if (shell) shell.removeEventListener('transitionend', onEnd);
        if (isOpenRef.current) return;

        isLockedRef.current = false;
        setIsLocked(false);
        document.documentElement.style.overflow = '';
        if (scrollRef.current) {
          scrollRef.current.scrollTop = 0;
        }

        const restoreY = isRouteChange ? 0 : savedScrollYRef.current;
        window.scrollTo({ top: restoreY, behavior: 'instant' });

        if (window.__lenis) {
          window.__lenis.start();
          if (isRouteChange) {
            window.__lenis.scrollTo(0, { immediate: true, force: true });
          }
        }

        requestAnimationFrame(() => {
          window.dispatchEvent(new Event('scroll'));
          if (isSameRouteScrollTop) {
            scrollToTopSmooth();
          }
        });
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
    },
    [navigate, normalizedPath, scrollToTopSmooth]
  );

  // Close menu if route changes externally (e.g. browser Back/Forward)
  useEffect(() => {
    if (isOpenRef.current) {
      closeMenu();
    }
  }, [normalizedPath, closeMenu]);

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
    if (normalizedPath === '/') {
      e.preventDefault();
      scrollToTopSmooth();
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
            data-cta-cursor=""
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
              <li key={item.to} style={{ '--i': idx }}>
                <MenuNavLink
                  item={item}
                  isCurrent={activeNav === item.to}
                  onSelect={closeMenu}
                />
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
              <span className="rd-panel-meta-v">PM · AI-PM · Analytics · Design</span>
            </div>
            <div className="rd-panel-meta">
              <span className="rd-panel-meta-k">Say hello</span>
              <a href={`mailto:${site.email}`} className="rd-panel-mail">
                {site.email}
              </a>
            </div>
            <div className="rd-panel-meta">
              <span className="rd-panel-meta-k">Currently</span>
              <span className="rd-panel-meta-v">IIT Roorkee · B.Tech Final Sem</span>
            </div>
          </div>
        </aside>

        {/* Physical Shifted & Tilted Page Shell */}
        <div ref={shellRef} className="rd-shell" id="pageShell">
          <button
            type="button"
            className="rd-shell-scrim"
            data-no-cta-cursor=""
            aria-label="Close menu"
            onClick={() => closeMenu()}
          />

          {/* Shared Living Moving-Pixel Halftone Wave Across All Sections */}
          <AmbientPixelCanvas subtle={isCaseStudyRoute} pageKind={pageKind} />

          {/* Transparent Editorial Topbar */}
          <header
            ref={topbarRef}
            className={`rd-topbar ${isScrolledPastHero ? 'is-scrolled' : ''}`}
            id="topbar"
          >
            <div className="rd-topbar-inner">
              <VikiLink
                to="/"
                id="navbar-brand-star"
                label="RIYA NIGAM"
                srLabel="Riya Nigam · Back to top"
                className={`rd-topbar-mark ${isCatchingStar ? 'is-catching' : ''}`}
                onClick={handleBrandClick}
              />

              {isHome ? (
                <div className="rd-topbar-clock">
                  Delhi NCR <span>· {istTime} IST</span>
                </div>
              ) : (
                <div aria-hidden="true" />
              )}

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
                  data-cta-cursor=""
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

          {/* Main Route Content (scrolls independently when shell is locked) */}
          <div ref={scrollRef} className="rd-shell-scroll">
            <div className="rd-shell-content">{children}</div>
          </div>
        </div>
      </div>

      {/* Global Viki 11x11px Square Difference Cursor */}
      <div ref={diffCursorRef} className="viki-diff-cursor" aria-hidden="true" />

      {/* Resume Notice Toast */}
      {showResumeNotice && (
        <div className="rd-resume-toast" role="status">
          <div>
            <strong>resume link ready</strong>: drop your PDF into <code>public/resume.pdf</code>{' '}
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
