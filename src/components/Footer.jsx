import { portfolioData } from '../data/portfolio';

export default function Footer() {
  const { site } = portfolioData;

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-meta">
          © {site.copyrightYear} by {site.name}
        </div>

        <div className="footer-contact">
          <span>contact:</span>
          <div className="offset-btn-wrap">
            <div className="offset-btn-back" aria-hidden="true" />
            <a href={`mailto:${site.email}`} className="offset-btn">
              {site.email}
            </a>
          </div>
        </div>

        <div className="footer-right">
          {site.socials.map((item) => (
            <a
              key={item.label}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social"
            >
              {item.label}
            </a>
          ))}
          <span className="footer-meta">{site.footerNote}</span>
        </div>
      </div>
    </footer>
  );
}
