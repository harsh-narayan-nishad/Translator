export function LoadingState() {
  return (
    <div className="tp-loading" role="status" aria-live="polite">
      <span className="tp-spinner" aria-hidden="true" />
      <span className="tp-loading-text">Translating…</span>
    </div>
  );
}
