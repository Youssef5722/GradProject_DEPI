
import { useEffect, useRef, useState } from 'react';

export default function AiAssist({
  value = '',
  onGenerate,
  onAccept,
  generateLabel,
  disabled = false,
  disabledReason = '',
  compareOriginal = false,
  discardLabel = 'Discard',
}) {
  const [status, setStatus] = useState('idle');
  const [suggestion, setSuggestion] = useState('');
  const [error, setError] = useState('');
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const hasText = Boolean(value?.trim());

  async function handleGenerate() {
    if (disabled) return;

    try {
      setStatus('loading');
      setError('');
      setSuggestion('');

      const result = await onGenerate();

      if (!isMountedRef.current) return;

      if (!result || typeof result !== 'string' || !result.trim()) {
        throw new Error('AI did not return a valid suggestion.');
      }

      setSuggestion(result.trim());
      setStatus('result');
    } catch (err) {
      if (!isMountedRef.current) return;

      setError(
        err.userMessage ||
        err.message ||
        'Something went wrong. Please try again.'
      );
      setStatus('error');
    }
  }

  function handleAccept() {
    onAccept(suggestion);
    setSuggestion('');
    setStatus('idle');
  }

  function handleDiscard() {
    setSuggestion('');
    setError('');
    setStatus('idle');
  }

  return (
    <div className="mt-3">
      {status === 'idle' && (
        <>
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={handleGenerate}
            disabled={disabled}
          >
            ✨ {generateLabel || (hasText ? 'Improve with AI' : 'Generate with AI')}
          </button>

          {disabled && disabledReason && (
            <p className="text-muted small mt-2 mb-0">{disabledReason}</p>
          )}
        </>
      )}

      {status === 'loading' && (
        <div className="border rounded p-3 mt-2">
          <div className="d-flex align-items-center gap-2">
            <div
              className="spinner-border spinner-border-sm text-primary"
              role="status"
            />
            <span className="text-muted">
              AI is working on your content...
            </span>
          </div>
        </div>
      )}

      {status === 'result' && (
        <div className="border border-primary rounded p-3 mt-2 bg-light">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6 className="text-primary mb-0">
              ✨ AI Suggestion
            </h6>

            <span className="badge bg-primary">
              AI Generated
            </span>
          </div>

          {compareOriginal ? (
            <div className="row g-3 mb-3">
              <div className="col-12 col-md-6">
                <div className="border rounded p-2 bg-white h-100">
                  <div className="small fw-semibold text-muted mb-1">
                    Original
                  </div>
                  <p className="mb-0 small" style={{ whiteSpace: 'pre-wrap' }}>
                    {value?.trim() ? value : 'No draft description yet.'}
                  </p>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="border border-primary-subtle rounded p-2 bg-white h-100">
                  <div className="small fw-semibold text-primary mb-1">
                    AI Suggested Revision
                  </div>
                  <p className="mb-0 small" style={{ whiteSpace: 'pre-wrap' }}>
                    {suggestion}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="mb-3" style={{ whiteSpace: 'pre-wrap' }}>
              {suggestion}
            </p>
          )}

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleAccept}
            >
              Accept
            </button>

            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={handleGenerate}
            >
              Regenerate
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={handleDiscard}
            >
              {discardLabel}
            </button>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="alert alert-danger mt-2 mb-0">
          <p className="mb-2">{error}</p>

          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={handleGenerate}
            >
              Retry
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={handleDiscard}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
