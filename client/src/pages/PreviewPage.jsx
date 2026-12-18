import { ArrowLeft, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  DeviceSwitch,
  ModeSwitch,
} from '../lovable/components/portfolio/DevicePreview.jsx';
import { Button } from '../lovable/components/ui/button.jsx';
import { DEVICE_WIDTH } from '../lovable/portfolio/types.js';
import DownloadSuccessModal from '../preview/DownloadSuccessModal.jsx';
import '../preview/preview.css';
import { buildHtml } from '../renderer/buildHtml.js';
import { downloadPortfolio } from '../renderer/download.js';
import { getTemplate, templates } from '../renderer/registry.js';
import { getPublishReadinessChecks } from '../renderer/validatePortfolio.js';
import { usePortfolio } from '../store/usePortfolio.js';

export const LAST_BUILDER_STEP_KEY = 'portfoliogenie:lastBuilderStep';
const VALID_BUILDER_STEPS = new Set([
  'basics',
  'about',
  'skills',
  'projects',
  'experience',
  'education',
  'extras',
  'review',
]);

function resolveLastBuilderStep(locationState) {
  const fromState = locationState?.fromStep;
  if (typeof fromState === 'string' && VALID_BUILDER_STEPS.has(fromState)) {
    return fromState;
  }
  try {
    const stored = window.sessionStorage.getItem(LAST_BUILDER_STEP_KEY);
    if (stored && VALID_BUILDER_STEPS.has(stored)) {
      return stored;
    }
  } catch {
    // Ignore sessionStorage failures in restricted environments.
  }
  return 'basics';
}

export default function PreviewPage() {
  const location = useLocation();
  const { portfolio, updateSettings } = usePortfolio();

  const [device, setDevice] = useState('desktop');
  const [exportErrors, setExportErrors] = useState([]);
  const [downloadedFileName, setDownloadedFileName] = useState('');

  const lastStep = useMemo(() => resolveLastBuilderStep(location.state), [location.state]);
  const activeTemplate = useMemo(
    () => getTemplate(portfolio?.settings?.templateId),
    [portfolio?.settings?.templateId]
  );
  const portfolioMode = portfolio?.settings?.theme?.mode === 'dark' ? 'dark' : 'light';

  const missingRequired = useMemo(
    () => getPublishReadinessChecks(portfolio).filter((check) => !check.complete),
    [portfolio]
  );

  const html = useMemo(() => {
    try {
      return buildHtml(portfolio);
    } catch (error) {
      console.error('Preview generation failed:', error);
      return '';
    }
  }, [portfolio]);

  function handleDownload() {
    const result = downloadPortfolio(portfolio);
    if (!result.ok) {
      setExportErrors(result.errors || []);
      return;
    }
    setExportErrors([]);
    setDownloadedFileName(result.fileName);
  }

  function handleModeChange(nextMode) {
    updateSettings({
      theme: {
        ...(portfolio?.settings?.theme || {}),
        mode: nextMode,
      },
    });
  }

  function handleTemplateChange(nextTemplateId) {
    const nextTemplate = getTemplate(nextTemplateId);
    updateSettings({
      templateId: nextTemplate.id,
      theme: {
        ...nextTemplate.defaultTheme,
        mode: portfolioMode,
      },
    });
  }

  const frameWidth = device === 'desktop' ? '100%' : `${DEVICE_WIDTH[device]}px`;

  return (
    <div className="pg-preview-page">
      <div className="pg-preview-toolbar" role="region" aria-label="Preview controls">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="pill" size="sm" className="h-9 px-4">
            <Link to={`/builder/${lastStep}`}>
              <ArrowLeft className="size-4" /> Back to editor
            </Link>
          </Button>

          <label className="sr-only" htmlFor="preview-template-select">
            Template
          </label>
          <select
            id="preview-template-select"
            className="h-9 rounded-full border border-border bg-background px-3.5 text-xs font-semibold text-foreground shadow-soft focus:outline-hidden focus:ring-2 focus:ring-ring"
            value={activeTemplate.id}
            onChange={(e) => handleTemplateChange(e.target.value)}
          >
            {templates.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ModeSwitch mode={portfolioMode} onChange={handleModeChange} />
          <DeviceSwitch device={device} onChange={setDevice} showLabels />
        </div>

        <Button
          type="button"
          variant="hero"
          size="sm"
          className="h-9 px-4"
          onClick={handleDownload}
        >
          <Download className="size-4" /> Download HTML
        </Button>
      </div>

      {(missingRequired.length > 0 || exportErrors.length > 0) && (
        <div className="pg-preview-banners legacy">
          {missingRequired.length > 0 && (
            <div className="alert alert-warning" role="status">
              <strong>Some required portfolio fields are missing:</strong>
              <ul className="mb-0 mt-1 ps-3 small">
                {missingRequired.map((item) => (
                  <li key={item.key}>
                    {item.label} —{' '}
                    <Link to={`/builder/${item.step}`} className="alert-link">
                      Go to {item.stepLabel}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {exportErrors.length > 0 && (
            <div className="alert alert-danger" role="alert">
              <div className="d-flex justify-content-between align-items-start gap-2">
                <strong>Cannot download yet. Please fix the following:</strong>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Dismiss validation errors"
                  onClick={() => setExportErrors([])}
                />
              </div>
              <ul className="mb-0 mt-1 ps-3 small">
                {exportErrors.map((err, index) => (
                  <li key={`${err.field}-${index}`}>
                    {err.message}{' '}
                    <Link to={`/builder/${err.step}`} className="alert-link">
                      Fix in {err.stepLabel}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="pg-preview-canvas">
        {html ? (
          <iframe
            title="Full Portfolio Preview"
            srcDoc={html}
            sandbox="allow-same-origin"
            className="pg-preview-frame"
            style={{ width: frameWidth }}
          />
        ) : (
          <p className="pg-live-preview__error">Unable to generate portfolio preview.</p>
        )}
      </div>

      {downloadedFileName && (
        <div className="legacy">
          <DownloadSuccessModal
            fileName={downloadedFileName}
            editStep={lastStep}
            onClose={() => setDownloadedFileName('')}
          />
        </div>
      )}
    </div>
  );
}
