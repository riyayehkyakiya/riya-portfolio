import { Link } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';
import { useScrollReveal } from '../hooks/useScrollReveal';
import HeroPortrait from '../components/HeroPortrait';
import ProjectVisual from '../components/ProjectVisual';

function PolaroidSketch({ index }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 110 90" width="84" height="70" fill="none" aria-hidden="true">
        <rect x="12" y="14" width="38" height="26" fill="#FCE588" stroke="#111111" strokeWidth="1.5" />
        <rect x="60" y="48" width="38" height="26" fill="#EBDCC8" stroke="#111111" strokeWidth="1.5" />
        <path d="M50 27 C66 27, 79 34, 79 48" stroke="#C85A3A" strokeWidth="1.8" strokeDasharray="3 3" />
        <circle cx="79" cy="48" r="3" fill="#C85A3A" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 110 90" width="84" height="70" fill="none" aria-hidden="true">
        <rect x="26" y="34" width="44" height="36" rx="2" fill="#FFFFFF" stroke="#111111" strokeWidth="1.6" />
        <path d="M70 42 C82 42, 82 60, 70 60" stroke="#111111" strokeWidth="1.6" />
        <line x1="20" y1="74" x2="78" y2="74" stroke="#111111" strokeWidth="1.6" />
        <path d="M38 26 C36 20, 42 18, 40 12 M52 26 C50 20, 56 18, 54 12" stroke="#C85A3A" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="34" y="44" width="28" height="14" fill="#FCE588" stroke="#111111" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 110 90" width="84" height="70" fill="none" aria-hidden="true">
      <circle cx="55" cy="44" r="26" fill="#EBDCC8" stroke="#111111" strokeWidth="1.5" />
      <path d="M55 24 L59 40 L75 44 L59 48 L55 64 L51 48 L35 44 L51 40 Z" fill="#FCE588" stroke="#111111" strokeWidth="1.4" />
      <circle cx="84" cy="24" r="4" fill="#C85A3A" />
    </svg>
  );
}

