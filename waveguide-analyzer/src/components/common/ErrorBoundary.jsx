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

  render() {
    if (this.state.hasError) {
      return (
        <section className="wg-card p-6 text-sm" role="alert">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[var(--wg-evan-fg)]" />
            <div className="space-y-3">
              <div>
                <h2 className="text-base font-semibold">Unable to render this view</h2>
                <p className="mt-1 text-[var(--wg-ink2)]">{this.state.message}</p>
              </div>
              <button
                type="button"
                className="wg-btn-outline"
                onClick={() => this.setState({ hasError: false, message: "" })}
              >
                <RotateCcw size={14} />
                Retry view
              </button>
            </div>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}
