import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import AboutStep from '../features/builder/steps/AboutStep';
import BasicsStep from '../features/builder/steps/BasicsStep';
import EducationStep from '../features/builder/steps/EducationStep';
import ExperienceStep from '../features/builder/steps/ExperienceStep.jsx';
import ExtrasStep from '../features/builder/steps/ExtrasStep';
import ProjectsStep from '../features/builder/steps/ProjectsStep';
import ReviewStep from '../features/builder/steps/ReviewStep';
import SkillsStep from '../features/builder/steps/SkillsStep';
import { SiteHeader } from '../lovable/components/pg/SiteHeader.jsx';
import {
  DevicePreview,
  DeviceSwitch,
  ModeSwitch,
} from '../lovable/components/portfolio/DevicePreview.jsx';
import { Button } from '../lovable/components/ui/button.jsx';
import { toRendererDraft, toRendererSpec } from '../renderer/portfolioAdapter.js';
import { getTemplate, templates } from '../renderer/registry.js';
import { usePortfolio } from '../store/usePortfolio';
import { LAST_BUILDER_STEP_KEY } from './PreviewPage';

const steps = [
  { slug: 'basics', title: 'Personal Information', short: 'Personal Info', component: BasicsStep },
  { slug: 'about', title: 'About', short: 'About', component: AboutStep },
  { slug: 'skills', title: 'Skills', short: 'Skills', component: SkillsStep },
  { slug: 'projects', title: 'Projects', short: 'Projects', component: ProjectsStep },
  { slug: 'experience', title: 'Experience', short: 'Experience', component: ExperienceStep },
  { slug: 'education', title: 'Education', short: 'Education', component: EducationStep },
  { slug: 'extras', title: 'Extras', short: 'Extras', component: ExtrasStep },
  { slug: 'review', title: 'Review & Style', short: 'Review', component: ReviewStep },
];

function hasValue(value) {
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (value && typeof value === 'object') return Object.values(value).some(hasValue);
  return value !== null && value !== undefined && value !== false;
}

function stepHasData(portfolio, slug) {
  if (!portfolio) return false;
  const fields = {
    basics: [portfolio.profile, portfolio.links],
    about: [portfolio.about?.text],
    skills: [portfolio.skills],
    projects: [portfolio.projects],
    experience: [portfolio.experience],
    education: [portfolio.education],
    extras: [
      portfolio.certificates,
      portfolio.languages,
      portfolio.awards,
      portfolio.volunteering,
      portfolio.interests,
    ],
  };
  return (fields[slug] || []).some(hasValue);
}

