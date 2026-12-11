import React from 'react';
import { LoaderCircle, TriangleAlert } from 'lucide-react';

interface DashboardSectionStateProps {
  title: string;
  message: string;
  isLoading?: boolean;
}

export const DashboardSectionState: React.FC<DashboardSectionStateProps> = ({
  title,
  message,
  isLoading = false,
}) => (
  <div
    role={isLoading ? 'status' : 'alert'}
    aria-live="polite"
    className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-cato-border bg-white px-5 py-4 text-left shadow-card"
  >
    {isLoading ? (
      <LoaderCircle aria-hidden="true" className="h-5 w-5 shrink-0 animate-spin text-cato-navy" />
    ) : (
      <TriangleAlert aria-hidden="true" className="h-5 w-5 shrink-0 text-amber-600" />
    )}
    <div className="min-w-0">
      <p className="text-sm font-semibold text-cato-navy">{title}</p>
      <p className="mt-0.5 text-xs text-cato-muted">{message}</p>
    </div>
  </div>
);
