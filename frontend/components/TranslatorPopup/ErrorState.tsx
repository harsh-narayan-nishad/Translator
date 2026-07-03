import type { TranslationErrorState } from "@/types/translation";
import { WarningIcon } from "@/components/TranslatorPopup/icons";

interface ErrorStateProps {
  error: TranslationErrorState;
  onRetry: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className="tp-error" role="alert">
      <WarningIcon />
      <p className="tp-error-text">{error.message}</p>
      <button type="button" onClick={onRetry} className="tp-retry-btn">
        Try again
      </button>
    </div>
  );
}
