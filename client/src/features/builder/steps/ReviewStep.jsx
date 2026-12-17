
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../../store/usePortfolio';
import { validateEmail } from '../../../utils/validation';

const REQUIRED_PUBLISH_CHECKS = [
  {
    key: 'fullName',
    label: 'Full Name',
    step: 'basics',
    isComplete: (portfolio) => Boolean(portfolio?.profile?.fullName?.trim()),
  },
  {
    key: 'headline',
    label: 'Headline',
    step: 'basics',
    isComplete: (portfolio) => Boolean(portfolio?.profile?.headline?.trim()),
  },
  {
    key: 'email',
    label: 'Valid Email Address',
    step: 'basics',
    isComplete: (portfolio) => {
      const email = portfolio?.profile?.email?.trim() || '';
      return Boolean(email) && !validateEmail(email);
    },
  },
  {
    key: 'about',
    label: 'About Me Summary',
    step: 'about',
    isComplete: (portfolio) => Boolean(portfolio?.about?.text?.trim()),
  },
  {
    key: 'projects',
    label: 'At least 1 Project',
    step: 'projects',
    isComplete: (portfolio) => (portfolio?.projects || []).length > 0,
  },
  {
    key: 'templateId',
    label: 'Template Selected',
    step: 'review',
    isComplete: (portfolio) => Boolean(portfolio?.settings?.templateId?.trim()),
  },
];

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
    getData: (portfolio) => (portfolio?.skills || []).some(
      (group) => (group.items || []).length > 0
    ),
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
      [
        'certificates',
        'languages',
        'awards',
        'volunteering',
        'interests',
        'links',
      ].some((key) => (portfolio?.[key] || []).length > 0),
  },
];

export default function ReviewStep() {
  const { portfolio, updateSettings } = usePortfolio();

  const settings = portfolio?.settings || {};
  const theme = settings.theme || {};
  const missingRequired = REQUIRED_PUBLISH_CHECKS.filter(
    (item) => !item.isComplete(portfolio)
  );

  const handleTemplateChange = (value) => {
    updateSettings({ templateId: value });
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
          {REQUIRED_PUBLISH_CHECKS.map((item) => {
            const complete = item.isComplete(portfolio);

            return (
              <li
                key={item.key}
                className="d-flex justify-content-between align-items-center py-1"
              >
                <span>
                  {complete ? '✓' : '○'} {item.label}
                </span>
                {!complete && item.step !== 'review' && (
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

              <Link to={`/builder/${section.slug}`}>
                {hasData ? 'Edit' : 'Add data'}
              </Link>
            </div>
          );
        })}
      </div>

      <div className="review-style-settings">
        <h3>Portfolio Style</h3>

        <div className="style-field">
          <label htmlFor="templateId">Template</label>
          <select
            id="templateId"
            value={settings.templateId || 'modern'}
            onChange={(e) => handleTemplateChange(e.target.value)}
          >
            <option value="modern">Modern</option>
            <option value="minimal">Minimal</option>
            <option value="creative">Creative</option>
          </select>
        </div>

        <div className="style-field">
          <label htmlFor="primaryColor">Primary Color</label>
          <input
            id="primaryColor"
            type="color"
            value={theme.primaryColor || '#0D9488'}
            onChange={(e) => handleColorChange(e.target.value)}
          />
        </div>

        <div className="style-field">
          <label htmlFor="themeMode">Appearance</label>
          <select
            id="themeMode"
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
