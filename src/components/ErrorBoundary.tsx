import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || '알 수 없는 오류가 발생했습니다.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#110E0C] p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#181411] border border-[#DEBD8A]/22 p-6 space-y-4 shadow-[0_22px_50px_rgba(0,0,0,0.75)]">
            <h1 className="font-fantasy text-lg font-bold text-[#F5EFE6]">
              화면을 불러오는 중 오류가 발생했습니다
            </h1>
            <p className="text-sm text-[#C7B8A6] leading-relaxed">
              네트워크 연결이나 데이터 권한 상태를 확인한 뒤 다시 시도해 주세요.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#E5B969] hover:bg-[#F0C97D] text-[#14100C] text-sm font-extrabold cursor-pointer transition-colors"
            >
              페이지 새로고침
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
