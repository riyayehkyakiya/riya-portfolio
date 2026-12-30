import { useId, useState } from 'react';
import { portfolioData } from '../data/portfolio';
import PixelHeading from './PixelHeading';

const PROCESS_STAGES = [
  {
    id: 'signal',
    num: '1',
    code: '01',
    line: 'start with the user signal',
    detail: 'separate what people say from where they actually stall.',
    skills: [
      'User Discovery',
      'User Research',
      'Surveys',
      'Funnel & Cohort Analysis',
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
    ],
  },
  {
    id: 'test',
    num: '3',
    code: '03',
    line: 'test small and fast',
    detail: 'prototype in design or code early so the interaction holds up before build.',
    skills: [
      'UI/UX Design',
      'Graphic Design',
      'LLM Prototyping',
      'Prompt Engineering',
      'Vibe Coding',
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
    ],
  },
];

function TechStackIcon({ id }) {
  const rawId = useId();
  const canvaGradId = `canva-grad-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  switch (id) {
    case 'figma':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="30" height="30" rx="7" fill="#1E1E1E" />
          <path d="M12.8 6.4H16V12.8H12.8A3.2 3.2 0 0 1 12.8 6.4Z" fill="#F24E1E" />
          <path d="M16 6.4H19.2A3.2 3.2 0 0 1 19.2 12.8H16V6.4Z" fill="#FF7262" />
          <path d="M12.8 12.8H16V19.2H12.8A3.2 3.2 0 0 1 12.8 12.8Z" fill="#A259FF" />
          <circle cx="19.2" cy="16" r="3.2" fill="#1ABCFE" />
          <path d="M12.8 19.2H16V22.4A3.2 3.2 0 1 1 12.8 19.2Z" fill="#0ACF83" />
        </svg>
      );

    case 'canva':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient
              id={canvaGradId}
              x1="2"
              y1="2"
              x2="30"
              y2="30"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#00C4CC" />
              <stop offset="55%" stopColor="#5A32FA" />
              <stop offset="100%" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="14.5" fill={`url(#${canvaGradId})`} />
          <path
            d="M21.8 19.6c-1.5 2.4-4 3.9-6.6 3.9-3.6 0-5.8-2.6-5.8-6.4 0-4.7 3.4-8.8 7.9-8.8 2.6 0 4.4 1.4 4.4 3.3 0 1.4-.9 2.3-2 2.3-.9 0-1.5-.5-1.5-1.2 0-.6.5-1 .8-1.4.2-.2.3-.4.3-.6 0-.5-.7-.9-1.8-.9-2.8 0-4.9 3.1-4.9 6.9 0 2.7 1.3 4.4 3.5 4.4 1.7 0 3.3-1 4.4-2.5.4-.5 1-.6 1.4-.2.4.4.3 1-.1 1.6z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'html':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M4.5 2.5L6.7 26.7L16 29.5L25.3 26.7L27.5 2.5H4.5Z" fill="#E34F26" />
          <path d="M16 4.7V27.4L23.5 25.2L25.4 4.7H16Z" fill="#EF652A" />
          <path d="M16 9H9.2L9.9 17.1H16V14.1H12.6L12.3 12H16V9Z" fill="#EBEBEB" />
          <path d="M16 21.2L12.9 20.4L12.7 18.4H10.1L10.5 22.6L16 24.3V21.2Z" fill="#EBEBEB" />
          <path d="M16 9H22.8L22.5 12H16V9Z" fill="#FFFFFF" />
          <path
            d="M16 14.1H22.3L21.5 22.6L16 24.3V21.2L18.9 20.4L19.2 17.1H16V14.1Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'css':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M4.5 2.5L6.7 26.7L16 29.5L25.3 26.7L27.5 2.5H4.5Z" fill="#1572B6" />
          <path d="M16 4.7V27.4L23.5 25.2L25.4 4.7H16Z" fill="#33A9DC" />
          <path d="M16 9H9.2L9.5 12H16V9Z" fill="#EBEBEB" />
          <path d="M16 14.1H9.7L10 17.1H16V14.1Z" fill="#EBEBEB" />
          <path d="M16 21.2L12.9 20.4L12.7 18.4H10.1L10.5 22.6L16 24.3V21.2Z" fill="#EBEBEB" />
          <path
            d="M16 9H22.8L21.5 22.6L16 24.3V21.2L18.9 20.4L19.2 17.1H16V14.1H19.5L19.8 12H16V9Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'sql':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M5.5 6.4V11.5A10.5 3.2 0 0 0 26.5 11.5V6.4H5.5Z" fill="#00758F" />
          <ellipse cx="16" cy="6.4" rx="10.5" ry="3.2" fill="#1A95B0" />
          <path
            d="M5.5 13.4V18A10.5 3.2 0 0 0 26.5 18V13.4A10.5 3.2 0 0 1 5.5 13.4Z"
            fill="#00758F"
          />
          <path
            d="M5.5 19.9V24.6A10.5 3.2 0 0 0 26.5 24.6V19.9A10.5 3.2 0 0 1 5.5 19.9Z"
            fill="#005E73"
          />
          <rect
            x="4.5"
            y="17.8"
            width="23"
            height="10.8"
            rx="2.8"
            fill="#F29111"
            stroke="#FAF6EF"
            strokeWidth="1.1"
          />
          <text
            x="16"
            y="25.9"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.2"
            fontWeight="800"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            letterSpacing="0.5"
          >
            SQL
          </text>
        </svg>
      );

    case 'python':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M15.8 3.2c-6.5 0-6.1 2.8-6.1 2.8v2.9h6.2v.9H7.2s-4-.5-4 6.1 3.5 6.3 3.5 6.3h2.1v-3s-.1-3.5 3.4-3.5h5.9s3.3.1 3.3-3.2V6.6s.5-3.4-5.6-3.4zm-3.3 2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z"
            fill="#3776AB"
          />
          <path
            d="M16.2 28.8c6.5 0 6.1-2.8 6.1-2.8v-2.9h-6.2v-.9h8.7s4 .5 4-6.1-3.5-6.3-3.5-6.3h-2.1v3s.1 3.5-3.4 3.5h-5.9s-3.3-.1-3.3 3.2v5.9s-.5 3.4 5.6 3.4zm3.3-2a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2z"
            fill="#FFD43B"
          />
        </svg>
      );

    case 'powerbi':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="17.5" y="3" width="8.5" height="26" rx="2" fill="#C88A04" />
          <rect x="11.8" y="10" width="8.5" height="19" rx="2" fill="#E6AD10" />
          <rect x="6" y="17" width="8.5" height="12" rx="2" fill="#F2C811" />
        </svg>
      );

    case 'excel':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="11" y="4" width="18" height="24" rx="2" fill="#185C37" />
          <path d="M11 6a2 2 0 0 1 2-2h7v6h-9V6z" fill="#21A366" />
          <path d="M20 4h7a2 2 0 0 1 2 2v4h-9V4z" fill="#33C481" />
          <rect x="11" y="10" width="9" height="6" fill="#107C41" />
          <rect x="20" y="10" width="9" height="6" fill="#21A366" />
          <rect x="20" y="16" width="9" height="6" fill="#107C41" />
          <rect x="3" y="8" width="16" height="16" rx="2" fill="#107C41" />
          <path
            d="M7.1 11.4h2.3l1.7 3.2 1.7-3.2h2.2l-2.7 4.6 2.8 4.6h-2.3l-1.8-3.3-1.8 3.3H7l2.8-4.6-2.7-4.6z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'ga':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="22" y="4" width="6.2" height="24" rx="3.1" fill="#E37400" />
          <rect x="12.9" y="12.5" width="6.2" height="15.5" rx="3.1" fill="#F9AB00" />
          <circle cx="6.9" cy="24.9" r="3.1" fill="#F9AB00" />
        </svg>
      );

    case 'amplitude':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="14.5" fill="#1E61F0" />
          <path
            d="M6.4 18.8c1.5 0 2.5-.9 3.5-3.1l2.8-6.4c.5-1.1 1.2-1.7 2.1-1.7.9 0 1.6.6 2 1.8l3.5 11.4c.4 1.3.9 1.9 1.6 1.9.8 0 1.5-.8 2.2-2.6l1.9.8c-.9 2.7-2.4 4.1-4.3 4.1-1.8 0-3-1.2-3.7-3.5l-3.2-10.3-2.6 5.9c-1.2 2.8-2.9 4.2-5.3 4.2h-.5v-2.5z"
            fill="#FFFFFF"
          />
          <path d="M10.4 17.5h9.5" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    case 'notion':
      return (
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M5.2 7.6L21.2 5.2L25.6 8.2V25.2L9.6 27.6L5.2 24.6Z"
            fill="#191919"
            stroke="#191919"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M6.4 7.7L20.9 5.5L24.2 7.8L9.8 9.9Z" fill="#FFFFFF" />
          <path d="M10.4 11.4L24.4 9.3V24.1L10.4 26.2Z" fill="#FFFFFF" />
          <path
            d="M12.2 13.7l3.2-.5 4.4 6.8v-6.4l-1.1.2v-1l3.8-.6v1l-1 .2v8.9l-2 .3-4.7-7.1v6.6l1.1-.2v1l-3.7.6v-1l1.1-.2v-7.5l-1.1.2v-1.2z"
            fill="#191919"
          />
        </svg>
      );

    default:
      return null;
  }
}

