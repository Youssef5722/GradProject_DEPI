
import { Link } from 'react-router-dom';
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
