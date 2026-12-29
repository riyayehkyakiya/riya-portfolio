import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';
import CaseStudyRating from '../components/CaseStudyRating';
import PixelPayCaseStudy from './PixelPayCaseStudy';
import AuraCaseStudy from './AuraCaseStudy';
import OlistCaseStudy from './OlistCaseStudy';
import SlideDeckCaseStudy from './SlideDeckCaseStudy';
import '../styles/dossier.css';

function renderHighlightedText(text, phrases = []) {
  if (!phrases.length) return text;
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isMatch = phrases.some((p) => p.toLowerCase() === part.toLowerCase());
    if (!isMatch) return <span key={idx}>{part}</span>;
    return (
      <span key={idx} className="dossier-hl">
        {part}
      </span>
    );
  });
}

function makeShortTabLabel(sec, idx) {
  if (sec.tabLabel) return sec.tabLabel;
  const clean = sec.heading.replace(/&amp;/g, '&').trim();
  if (clean.length <= 22) return clean;
  const words = clean.split(/\s+/);
  let out = '';
  for (const w of words) {
    const candidate = out ? `${out} ${w}` : w;
    if (candidate.length > 20) break;
    out = candidate;
  }
  return out || `Chapter ${idx + 1}`;
}

export default function CaseStudyPage() {
  const { slug } = useParams();

  if (slug === 'aura-spotify') {
    return <AuraCaseStudy />;
  }

  if (slug === 'pixelpay-growth') {
    return <PixelPayCaseStudy />;
  }

  if (slug === 'mkt-leakage') {
    return <OlistCaseStudy />;
  }

  const matchedProject = portfolioData.projects.find((p) => p.slug === slug);
  if (matchedProject?.slides?.length) {
    return <SlideDeckCaseStudy project={matchedProject} />;
  }

  return <GenericDossierCaseStudy slug={slug} />;
}

