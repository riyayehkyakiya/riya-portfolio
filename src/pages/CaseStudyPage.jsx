import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';
import ProjectVisual from '../components/ProjectVisual';
import CaseStudyRating from '../components/CaseStudyRating';
import PixelPayCaseStudy from './PixelPayCaseStudy';
import AuraCaseStudy from './AuraCaseStudy';

function renderHighlightedText(text, phrases = []) {
  if (!phrases.length) return text;
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isMatch = phrases.some((p) => p.toLowerCase() === part.toLowerCase());
    if (!isMatch) return <span key={idx}>{part}</span>;
    return (
      <span
        key={idx}
        className={
          idx % 2 === 0
            ? 'accent-underline accent-underline--terracotta'
            : 'accent-underline accent-underline--yellow'
        }
      >
        {part}
      </span>
    );
  });
}

export default function CaseStudyPage() {
  const { slug } = useParams();

  if (slug === 'aura-spotify') {
    return <AuraCaseStudy />;
  }

  if (slug === 'pixelpay-growth') {
    return <PixelPayCaseStudy />;
  }

  const { projects } = portfolioData;

  const currentIndex = projects.findIndex((p) => p.slug === slug);
  const project = projects[currentIndex];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [slug]);

  if (!project) {
    return (
      <main className="case-page">
        <div className="case-container" style={{ textAlign: 'center', padding: '120px 24px' }}>
          <h1 className="hero-greeting">case study not found</h1>
          <p style={{ marginBottom: 28 }}>
            this project slug doesn&apos;t exist in <code>src/data/portfolio.js</code> yet.
          </p>
          <div className="offset-btn-wrap">
            <div className="offset-btn-back offset-btn-back--yellow" aria-hidden="true" />
            <Link to="/" className="offset-btn">
              ← back to portfolio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const nextProject = projects[(currentIndex + 1) % projects.length];

  return (
    <main className="case-page">
      {/* Sub-header breadcrumb bar */}
      <div className="case-back-bar">
        <Link to="/" className="case-back-link">
          ← back to all work
        </Link>
        <span>
          case study {project.orderLabel} / 0{projects.length}
        </span>
      </div>

      {/* Horizontal Wireframe Header Banner */}
      <header className="case-banner">
        <div className="case-banner-cell">
          <span style={{ fontSize: 12.5, color: 'var(--terracotta)' }}>
            {project.duration}
          </span>
          <h1 className="case-banner-title">{project.title}</h1>
        </div>

        <div className="case-banner-cell case-banner-visual">
          <ProjectVisual
            type={project.cardVisualType}
            image={project.cardImage}
            alt={`${project.title} preview`}
          />
        </div>

        <div className="case-banner-cell">
          <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginBottom: 6 }}>
            SCOPE
          </span>
          <div className="case-banner-role">{project.bannerRole}</div>
        </div>
      </header>

      {/* Main Case Study Body */}
      <article className="case-container">
        {/* Metadata Chips */}
        <div className="case-meta-chips">
          {project.metadata.map((chip) => (
            <div key={chip.label} className="meta-chip">
              <span className="meta-chip-label">{chip.label}</span>
              <span>{chip.value}</span>
            </div>
          ))}
        </div>

        {/* Summary Intro */}
        <p className="case-intro">
          {renderHighlightedText(project.introParagraph, project.highlightedPhrases)}
        </p>

        {/* Methods Row */}
        <div className="case-methods-row">
          <span className="case-methods-label">Methods</span>
          {project.methods.map((method) => (
            <span key={method} className="skill-tag">
              {method}
            </span>
          ))}
        </div>

        {/* 3 Key Highlights Band */}
        {project.highlights && (
          <div className="case-highlights-grid">
            {project.highlights.map((item) => (
              <div key={item.label} className="case-highlight-box">
                <div className="case-highlight-val">{item.value}</div>
                <div className="case-highlight-label">{item.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Narrative Sections */}
        {project.sections.map((section, idx) => {
          const borderVariant =
            idx % 3 === 1
              ? 'case-section-body--yellow'
              : idx % 3 === 2
              ? 'case-section-body--sand'
              : '';

          return (
            <section key={section.id} className="case-section">
              <h2 className="case-section-heading">{section.heading}</h2>
              <div className={`case-section-body ${borderVariant}`}>
                {section.body.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}

                {section.bullets && (
                  <ul className="case-bullets">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {section.callout && (
                  <div className="case-callout">
                    <div className="case-callout-label">{section.callout.label}</div>
                    <p>{section.callout.text}</p>
                  </div>
                )}

                {section.table && (
                  <div className="case-table-wrap">
                    <table className="case-table">
                      <thead>
                        <tr>
                          {section.table.headers.map((header) => (
                            <th key={header}>{header}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.codeSnippet && (
                  <div className="case-code-box">
                    <div className="case-code-header">{section.codeSnippet.label}</div>
                    <pre>
                      <code>{section.codeSnippet.code}</code>
                    </pre>
                  </div>
                )}

                {section.isDemoSlot && project.liveDemo && (
                  <div className="case-demo-slot">
                    <div style={{ maxWidth: 480 }}>
                      <div className="case-callout-label">INTERACTIVE PROTOTYPE</div>
                      <p style={{ margin: 0, fontSize: 14 }}>
                        {project.liveDemo.url
                          ? 'Explore the working Aura concept prototype directly in your browser.'
                          : project.liveDemo.placeholderNote}
                      </p>
                    </div>
                    <div className="offset-btn-wrap">
                      <div className="offset-btn-back" aria-hidden="true" />
                      {project.liveDemo.url ? (
                        <a
                          href={project.liveDemo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="offset-btn"
                        >
                          {project.liveDemo.ctaLabel}
                        </a>
                      ) : (
                        <span className="offset-btn" style={{ cursor: 'default' }}>
                          demo link slot (ready) ↗
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </article>

      {/* 5-STAR DOODLE REVIEW */}
      <CaseStudyRating slug={project.slug} title={project.title} />

      {/* UP NEXT BANNER */}
      <section className="up-next-section" aria-label="Next case study">
        <Link to={`/work/${nextProject.slug}`} className="up-next-wrapper">
          <div
            className={`up-next-backing work-card-backing--${nextProject.theme}`}
            aria-hidden="true"
          />
          <div className="up-next-card">
            <div className="up-next-label">up next →</div>
            <div className="up-next-content">
              <h3 className="up-next-title">{nextProject.title}</h3>
              <div className="up-next-role">{nextProject.cardRole}</div>
            </div>
            <div className="up-next-arrow" aria-hidden="true">
              ↗
            </div>
          </div>
        </Link>
      </section>
    </main>
  );
}
