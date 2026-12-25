import { useMemo, useState } from 'react';
import { portfolioData } from '../data/portfolio';

const PROCESS_STAGES = [
  {
    id: 'signal',
    num: '1',
    code: '01',
    line: 'start with the user signal',
    detail: 'separate what people say from where they actually stall.',
    skills: [
      'User Discovery',
      'Funnel & Cohort Analysis',
      'Amplitude / Mixpanel',
      'Google Analytics',
      'Miro',
      'SQL',
    ],
  },
  {
    id: 'data',
    num: '2',
    code: '02',
    line: 'size the opportunity with data',
    detail: 'quantify upside with honest denominators before committing scope.',
    skills: [
      'Product Strategy',
      'RICE Prioritization',
      'Monetization & Pricing',
      'PRD & Roadmapping',
      'Data Modeling',
      'Python (Pandas / NumPy)',
      'Power BI',
      'Excel / Sheets',
    ],
  },
  {
    id: 'test',
    num: '3',
    code: '03',
    line: 'test small and fast',
    detail: 'prototype in design or code early so the interaction holds up before build.',
    skills: [
      'Figma',
      'LLM Prototyping',
      'Prompt Engineering',
      'APIs & JSON',
      'HTML / CSS / JS',
      'Notion',
    ],
  },
  {
    id: 'iterate',
    num: '4',
    code: '04',
    line: 'iterate with honesty',
    detail: 'ship with clear guardrails and stop-loss rules so weak bets end early.',
    skills: [
      'A/B Experimentation',
      'Statistical Testing',
      'AI Product & Evals',
      'KPI & North Star Design',
      'Jira & Linear',
    ],
  },
];

/**
 * ProcessSection (Menu 03):
 * Single-screen desktop architectural split — manifesto on the left,
 * Evrone-inspired 4-stage horizontal expanding columns with minimalist
 * skill tags on the right.
 */
export default function ProcessSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  // Ensure every skill in portfolioData.skillsSection is represented even if data changes
  const stages = useMemo(() => {
    const allPortfolioSkills = new Set(
      (portfolioData.skillsSection?.groups || []).flatMap((group) => group.items || [])
    );
    const assigned = new Set(PROCESS_STAGES.flatMap((stage) => stage.skills));
    const extras = [...allPortfolioSkills].filter((item) => !assigned.has(item));

    if (extras.length === 0) return PROCESS_STAGES;
    return PROCESS_STAGES.map((stage, index) =>
      index === PROCESS_STAGES.length - 1
        ? { ...stage, skills: [...stage.skills, ...extras] }
        : stage
    );
  }, []);

  const activeStage = stages[activeIndex] || stages[0];

  const handleKeyDown = (event, index) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index + 1) % stages.length);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index - 1 + stages.length) % stages.length);
    }
  };

  return (
    <section
      id="process-section"
      aria-labelledby="process-heading"
      className="rd-process-section"
    >
      <div className="pr-stage">
        {/* Left Architectural Column (~33%) */}
        <div className="pr-left">
          <h1 id="process-heading" className="rd-page-title pr-title">
            process
          </h1>

          <div className="pr-manifesto-block">
            <p className="pr-subhead">
              <span className="pr-px-dot" aria-hidden="true" />
              how i work
            </p>

            <p className="pr-lead-line">
              start with the user signal, size the opportunity with data, test small and fast,
              iterate with honesty.
            </p>
          </div>

          <div className="pr-stage-meta" aria-live="polite">
            <span className="pr-stage-counter">
              {activeStage.code} <span className="pr-stage-slash">/</span> 0{stages.length}
            </span>
            <span className="pr-stage-hint">hover or select a stage</span>
          </div>
        </div>

        {/* Right Architectural Column (~66%) — Evrone 4-Stage Expanding Columns */}
        <div className="pr-right">
          <div
            className="pr-evrone-rail"
            role="list"
            aria-label="Four-stage product problem-solving process"
          >
            {stages.map((stage, index) => {
              const isActive = index === activeIndex;
              return (
                <div
                  key={stage.id}
                  role="listitem"
                  className={`pr-col ${isActive ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <button
                    type="button"
                    className="pr-col-trigger"
                    aria-expanded={isActive}
                    aria-controls={`pr-panel-${stage.id}`}
                    onClick={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    onKeyDown={(event) => handleKeyDown(event, index)}
                  >
                    <span className="pr-col-num" aria-hidden="true">
                      {stage.num}
                    </span>

                    <span
                      id={`pr-panel-${stage.id}`}
                      className="pr-col-body"
                    >
                      <span className="pr-col-body-inner">
                        <span className="pr-col-title">{stage.line}</span>
                        <span className="pr-col-detail">{stage.detail}</span>
                        <span
                          className="pr-col-skills"
                          role="list"
                          aria-label={`Skills used in ${stage.line}`}
                        >
                          {stage.skills.map((skill) => (
                            <span key={skill} role="listitem" className="pr-skill-tag">
                              {skill}
                            </span>
                          ))}
                        </span>
                      </span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

