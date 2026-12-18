import { ArrowUpRight, Braces, Code2, GitBranch, Github, Mail, Terminal } from "lucide-react";

import { SECTION_LABELS } from "@/portfolio/types";

import {
  Portrait,
  ProjectThumb,
  SocialIcons,
  displayName,
  displayTitle,
  initials,
  navItems,
  scrollToSection,
  socialLinks,



} from "../shared";

// Modern Developer: tech editorial. Rounded cards, mono labels, split-screen hero.

const wrap = "mx-auto w-full max-w-6xl px-5 @2xl:px-8 @5xl:px-10";
const eyebrow = "font-mono text-xs uppercase tracking-[0.22em] text-pf-accent";
const heading =
  "mt-3 text-3xl font-extrabold tracking-tight text-pf-ink @2xl:text-4xl @5xl:text-5xl";
const navLink =
  "relative cursor-pointer whitespace-nowrap py-1 text-sm font-medium text-pf-muted transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-pf-accent after:transition-transform hover:text-pf-ink hover:after:scale-x-100";

function Shell({ draft, visible, children }) {
  const email = draft.personalInfo.email.trim();
  const items = navItems(visible);
  return (
    <div className="min-h-full bg-pf-bg font-sans text-pf-ink">
      <header className="border-b border-pf-line">
        <div className={`${wrap} flex items-center justify-between gap-6 py-4`}>
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-pf-deep font-mono text-sm font-bold text-pf-on-deep">
              {initials(displayName(draft))}
            </span>
            <span className="truncate text-sm font-bold tracking-tight">{displayName(draft)}</span>
          </span>
          <nav aria-label="Portfolio sections" className="hidden items-center gap-7 @5xl:flex">
            {items.map((key) => (
              <a key={key} href={`#${key}`} className={navLink} onClick={(e) => scrollToSection(e, key)}>
                {SECTION_LABELS[key]}
              </a>
            ))}
          </nav>
          {email && (
            <a
              href={`mailto:${email}`}
              className="shrink-0 rounded-full border border-pf-accent px-5 py-2 text-sm font-semibold text-pf-accent transition-colors hover:bg-pf-accent hover:text-pf-on-accent"
            >
              Let&apos;s talk
            </a>
          )}
        </div>
        {items.length > 0 && (
          <nav
            aria-label="Portfolio sections"
            className={`${wrap} flex gap-5 overflow-x-auto border-t border-pf-line py-2.5 @5xl:hidden`}
          >
            {items.map((key) => (
              <a key={key} href={`#${key}`} className={navLink} onClick={(e) => scrollToSection(e, key)}>
                {SECTION_LABELS[key]}
              </a>
            ))}
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="border-t border-pf-line bg-pf-surface">
        <div className={`${wrap} grid gap-6 py-10 @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:items-end`}>
          <div>
            <p className="text-2xl font-extrabold tracking-tight">
              {displayName(draft)}
              <span className="text-pf-accent">.</span>
            </p>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-pf-muted">
              {displayTitle(draft)}
            </p>
          </div>
          <SocialIcons draft={draft} itemClassName="size-9" />
        </div>
        <div className="border-t border-pf-line">
          <p className={`${wrap} py-4 font-mono text-xs text-pf-muted`}>
            © {new Date().getFullYear()} {displayName(draft)}
          </p>
        </div>
      </footer>
    </div>
  );
}

const FLOATING = [
  { Icon: Code2, className: "-left-5 top-10" },
  { Icon: Braces, className: "-right-5 top-1/3 [animation-delay:1.2s]" },
  { Icon: GitBranch, className: "right-8 -top-6 [animation-delay:2.4s]" },
];

function Hero({ draft }) {
  const email = draft.personalInfo.email.trim();
  const intro = draft.about.trim();
  const counts = [
    { n: draft.projects.length, label: "Projects" },
    { n: draft.skills.length, label: "Skills" },
    { n: draft.experience.length, label: "Roles" },
  ].filter((c) => c.n > 0);
  return (
    <section id="home" data-pf-section="home" className="relative overflow-hidden">
      {/* The right half of the split screen. */}
      <div aria-hidden className="absolute inset-y-0 right-0 hidden w-[44%] bg-pf-soft @5xl:block">
        <div className="absolute inset-0 bg-pf-dots opacity-60" />
      </div>
      <div className={`${wrap} relative grid items-center gap-14 py-12 @2xl:py-16 @5xl:grid-cols-[1.15fr_0.85fr] @5xl:gap-10 @5xl:py-24`}>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-pf-line bg-pf-surface px-4 py-1.5 font-mono text-xs text-pf-muted">
            <Terminal className="size-3.5 text-pf-accent" /> {"hello, world — I'm"}
          </p>
          <h1 className="mt-6 text-5xl font-extrabold leading-[1.02] tracking-tight @2xl:text-6xl @5xl:text-7xl">
            {displayName(draft)}
          </h1>
          <p className="mt-3 text-2xl font-bold text-pf-gradient @2xl:text-3xl">
            {displayTitle(draft)}
          </p>
          <p className="mt-5 line-clamp-3 max-w-lg font-body text-base leading-relaxed text-pf-muted @2xl:text-lg">
            {intro || "Add a short introduction to tell visitors who you are and what you build."}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-2 rounded-full bg-pf-gradient px-6 py-3 text-sm font-semibold text-pf-on-accent shadow-glow transition-transform hover:-translate-y-0.5"
              >
                <Mail className="size-4" /> Email me
              </a>
            )}
            {draft.projects.length > 0 && (
              <a
                href="#projects"
                onClick={(e) => scrollToSection(e, "projects")}
                className="cursor-pointer rounded-full border border-pf-line bg-pf-surface px-6 py-3 text-sm font-semibold transition-colors hover:border-pf-accent hover:text-pf-accent"
              >
                View my work
              </a>
            )}
            <SocialIcons draft={draft} />
          </div>
          {counts.length > 0 && (
            <dl className="mt-10 flex gap-8 border-t border-pf-line pt-6">
              {counts.map(({ n, label }) => (
                <div key={label}>
                  <dd className="text-3xl font-extrabold tracking-tight">
                    {String(n).padStart(2, "0")}
                  </dd>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-pf-muted">
                    {label}
                  </dt>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="relative mx-auto w-[min(84%,22rem)] @5xl:w-full @5xl:max-w-sm">
          <div aria-hidden className="absolute -inset-8 rounded-full bg-pf-accent/25 blur-3xl" />
          <div aria-hidden className="absolute -left-4 -top-4 size-full rounded-[2rem] border-2 border-pf-accent" />
          <div aria-hidden className="absolute -bottom-4 -right-4 size-full rounded-[2rem] bg-pf-gradient" />
          <Portrait draft={draft} className="relative aspect-[4/5] w-full rounded-[2rem] shadow-float" />
          {FLOATING.map(({ Icon, className }) => (
            <span
              key={className}
              aria-hidden
              className={`absolute flex size-12 animate-float items-center justify-center rounded-2xl border border-pf-line bg-pf-surface text-pf-accent shadow-float ${className}`}
            >
              <Icon className="size-5" />
            </span>
          ))}
          <div
            aria-hidden
            className="absolute -bottom-6 -left-6 max-w-[78%] rounded-2xl bg-pf-deep p-4 font-mono text-[11px] leading-relaxed text-pf-on-deep shadow-float @2xl:-left-12"
          >
            <p className="text-pf-on-deep/50">{"// profile.ts"}</p>
            <p className="truncate">
              role: <span className="text-pf-accent-2">&quot;{displayTitle(draft)}&quot;</span>
            </p>
            {draft.skills.length > 0 && (
              <p className="truncate">
                stack: <span className="text-pf-accent-2">[{draft.skills.slice(0, 3).join(", ")}]</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function About({ draft }) {
  return (
    <section id="about" data-pf-section="about" className="border-y border-pf-line bg-pf-surface py-14 @2xl:py-20">
      <div className={`${wrap} grid gap-8 @5xl:grid-cols-12 @5xl:gap-12`}>
        <div className="@5xl:col-span-5">
          <p className={eyebrow}>{"// about"}</p>
          <h2 className={heading}>
            The person behind <span className="text-pf-gradient">the code.</span>
          </h2>
        </div>
        <div className="border-l-2 border-pf-accent pl-6 @5xl:col-span-7">
          <p className="whitespace-pre-line font-body text-lg leading-relaxed text-pf-muted">
            {draft.about}
          </p>
          <p className="mt-6 font-serif text-2xl italic text-pf-ink">— {displayName(draft)}</p>
        </div>
      </div>
    </section>
  );
}

function Skills({ draft }) {
  return (
    <section id="skills" data-pf-section="skills" className={`${wrap} grid gap-8 py-14 @2xl:py-20 @5xl:grid-cols-12 @5xl:gap-12`}>
      <div className="@5xl:col-span-4">
        <p className={eyebrow}>{"// skills"}</p>
        <h2 className={heading}>My tech stack</h2>
      </div>
      <ul className="flex flex-wrap content-start gap-2.5 @5xl:col-span-8">
        {draft.skills.map((skill, i) => (
          <li
            key={skill}
            className="flex items-center gap-2.5 rounded-full border border-pf-line bg-pf-surface py-2 pl-2 pr-5 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:border-pf-accent hover:shadow-glow"
          >
            <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-pf-soft px-1.5 font-mono text-[11px] text-pf-accent">
              {String(i + 1).padStart(2, "0")}
            </span>
            {skill}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Projects({ draft }) {
  const lead = draft.projects.length % 2 === 1;
  return (
    <section id="projects" data-pf-section="projects" className="bg-pf-soft py-14 @2xl:py-20">
      <div className={wrap}>
        <p className={eyebrow}>{"// projects"}</p>
        <h2 className={heading}>Selected work</h2>
        <div className="mt-10 grid gap-6 @2xl:grid-cols-2">
          {draft.projects.map((project, index) => {
            const wide = lead && index === 0;
            return (
              <article
                key={project.id}
                className={`group overflow-hidden rounded-3xl border border-pf-line bg-pf-surface transition-all duration-300 hover:-translate-y-1.5 hover:shadow-float ${
                  wide ? "@2xl:col-span-2 @5xl:grid @5xl:grid-cols-[1.25fr_1fr]" : ""
                }`}
              >
                <div className="relative">
                  <ProjectThumb
                    project={project}
                    index={index}
                    className={wide ? "aspect-[16/10] w-full @5xl:aspect-auto @5xl:h-full" : "aspect-[16/10] w-full"}
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-pf-deep px-3 py-1 font-mono text-[11px] text-pf-on-deep">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className={`p-6 ${wide ? "@5xl:self-center @5xl:p-10" : ""}`}>
                  <h3 className={`font-bold tracking-tight ${wide ? "text-2xl @5xl:text-3xl" : "text-xl"}`}>
                    {project.name}
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-pf-muted">
                    {project.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-pf-soft px-3 py-1 font-mono text-[11px] text-pf-accent"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  {(project.liveUrl || project.githubUrl) && (
                    <div className="mt-5 flex flex-wrap gap-5 border-t border-pf-line pt-4 text-sm font-semibold">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-pf-accent hover:underline"
                        >
                          Live demo <ArrowUpRight className="size-4" />
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 hover:text-pf-accent"
                        >
                          <Github className="size-4" /> Code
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

function Experience({ draft }) {
  return (
    <section id="experience" data-pf-section="experience" className={`${wrap} grid gap-8 py-14 @2xl:py-20 @5xl:grid-cols-12 @5xl:gap-12`}>
      <div className="@5xl:col-span-4">
        <p className={eyebrow}>{"// experience"}</p>
        <h2 className={heading}>Where I&apos;ve worked</h2>
      </div>
      <ol className="space-y-4 border-l border-pf-line pl-6 @5xl:col-span-8">
        {draft.experience.map((item) => (
          <li key={item.id} className="relative rounded-2xl border border-pf-line bg-pf-surface p-5">
            <span className="absolute -left-[31px] top-7 size-3 rounded-full bg-pf-accent ring-4 ring-pf-bg" />
            <p className="font-mono text-[11px] uppercase tracking-wider text-pf-accent">{item.period}</p>
            <h3 className="mt-1 text-lg font-bold">{item.role}</h3>
            <p className="text-sm font-medium text-pf-muted">{item.company}</p>
            {item.description && (
              <p className="mt-2 font-body text-sm leading-relaxed text-pf-muted">{item.description}</p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Education({ draft }) {
  return (
    <section id="education" data-pf-section="education" className={`${wrap} pb-14 @2xl:pb-20`}>
      <p className={eyebrow}>{"// education"}</p>
      <div className="mt-5 grid gap-4 @2xl:grid-cols-2">
        {draft.education.map((item) => (
          <div key={item.id} className="rounded-2xl border border-pf-line bg-pf-surface p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-pf-accent">{item.period}</p>
            <h3 className="mt-1 text-lg font-bold">{item.degree}</h3>
            <p className="text-sm text-pf-muted">{item.school}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Certifications({ draft }) {
  return (
    <section id="certifications" data-pf-section="certifications" className={`${wrap} pb-14 @2xl:pb-20`}>
      <p className={eyebrow}>{"// certifications"}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {draft.certifications.map((item) => (
          <div key={item.id} className="rounded-2xl border border-pf-line bg-pf-surface px-5 py-3 text-sm">
            <span className="font-bold">{item.name}</span>
            <span className="text-pf-muted">
              {" "}
              · {item.issuer}
              {item.year ? `, ${item.year}` : ""}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Contact({ draft }) {
  const email = draft.personalInfo.email.trim();
  const links = socialLinks(draft, false);
  return (
    <section id="contact" data-pf-section="contact" className={`${wrap} py-14 @2xl:py-20`}>
      <div className="relative overflow-hidden rounded-[2.5rem] bg-pf-deep px-6 py-14 text-pf-on-deep @2xl:px-12 @5xl:px-16 @5xl:py-20">
        <div aria-hidden className="absolute -right-20 -top-24 size-80 rounded-full bg-pf-accent/40 blur-3xl" />
        <div aria-hidden className="absolute -bottom-32 -left-16 size-72 rounded-full bg-pf-accent-2/25 blur-3xl" />
        <div aria-hidden className="absolute right-10 top-10 size-24 rounded-full border border-pf-on-deep/20" />
        <div className="relative grid gap-8 @5xl:grid-cols-[1.4fr_1fr] @5xl:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-pf-accent-2">{"// contact"}</p>
            <h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight @2xl:text-5xl @5xl:text-6xl">
              Let&apos;s build something great together.
            </h2>
          </div>
          <div className="flex flex-col items-start gap-3">
            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex max-w-full items-center gap-2 rounded-full bg-pf-gradient px-6 py-3.5 text-sm font-semibold text-pf-on-accent transition-transform hover:-translate-y-0.5"
              >
                <Mail className="size-4 shrink-0" />
                <span className="truncate">{email}</span>
              </a>
            )}
            <div className="flex flex-wrap gap-2">
              {links.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-pf-on-deep/25 px-4 py-2 text-sm font-medium transition-colors hover:bg-pf-on-deep/10"
                >
                  <Icon className="size-4" /> {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export const ModernDeveloperTemplate = {
  Shell,
  Hero,
  sections: {
    about: About,
    skills: Skills,
    projects: Projects,
    experience: Experience,
    education: Education,
    certifications: Certifications,
    contact: Contact,
  },
};
