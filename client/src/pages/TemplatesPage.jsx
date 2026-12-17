import mockPortfolio from '@pg/shared/mock-portfolio.json';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DeviceSwitcher, { DEVICE_PRESETS } from '../preview/DeviceSwitcher.jsx';
import '../preview/preview.css';
import { buildHtml } from '../renderer/buildHtml.js';
import { getTemplate, templates } from '../renderer/registry.js';
import { hasContent } from '../renderer/shared/helpers.js';
import { DEFAULT_THEME } from '../store/initialPortfolio.js';
import { usePortfolio } from '../store/usePortfolio.js';

function portfolioHasUserData(portfolio) {
  if (!portfolio || typeof portfolio !== 'object') {
    return false;
  }
  const profile = portfolio.profile || {};
  return Boolean(
    hasContent(profile.fullName) ||
    hasContent(profile.headline) ||
    hasContent(profile.email) ||
    hasContent(profile.phone) ||
    hasContent(profile.website) ||
    hasContent(profile.photoUrl) ||
    hasContent(profile.availability) ||
    hasContent(profile.location) ||
    hasContent(portfolio.about?.text) ||
    hasContent(portfolio.skills) ||
    hasContent(portfolio.projects) ||
    hasContent(portfolio.experience) ||
    hasContent(portfolio.education) ||
    hasContent(portfolio.certificates) ||
    hasContent(portfolio.awards) ||
    hasContent(portfolio.volunteering) ||
    hasContent(portfolio.interests) ||
    hasContent(portfolio.links)
  );
}

function isDefaultOrTemplateTheme(theme = {}) {
  const candidates = [DEFAULT_THEME, ...templates.map((item) => item.defaultTheme)];
  return candidates.some(
    (preset) =>
      preset.primaryColor?.toLowerCase() === theme.primaryColor?.toLowerCase() &&
      preset.mode === theme.mode
  );
}

function TemplatePreviewModal({
  template,
  previewHtml,
  usingUserData,
  isSelected,
  onUseTemplate,
  onClose,
}) {
  const [device, setDevice] = useState('desktop');

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose?.();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const frameWidth = DEVICE_PRESETS[device]?.width || '100%';

  return (
    <div
      className="pg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div className="pg-tpl-modal">
        <div className="pg-tpl-modal__header">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h2 id="template-modal-title" className="h5 mb-0">
                {template.name}
              </h2>
              <span className="badge text-bg-light border">
                {usingUserData ? 'Previewing your portfolio data' : 'Sample portfolio preview'}
              </span>
              {isSelected && <span className="badge text-bg-primary">Selected</span>}
            </div>
            <p className="text-muted small mb-0 mt-1">{template.description}</p>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <DeviceSwitcher device={device} onDeviceChange={setDevice} />
            <button type="button" className="btn btn-primary btn-sm" onClick={onUseTemplate}>
              Use this template
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={onClose}
              aria-label="Close template preview"
            >
              Close
            </button>
          </div>
        </div>

        <div className="pg-tpl-modal__canvas">
          <iframe
            title={`${template.name} large preview`}
            srcDoc={previewHtml}
            sandbox="allow-same-origin"
            className="pg-tpl-modal__frame"
            style={{ width: frameWidth }}
          />
        </div>
      </div>
    </div>
  );
}

export default function TemplatesPage() {
  const navigate = useNavigate();
  const { portfolio, updateSettings } = usePortfolio();
  const [previewTemplateId, setPreviewTemplateId] = useState(null);

  const selectedTemplateId = getTemplate(portfolio?.settings?.templateId).id;
  const usingUserData = useMemo(() => portfolioHasUserData(portfolio), [portfolio]);

  const cardThumbnails = useMemo(() => {
    const map = {};
    for (const tpl of templates) {
      map[tpl.id] = buildHtml({
        ...mockPortfolio,
        settings: {
          ...mockPortfolio.settings,
          templateId: tpl.id,
          theme: { ...tpl.defaultTheme },
        },
      });
    }
    return map;
  }, []);

  const modalTemplate = useMemo(
    () => (previewTemplateId ? getTemplate(previewTemplateId) : null),
    [previewTemplateId]
  );

  const modalHtml = useMemo(() => {
    if (!modalTemplate) {
      return '';
    }
    if (usingUserData) {
      const currentTheme = portfolio?.settings?.theme || {};
      const keepCustomTheme = !isDefaultOrTemplateTheme(currentTheme);
      return buildHtml({
        ...portfolio,
        settings: {
          ...portfolio.settings,
          templateId: modalTemplate.id,
          theme: keepCustomTheme
            ? {
                ...currentTheme,
                secondaryColor: modalTemplate.defaultTheme.secondaryColor,
                fontHeading: modalTemplate.defaultTheme.fontHeading,
                fontBody: modalTemplate.defaultTheme.fontBody,
              }
            : { ...modalTemplate.defaultTheme },
        },
      });
    }

    return buildHtml({
      ...mockPortfolio,
      settings: {
        ...mockPortfolio.settings,
        templateId: modalTemplate.id,
        theme: { ...modalTemplate.defaultTheme },
      },
    });
  }, [modalTemplate, portfolio, usingUserData]);

  function handleUseTemplate(template) {
    const currentTheme = portfolio?.settings?.theme || {};
    const keepCustomTheme = !isDefaultOrTemplateTheme(currentTheme);

    updateSettings({
      templateId: template.id,
      theme: keepCustomTheme
        ? {
            ...currentTheme,
            secondaryColor: template.defaultTheme.secondaryColor,
            fontHeading: template.defaultTheme.fontHeading,
            fontBody: template.defaultTheme.fontBody,
          }
        : { ...template.defaultTheme },
    });

    setPreviewTemplateId(null);
    navigate('/builder/basics');
  }

  return (
    <div className="container py-5">
      <header className="mb-4">
        <h1 className="h2 mb-2">Choose a Portfolio Template</h1>
        <p className="text-muted mb-0">
          Preview each layout and pick a starting design. Your content stays safe if you switch
          templates later.
        </p>
      </header>

      <div className="pg-tpl-grid">
        {templates.map((template) => {
          const isSelected = selectedTemplateId === template.id;

          return (
            <article key={template.id} className={`pg-tpl-card ${isSelected ? 'is-selected' : ''}`}>
              <div className="pg-tpl-thumb">
                <iframe
                  title={`${template.name} thumbnail preview`}
                  srcDoc={cardThumbnails[template.id]}
                  sandbox="allow-same-origin"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="pg-tpl-thumb__frame"
                />
              </div>

              <div className="pg-tpl-card__body">
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <h2 className="h5 mb-0">{template.name}</h2>
                  {isSelected && <span className="badge text-bg-primary">Selected</span>}
                </div>

                <p className="text-muted small mb-0">{template.description}</p>

                <ul className="pg-tpl-tags" aria-label={`${template.name} tags`}>
                  {template.tags.map((tag) => (
                    <li key={tag} className="pg-tpl-tag">
                      {tag}
                    </li>
                  ))}
                </ul>

                <div className="pg-tpl-card__actions">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setPreviewTemplateId(template.id)}
                  >
                    Preview
                  </button>

                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleUseTemplate(template)}
                  >
                    Use this template
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {modalTemplate && (
        <TemplatePreviewModal
          template={modalTemplate}
          previewHtml={modalHtml}
          usingUserData={usingUserData}
          isSelected={selectedTemplateId === modalTemplate.id}
          onUseTemplate={() => handleUseTemplate(modalTemplate)}
          onClose={() => setPreviewTemplateId(null)}
        />
      )}
    </div>
  );
}
