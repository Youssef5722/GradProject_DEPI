import { useEffect } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { usePortfolio } from '../store/usePortfolio';
import BasicsStep from '../features/builder/steps/BasicsStep';
import AboutStep from '../features/builder/steps/AboutStep';
import SkillsStep from '../features/builder/steps/SkillsStep';
import ProjectsStep from '../features/builder/steps/ProjectsStep';
import ExperienceStep from '../features/builder/steps/ExperienceStep.jsx';
import EducationStep from '../features/builder/steps/EducationStep';
import ExtrasStep from '../features/builder/steps/ExtrasStep';
import ReviewStep from '../features/builder/steps/ReviewStep';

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
  const fields = { basics: [portfolio.profile, portfolio.links], about: [portfolio.about?.text], skills: [portfolio.skills], projects: [portfolio.projects], experience: [portfolio.experience], education: [portfolio.education], extras: [portfolio.certificates, portfolio.languages, portfolio.awards, portfolio.volunteering, portfolio.interests] };
  return (fields[slug] || []).some(hasValue);
}

function PortfolioLivePreview({ portfolio, device, mode }) {
  const profile = portfolio?.profile || {};
  const name = profile.fullName || 'Your Name';
  const title = profile.headline || 'Your professional title';
  const skills = (portfolio?.skills || []).flatMap(group => (group.items || []).map(item => item.name)).slice(0, 10);
  const projects = (portfolio?.projects || []).slice(0, 3);
  return (
    <div className={`pg-live-site ${mode === 'dark' ? 'is-dark' : ''} ${device}`}>
      <div className="pg-live-nav"><span className="pg-live-avatar">{name.slice(0, 2).toUpperCase()}</span><strong>{name}</strong><span className="pg-live-navlinks">About　 Skills　 Projects　 Contact</span></div>
      <section className="pg-live-hero">
        <div className="pg-live-copy"><span className="pg-live-kicker">✦ HELLO, WORLD — I'M</span><h1>{name}</h1><h2>{title}</h2><p>{portfolio?.about?.text || 'Add a short introduction to tell visitors who you are and what you build.'}</p><span className="pg-live-contact">Get in touch ↗</span></div>
        <div className="pg-live-photo">{profile.photoUrl ? <img src={profile.photoUrl} alt="Profile" /> : <div className="pg-live-placeholder"><span>♙</span></div>}</div>
      </section>
      <div className="pg-live-lower">
        <section><small>01 / WHAT I DO</small><h3>Skills & Expertise</h3><div className="pg-live-tags">{(skills.length ? skills : ['Your skills will appear here']).map((skill, i) => <span key={`${skill}-${i}`}>{skill}</span>)}</div></section>
        <section><small>02 / SELECTED WORK</small><h3>Featured Projects</h3><div className="pg-live-projects">{(projects.length ? projects : [{ title: 'Your first project', description: 'Your project description will appear here.' }]).map((project, i) => <article key={project.id || i}><b>{project.title || 'Untitled Project'}</b><p>{project.description || 'A short description of your work.'}</p></article>)}</div></section>
      </div>
    </div>
  );
}

export default function BuilderPage() {
  const { step } = useParams();
  const navigate = useNavigate();
  const { portfolio } = usePortfolio();
  const [device, setDevice] = useState('desktop');
  const [mode, setMode] = useState('light');
  const currentIndex = steps.findIndex(item => item.slug === step);
  if (currentIndex === -1) return <Navigate to="/builder/basics" replace />;
  const currentStep = steps[currentIndex];
  const StepComponent = currentStep.component;
  const progress = Math.round((steps.filter(item => stepHasData(portfolio, item.slug)).length / steps.length) * 100);
  const goNext = () => navigate(currentIndex === steps.length - 1 ? '/preview' : `/builder/${steps[currentIndex + 1].slug}`);
  const goBack = () => currentIndex > 0 && navigate(`/builder/${steps[currentIndex - 1].slug}`);

  return (
    <main className="pg-builder-shell">
      <header className="pg-builder-header">
        <Link to="/" className="pg-builder-brand"><span className="pg-brand-mark">✦</span><span>Portfolio<span>Genie</span></span></Link>
        <nav><Link to="/start">Start</Link><Link to="/templates">Templates</Link><Link to="/cv/editor">CV Editor</Link><span className="active">Builder</span></nav>
        <div className="pg-save-status"><i /> All changes saved <button type="button" aria-label="Toggle preview theme" onClick={() => setMode(mode === 'light' ? 'dark' : 'light')}>{mode === 'light' ? '☼' : '☾'}</button></div>
      </header>
      <div className="pg-builder-workspace">
        <section className="pg-editor-pane">
          <div className="pg-progress-row"><div className="pg-progress-track"><span style={{ width: `${progress}%` }} /></div><strong>{progress}% complete</strong></div>
          <nav className="pg-step-tabs" aria-label="Builder sections">{steps.map((item, index) => <button key={item.slug} type="button" onClick={() => navigate(`/builder/${item.slug}`)} className={index === currentIndex ? 'selected' : stepHasData(portfolio, item.slug) ? 'has-data' : ''}>{item.short}</button>)}</nav>
          <div className="pg-editor-card">
            <div className="pg-editor-heading"><h1>{currentStep.title}</h1><p>{currentIndex === 0 ? 'The basics visitors see first.' : 'Add the details that make your portfolio yours.'}</p></div>
            <div className="pg-step-content"><StepComponent title={currentStep.title} /></div>
            <div className="pg-editor-actions"><button type="button" className="pg-back-button" onClick={goBack} disabled={currentIndex === 0}>Back</button><span>Step {currentIndex + 1} of {steps.length}</span><button type="button" className="pg-next-button" onClick={goNext}>{currentIndex === steps.length - 1 ? 'Preview portfolio' : 'Continue'} <span>→</span></button></div>
          </div>
        </section>
        <section className="pg-preview-pane">
          <div className="pg-preview-toolbar"><strong>Live Preview</strong><div className="pg-preview-controls"><div className="pg-mode-switch"><button className={mode === 'light' ? 'active' : ''} onClick={() => setMode('light')} type="button">☼ <span>Light</span></button><button className={mode === 'dark' ? 'active' : ''} onClick={() => setMode('dark')} type="button">☾ <span>Dark</span></button></div><div className="pg-device-switch">{[['desktop','▰'],['tablet','▯'],['mobile','▯']].map(([id, icon]) => <button key={id} type="button" aria-label={`${id} preview`} className={device === id ? 'active' : ''} onClick={() => setDevice(id)}>{icon}</button>)}</div></div></div>
          <div className="pg-browser-frame"><div className="pg-browser-top"><div className="pg-browser-dots"><i/><i/><i/></div><span>{(portfolio?.profile?.fullName || 'yourname').toLowerCase().replace(/\s+/g, '')}.dev</span><b /></div><div className="pg-browser-content"><PortfolioLivePreview portfolio={portfolio} device={device} mode={mode} /></div></div>
          <p className="pg-preview-hint">Your changes appear here as you build your portfolio.</p>
        </section>
      </div>
    </main>
  );
}
