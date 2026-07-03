interface TranslationFlowProps {
  originalText: string;
  translatedText: string;
}

/**
 * The popup's signature element: original text flowing into translated
 * text, joined by a small animated gradient arrow. This is the one
 * deliberately "designed" moment in an otherwise quiet, restrained UI.
 */
export function TranslationFlow({ originalText, translatedText }: TranslationFlowProps) {
  return (
    <div className="tp-flow">
      <p className="tp-original">{originalText}</p>

      <div className="tp-divider" aria-hidden="true">
        <span className="tp-divider-line" />
        <svg
          className="tp-divider-arrow"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M12 4v14m0 0 6-6m-6 6-6-6"
            stroke="url(#tp-arrow-gradient)"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="tp-arrow-gradient" x1="0" y1="0" x2="24" y2="24">
              <stop offset="0%" stopColor="var(--tp-accent-from)" />
              <stop offset="100%" stopColor="var(--tp-accent-to)" />
            </linearGradient>
          </defs>
        </svg>
        <span className="tp-divider-line" />
      </div>

      <p className="tp-translated">{translatedText}</p>
    </div>
  );
}
