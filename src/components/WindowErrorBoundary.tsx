import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';

interface WindowErrorBoundaryProps {
  windowTitle: string;
  onCloseWindow: () => void;
  children: ReactNode;
}

interface WindowErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class WindowErrorBoundary extends Component<
  WindowErrorBoundaryProps,
  WindowErrorBoundaryState
> {
  state: WindowErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): WindowErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'حدث خطأ غير متوقع أثناء عرض هذه النافذة.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[WindowErrorBoundary:${this.props.windowTitle}]`, error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full max-w-[1640px] mx-auto flex-1 flex flex-col">
          <section className="erp-panel rounded-2xl overflow-hidden flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="max-w-md space-y-4">
              <div className="w-12 h-12 mx-auto erp-asym-btn bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-base font-bold text-[#0F172A]">
                  تعذر تشغيل نافذة «{this.props.windowTitle}»
                </h2>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {this.state.errorMessage}
                </p>
              </div>
              <div className="flex items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold erp-asym-btn-sm erp-btn-primary cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة تحميل النافذة</span>
                </button>
                <button
                  type="button"
                  onClick={this.props.onCloseWindow}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold erp-asym-btn-sm erp-btn-secondary cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>إغلاق التبويب</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      );
    }

    return this.props.children;
  }
}
