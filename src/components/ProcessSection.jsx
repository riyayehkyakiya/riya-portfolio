import { useState } from 'react';
import { portfolioData } from '../data/portfolio';

const PROCESS_BEATS = [
  {
    id: 'discover',
    num: '01',
    label: 'discover',
    title: 'Find the real friction',
    summary:
      'Pull apart funnels, cohorts, and user conversations to separate what people say from where they actually stall.',
    proof: 'aura skip patterns · pixelpay d3–d7 drop-off · olist sla leakage',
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
    id: 'frame',
    num: '02',
    label: 'frame',
    title: 'Frame and size the bet',
    summary:
      'Quantify upside with honest denominators, map trade-offs, and cut scope down to the highest-leverage bet.',
    proof: 'star schema sizing · rice scoring · prd & scope trade-offs',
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
    id: 'design',
    num: '03',
    label: 'design',
    title: 'Prototype the interaction',
    summary:
      'Move from rough flows to Figma screens or working code prototypes early so the UX holds up before engineering builds.',
    proof: 'figma flows · live aura prototype · prompt & ui iteration',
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
    id: 'validate',
    num: '04',
    label: 'validate',
    title: 'Ship with clear guardrails',
    summary:
      'Run unit-matched experiments with pre-committed success bars, eval rubrics, and stop-loss rules so bad bets stop early.',
    proof: 'unit-matched a/b tests · ≥ 4.2/5 eval bar · 7-day stop-loss',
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
 * Minimal mechanical-editorial ledger over the moving-pixel canvas:
 * Stationary `process` heading + 4 crisp hairline stages + borderless linked toolkit.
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
      <div className="pr-page-head">
        <div className="pr-page-head-inner">
          <h1 id="process-heading" className="rd-page-title">
            process
          </h1>
        </div>
      </div>

      <div className="pr-stage">
        {/* Left: 4-Stage Editorial Ledger */}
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
                    <span className="pr-loop-num" aria-hidden="true">
                      {beat.num}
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
                    ? `${activeBeat.num} · ${activeBeat.label} · ${activeBeat.skills.length} linked`
                    : 'hover or click a stage'}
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
