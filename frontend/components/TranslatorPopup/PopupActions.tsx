import type { Language, LanguageCode } from "@/types/translation";
import { CopyButton } from "@/components/TranslatorPopup/CopyButton";
import { LanguageDropdown } from "@/components/TranslatorPopup/LanguageDropdown";
import { SwapIcon, RefreshIcon, CloseIcon } from "@/components/TranslatorPopup/icons";

interface PopupActionsProps {
  translatedText: string;
  languages: Language[];
  targetLanguage: LanguageCode;
  onChangeTargetLanguage: (code: LanguageCode) => void;
  onSwap: () => void;
  onRetranslate: () => void;
  onClose: () => void;
}

export function PopupActions({
  translatedText,
  languages,
  targetLanguage,
  onChangeTargetLanguage,
  onSwap,
  onRetranslate,
  onClose,
}: PopupActionsProps) {
  return (
    <div className="tp-actions">
      <div className="tp-actions-row">
        <CopyButton text={translatedText} />

        <button type="button" onClick={onSwap} className="tp-action-btn" title="Swap languages">
          <SwapIcon />
          <span>Swap</span>
        </button>

        <button
          type="button"
          onClick={onRetranslate}
          className="tp-action-btn"
          title="Translate again"
        >
          <RefreshIcon />
          <span>Retry</span>
        </button>

        <button type="button" onClick={onClose} className="tp-action-btn tp-action-close" title="Close">
          <CloseIcon />
        </button>
      </div>

      <LanguageDropdown
        languages={languages}
        value={targetLanguage}
        onChange={onChangeTargetLanguage}
        excludeAuto
      />
    </div>
  );
}
