import { useState } from 'react';
import { portfolioData } from '../data/portfolio';

const PROCESS_STEPS = [
  {
    id: 'signal',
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
    line: 'size the opportunity with data',
    detail: 'quantify upside with honest denominators before committing scope.',
    skills: [
      'Product Strategy',
      'RICE Prioritization',
      'Monetization & Pricing',
      'PRD & Roadmapping',
      'Data Modeling',
      'SQL',
      'Python (Pandas / NumPy)',
      'Power BI',
      'Excel / Sheets',
    ],
  },
  {
    id: 'test',
    line: 'test small and fast',
    detail: 'prototype in design or code early so the interaction holds up before build.',
    skills: [
      'Figma',
      'Miro',
      'LLM Prototyping',
      'Prompt Engineering',
      'APIs & JSON',
      'HTML / CSS / JS',
      'Notion',
    ],
  },
  {
    id: 'iterate',
    line: 'iterate with honesty',
    detail: 'ship with clear guardrails and stop-loss rules so weak bets end early.',
    skills: [
      'A/B Experimentation',
      'Statistical Testing',
      'AI Product & Evals',
      'KPI & North Star Design',
      'Jira & Linear',
      'Notion',
    ],
  },
];

/**
 * ProcessSection (Menu 03):
 * Ultra-minimal editorial process lines + clean pixel-styled skills ledger
 * over the living ambient pixel canvas, with a stationary `process` heading.
 */
export default function ProcessSection() {
  const { skillsSection } = portfolioData;
  const [hoveredStep, setHoveredStep] = useState(null);
  const [lockedStep, setLockedStep] = useState(null);

  const activeId = lockedStep || hoveredStep;
  const activeStep = PROCESS_STEPS.find((step) => step.id === activeId) || null;
  const activeSkillSet = activeStep ? new Set(activeStep.skills) : null;

  const toggleLock = (stepId) => {
    setLockedStep((prev) => (prev === stepId ? null : stepId));
  };

  return (
    <section
      id="process-section"
      aria-labelledby="process-heading"
      className="rd-process-section"
    >
      <div className="pr-page-head">
        <div className="pr-page-head-inner">
          <h1 id="process-heading" className="rd-page-title">
            process
          </h1>
        </div>
      </div>

      <div className="pr-flow">
        {/* Minimal How I Work */}
        <div className="pr-manifesto">
          <h2 className="pr-subhead">
            <span className="pr-px-dot" aria-hidden="true" />
            how i work
          </h2>

          <p className="pr-lead-line">
            start with the user signal, size the opportunity with data, test small and fast,
            iterate with honesty.
          </p>

          <ul
            className={`pr-step-list ${activeId ? 'has-focus' : ''}`}
            aria-label="Product problem-solving steps"
          >
            {PROCESS_STEPS.map((step) => {
              const isSelected = activeId === step.id;
              const isLocked = lockedStep === step.id;
              return (
                <li key={step.id} className="pr-step-item">
                  <button
                    type="button"
                    className={`pr-step-btn ${isSelected ? 'is-active' : ''} ${
                      isLocked ? 'is-locked' : ''
                    }`}
                    aria-pressed={isLocked}
                    onMouseEnter={() => setHoveredStep(step.id)}
                    onMouseLeave={() => setHoveredStep(null)}
                    onFocus={() => setHoveredStep(step.id)}
                    onBlur={() => setHoveredStep(null)}
                    onClick={() => toggleLock(step.id)}
                  >
                    <span className="pr-step-px" aria-hidden="true" />
                    <span className="pr-step-copy">
                      <span className="pr-step-line">{step.line}</span>
                      <span className="pr-step-sep" aria-hidden="true">
                        —
                      </span>
                      <span className="pr-step-detail">{step.detail}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Minimal Pixel-Styled Skills */}
        <div className="pr-skills" aria-labelledby="skills-heading">
          <div className="pr-skills-head">
            <h2 id="skills-heading" className="pr-subhead">
              <span className="pr-px-dot pr-px-dot--butter" aria-hidden="true" />
              skills
            </h2>
            {lockedStep && (
              <button
                type="button"
                className="pr-clear-btn"
                data-cta-cursor=""
                onClick={() => setLockedStep(null)}
              >
                show all ×
              </button>
            )}
          </div>

          <div className="pr-skills-table">
            {skillsSection.groups.map((group) => (
              <div key={group.category} className="pr-skills-row">
                <h3 className="pr-skills-cat">{group.category.toLowerCase()}</h3>
                <ul className="pr-skills-items">
                  {group.items.map((item) => {
                    const isMatched = !activeSkillSet || activeSkillSet.has(item);
                    const isEmphasized = Boolean(activeSkillSet && activeSkillSet.has(item));
                    return (
                      <li
                        key={item}
                        className={`pr-skill-entry ${isEmphasized ? 'is-emphasized' : ''} ${
                          !isMatched ? 'is-dimmed' : ''
                        }`}
                      >
                        {item}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
