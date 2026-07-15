"use client";

import { forwardRef, useId, type CSSProperties, type HTMLAttributes } from "react";

import "./styles.css";

export type ProoflineEvidenceItem = {
  label: string;
  value: string;
  detail?: string;
};

export type ProoflineHeroProps = HTMLAttributes<HTMLElement> & {
  eyebrow?: string;
  title: string;
  description: string;
  primaryAction: {
    label: string;
    href: string;
  };
  secondaryAction?: {
    label: string;
    href: string;
  };
  evidence: readonly ProoflineEvidenceItem[];
  status?: string;
  accent?: string;
};

type ProoflineStyle = CSSProperties & {
  "--proofline-accent"?: string;
};

export const ProoflineHero = forwardRef<HTMLElement, ProoflineHeroProps>(
  function ProoflineHero(
    {
      eyebrow,
      title,
      description,
      primaryAction,
      secondaryAction,
      evidence,
      status = "Evidence current",
      accent = "#f2f0e9",
      className,
      style,
      ...props
    },
    ref,
  ) {
    const titleId = useId();
    const descriptionId = useId();
    const classes = ["proofline-hero", className].filter(Boolean).join(" ");
    const mergedStyle: ProoflineStyle = {
      "--proofline-accent": accent,
      ...style,
    };

    return (
      <section
        {...props}
        ref={ref}
        className={classes}
        style={mergedStyle}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <div className="proofline-hero__signal" aria-hidden="true">
          <span />
        </div>

        <div className="proofline-hero__content">
          <div className="proofline-hero__copy">
            {eyebrow ? (
              <p className="proofline-hero__eyebrow">
                <span className="proofline-hero__eyebrow-mark" aria-hidden="true" />
                {eyebrow}
              </p>
            ) : null}
            <h1 id={titleId}>{title}</h1>
            <p id={descriptionId} className="proofline-hero__description">
              {description}
            </p>

            <div className="proofline-hero__actions">
              <a className="proofline-hero__action proofline-hero__action--primary" href={primaryAction.href}>
                <span>{primaryAction.label}</span>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h9M9 4.5 12.5 8 9 11.5" />
                </svg>
              </a>
              {secondaryAction ? (
                <a className="proofline-hero__action proofline-hero__action--secondary" href={secondaryAction.href}>
                  {secondaryAction.label}
                </a>
              ) : null}
            </div>
          </div>

          <aside className="proofline-hero__ledger" aria-label="Product evidence">
            <div className="proofline-hero__ledger-head">
              <span>Evidence ledger</span>
              <span className="proofline-hero__status">
                <span aria-hidden="true" />
                {status}
              </span>
            </div>
            <dl>
              {evidence.map((item, index) => (
                <div className="proofline-hero__evidence" key={`${item.label}-${index}`}>
                  <dt>{item.label}</dt>
                  <dd>
                    <strong>{item.value}</strong>
                    {item.detail ? <span>{item.detail}</span> : null}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <div className="proofline-hero__foot" aria-hidden="true">
          <span>01 / Intent</span>
          <span>02 / Evidence</span>
          <span>03 / Action</span>
        </div>
      </section>
    );
  },
);
