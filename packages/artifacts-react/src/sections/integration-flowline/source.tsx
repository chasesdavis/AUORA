"use client";

import {
  forwardRef,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";

import "./styles.css";

export type IntegrationFlowlineEvidence = {
  label: string;
  detail: string;
  status: "not-run";
};

export type IntegrationFlowlinePhase = {
  id: string;
  marker: string;
  title: string;
  summary: string;
  file: string;
  language: string;
  code: readonly string[];
  evidence: readonly IntegrationFlowlineEvidence[];
};

export interface IntegrationFlowlineProps extends HTMLAttributes<HTMLElement> {
  eyebrow?: string;
  title: string;
  description: string;
  phases: readonly IntegrationFlowlinePhase[];
  activePhaseId?: string;
  defaultActivePhaseId?: string;
  accent?: string;
  onPhaseChange?: (phase: IntegrationFlowlinePhase, index: number) => void;
}

type IntegrationFlowlineStyle = CSSProperties & {
  "--flowline-accent"?: string;
};

type IntegrationFlowlineLineStyle = CSSProperties & {
  "--flowline-line-index"?: number;
};

function wrapPhaseIndex(index: number, total: number): number {
  return (index + total) % total;
}

export const IntegrationFlowline = forwardRef<HTMLElement, IntegrationFlowlineProps>(
  function IntegrationFlowline(
    {
      eyebrow = "Integration fieldnote",
      title,
      description,
      phases,
      activePhaseId,
      defaultActivePhaseId,
      accent = "#ffb347",
      onPhaseChange,
      className,
      style,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      ...sectionProps
    },
    ref,
  ) {
    const instanceId = useId();
    const titleId = `${instanceId}-title`;
    const descriptionId = `${instanceId}-description`;
    const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const fallbackPhaseId = defaultActivePhaseId ?? phases[0]?.id ?? "";
    const [internalPhaseId, setInternalPhaseId] = useState(fallbackPhaseId);
    const requestedPhaseId = activePhaseId ?? internalPhaseId;
    const requestedIndex = phases.findIndex((phase) => phase.id === requestedPhaseId);
    const currentIndex = requestedIndex >= 0 ? requestedIndex : 0;
    const currentPhase = phases[currentIndex];
    const classes = ["integration-flowline", className].filter(Boolean).join(" ");
    const mergedStyle: IntegrationFlowlineStyle = {
      "--flowline-accent": accent,
      ...style,
    };

    function selectPhase(index: number, shouldFocus = false) {
      const phase = phases[index];
      if (!phase) return;

      if (activePhaseId === undefined) setInternalPhaseId(phase.id);
      onPhaseChange?.(phase, index);
      if (shouldFocus) tabRefs.current[index]?.focus();
    }

    function handlePhaseKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
      if (phases.length === 0) return;

      let nextIndex: number | undefined;
      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown":
          nextIndex = wrapPhaseIndex(index + 1, phases.length);
          break;
        case "ArrowLeft":
        case "ArrowUp":
          nextIndex = wrapPhaseIndex(index - 1, phases.length);
          break;
        case "Home":
          nextIndex = 0;
          break;
        case "End":
          nextIndex = phases.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      selectPhase(nextIndex, true);
    }

    return (
      <section
        {...sectionProps}
        ref={ref}
        className={classes}
        style={mergedStyle}
        aria-labelledby={ariaLabelledBy ?? titleId}
        aria-describedby={ariaDescribedBy ?? descriptionId}
      >
        <header className="integration-flowline__header">
          <div className="integration-flowline__heading-block">
            <p className="integration-flowline__eyebrow">
              <span aria-hidden="true">IF</span>
              {eyebrow}
            </p>
            <h2 id={titleId}>{title}</h2>
          </div>
          <p id={descriptionId} className="integration-flowline__description">
            {description}
          </p>
        </header>

        {currentPhase ? (
          <div className="integration-flowline__workspace">
            <nav className="integration-flowline__route" aria-label="Integration phases">
              <div className="integration-flowline__route-meta" aria-hidden="true">
                <span>Route</span>
                <span>{String(phases.length).padStart(2, "0")} handoffs</span>
              </div>

              <div className="integration-flowline__tabs" role="tablist">
                {phases.map((phase, index) => {
                  const selected = index === currentIndex;
                  const tabId = `${instanceId}-tab-${index}`;
                  const panelId = `${instanceId}-panel`;

                  return (
                    <button
                      className="integration-flowline__phase"
                      data-active={selected ? "true" : "false"}
                      id={tabId}
                      key={phase.id}
                      onClick={() => selectPhase(index)}
                      onKeyDown={(event) => handlePhaseKeyDown(event, index)}
                      ref={(node) => {
                        tabRefs.current[index] = node;
                      }}
                      role="tab"
                      type="button"
                      aria-controls={panelId}
                      aria-selected={selected}
                      tabIndex={selected ? 0 : -1}
                    >
                      <span className="integration-flowline__phase-marker">{phase.marker}</span>
                      <span className="integration-flowline__phase-copy">
                        <strong>{phase.title}</strong>
                        <span>{phase.summary}</span>
                      </span>
                      <span className="integration-flowline__phase-arrow" aria-hidden="true">↗</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            <article
              className="integration-flowline__dossier"
              id={`${instanceId}-panel`}
              key={currentPhase.id}
              role="tabpanel"
              tabIndex={0}
              aria-labelledby={`${instanceId}-tab-${currentIndex}`}
            >
              <div className="integration-flowline__dossier-bar">
                <span className="integration-flowline__file">
                  <span aria-hidden="true" />
                  {currentPhase.file}
                </span>
                <span>{currentPhase.language}</span>
              </div>

              <div className="integration-flowline__code-wrap">
                <pre aria-label={`${currentPhase.title} source example`}>
                  <code>
                    {currentPhase.code.map((line, index) => {
                      const lineStyle: IntegrationFlowlineLineStyle = {
                        "--flowline-line-index": index,
                      };

                      return (
                        <span className="integration-flowline__code-line" key={`${index}-${line}`} style={lineStyle}>
                          <span className="integration-flowline__line-number" aria-hidden="true">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span>{line || " "}</span>
                        </span>
                      );
                    })}
                  </code>
                </pre>
              </div>

              <div className="integration-flowline__evidence">
                <div className="integration-flowline__evidence-intro">
                  <span>Evidence queue</span>
                  <p>These checks are attached to the handoff, not presented as completed claims.</p>
                </div>
                <ul>
                  {currentPhase.evidence.map((item) => (
                    <li key={item.label}>
                      <span className="integration-flowline__evidence-mark" aria-hidden="true" />
                      <span className="integration-flowline__evidence-copy">
                        <strong>{item.label}</strong>
                        <span>{item.detail}</span>
                      </span>
                      <span className="integration-flowline__evidence-state">
                        <span className="integration-flowline__visually-hidden">Status: </span>
                        {item.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>
        ) : (
          <p className="integration-flowline__empty" role="status">
            Add at least one integration phase to reveal the route.
          </p>
        )}

        <footer className="integration-flowline__footer" aria-hidden="true">
          <span>Exact source</span>
          <span>Human-readable handoffs</span>
          <span>Claims wait for evidence</span>
        </footer>
      </section>
    );
  },
);
