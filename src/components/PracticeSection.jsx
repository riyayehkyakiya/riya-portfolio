import { useState } from 'react';
import { portfolioData } from '../data/portfolio';

const PRACTICE_STEPS = [
  {
    id: 'signal',
    num: '01',
    verb: 'Start with the user signal',
    italic: 'observe before assuming',
    summary:
      'Look past stated preferences to skip cadence, drop-off timing, and the manual workarounds users already rely on.',
    proof: 'Aura skip-cadence signals · PixelPay D3–D7 drop-off',
    skills: [
      'User Discovery',
      'Funnel & Cohort Analysis',
      'Amplitude / Mixpanel',
      'Figma',
      'Miro',
      'Google Analytics',
    ],
  },
  {
    id: 'sizing',
    num: '02',
    verb: 'Size the opportunity with data',
    italic: 'model before roadmapping',
    summary:
      'Build clean schemas and deduplicated impact models before committing engineering time, with zero double-counting and honest denominators.',
    proof: 'Olist 99,441-order Star Schema · PixelPay 10,800 RICE',
    skills: [
      'SQL',
      'Python (Pandas / NumPy)',
      'Data Modeling',
      'Power BI',
      'Excel / Sheets',
      'RICE Prioritization',
      'Product Strategy',
    ],
  },
  {
    id: 'test',
    num: '03',
    verb: 'Test small and fast',
    italic: 'match unit to mechanism',
    summary:
      'Pair the right experiment design (Seller RCT, Lane DiD, or a clickable AI prototype) to validate the riskiest assumption cheaply.',
    proof: 'Aura live prototype · Olist 6-week unit-matched tests',
    skills: [
      'A/B Experimentation',
      'Statistical Testing',
      'LLM Prototyping',
      'Prompt Engineering',
      'Monetization & Pricing',
      'APIs & JSON',
      'HTML / CSS / JS',
    ],
  },
  {
    id: 'iterate',
    num: '04',
    verb: 'Iterate with honesty',
    italic: 'guardrails set upfront',
    summary:
      'Define hard stop-loss guardrails and golden eval sets before launch so real wins compound and misses get cut early.',
    proof: '7-day hard stop-loss guardrails · ≥ 4.2/5 Aura eval bar',
    skills: [
      'AI Product & Evals',
      'KPI & North Star Design',
      'PRD & Roadmapping',
      'Notion',
      'Jira & Linear',
    ],
  },
];

/**
 * PracticeSection (Menu 03):
 * Merges Riya's "How I work" operating loop and "Skills" (Methods / Tools / Technical)
 * into a single interactive Swiss-editorial ledger over the moving-pixel canvas.
 * Hovering or clicking any step highlights its connected capabilities in the toolkit index.
 */
export default function PracticeSection() {
  const { skillsSection } = portfolioData;
  const [hoveredStep, setHoveredStep] = useState(null);
  const [lockedStep, setLockedStep] = useState(null);

  const activeId = lockedStep || hoveredStep;
  const activeStep = PRACTICE_STEPS.find((s) => s.id === activeId) || null;
  const activeSkillSet = activeStep ? new Set(activeStep.skills) : null;

  const toggleLock = (stepId) => {
    setLockedStep((prev) => (prev === stepId ? null : stepId));
  };

  return (
    <section
      id="practice-section"
      aria-labelledby="practice-heading"
      className="rd-practice-section"
    >
      <div className="pr-grid">
        {/* Left Sticky Editorial Column (Cols 1–4) */}
        <div className="pr-left">
          <span className="rd-section-kicker">(03) practice</span>
          <h2 id="practice-heading" className="rd-section-h2 rd-reveal-head">
            practice
          </h2>
          <p className="pr-italic-sub">how i work &amp; what i reach for</p>
          <p className="pr-thesis">
            Start with the user signal, size the opportunity with data, test small and fast, iterate
            with honesty.
          </p>

          <div className="pr-filter-status">
            {activeStep ? (
              <>
                <span className="pr-filter-pill">
                  filtering by <strong>{activeStep.num}</strong> · {activeStep.skills.length} linked
                </span>
                {lockedStep && (
                  <button
                    type="button"
                    className="pr-clear-btn"
                    onClick={() => setLockedStep(null)}
                  >
                    show all 25 ×
                  </button>
                )}
              </>
            ) : (
              <span className="pr-filter-hint">
                hover or click any beat to trace the toolkit →
              </span>
            )}
          </div>
        </div>

        {/* Right Interactive Column (Cols 5–12): 4-Beat Loop + Connected Toolkit Ledger */}
        <div className="pr-right">
          {/* Part A: 4-Beat Operating Loop */}
          <ol
            className={`pr-loop-list ${activeId ? 'has-focus' : ''}`}
            aria-label="How I work: four-step product loop"
          >
            {PRACTICE_STEPS.map((step) => {
              const isSelected = activeId === step.id;
              const isLocked = lockedStep === step.id;
              return (
                <li key={step.id} className="pr-loop-item">
                  <button
                    type="button"
                    className={`pr-loop-btn ${isSelected ? 'is-active' : ''} ${
                      isLocked ? 'is-locked' : ''
                    }`}
                    aria-pressed={isLocked}
                    onMouseEnter={() => setHoveredStep(step.id)}
                    onMouseLeave={() => setHoveredStep(null)}
                    onFocus={() => setHoveredStep(step.id)}
                    onBlur={() => setHoveredStep(null)}
                    onClick={() => toggleLock(step.id)}
                  >
                    <span className="pr-loop-num">{step.num}</span>
                    <div className="pr-loop-main">
                      <div className="pr-loop-head">
                        <span className="pr-loop-verb">{step.verb}</span>
                        <span className="pr-loop-italic">{step.italic}</span>
                      </div>
                      <p className="pr-loop-summary">{step.summary}</p>
                      <span className="pr-loop-proof">{step.proof}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Part B: Connected Toolkit Index (Methods / Tools / Technical) */}
          <div className="pr-toolkit" aria-label="Methods, tools, and technical capabilities">
            <div className="pr-toolkit-head">
              <span className="pr-toolkit-kicker">(toolkit index)</span>
              <span className="pr-toolkit-note">
                {activeStep
                  ? `highlighted for ${activeStep.num} ${activeStep.verb.toLowerCase()}`
                  : 'methods · tools · technical'}
              </span>
            </div>

            <div className="pr-toolkit-groups">
              {skillsSection.groups.map((group) => (
                <div key={group.category} className="pr-toolkit-row">
                  <h3 className="pr-toolkit-cat">{group.category}</h3>
                  <ul className="pr-toolkit-items">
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
      </div>
    </section>
  );
}
