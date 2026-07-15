"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

export interface SpecimenBoundaryProps {
  children: ReactNode;
  title?: string;
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface SpecimenBoundaryState { error: Error | null; }

export class SpecimenBoundary extends Component<SpecimenBoundaryProps, SpecimenBoundaryState> {
  state: SpecimenBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): SpecimenBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <section role="status" aria-live="polite" data-auora-specimen-error="true">
          <strong>{this.props.title ?? "Specimen unavailable"}</strong>
          <p>The renderer failed safely. Source, installation, and verification details remain available.</p>
        </section>
      );
    }
    return this.props.children;
  }
}
