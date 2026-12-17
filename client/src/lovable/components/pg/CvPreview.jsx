

import { socialLinks } from "@/components/portfolio/shared";



function Block({ title, children }) {
  return (
    <section className="mt-6">
      <h2 className="border-b border-primary/25 pb-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-primary">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** A printed-page style CV drawn from the same Draft the portfolio uses. */
export function CvPreview({ draft, order }) {
  const p = draft.personalInfo;
  const links = socialLinks(draft);
  const blocks = {
    summary: draft.about.trim() ? (
      <Block title="Professional Summary">
        <p className="whitespace-pre-line text-[13px] leading-relaxed text-foreground">
          {draft.about}
        </p>
      </Block>
    ) : null,
    experience:
      draft.experience.length > 0 ? (
        <Block title="Work Experience">
          <ul className="space-y-3.5">
            {draft.experience.map((item) => (
              <li key={item.id}>
                <div className="flex flex-wrap justify-between gap-x-4">
                  <p className="text-sm font-bold text-ink">{item.role || "Job title"}</p>
                  <p className="text-xs tabular-nums text-muted-foreground">{item.period}</p>
                </div>
                <p className="text-[13px] font-medium text-primary">{item.company}</p>
                {item.description && (
                  <p className="mt-1 text-[13px] leading-relaxed text-foreground">
                    {item.description}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Block>
      ) : null,
    education:
      draft.education.length > 0 ? (
        <Block title="Education">
          <ul className="space-y-2.5">
            {draft.education.map((item) => (
              <li key={item.id} className="flex flex-wrap justify-between gap-x-4">
                <div>
                  <p className="text-sm font-bold text-ink">{item.degree || "Degree"}</p>
                  <p className="text-[13px] text-muted-foreground">{item.school}</p>
                </div>
                <p className="text-xs tabular-nums text-muted-foreground">{item.period}</p>
              </li>
            ))}
          </ul>
        </Block>
      ) : null,
    skills:
      draft.skills.length > 0 ? (
        <Block title="Skills">
          <p className="text-[13px] leading-relaxed text-foreground">{draft.skills.join("  ·  ")}</p>
        </Block>
      ) : null,
    projects:
      draft.projects.length > 0 ? (
        <Block title="Projects">
          <ul className="space-y-3">
            {draft.projects.map((project) => (
              <li key={project.id}>
                <p className="text-sm font-bold text-ink">
                  {project.name}
                  {project.technologies.length > 0 && (
                    <span className="font-medium text-muted-foreground">
                      {" "}
                      — {project.technologies.join(", ")}
                    </span>
                  )}
                </p>
                <p className="text-[13px] leading-relaxed text-foreground">{project.description}</p>
              </li>
            ))}
          </ul>
        </Block>
      ) : null,
    certifications:
      draft.certifications.length > 0 ? (
        <Block title="Certifications">
          <ul className="space-y-1.5">
            {draft.certifications.map((item) => (
              <li key={item.id} className="flex flex-wrap justify-between gap-x-4 text-[13px]">
                <span>
                  <span className="font-bold text-ink">{item.name || "Certificate"}</span>
                  {item.issuer && <span className="text-muted-foreground"> — {item.issuer}</span>}
                </span>
                <span className="tabular-nums text-muted-foreground">{item.year}</span>
              </li>
            ))}
          </ul>
        </Block>
      ) : null,
  };

  return (
    <article
      aria-label="CV preview"
      className="mx-auto w-full max-w-[640px] rounded-lg bg-card px-8 py-9 font-body shadow-float sm:px-11 sm:py-12"
    >
      <header className="border-b-2 border-ink pb-4">
        <h1 className="font-sans text-3xl font-extrabold tracking-tight text-ink">
          {p.fullName.trim() || "Your Name"}
        </h1>
        <p className="mt-0.5 font-sans text-base font-semibold text-primary">
          {p.professionalTitle.trim() || "Your professional title"}
        </p>
        {links.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {links.map(({ label, text, Icon }) => (
              <li key={label} className="flex items-center gap-1.5">
                <Icon className="size-3 text-primary" />
                {text}
              </li>
            ))}
          </ul>
        )}
      </header>
      {order.map((key) => (
        <div key={key}>{blocks[key]}</div>
      ))}
    </article>
  );
}
