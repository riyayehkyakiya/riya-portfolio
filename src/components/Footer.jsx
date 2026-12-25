import { portfolioData } from '../data/portfolio';

/**
 * Whisper-minimal Viki-style colophon footer:
 * Only keeps the © 2026 copyright line across non-hero pages.
 */
export default function Footer() {
  const { site } = portfolioData;

  return (
    <footer className="rd-footer">
      <div className="rd-footer-inner">
        <span className="rd-footer-meta">
          © {site.copyrightYear} {site.name}
        </span>
      </div>
    </footer>
  );
}
