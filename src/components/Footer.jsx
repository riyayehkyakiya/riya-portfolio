import { portfolioData } from '../data/portfolio';

/**
 * Whisper-minimal Viki-style colophon footer:
 * Keeps © 2026 copyright on the left and original fueled-by note on the right across every page.
 */
export default function Footer() {
  const { site } = portfolioData;

  return (
    <footer className="rd-footer">
      <div className="rd-footer-inner">
        <span className="rd-footer-meta">
          © {site.copyrightYear} {site.name}
        </span>
        {site.footerNote && (
          <span className="rd-footer-meta rd-footer-note">{site.footerNote}</span>
        )}
      </div>
    </footer>
  );
}