export default function BuilderPage() {
  const { step } = useParams();
  const navigate = useNavigate();
  const { portfolio, updateSettings, resetPortfolio } = usePortfolio();
  const [device, setDevice] = useState('desktop');
  const [confirmStartOver, setConfirmStartOver] = useState(false);

  const currentIndex = steps.findIndex((item) => item.slug === step);
  const activeSlug = currentIndex === -1 ? 'basics' : steps[currentIndex].slug;

  useEffect(() => {
    try {
      window.sessionStorage.setItem(LAST_BUILDER_STEP_KEY, activeSlug);
    } catch {
      // Ignore sessionStorage failures in restricted environments.
    }
  }, [activeSlug]);

  const rendererDraft = useMemo(() => toRendererDraft(portfolio), [portfolio]);
  const rendererSpec = useMemo(() => toRendererSpec(portfolio), [portfolio]);
  const activeTemplate = useMemo(
    () => getTemplate(portfolio?.settings?.templateId),
    [portfolio?.settings?.templateId]
  );

  if (currentIndex === -1) return <Navigate to="/builder/basics" replace />;

  const currentStep = steps[currentIndex];
  const StepComponent = currentStep.component;
  const isLastStep = currentIndex === steps.length - 1;
  const progress = Math.round(
    (steps.filter((item) => stepHasData(portfolio, item.slug)).length / steps.length) * 100
  );

  const goNext = () => {
    if (isLastStep) {
      navigate('/preview', { state: { fromStep: currentStep.slug } });
    } else {
      navigate(`/builder/${steps[currentIndex + 1].slug}`);
    }
  };

  const goBack = () => {
    if (currentIndex > 0) {
      navigate(`/builder/${steps[currentIndex - 1].slug}`);
    }
  };

  const handleTemplateSwitch = (nextTemplateId) => {
    const nextTemplate = getTemplate(nextTemplateId);
    const currentMode = portfolio?.settings?.theme?.mode || nextTemplate.defaultTheme.mode;
    updateSettings({
      templateId: nextTemplate.id,
      theme: {
        ...nextTemplate.defaultTheme,
        mode: currentMode,
      },
    });
  };

  const handlePortfolioModeChange = (nextMode) => {
    updateSettings({
      theme: {
        ...(portfolio?.settings?.theme || {}),
        mode: nextMode,
      },
    });
  };

  const handleConfirmStartOver = () => {
    setConfirmStartOver(false);
    resetPortfolio();
    navigate('/builder/basics');
  };

  const headerActions = (
    <div className="flex items-center gap-1.5">
      <span className="hidden items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-success 2xl:inline-flex">
        <Check className="size-3.5" /> Saved
      </span>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-9 px-2.5 text-muted-foreground hover:text-destructive"
        onClick={() => setConfirmStartOver(true)}
        title="Reset draft and start over"
        aria-label="Start over"
      >
        <RotateCcw className="size-4" />
        <span className="hidden xl:inline">Start Over</span>
      </Button>
      <Button asChild variant="hero" size="sm" className="h-9 px-3.5">
        <Link to="/preview" state={{ fromStep: currentStep.slug }}>
          <Eye className="size-4" />
          <span className="hidden sm:inline">Preview</span>
        </Link>
      </Button>
    </div>
  );

  return (
    <div className="pg-builder-shell">
      <SiteHeader actions={headerActions} />

      <div className="pg-builder-workspace">
        <section className="pg-editor-pane">
          <div className="pg-progress-row">
            <div className="pg-progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>
            <strong>{progress}% complete</strong>
          </div>

          <nav className="pg-step-tabs" aria-label="Builder sections">
            {steps.map((item, index) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => navigate(`/builder/${item.slug}`)}
                aria-current={index === currentIndex ? 'step' : undefined}
                className={
                  index === currentIndex
                    ? 'selected'
                    : stepHasData(portfolio, item.slug)
                      ? 'has-data'
                      : ''
                }
              >
                {item.short}
              </button>
            ))}
          </nav>

          <div className="pg-editor-card">
            <div className="pg-editor-heading">
              <h1>{currentStep.title}</h1>
              <p>
                {currentIndex === 0
                  ? 'The basics visitors see first.'
                  : 'Add the details that make your portfolio yours.'}
              </p>
            </div>

            <div className="pg-step-content legacy">
              <StepComponent title={currentStep.title} />
            </div>

            <div className="pg-editor-actions">
              <button
                type="button"
                className="pg-back-button"
                onClick={goBack}
                disabled={currentIndex === 0}
              >
                <ArrowLeft className="size-4" />
                Back
              </button>

              <span>
                Step {currentIndex + 1} of {steps.length}
              </span>

              <button type="button" className="pg-next-button" onClick={goNext}>
                {isLastStep ? 'Preview portfolio' : 'Continue'}
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </section>

        <section className="pg-preview-pane">
          <div className="pg-preview-toolbar">
            <div className="flex flex-wrap items-center gap-3">
              <strong>Live Preview</strong>
              <label className="sr-only" htmlFor="live-preview-template">
                Portfolio Template
              </label>
              <select
                id="live-preview-template"
                value={activeTemplate.id}
                onChange={(e) => handleTemplateSwitch(e.target.value)}
                className="h-9 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-soft focus:outline-hidden focus:ring-2 focus:ring-ring"
              >
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ModeSwitch mode={rendererSpec.mode} onChange={handlePortfolioModeChange} />
              <DeviceSwitch device={device} onChange={setDevice} />
            </div>
          </div>

          <div className="min-h-0 flex-1 flex flex-col">
            <DevicePreview
              draft={rendererDraft}
              spec={rendererSpec}
              device={device}
              className="min-h-0 flex-1"
            />
          </div>

          <p className="pg-preview-hint">
            Showing {activeTemplate.name} ({rendererSpec.mode} mode) — your changes update live.
          </p>
        </section>
      </div>

      <ConfirmDialog
        open={confirmStartOver}
        title="Start a new portfolio?"
        description="This will permanently clear your saved portfolio draft and reset all fields."
        confirmLabel="Yes, Start Over"
        onConfirm={handleConfirmStartOver}
        onCancel={() => setConfirmStartOver(false)}
      />
    </div>
  );
}
