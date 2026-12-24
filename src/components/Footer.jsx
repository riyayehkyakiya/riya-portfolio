import { portfolioData } from '../data/portfolio';
import VikiLink from './VikiLink';

export default function Footer() {
  const { site } = portfolioData;

  const scrollToTop = () => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="rd-footer">
      <div className="rd-footer-inner">
        <div className="rd-footer-left">
          <span className="rd-footer-mark">
            rn <span aria-hidden="true">✦</span>
          </span>
          <span className="rd-footer-meta">
            © {site.copyrightYear} {site.name}
          </span>
        </div>

        <div className="rd-footer-right">
          <span className="rd-footer-meta">{site.footerNote}</span>
          <VikiLink label="BACK TO TOP ↑" srLabel="Back to top" onClick={scrollToTop} />
        </div>
      </div>
    </footer>
  );
}
