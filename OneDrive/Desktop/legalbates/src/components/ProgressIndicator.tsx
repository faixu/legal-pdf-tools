import React from 'react';
import { CheckCircle, Loader2, XCircle, AlertCircle } from 'lucide-react';

interface ProgressIndicatorProps {
  stage: 'idle' | 'preparing' | 'processing' | 'finalizing' | 'complete' | 'error';
  progress: number;
  message: string;
  details?: string[];
  onCancel?: () => void;
  showCancel?: boolean;
}

const STAGE_CONFIG = {
  preparing: { label: 'Preparing', icon: Loader2, color: 'text-nordic-accent-navy' },
  processing: { label: 'Processing', icon: Loader2, color: 'text-nordic-accent-navy' },
  finalizing: { label: 'Finalizing', icon: Loader2, color: 'text-nordic-accent-navy' },
  complete: { label: 'Complete', icon: CheckCircle, color: 'text-emerald-600' },
  error: { label: 'Error', icon: XCircle, color: 'text-nordic-accent-crimson' },
  idle: { label: 'Ready', icon: Loader2, color: 'text-nordic-muted' },
};

export function ProgressIndicator({
  stage,
  progress,
  message,
  details = [],
  onCancel,
  showCancel = false,
}: ProgressIndicatorProps) {
  const config = STAGE_CONFIG[stage];
  const Icon = config.icon;

  const isActive = ['preparing', 'processing', 'finalizing'].includes(stage);

  return (
    <div className="card p-4 animate-fade-in" role="status" aria-live="polite">
      <div className="flex items-start gap-4">
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${isActive ? 'bg-nordic-accent-navy/10' : stage === 'complete' ? 'bg-emerald-50' : 'bg-nordic-accent-crimson/10'}`}>
          <Icon className={`w-5 h-5 ${config.color} ${isActive ? 'animate-spin' : ''}`} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <span className={`text-sm font-medium ${stage === 'error' ? 'text-nordic-accent-crimson' : stage === 'complete' ? 'text-emerald-700' : 'text-nordic-heading'}`}>
              {config.label}
            </span>
            {showCancel && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="btn-ghost text-nordic-muted text-sm px-2 py-1"
              >
                Cancel
              </button>
            )}
          </div>

          <p className="text-nordic-body mt-1">{message}</p>

          <div className="progress-bar mt-3">
            <div
              className={`progress-bar-fill ${stage === 'error' ? 'bg-nordic-accent-crimson' : stage === 'complete' ? 'bg-emerald-600' : ''}`}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${config.label} progress`}
            />
          </div>

          <p className="text-nordic-caption text-nordic-muted mt-1 text-right">
            {Math.round(progress)}%
          </p>

          {details.length > 0 && (
            <div className="mt-3 space-y-1">
              {details.map((detail, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 text-nordic-caption text-nordic-muted"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-nordic-border flex-shrink-0" />
                  <span>{detail}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {stage === 'error' && (
        <div className="mt-4 p-3 bg-nordic-accent-crimson/5 border border-nordic-accent-crimson/20 rounded-editorial">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-nordic-accent-crimson mt-0.5" />
            <p className="text-nordic-body text-nordic-accent-crimson">
              Processing failed. Please try again or contact support if the issue persists.
            </p>
          </div>
        </div>
      )}

      {stage === 'complete' && (
        <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-editorial">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600" />
            <p className="text-nordic-body text-emerald-700">
              Processing complete! Your file is ready for download.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProcessingSteps({ currentStep, totalSteps, steps }: {
  currentStep: number;
  totalSteps: number;
  steps: string[];
}) {
  return (
    <div className="space-y-3" role="list" aria-label="Processing steps">
      {steps.map((step, index) => {
        const isComplete = index < currentStep;
        const isCurrent = index === currentStep;
        const stepNumber = index + 1;

        return (
          <div
            key={step}
            className={`flex items-center gap-3 transition-colors ${
              isComplete ? 'text-emerald-700' :
              isCurrent ? 'text-nordic-accent-navy' :
              'text-nordic-muted'
            }`}
            role="listitem"
          >
            <div
              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                isComplete ? 'bg-emerald-100 text-emerald-700' :
                isCurrent ? 'bg-nordic-accent-navy/10 text-nordic-accent-navy animate-pulse' :
                'bg-nordic-off-white border border-nordic-border text-nordic-muted'
              }`}
            >
              {isComplete ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                stepNumber
              )}
            </div>
            <span className="text-nordic-body text-sm">{step}</span>
            {isCurrent && (
              <span className="text-nordic-caption text-nordic-accent-navy animate-pulse">
                In progress...
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}