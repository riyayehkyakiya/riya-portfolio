import { portfolioData } from '../data/portfolio';

function SocialIcon({ id }) {
  switch (id) {
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );
    case 'email':
    default:
      return (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
  }
}

/**
 * Whisper-minimal Viki-style colophon footer:
 * Keeps © 2026 copyright + minimal social icon CTAs on the left and fueled-by note on the right across every page.
 */
export default function Footer() {
  const { site } = portfolioData;
  const socials = site.socials || [];

  return (
    <footer className="rd-footer">
      <div className="rd-footer-inner">
        <div className="rd-footer-left">
          <span className="rd-footer-meta">
            © {site.copyrightYear} {site.name}
          </span>
          {socials.length > 0 && (
            <div className="rd-footer-socials" aria-label="Social links">
              {socials.map((item) => {
                const isExternal = item.href.startsWith('http');
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    className="rd-footer-social"
                    aria-label={item.label}
                    title={item.label}
                    data-cta-cursor=""
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                  >
                    <SocialIcon id={item.id} />
                  </a>
                );
              })}
            </div>
          )}
        </div>
        {site.footerNote && (
          <span className="rd-footer-meta rd-footer-note">{site.footerNote}</span>
        )}
      </div>
    </footer>
  );
}