/**
 * ProcessSection (Menu 03):
 * Single-screen Evrone-inspired layout with movable pixel heading + manifesto above,
 * full-width 4-column rail of oversized numerals with click-to-expand stage details,
 * pure-skill Space Mono tags, and an auto-scrolling tech stack marquee band below.
 */
export default function ProcessSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredTool, setHoveredTool] = useState('');
  const techStack = portfolioData.skillsSection?.techStack || [];

  const handleKeyDown = (event, index) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index + 1) % PROCESS_STAGES.length);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index - 1 + PROCESS_STAGES.length) % PROCESS_STAGES.length);
    }
  };

  return (
    <section
      id="process-section"
      aria-labelledby="process-heading"
      className="rd-process-section"
    >
      <div className="pr-stage">
        <div className="pr-core">
          <div className="pr-header">
            <PixelHeading id="process-heading" text="process" align="left" />
            <p className="pr-intro">
              how i approach product problems, make decisions, and the skills i bring to each stage.
            </p>
          </div>

          <div
            className="pr-evrone-rail"
            role="list"
            aria-label="Four-stage product problem-solving process"
          >
            {PROCESS_STAGES.map((stage, index) => {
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
                    data-no-cta-cursor=""
                    aria-expanded={isActive}
                    aria-controls={`pr-panel-${stage.id}`}
                    onClick={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    onKeyDown={(event) => handleKeyDown(event, index)}
                  >
                    <span className="pr-col-num" aria-hidden="true">
                      {stage.num}
                    </span>

                    <span id={`pr-panel-${stage.id}`} className="pr-col-body">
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

        <div className="pr-stack-band" aria-label="Tech stack">
          <div className="pr-stack-row">
            <div className="pr-stack-label-wrap">
              <span className="pr-stack-label">STACK</span>
              <span className={`pr-stack-active ${hoveredTool ? 'is-hovered' : ''}`}>
                {hoveredTool || `${techStack.length} tools`}
              </span>
            </div>

            <div className="pr-stack-track" data-no-cta-cursor="">
              <div className="pr-stack-belt">
                {[0, 1].map((copyIdx) => (
                  <div
                    key={copyIdx}
                    className="pr-stack-group"
                    aria-hidden={copyIdx === 1 ? 'true' : undefined}
                  >
                    {techStack.map((tool) => (
                      <span
                        key={tool.id}
                        className="pr-stack-item"
                        role="img"
                        tabIndex={copyIdx === 0 ? 0 : -1}
                        aria-label={tool.name}
                        title={tool.name}
                        data-no-cta-cursor=""
                        onMouseEnter={() => setHoveredTool(tool.name)}
                        onMouseLeave={() => setHoveredTool('')}
                        onFocus={() => setHoveredTool(tool.name)}
                        onBlur={() => setHoveredTool('')}
                      >
                        <TechStackIcon id={tool.id} />
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
