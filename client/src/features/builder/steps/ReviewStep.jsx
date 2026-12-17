import { Link } from 'react-router-dom';
import { getTemplate, templates } from '../../../renderer/registry.js';
import { getPublishReadinessChecks } from '../../../renderer/validatePortfolio.js';
import { usePortfolio } from '../../../store/usePortfolio';

const REVIEW_SECTIONS = [
  {
    title: 'Basics',
    slug: 'basics',
    getData: (portfolio) => {
      const profile = portfolio?.profile || {};
      return Boolean(
        profile.fullName ||
        profile.headline ||
        profile.email ||
        profile.phone ||
        profile.website ||
        profile.photoUrl ||
        profile.location?.city ||
        profile.location?.country ||
        (portfolio?.links || []).length
      );
    },
  },
  {
    title: 'About',
    slug: 'about',
    getData: (portfolio) => Boolean(portfolio?.about?.text?.trim()),
  },
  {
    title: 'Skills',
    slug: 'skills',
    getData: (portfolio) =>
      (portfolio?.skills || []).some((group) => (group.items || []).length > 0),
  },
  {
    title: 'Projects',
    slug: 'projects',
    getData: (portfolio) => (portfolio?.projects || []).length > 0,
  },
  {
    title: 'Experience',
    slug: 'experience',
    getData: (portfolio) => (portfolio?.experience || []).length > 0,
  },
  {
    title: 'Education',
    slug: 'education',
    getData: (portfolio) => (portfolio?.education || []).length > 0,
  },
  {
    title: 'Extras',
    slug: 'extras',
    getData: (portfolio) =>
      ['certificates', 'languages', 'awards', 'volunteering', 'interests', 'links'].some(
        (key) => (portfolio?.[key] || []).length > 0
      ),
  },
];

export default function ReviewStep() {
  const { portfolio, updateSettings } = usePortfolio();

  const settings = portfolio?.settings || {};
  const theme = settings.theme || {};
  const activeTemplate = getTemplate(settings.templateId);
  const readinessChecks = getPublishReadinessChecks(portfolio);
  const missingRequired = readinessChecks.filter((item) => !item.complete);

  const handleTemplateChange = (value) => {
    const nextTemplate = getTemplate(value);
    updateSettings({
      templateId: nextTemplate.id,
      theme: {
        ...theme,
        secondaryColor: nextTemplate.defaultTheme.secondaryColor,
        fontHeading: nextTemplate.defaultTheme.fontHeading,
        fontBody: nextTemplate.defaultTheme.fontBody,
      },
    });
  };

  const handleColorChange = (value) => {
    updateSettings({
      theme: {
        ...theme,
        primaryColor: value,
      },
    });
  };

  const handleModeChange = (value) => {
    updateSettings({
      theme: {
        ...theme,
        mode: value,
      },
    });
  };

  return (
    <section className="builder-step review-step">
      <h2>Review & Style</h2>
      <p>Review your portfolio information and customize its appearance.</p>

      <div
        className={`alert ${missingRequired.length === 0 ? 'alert-success' : 'alert-warning'} mb-4`}
        role="status"
      >
        <h3 className="h6 mb-2">
          {missingRequired.length === 0
            ? 'Ready to publish'
            : `Missing ${missingRequired.length} required field(s) for publish`}
        </h3>

        <ul className="list-unstyled mb-0 small">
          {readinessChecks.map((item) => {
            return (
              <li key={item.key} className="d-flex justify-content-between align-items-center py-1">
                <span>
                  {item.complete ? '✓' : '○'} {item.label}
                </span>
                {!item.complete && item.step !== 'review' && (
                  <Link to={`/builder/${item.step}`}>Complete</Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="review-sections">
        <h3>Portfolio Summary</h3>

        {REVIEW_SECTIONS.map((section) => {
          const hasData = section.getData(portfolio);

          return (
            <div className="review-section" key={section.slug}>
              <div>
                <strong>{section.title}</strong>
                <p>{hasData ? 'Data added' : 'No data yet'}</p>
              </div>

              <Link to={`/builder/${section.slug}`}>{hasData ? 'Edit' : 'Add data'}</Link>
            </div>
          );
        })}
      </div>

      <div className="review-style-settings mt-4">
        <h3 className="h5 mb-3">Portfolio Style</h3>

        <div className="style-field mb-3">
          <label htmlFor="templateId" className="form-label">
            Template
          </label>
          <select
            id="templateId"
            className="form-select"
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

        <div className="style-field mb-3">
          <label htmlFor="primaryColor" className="form-label">
            Primary Color
          </label>
          <input
            id="primaryColor"
            type="color"
            className="form-control form-control-color"
            value={theme.primaryColor || activeTemplate.defaultTheme.primaryColor}
            onChange={(e) => handleColorChange(e.target.value)}
          />
        </div>

        <div className="style-field mb-3">
          <label htmlFor="themeMode" className="form-label">
            Appearance
          </label>
          <select
            id="themeMode"
            className="form-select"
            value={theme.mode || 'light'}
            onChange={(e) => handleModeChange(e.target.value)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </div>
    </section>
  );
}