function GenericDossierCaseStudy({ slug }) {
  const { projects } = portfolioData;
  const currentIndex = projects.findIndex((p) => p.slug === slug);
  const project = projects[currentIndex];

  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [slideDir, setSlideDir] = useState('next');
  const activeTabRef = useRef(0);
  const dossierRef = useRef(null);

  const sections = project?.sections || [];

  useEffect(() => {
    activeTabRef.current = 0;
    setActiveTabIdx(0);
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [slug]);

  useEffect(() => {
    activeTabRef.current = activeTabIdx;
  }, [activeTabIdx]);

  const selectTab = (nextIdx, shouldScroll = true) => {
    const currentIdx = activeTabRef.current;
    if (nextIdx < 0 || nextIdx >= sections.length || nextIdx === currentIdx) return;
    setSlideDir(nextIdx > currentIdx ? 'next' : 'prev');
    activeTabRef.current = nextIdx;
    setActiveTabIdx(nextIdx);
    if (shouldScroll && dossierRef.current) {
      const top = dossierRef.current.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const cur = activeTabRef.current;
      if (e.key === 'ArrowRight' && cur < sections.length - 1) {
        selectTab(cur + 1, true);
      } else if (e.key === 'ArrowLeft' && cur > 0) {
        selectTab(cur - 1, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sections.length]);

  if (!project) {
    return (
      <main className="dossier-page">
        <div className="case-container" style={{ textAlign: 'center', padding: '120px 24px' }}>
          <h1 className="hero-greeting">case study not found</h1>
          <p style={{ marginBottom: 28 }}>
            this project slug doesn&apos;t exist in <code>src/data/portfolio.js</code> yet.
          </p>
          <div className="offset-btn-wrap">
            <div className="offset-btn-back offset-btn-back--yellow" aria-hidden="true" />
            <Link to="/work" className="offset-btn">
              ← back to all work
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const nextProject = projects[(currentIndex + 1) % projects.length];
  const tabs = sections.map((sec, idx) => ({
    id: sec.id,
    num: String(idx + 1).padStart(2, '0'),
    label: makeShortTabLabel(sec, idx),
  }));
  const activeSection = sections[activeTabIdx] || sections[0];
  const readMins = Math.max(2, sections.length);

  return (
    <main className="dossier-page">
      {/* Medium-Inspired Minimalist Header */}
      <header className="dossier-cover">
        <div className="dossier-header-row">
          <Link
            to="/work"
            className="dossier-back-btn"
            aria-label="Back to all work"
            title="Back to all work"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
              <path
                d="M15.5 4.5L8 12L15.5 19.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>

          <div className="dossier-header-main">
            <div className="dossier-methods-top" aria-label="Methods">
              {project.methods.map((method) => (
                <span key={method} className="dossier-mono-chip">
                  {method}
                </span>
              ))}
            </div>

            <h1 className="dossier-title">{project.title}</h1>

            <div className="dossier-meta-line">
              <span>~{readMins} min read</span>
              <span className="dossier-meta-dot" aria-hidden="true">·</span>
              <span>{sections.length} chapters</span>
              {project.basis && (
                <>
                  <span className="dossier-meta-dot" aria-hidden="true">·</span>
                  <span>{project.basis}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* THE TABBED EDITORIAL DOSSIER */}
      <section
        ref={dossierRef}
        className="dossier-shell"
        aria-label={`${project.title} interactive dossier`}
      >
        <div className="dossier-tabs-row">
          <div className="dossier-tabs" role="tablist" aria-label="Case study chapters">
            {tabs.map((tab, idx) => {
              const isActive = activeTabIdx === idx;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`dossier-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => selectTab(idx, true)}
                >
                  <span className="dossier-tab-num">{tab.num}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="dossier-progress-readout">
            tab {activeTabIdx + 1} of {tabs.length}
          </div>
        </div>

        <article className="dossier-sheet" role="tabpanel">
          {activeTabIdx > 0 && (
            <button
              type="button"
              data-no-cta-cursor=""
              className="dossier-edge-zone dossier-edge-zone--left"
              aria-label={`Previous chapter: ${tabs[activeTabIdx - 1].label}`}
              title={`← Previous: ${tabs[activeTabIdx - 1].num} ${tabs[activeTabIdx - 1].label}`}
              onClick={() => selectTab(activeTabIdx - 1, true)}
            />
          )}
          {activeTabIdx < tabs.length - 1 && (
            <button
              type="button"
              data-no-cta-cursor=""
              className="dossier-edge-zone dossier-edge-zone--right"
              aria-label={`Next chapter: ${tabs[activeTabIdx + 1].label}`}
              title={`Next: ${tabs[activeTabIdx + 1].num} ${tabs[activeTabIdx + 1].label} →`}
              onClick={() => selectTab(activeTabIdx + 1, true)}
            />
          )}

          {activeSection && (
            <div
              key={activeSection.id}
              className={`dossier-slide-panel ${
                slideDir === 'prev' ? 'dossier-slide-panel--prev' : ''
              }`}
            >
              <div className="dossier-ch-head">
                <h2 className="dossier-ch-title">{activeSection.heading}</h2>
              </div>

              {activeTabIdx === 0 && project.introParagraph && (
                <aside className="dossier-thesis-note">
                  <div className="dossier-thesis-label">OVERVIEW</div>
                  <p className="dossier-thesis-text">
                    {renderHighlightedText(project.introParagraph, project.highlightedPhrases)}
                  </p>
                </aside>
              )}

              {activeTabIdx === 0 && project.highlights && (
                <div className="dossier-stat-row">
                  {project.highlights.map((item) => (
                    <div key={item.label} className="dossier-stat-cell">
                      <div className="dossier-stat-val">{item.value}</div>
                      <div className="dossier-stat-desc">{item.label}</div>
                    </div>
                  ))}
                </div>
              )}

              {activeSection.body.map((paragraph, pIdx) => (
                <p key={pIdx} className="dossier-body">
                  {paragraph}
                </p>
              ))}

              {activeSection.bullets && (
                <ul className="dossier-bullets" style={{ marginBottom: 22 }}>
                  {activeSection.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              )}

              {activeSection.callout && (
                <aside className="dossier-thesis-note" style={{ marginTop: 18 }}>
                  <div className="dossier-thesis-label">{activeSection.callout.label}</div>
                  <p className="dossier-thesis-text">{activeSection.callout.text}</p>
                </aside>
              )}

              {activeSection.table && (
                <div className="dossier-table-wrap">
                  <table className="dossier-table">
                    <thead>
                      <tr>
                        {activeSection.table.headers.map((header) => (
                          <th key={header}>{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeSection.table.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx}>
                              {cIdx === 0 ? <strong>{cell}</strong> : cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeSection.codeSnippet && (
                <div className="dossier-code-box">
                  <div className="dossier-code-head">{activeSection.codeSnippet.label}</div>
                  <pre>
                    <code>{activeSection.codeSnippet.code}</code>
                  </pre>
                </div>
              )}

              {activeTabIdx === sections.length - 1 && (
                <CaseStudyRating
                  slug={project.slug}
                  title={project.title}
                  variant="inline"
                />
              )}
            </div>
          )}

          {/* Minimal Centered Chapter Dots Footer */}
          <div className="dossier-pager dossier-pager--dots-only">
            <div className="dossier-dots" aria-label="Jump to chapter">
              {tabs.map((tab, idx) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`dossier-dot ${activeTabIdx === idx ? 'is-active' : ''}`}
                  aria-label={`Chapter ${tab.num}: ${tab.label}`}
                  onClick={() => selectTab(idx, true)}
                />
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* MINIMAL EDITORIAL UP NEXT */}
      <section className="dossier-up-next-wrap" aria-label="Next case study">
        <Link to={`/work/${nextProject.slug}`} className="dossier-up-next">
          <div className="dossier-up-next-left">
            <span className="dossier-up-next-eyebrow">up next</span>
            <h3 className="dossier-up-next-title">{nextProject.title}</h3>
            <span className="dossier-up-next-role">{nextProject.cardRole}</span>
          </div>
          <span className="dossier-up-next-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      </section>
    </main>
  );
}
