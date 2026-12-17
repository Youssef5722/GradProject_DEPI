import {
  formatDate,
  formatDateRange,
  formatLocation,
  getLinkLabel,
  getOrderedSections,
  hasContent,
  sanitizeImageUrl,
  sanitizeUrl,
  sortProjectsFeaturedFirst,
} from '../shared/helpers.js';

function SectionHeading({ id, title }) {
  return (
    <h2 id={`${id}-heading`} className="pg-section-title">
      {title}
    </h2>
  );
}

function renderAboutSection(section, portfolio) {
  const text = portfolio.about?.text;
  if (!hasContent(text)) {
    return null;
  }

  return (
    <section
      key={section.id}
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="pg-section"
    >
      <div className="pg-container">
        <SectionHeading id={section.id} title={section.title} />
        <p className="pg-prose">{text.trim()}</p>
      </div>
    </section>
  );
}

function renderSkillsSection(section, portfolio) {
  const rawSkills = Array.isArray(portfolio.skills) ? portfolio.skills : [];
  const groups = rawSkills
    .map((group) => {
      const items = Array.isArray(group?.items)
        ? group.items.filter((item) => hasContent(item?.name))
        : [];
      return {
        id: group?.id,
        category: typeof group?.category === 'string' ? group.category.trim() : '',
        items,
      };
    })
    .filter((group) => group.category || group.items.length > 0);

  if (groups.length === 0) {
    return null;
  }

  return (
    <section
      key={section.id}
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="pg-section"
    >
      <div className="pg-container">
        <SectionHeading id={section.id} title={section.title} />
        <div className="pg-grid pg-grid-skills">
          {groups.map((group, idx) => (
            <div key={group.id || `skill-group-${idx}`} className="pg-card pg-skill-group">
              {group.category && <h3 className="pg-card-title">{group.category}</h3>}
              {group.items.length > 0 && (
                <ul className="pg-tags">
                  {group.items.map((item, itemIdx) => (
                    <li key={item.id || `skill-${idx}-${itemIdx}`} className="pg-tag">
                      {item.name.trim()}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function renderProjectsSection(section, portfolio) {
  const items = sortProjectsFeaturedFirst(portfolio.projects).filter((project) =>
    hasContent(project)
  );
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      key={section.id}
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="pg-section"
    >
      <div className="pg-container">
        <SectionHeading id={section.id} title={section.title} />
        <div className="pg-grid pg-grid-projects">
          {items.map((project, idx) => {
            const title = typeof project.title === 'string' ? project.title.trim() : '';
            const imageSrc = sanitizeImageUrl(project.imageUrl);
            const liveHref = sanitizeUrl(project.liveUrl);
            const repoHref = sanitizeUrl(project.repoUrl);
            const dateLabel = formatDateRange(project.startDate, project.endDate, false);
            const highlights = Array.isArray(project.highlights)
              ? project.highlights.filter((entry) => hasContent(entry))
              : [];
            const techStack = Array.isArray(project.techStack)
              ? project.techStack.filter((entry) => hasContent(entry))
              : [];

            return (
              <article key={project.id || `project-${idx}`} className="pg-card pg-project-card">
                {imageSrc && (
                  <div className="pg-card-media">
                    <img
                      src={imageSrc}
                      alt={title ? `${title} cover preview` : 'Project cover preview'}
                      className="pg-project-img"
                    />
                  </div>
                )}
                <div className="pg-card-body">
                  <div className="pg-card-top">
                    {title && <h3 className="pg-card-title">{title}</h3>}
                    {project.featured && <span className="pg-badge pg-badge-accent">Featured</span>}
                  </div>
                  {(hasContent(project.role) || dateLabel) && (
                    <p className="pg-meta">
                      {[project.role?.trim(), dateLabel].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {hasContent(project.description) && (
                    <p className="pg-card-text">{project.description.trim()}</p>
                  )}
                  {highlights.length > 0 && (
                    <ul className="pg-list">
                      {highlights.map((bullet, bIdx) => (
                        <li key={`proj-hl-${idx}-${bIdx}`}>{bullet.trim()}</li>
                      ))}
                    </ul>
                  )}
                  {techStack.length > 0 && (
                    <ul className="pg-tags">
                      {techStack.map((tech, tIdx) => (
                        <li key={`proj-tech-${idx}-${tIdx}`} className="pg-tag">
                          {tech.trim()}
                        </li>
                      ))}
                    </ul>
                  )}
                  {(liveHref || repoHref) && (
                    <div className="pg-card-actions">
                      {liveHref && (
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pg-link-btn"
                        >
                          Live Demo
                        </a>
                      )}
                      {repoHref && (
                        <a
                          href={repoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pg-link-btn pg-link-btn-secondary"
                        >
                          Source Code
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function renderExperienceSection(section, portfolio) {
  const items = Array.isArray(portfolio.experience)
    ? portfolio.experience.filter((item) => hasContent(item))
    : [];
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      key={section.id}
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="pg-section"
    >
      <div className="pg-container">
        <SectionHeading id={section.id} title={section.title} />
        <div className="pg-stack">
          {items.map((item, idx) => {
            const dateLabel = formatDateRange(
              item.startDate,
              item.endDate,
              Boolean(item.isCurrent)
            );
            const highlights = Array.isArray(item.highlights)
              ? item.highlights.filter((entry) => hasContent(entry))
              : [];
            const techUsed = Array.isArray(item.techUsed)
              ? item.techUsed.filter((entry) => hasContent(entry))
              : [];
            const subtitle = [item.company?.trim(), item.type?.trim(), item.location?.trim()]
              .filter(Boolean)
              .join(' · ');

            return (
              <article key={item.id || `exp-${idx}`} className="pg-card pg-timeline-card">
                <div className="pg-card-top">
                  <div>
                    {hasContent(item.role) && <h3 className="pg-card-title">{item.role.trim()}</h3>}
                    {subtitle && <p className="pg-meta">{subtitle}</p>}
                  </div>
                  {dateLabel && <span className="pg-date">{dateLabel}</span>}
                </div>
                {hasContent(item.description) && (
                  <p className="pg-card-text">{item.description.trim()}</p>
                )}
                {highlights.length > 0 && (
                  <ul className="pg-list">
                    {highlights.map((bullet, bIdx) => (
                      <li key={`exp-hl-${idx}-${bIdx}`}>{bullet.trim()}</li>
                    ))}
                  </ul>
                )}
                {techUsed.length > 0 && (
                  <ul className="pg-tags">
                    {techUsed.map((tech, tIdx) => (
                      <li key={`exp-tech-${idx}-${tIdx}`} className="pg-tag">
                        {tech.trim()}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function renderEducationSection(section, portfolio) {
  const items = Array.isArray(portfolio.education)
    ? portfolio.education.filter((item) => hasContent(item))
    : [];
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      key={section.id}
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="pg-section"
    >
      <div className="pg-container">
        <SectionHeading id={section.id} title={section.title} />
        <div className="pg-stack">
          {items.map((item, idx) => {
            const dateLabel = formatDateRange(
              item.startDate,
              item.endDate,
              Boolean(item.isCurrent)
            );
            const titleText = [item.degree?.trim(), item.fieldOfStudy?.trim()]
              .filter(Boolean)
              .join(' — ');
            const subtitle = [item.institution?.trim(), item.grade?.trim()]
              .filter(Boolean)
              .join(' · ');

            return (
              <article key={item.id || `edu-${idx}`} className="pg-card pg-timeline-card">
                <div className="pg-card-top">
                  <div>
                    {titleText && <h3 className="pg-card-title">{titleText}</h3>}
                    {subtitle && <p className="pg-meta">{subtitle}</p>}
                  </div>
                  {dateLabel && <span className="pg-date">{dateLabel}</span>}
                </div>
                {hasContent(item.description) && (
                  <p className="pg-card-text">{item.description.trim()}</p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function renderCertificatesSection(section, portfolio) {
  const items = Array.isArray(portfolio.certificates)
    ? portfolio.certificates.filter((item) => hasContent(item))
    : [];
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      key={section.id}
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="pg-section"
    >
      <div className="pg-container">
        <SectionHeading id={section.id} title={section.title} />
        <div className="pg-grid pg-grid-compact">
          {items.map((cert, idx) => {
            const issue = formatDate(cert.issueDate);
            const expiry = formatDate(cert.expiryDate);
            const dateText = issue && expiry ? `${issue} – ${expiry}` : issue || expiry;
            const credentialHref = sanitizeUrl(cert.credentialUrl);

            return (
              <article key={cert.id || `cert-${idx}`} className="pg-card">
                {hasContent(cert.name) && <h3 className="pg-card-title">{cert.name.trim()}</h3>}
                {(hasContent(cert.issuer) || dateText) && (
                  <p className="pg-meta">
                    {[cert.issuer?.trim(), dateText].filter(Boolean).join(' · ')}
                  </p>
                )}
                {credentialHref && (
                  <div className="pg-card-actions">
                    <a
                      href={credentialHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pg-link-btn pg-link-btn-secondary"
                    >
                      View Credential
                    </a>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function renderAwardsSection(section, portfolio) {
  const items = Array.isArray(portfolio.awards)
    ? portfolio.awards.filter((item) => hasContent(item))
    : [];
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      key={section.id}
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="pg-section"
    >
      <div className="pg-container">
        <SectionHeading id={section.id} title={section.title} />
        <div className="pg-stack">
          {items.map((award, idx) => {
            const dateText = formatDate(award.date);
            const metaText = [award.issuer?.trim(), dateText].filter(Boolean).join(' · ');

            return (
              <article key={award.id || `award-${idx}`} className="pg-card">
                {hasContent(award.title) && <h3 className="pg-card-title">{award.title.trim()}</h3>}
                {metaText && <p className="pg-meta">{metaText}</p>}
                {hasContent(award.description) && (
                  <p className="pg-card-text">{award.description.trim()}</p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function renderVolunteeringSection(section, portfolio) {
  const items = Array.isArray(portfolio.volunteering)
    ? portfolio.volunteering.filter((item) => hasContent(item))
    : [];
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      key={section.id}
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="pg-section"
    >
      <div className="pg-container">
        <SectionHeading id={section.id} title={section.title} />
        <div className="pg-stack">
          {items.map((item, idx) => {
            const dateLabel = formatDateRange(
              item.startDate,
              item.endDate,
              Boolean(item.isCurrent)
            );

            return (
              <article key={item.id || `vol-${idx}`} className="pg-card pg-timeline-card">
                <div className="pg-card-top">
                  <div>
                    {hasContent(item.role) && <h3 className="pg-card-title">{item.role.trim()}</h3>}
                    {hasContent(item.organization) && (
                      <p className="pg-meta">{item.organization.trim()}</p>
                    )}
                  </div>
                  {dateLabel && <span className="pg-date">{dateLabel}</span>}
                </div>
                {hasContent(item.description) && (
                  <p className="pg-card-text">{item.description.trim()}</p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function renderLanguagesSection(section, portfolio) {
  const items = Array.isArray(portfolio.languages)
    ? portfolio.languages.filter((item) => hasContent(item?.name))
    : [];
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      key={section.id}
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="pg-section"
    >
      <div className="pg-container">
        <SectionHeading id={section.id} title={section.title} />
        <ul className="pg-tags">
          {items.map((lang, idx) => (
            <li key={lang.id || `lang-${idx}`} className="pg-tag">
              {lang.name.trim()}
              {hasContent(lang.proficiency) ? ` (${lang.proficiency.trim()})` : ''}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function renderInterestsSection(section, portfolio) {
  const items = Array.isArray(portfolio.interests)
    ? portfolio.interests.filter((item) => hasContent(item))
    : [];
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      key={section.id}
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="pg-section"
    >
      <div className="pg-container">
        <SectionHeading id={section.id} title={section.title} />
        <ul className="pg-tags">
          {items.map((interest, idx) => (
            <li key={`interest-${idx}`} className="pg-tag">
              {interest.trim()}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function renderLinksSection(section, portfolio) {
  const items = Array.isArray(portfolio.links)
    ? portfolio.links
        .map((link) => ({
          ...link,
          safeUrl: sanitizeUrl(link?.url),
        }))
        .filter((link) => Boolean(link.safeUrl))
    : [];

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      key={section.id}
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="pg-section"
    >
      <div className="pg-container">
        <SectionHeading id={section.id} title={section.title} />
        <ul className="pg-links-list">
          {items.map((link, idx) => (
            <li key={link.id || `link-${idx}`}>
              <a
                href={link.safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pg-link-btn pg-link-btn-secondary"
              >
                {getLinkLabel(link.platform, link.label)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const SECTION_RENDERERS = {
  about: renderAboutSection,
  skills: renderSkillsSection,
  projects: renderProjectsSection,
  experience: renderExperienceSection,
  education: renderEducationSection,
  certificates: renderCertificatesSection,
  awards: renderAwardsSection,
  volunteering: renderVolunteeringSection,
  languages: renderLanguagesSection,
  interests: renderInterestsSection,
  links: renderLinksSection,
};

/**
 * Complete, stateless base portfolio renderer supporting all schema sections.
 * Contains no React hooks, Router dependencies, Bootstrap classes, or placeholder copy.
 */
export default function BaseTemplate({
  portfolio = {},
  templateId = 'modern-minimal',
  badgeLabel = '',
}) {
  const profile =
    portfolio?.profile && typeof portfolio.profile === 'object' ? portfolio.profile : {};
  const mode = portfolio?.settings?.theme?.mode === 'dark' ? 'dark' : 'light';

  const fullName = typeof profile.fullName === 'string' ? profile.fullName.trim() : '';
  const headline = typeof profile.headline === 'string' ? profile.headline.trim() : '';
  const availability = typeof profile.availability === 'string' ? profile.availability.trim() : '';
  const email = typeof profile.email === 'string' ? profile.email.trim() : '';
  const phone = typeof profile.phone === 'string' ? profile.phone.trim() : '';
  const websiteHref = sanitizeUrl(profile.website);
  const photoSrc = sanitizeImageUrl(profile.photoUrl);
  const locationText = formatLocation(profile.location);

  const orderedSections = getOrderedSections(portfolio?.settings?.sections);
  const renderedSections = [];
  const navSections = [];

  for (const section of orderedSections) {
    if (!section.visible) {
      continue;
    }
    const renderer = SECTION_RENDERERS[section.id];
    if (!renderer) {
      continue;
    }
    const element = renderer(section, portfolio);
    if (element) {
      renderedSections.push(element);
      navSections.push({ id: section.id, title: section.title });
    }
  }

  const hasContactInfo = Boolean(email || phone || websiteHref || locationText);
  if (hasContactInfo) {
    navSections.push({ id: 'contact', title: 'Contact' });
  }

  const hasHeroContent = Boolean(fullName || headline || availability || photoSrc);
  const showHeader = hasHeroContent || navSections.length > 0;

  return (
    <div className={`tpl-${templateId} pg-root`} data-theme={mode}>
      {showHeader && (
        <header className="pg-header">
          {navSections.length > 0 && (
            <nav className="pg-nav" aria-label="Portfolio navigation">
              <div className="pg-container pg-nav-inner">
                {fullName ? (
                  <a href="#top" className="pg-brand">
                    {fullName}
                  </a>
                ) : (
                  <span className="pg-brand-spacer" />
                )}
                <ul className="pg-nav-links">
                  {navSections.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`}>{item.title}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>
          )}

          {hasHeroContent && (
            <div id="top" className="pg-container pg-hero">
              {photoSrc && (
                <div className="pg-hero-media">
                  <img
                    src={photoSrc}
                    alt={fullName ? `${fullName} portrait` : 'Profile photo'}
                    className="pg-avatar"
                  />
                </div>
              )}
              <div className="pg-hero-body">
                {badgeLabel && <p className="pg-eyebrow">{badgeLabel}</p>}
                {availability && <p className="pg-badge">{availability}</p>}
                {fullName && <h1 className="pg-title">{fullName}</h1>}
                {headline && <p className="pg-headline">{headline}</p>}
                {(locationText || email) && (
                  <div className="pg-hero-meta">
                    {locationText && <span>{locationText}</span>}
                    {email && (
                      <a href={`mailto:${email}`} className="pg-hero-email">
                        {email}
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </header>
      )}

      <main className="pg-main">
        {renderedSections}

        {hasContactInfo && (
          <section id="contact" aria-labelledby="contact-heading" className="pg-section">
            <div className="pg-container">
              <SectionHeading id="contact" title="Contact" />
              <div className="pg-card pg-contact-card">
                <dl className="pg-contact-list">
                  {email && (
                    <div className="pg-contact-item">
                      <dt>Email</dt>
                      <dd>
                        <a href={`mailto:${email}`}>{email}</a>
                      </dd>
                    </div>
                  )}
                  {phone && (
                    <div className="pg-contact-item">
                      <dt>Phone</dt>
                      <dd>{phone}</dd>
                    </div>
                  )}
                  {locationText && (
                    <div className="pg-contact-item">
                      <dt>Location</dt>
                      <dd>{locationText}</dd>
                    </div>
                  )}
                  {websiteHref && (
                    <div className="pg-contact-item">
                      <dt>Website</dt>
                      <dd>
                        <a href={websiteHref} target="_blank" rel="noopener noreferrer">
                          {websiteHref}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </section>
        )}
      </main>

      {(fullName || hasContactInfo) && (
        <footer className="pg-footer">
          <div className="pg-container pg-footer-inner">
            {fullName && <span>{fullName}</span>}
            {headline && <span className="pg-footer-sep">{headline}</span>}
          </div>
        </footer>
      )}
    </div>
  );
}
