import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Unexpected rendering error" };
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: "" });
    this.props.onRetry?.();
  };

  render() {
    const activeError = this.props.error;
    if (this.state.hasError || activeError) {
      const message =
        typeof activeError === "string"
          ? activeError
          : activeError?.message || this.state.message || "Unexpected analysis error";
      return (
        <section className="wg-card p-6 text-sm" role="alert">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[var(--wg-evan-fg)]" aria-hidden="true" />
            <div className="space-y-3">
              <div>
                <h2 className="text-base font-semibold">Unable to complete analysis</h2>
                <p className="mt-1 text-[var(--wg-ink2)]">{message}</p>
              </div>
              <button type="button" className="wg-btn-outline" onClick={this.handleRetry}>
                <RotateCcw size={14} aria-hidden="true" />
                Retry
              </button>
            </div>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}
