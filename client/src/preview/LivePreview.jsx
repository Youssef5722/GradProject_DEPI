import { useEffect, useMemo, useRef, useState } from 'react';
import { buildHtml } from '../renderer/buildHtml.js';
import { usePortfolio } from '../store/usePortfolio.js';
import DeviceSwitcher, { DEVICE_PRESETS } from './DeviceSwitcher.jsx';
import './preview.css';

export const PREVIEW_DEBOUNCE_MS = 300;

export default function LivePreview({
  portfolio: portfolioOverride,
  debounceMs = PREVIEW_DEBOUNCE_MS,
  modes = ['desktop', 'tablet', 'mobile'],
}) {
  const { portfolio: storePortfolio } = usePortfolio();
  const portfolio = portfolioOverride ?? storePortfolio;

  const [device, setDevice] = useState('desktop');
  const [debouncedPortfolio, setDebouncedPortfolio] = useState(portfolio);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      setDebouncedPortfolio(portfolio);
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setDebouncedPortfolio(portfolio);
    }, debounceMs);

    return () => window.clearTimeout(timer);
  }, [portfolio, debounceMs]);

  const html = useMemo(() => {
    try {
      return buildHtml(debouncedPortfolio);
    } catch (error) {
      console.error('Preview generation failed:', error);
      return '';
    }
  }, [debouncedPortfolio]);

  const frameWidth = DEVICE_PRESETS[device]?.width || '100%';

  return (
    <div className="pg-live-preview">
      <div className="pg-live-preview__toolbar">
        <span className="pg-live-preview__title">Live Preview</span>
        <DeviceSwitcher device={device} onDeviceChange={setDevice} modes={modes} />
      </div>

      <div className="pg-live-preview__canvas">
        {html ? (
          <iframe
            title="Portfolio Live Preview"
            srcDoc={html}
            sandbox="allow-same-origin"
            className="pg-live-preview__frame"
            style={{ width: frameWidth }}
          />
        ) : (
          <p className="pg-live-preview__error">Unable to generate portfolio preview.</p>
        )}
      </div>
    </div>
  );
}
