import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';
import { STORAGE_KEYS } from '../utils/storage';

interface RootErrorBoundaryProps {
  children: ReactNode;
}

interface RootErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class RootErrorBoundary extends Component<
  RootErrorBoundaryProps,
  RootErrorBoundaryState
> {
  state: RootErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): RootErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع في نواة التطبيق.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[RootErrorBoundary]', error, info.componentStack);
  }

  private handleRecover = () => {
    this.setState({ hasError: false, message: '' });
  };

  private handleResetShellState = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.workspace);
      localStorage.removeItem(STORAGE_KEYS.legacyWorkspace);
    } catch {
      // Ignore storage errors
    }
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-white flex items-center justify-center p-6 text-[#0F172A]"
        >
          <div className="w-full max-w-md erp-panel rounded-2xl p-7 text-center space-y-4">
            <div className="w-12 h-12 mx-auto erp-asym-btn bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-base font-bold text-[#0F172A]">
                تعذّر استمرار واجهة «ميزان برو»
              </h1>
              <p className="text-xs text-[#475569] leading-relaxed">
                {this.state.message}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-2 flex-wrap">
              <button
                type="button"
                onClick={this.handleRecover}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold erp-asym-btn-sm erp-btn-primary cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة التشغيل</span>
              </button>
              <button
                type="button"
                onClick={this.handleResetShellState}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold erp-asym-btn-sm erp-btn-secondary cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>تصفير التبويبات المفتوحة</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