export default function HomePage() {
  const { hero, workSection, projects, skillsSection, aboutSection, site } = portfolioData;
  const [workRef, workVisible] = useScrollReveal();
  const [skillsRef, skillsVisible] = useScrollReveal();
  const [aboutRef, aboutVisible] = useScrollReveal();

  const scrollToWork = () => {
    const el = document.getElementById('work-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // Split greeting so the last word gets the signature pastel-yellow highlighter sweep
  const greetingWords = hero.greeting.split(' ');
  const greetingLead = greetingWords.slice(0, -1).join(' ');
  const greetingHighlight = greetingWords[greetingWords.length - 1];

  return (
    <main>
      {/* HERO SECTION */}
      <section className="hero" aria-label="Introduction">
        {hero.wipNote && (
          <div className="hero-wip-corner">
            <span className="hero-wip-spark" aria-hidden="true">✦</span>
            <span>{hero.wipNote}</span>
          </div>
        )}

        <div className="hero-grid">
          <HeroPortrait
            photoUrl={hero.photoUrl}
            photoAlt={hero.photoAlt}
            photos={hero.photos}
            outline={hero.photoOutline}
            caption={hero.photoCaption}
          />

          <div className="hero-copy">
            <h1 className="hero-greeting">
              {greetingLead}{' '}
              <span className="hero-greeting-highlight">{greetingHighlight}</span>
            </h1>

            <p className="hero-tagline">
              {hero.taglineParts.map((part, idx) =>
                part.accent ? (
                  <span
                    key={idx}
                    className={`accent-underline accent-underline--${part.accent}`}
                  >
                    {part.text}
                  </span>
                ) : (
                  <span key={idx}>{part.text}</span>
                )
              )}
            </p>

            {hero.secondaryLine && (
              <p className="hero-secondary">{hero.secondaryLine}</p>
            )}

            <div className="hero-actions">
              <div className="offset-btn-wrap">
                <div className="offset-btn-back offset-btn-back--yellow" aria-hidden="true" />
                <button type="button" className="offset-btn" onClick={scrollToWork}>
                  <span>explore case studies</span>
                  <span aria-hidden="true">↓</span>
                </button>
              </div>

              <a href={`mailto:${site.email}`} className="inline-text-link">
                say hi →
              </a>
            </div>
          </div>
        </div>

        {/* Subtle editorial bottom-edge colophon bar */}
        <div className="hero-bottom-bar">
          <div className="hero-bottom-status">
            <span className="status-dot" aria-hidden="true" />
            <span>{hero.statusPill}</span>
          </div>
          <button
            type="button"
            className="hero-scroll-cue"
            onClick={scrollToWork}
          >
            scroll ↓
          </button>
        </div>
      </section>

      {/* WORK SECTION */}
      <section id="work-section" aria-labelledby="work-heading">
        <div className="section-divider">
          <h2 id="work-heading" className="section-divider-title">
            {workSection.title}
          </h2>
          <p className="section-divider-sub">{workSection.subtitle}</p>
        </div>

        <div
          ref={workRef}
          className={`section-body reveal ${workVisible ? 'is-visible' : ''}`}
        >
          <div className="work-grid">
            {projects.map((project) => (
              <Link
                key={project.slug}
                to={`/work/${project.slug}`}
                className="work-card-wrapper"
              >
                <div
                  className={`work-card-backing work-card-backing--${project.theme}`}
                  aria-hidden="true"
                />
                <article className="work-card">
                  <div className="work-card-band work-card-meta">
                    <span className="work-card-date">{project.duration}</span>
                    {project.basis ? (
                      <span className="work-card-basis">{project.basis}</span>
                    ) : (
                      <span className="work-card-order">{project.orderLabel}</span>
                    )}
                  </div>

                  <div className="work-card-band work-card-title-band">
                    <h3 className="work-card-title">{project.title}</h3>
                  </div>

                  <div className="work-card-band work-card-visual">
                    <ProjectVisual
                      type={project.cardVisualType}
                      image={project.cardImage}
                      alt={`${project.title} preview`}
                    />
                  </div>

                  <div className="work-card-footer">
                    <span>{project.cardRole}</span>
                    <span className="work-card-arrow" aria-hidden="true">
                      →
                    </span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SKILLS SECTION */}
      <section id="skills-section" aria-labelledby="skills-heading">
        <div className="section-divider">
          <h2 id="skills-heading" className="section-divider-title">
            {skillsSection.title}
          </h2>
          <p className="section-divider-sub">{skillsSection.subtitle}</p>
        </div>

        <div
          ref={skillsRef}
          className={`section-body reveal ${skillsVisible ? 'is-visible' : ''}`}
        >
          <div className="skills-list">
            {skillsSection.groups.map((group) => (
              <div key={group.category} className="skills-row">
                <h3 className="skills-category">{group.category}</h3>
                <div className="skills-tags">
                  {group.items.map((item) => (
                    <span key={item} className="skill-tag">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about-section" aria-labelledby="about-heading">
        <div className="section-divider">
          <h2 id="about-heading" className="section-divider-title">
            {aboutSection.title}
          </h2>
          <p className="section-divider-sub">{aboutSection.subtitle}</p>
        </div>

        <div
          ref={aboutRef}
          className={`section-body reveal ${aboutVisible ? 'is-visible' : ''}`}
        >
          <div className="about-top">
            <div className="about-copy">
              {aboutSection.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            <div
              className="polaroid-marquee-window"
              aria-label="Personal photo strip — hover to pause"
            >
              <div className="polaroid-marquee-track">
                {[0, 1].map((loopIdx) => (
                  <div
                    key={loopIdx}
                    className="polaroid-marquee-group"
                    aria-hidden={loopIdx === 1}
                  >
                    {aboutSection.polaroids.map((card, idx) => (
                      <figure
                        key={`${loopIdx}-${card.caption}`}
                        className="polaroid-card"
                        style={{ margin: 0, transform: `rotate(${card.tilt})` }}
                      >
                        <span
                          className={`polaroid-tape polaroid-tape--${card.tapeColor}`}
                          aria-hidden="true"
                        />
                        <div className="polaroid-frame">
                          {card.image ? (
                            <img src={card.image} alt={card.caption} loading="lazy" />
                          ) : (
                            <>
                              <PolaroidSketch index={idx % 3} />
                              <span className="polaroid-tag">{card.tag}</span>
                            </>
                          )}
                        </div>
                        <figcaption className="polaroid-caption">{card.caption}</figcaption>
                      </figure>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="about-highlights">
            {aboutSection.highlights.map((item) => (
              <div key={item.heading} className="about-highlight-cell">
                <h4>{item.heading}</h4>
                <p>{item.text}</p>
              </div>
            ))}
          </div>

          {aboutSection.sayHiNote && (
            <div className="about-say-hi">
              <a
                href={`mailto:${site.email}`}
                className="about-say-hi-heading"
              >
                {aboutSection.sayHiNote.heading}
              </a>
              <p className="about-say-hi-text">{aboutSection.sayHiNote.text}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
