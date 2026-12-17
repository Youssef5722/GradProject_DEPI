import { useEffect } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';

import LivePreview from '../preview/LivePreview';
import { usePortfolio } from '../store/usePortfolio';
import { LAST_BUILDER_STEP_KEY } from './PreviewPage';

import BasicsStep from '../features/builder/steps/BasicsStep';
import AboutStep from '../features/builder/steps/AboutStep';
import SkillsStep from '../features/builder/steps/SkillsStep';
import ProjectsStep from '../features/builder/steps/ProjectsStep';
import ExperienceStep from '../features/builder/steps/ExperienceStep.jsx';
import EducationStep from '../features/builder/steps/EducationStep';
import ExtrasStep from '../features/builder/steps/ExtrasStep';
import ReviewStep from '../features/builder/steps/ReviewStep';

const steps = [
  { slug: 'basics', title: 'Basics', component: BasicsStep },
  { slug: 'about', title: 'About', component: AboutStep },
  { slug: 'skills', title: 'Skills', component: SkillsStep },
  { slug: 'projects', title: 'Projects', component: ProjectsStep },
  { slug: 'experience', title: 'Experience', component: ExperienceStep },
  { slug: 'education', title: 'Education', component: EducationStep },
  { slug: 'extras', title: 'Extras', component: ExtrasStep },
  { slug: 'review', title: 'Review & Style', component: ReviewStep },
];

function hasValue(value) {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  if (value && typeof value === 'object') {
    return Object.values(value).some(hasValue);
  }

  return value !== null && value !== undefined && value !== false;
}

function isValidEmail(value) {
  if (!value?.trim()) return true;

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidUrl(value) {
  if (!value?.trim()) return true;

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function stepHasData(portfolio, slug) {
  if (!portfolio) return false;

  switch (slug) {
    case 'basics':
      return hasValue(portfolio.profile) || hasValue(portfolio.links);

    case 'about':
      return hasValue(portfolio.about?.text);

    case 'skills':
      return hasValue(portfolio.skills);

    case 'projects':
      return hasValue(portfolio.projects);

    case 'experience':
      return hasValue(portfolio.experience);

    case 'education':
      return hasValue(portfolio.education);

    case 'extras':
      return ['certificates', 'languages', 'awards', 'volunteering', 'interests', 'links'].some(
        (section) => hasValue(portfolio[section])
      );

    default:
      return false;
  }
}

function stepHasErrors(portfolio, slug) {
  if (slug !== 'basics') return false;

  const profile = portfolio?.profile || {};
  const links = portfolio?.links || [];

  const requiredFieldsMissing =
    !profile.fullName?.trim() || !profile.headline?.trim() || !profile.email?.trim();

  const invalidEmail = !isValidEmail(profile.email);

  const invalidWebsite = !isValidUrl(profile.website);

  const invalidSocialLinks = links.some((link) => !isValidUrl(link.url));

  return requiredFieldsMissing || invalidEmail || invalidWebsite || invalidSocialLinks;
}

export default function BuilderPage() {
  const { step } = useParams();
  const navigate = useNavigate();
  const { portfolio } = usePortfolio();

  const currentIndex = steps.findIndex((item) => item.slug === step);
  const activeSlug = currentIndex === -1 ? 'basics' : steps[currentIndex].slug;

  useEffect(() => {
    try {
      window.sessionStorage.setItem(LAST_BUILDER_STEP_KEY, activeSlug);
    } catch {
      // Ignore sessionStorage failures in restricted environments.
    }
  }, [activeSlug]);

  if (currentIndex === -1) {
    return <Navigate to="/builder/basics" replace />;
  }

  const currentStep = steps[currentIndex];
  const StepComponent = currentStep.component;
  const isLastStep = currentIndex === steps.length - 1;

  function goBack() {
    if (currentIndex > 0) {
      navigate(`/builder/${steps[currentIndex - 1].slug}`);
    }
  }

  function goNext() {
    if (isLastStep) {
      navigate('/preview', { state: { fromStep: currentStep.slug } });
    } else {
      navigate(`/builder/${steps[currentIndex + 1].slug}`);
    }
  }

  return (
    <main className="container-fluid py-4 pb-5 pb-lg-4">
      <div className="row g-4">
        {/* Builder form */}
        <section className="col-12 col-lg-5">
          <div className="bg-white border rounded-3 p-3 p-md-4">
            <div className="mb-4">
              <h1 className="h3 mb-1">Build Your Portfolio</h1>

              <p className="text-muted mb-0">
                Step {currentIndex + 1} of {steps.length}
              </p>
            </div>

            {/* Stepper */}
            <nav aria-label="Builder steps" className="mb-4">
              <div className="list-group">
                {steps.map((item, index) => {
                  const isCurrent = index === currentIndex;
                  const hasData = stepHasData(portfolio, item.slug);
                  const hasErrors = stepHasErrors(portfolio, item.slug);

                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => navigate(`/builder/${item.slug}`)}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${
                        isCurrent ? 'active' : ''
                      }`}
                    >
                      <span>
                        {index + 1}. {item.title}
                      </span>

                      <span className="small">
                        {hasErrors
                          ? 'Has errors'
                          : isCurrent
                            ? 'Current'
                            : hasData
                              ? 'Has data'
                              : 'Empty'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Current step */}
            <div className="border-top pt-3">
              <StepComponent title={currentStep.title} />
            </div>

            {/* Back and Next */}
            <div className="d-flex justify-content-between gap-2 border-top pt-3 mt-3">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={goBack}
                disabled={currentIndex === 0}
              >
                Back
              </button>

              <button type="button" className="btn btn-primary" onClick={goNext}>
                {isLastStep ? 'Preview' : 'Next'}
              </button>
            </div>
          </div>
        </section>

        {/* Desktop Live Preview */}
        <section className="col-lg-7 d-none d-lg-block">
          <div
            id="preview-slot"
            className="border rounded-3 bg-light"
            style={{
              minHeight: '600px',
              height: 'calc(100vh - 120px)',
              position: 'sticky',
              top: '16px',
            }}
          >
            <LivePreview />
          </div>
        </section>
      </div>

      {/* Mobile Preview button */}
      <Link
        to="/preview"
        state={{ fromStep: currentStep.slug }}
        className="btn btn-primary rounded-pill shadow position-fixed bottom-0 end-0 m-3 d-lg-none"
        style={{ zIndex: 1030 }}
      >
        Preview
      </Link>
    </main>
  );
}
