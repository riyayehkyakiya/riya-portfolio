import { useState } from 'react';
import { portfolioData } from '../data/portfolio';

const PROCESS_BEATS = [
  {
    id: 'signal',
    num: '01',
    label: 'signal',
    title: 'Start with user signal',
    summary: 'Track skips, drop-off timing, and manual workarounds before picking a solution.',
    proof: 'Aura skip cadence · PixelPay D3–D7 drop-off',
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
    label: 'sizing',
    title: 'Size upside before building',
    summary: 'Model clean schemas and deduplicated impact with honest denominators first.',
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
    label: 'test',
    title: 'Test small and fast',
    summary: 'Match the experiment unit to the mechanism before committing engineering scope.',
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
    id: 'guardrails',
    num: '04',
    label: 'guardrails',
    title: 'Set guardrails up front',
    summary: 'Lock stop-loss thresholds and eval bars before launch so misses stop early.',
    proof: '7-day stop-loss guardrails · ≥ 4.2/5 Aura eval bar',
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
 * ProcessSection (Menu 03):
 * Viki-inspired mechanical minimal layout over the moving-pixel canvas:
 * 4 hairline operating beats + borderless typographic toolkit ledger (zero pill boxes).
 */
export default function ProcessSection() {
  const { skillsSection } = portfolioData;
  const [hoveredBeat, setHoveredBeat] = useState(null);
  const [lockedBeat, setLockedBeat] = useState(null);

  const activeId = lockedBeat || hoveredBeat;
  const activeBeat = PROCESS_BEATS.find((beat) => beat.id === activeId) || null;
  const activeSkillSet = activeBeat ? new Set(activeBeat.skills) : null;

  const toggleLock = (beatId) => {
    setLockedBeat((prev) => (prev === beatId ? null : beatId));
  };

  return (
    <section
      id="process-section"
      aria-labelledby="process-heading"
      className="rd-process-section"
    >
      <div className="rd-page-head">
        <h1 id="process-heading" className="rd-page-title">
          process
        </h1>
      </div>

      <div className="pr-stage">
        {/* Left: 4-Beat Mechanical Ledger */}
        <div className="pr-loop-col">
          <ol
            className={`pr-loop-list ${activeId ? 'has-focus' : ''}`}
            aria-label="Four-step product process"
          >
            {PROCESS_BEATS.map((beat) => {
              const isSelected = activeId === beat.id;
              const isLocked = lockedBeat === beat.id;
              return (
                <li key={beat.id} className="pr-loop-item">
                  <button
                    type="button"
                    className={`pr-loop-btn ${isSelected ? 'is-active' : ''} ${
                      isLocked ? 'is-locked' : ''
                    }`}
                    aria-pressed={isLocked}
                    onMouseEnter={() => setHoveredBeat(beat.id)}
                    onMouseLeave={() => setHoveredBeat(null)}
                    onFocus={() => setHoveredBeat(beat.id)}
                    onBlur={() => setHoveredBeat(null)}
                    onClick={() => toggleLock(beat.id)}
                  >
                    <span className="pr-loop-tag">
                      [ {beat.num} · {beat.label} ]
                    </span>
                    <div className="pr-loop-main">
                      <span className="pr-loop-title">{beat.title}</span>
                      <p className="pr-loop-summary">{beat.summary}</p>
                      <span className="pr-loop-proof">{beat.proof}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Right: Borderless Typographic Toolkit Ledger */}
        <aside className="pr-toolkit-col" aria-label="Methods, tools, and technical toolkit">
          <div className="pr-toolkit">
            <div className="pr-toolkit-head">
              <div className="pr-toolkit-meta">
                <span className="pr-toolkit-kicker">[ toolkit ]</span>
                <span className="pr-toolkit-status">
                  {activeBeat
                    ? `${activeBeat.num} ${activeBeat.label} · ${activeBeat.skills.length} linked`
                    : 'hover or click a beat'}
                </span>
              </div>
              {lockedBeat && (
                <button
                  type="button"
                  className="pr-clear-btn"
                  data-cta-cursor=""
                  onClick={() => setLockedBeat(null)}
                >
                  reset ×
                </button>
              )}
            </div>

            <div className="pr-toolkit-groups">
              {skillsSection.groups.map((group) => (
                <div key={group.category} className="pr-toolkit-row">
                  <h2 className="pr-toolkit-cat">{group.category}</h2>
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
        </aside>
      </div>
    </section>
  );
}
