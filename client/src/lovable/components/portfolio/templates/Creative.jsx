import { ArrowUpRight, Github, Mail } from "lucide-react";

import { SECTION_LABELS, } from "@/portfolio/types";

import {
  Portrait,
  ProjectThumb,
  Star,
  displayName,
  displayTitle,
  navItems,
  scrollToSection,
  socialLinks,



} from "../shared";

// Creative Portfolio: art-directed studio. Oversized type, arches, blobs, bento grid.

const wrap = "mx-auto w-full max-w-6xl px-5 @2xl:px-8 @5xl:px-10";
const sticker =
  "inline-flex items-center gap-2 rounded-full border-2 border-pf-ink bg-pf-surface px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em]";
const bigHeading =
  "text-5xl font-extrabold uppercase leading-[0.9] tracking-tighter @2xl:text-6xl @5xl:text-8xl";

/** Largest size, in % of the page width, at which a word of this length still fits on one line. */
function fitSize(word, max) {
  const size = Math.min(max, 92 / (Math.max(word.length, 1) * 0.66));
  return `${size.toFixed(2)}cqw`;
}

function Shell({ draft, visible, children }) {
  const email = draft.personalInfo.email.trim();
  const items = navItems(visible);
  return (
    <div className="min-h-full overflow-x-hidden bg-pf-bg font-sans text-pf-ink">
      <header className={`${wrap} pt-5`}>
        <div className="flex items-center justify-between gap-3 rounded-full bg-pf-deep py-2 pl-5 pr-2 text-pf-on-deep">
          <span className="flex min-w-0 items-center gap-2 text-sm font-extrabold uppercase tracking-[0.16em]">
            <Star className="size-4 shrink-0 text-pf-accent-2" />
            <span className="truncate">{displayName(draft)}</span>
          </span>
          <nav aria-label="Portfolio sections" className="hidden items-center gap-1 @5xl:flex">
            {items.map((key) => (
              <a
                key={key}
                href={`#${key}`}
                onClick={(e) => scrollToSection(e, key)}
                className="cursor-pointer rounded-full px-4 py-1.5 font-pf-display text-base italic transition-colors hover:bg-pf-on-deep hover:text-pf-deep"
              >
                {SECTION_LABELS[key]}
              </a>
            ))}
          </nav>
          {email ? (
            <a
              href={`mailto:${email}`}
              aria-label="Send an email"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pf-gradient text-pf-on-accent transition-transform hover:rotate-12"
            >
              <Mail className="size-4" />
            </a>
          ) : (
            <span className="size-10" />
          )}
        </div>
        {items.length > 0 && (
          <nav aria-label="Portfolio sections" className="mt-3 flex flex-wrap gap-2 @5xl:hidden">
            {items.map((key) => (
              <a
                key={key}
                href={`#${key}`}
                onClick={(e) => scrollToSection(e, key)}
                className="cursor-pointer rounded-full border border-pf-ink/40 px-3.5 py-1 font-pf-display text-sm italic"
              >
                {SECTION_LABELS[key]}
              </a>
            ))}
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="relative overflow-hidden bg-pf-deep text-pf-on-deep">
        <div className={`${wrap} relative flex flex-wrap items-center justify-between gap-4 pt-10`}>
          <span className="font-pf-display text-xl italic">{displayTitle(draft)}</span>
          <div className="flex flex-wrap gap-5 text-sm font-semibold text-pf-on-deep/75">
            {socialLinks(draft, false).map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" className="hover:text-pf-on-deep">
                {label} ↗
              </a>
            ))}
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
        <p
          aria-hidden
          className="-mb-[0.22em] mt-4 whitespace-nowrap text-center font-extrabold uppercase leading-none tracking-tighter text-pf-on-deep/10"
          style={{ fontSize: fitSize(displayName(draft), 22) }}
        >
          {displayName(draft)}
        </p>
      </footer>
    </div>
  );
}

function Hero({ draft }) {
  const [first = "", ...rest] = displayName(draft).split(/\s+/);
  const last = rest.join(" ");
  const email = draft.personalInfo.email.trim();
  const collage = draft.projects[0];
  return (
    <section id="home" data-pf-section="home" className="relative pb-16 pt-10 @5xl:pb-24">
      <div aria-hidden className="absolute -left-24 top-24 size-72 rounded-blob bg-pf-accent-2/30" />
      <div aria-hidden className="absolute -right-16 bottom-0 size-64 rounded-blob-2 border-2 border-pf-accent/40" />
      <div className={`${wrap} relative`}>
        <p className={`${sticker} -rotate-2`}>
          <Star className="size-3.5 text-pf-accent" /> {displayTitle(draft)}
        </p>
        <h1 className="mt-4">
          <span
            className="block font-extrabold uppercase leading-[0.82] tracking-tighter"
            style={{ fontSize: fitSize(first, 24) }}
          >
            {first}
          </span>
          {last && (
            <span
              className="relative z-10 -mt-[0.12em] block font-pf-display italic leading-[0.95] text-pf-accent @5xl:pl-[6cqw]"
              style={{ fontSize: fitSize(last, 17) }}
            >
              {last}
            </span>
          )}
        </h1>
        <div className="mt-8 grid gap-10 @2xl:grid-cols-12 @2xl:items-start">
          <div className="@2xl:col-span-6 @5xl:col-span-5">
            {draft.about.trim() && (
              <p className="line-clamp-4 font-body text-base leading-relaxed text-pf-muted @5xl:text-lg">
                {draft.about}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              {draft.projects.length > 0 && (
                <a
                  href="#projects"
                  onClick={(e) => scrollToSection(e, "projects")}
                  className="cursor-pointer rounded-full bg-pf-deep px-6 py-3 text-sm font-bold text-pf-on-deep transition-transform hover:-translate-y-0.5 hover:-rotate-1"
                >
                  See my work ↓
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="rounded-full border-2 border-pf-ink px-6 py-3 text-sm font-bold transition-colors hover:bg-pf-ink hover:text-pf-bg"
                >
                  Say hello
                </a>
              )}
            </div>
          </div>
          {/* Overlapping arch frames; pulled up over the name on wide screens. */}
          <div className="relative mx-auto w-[min(78%,20rem)] @2xl:col-span-6 @2xl:w-[min(100%,20rem)] @5xl:col-span-5 @5xl:col-start-8 @5xl:-mt-[26cqw] @5xl:w-full">
            <div aria-hidden className="absolute inset-0 -translate-x-4 translate-y-4 -rotate-6 rounded-t-full border-2 border-pf-ink" />
            <div aria-hidden className="absolute inset-0 translate-x-3 rotate-3 rounded-t-full bg-pf-gradient" />
            <Portrait draft={draft} className="relative aspect-[3/4] w-full rounded-t-full border-4 border-pf-surface" />
            {collage && (
              <ProjectThumb
                project={collage}
                index={0}
                className="absolute -bottom-6 -left-10 aspect-[4/3] w-[52%] -rotate-6 rounded-2xl border-4 border-pf-surface shadow-float"
              />
            )}
            <span
              aria-hidden
              className="absolute -right-5 top-[18%] flex size-20 animate-spin-slow items-center justify-center rounded-full bg-pf-deep text-pf-accent-2 shadow-float"
            >
              <Star className="size-9" />
            </span>
            <Star className="absolute -left-8 top-6 size-8 animate-float text-pf-accent" />
          </div>
        </div>
      </div>
      {draft.skills.length > 0 && (
        <div aria-hidden className="mt-16 -rotate-1 scale-105 overflow-hidden bg-pf-deep py-3 text-pf-on-deep">
          <div className="flex items-center justify-center gap-6 whitespace-nowrap font-pf-display text-xl italic">
            {[...draft.skills, ...draft.skills].slice(0, 14).map((skill, i) => (
              <span key={`${skill}-${i}`} className="flex items-center gap-6">
                {skill} <Star className="size-3.5 text-pf-accent-2" />
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function ProjectMeta({ project }) {
  return (
    <>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.technologies.map((tech) => (
          <span key={tech} className="rounded-full border border-pf-ink/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide">
            {tech}
          </span>
        ))}
      </div>
      {(project.liveUrl || project.githubUrl) && (
        <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-pf-gradient px-5 py-2.5 text-pf-on-accent"
            >
              Live demo <ArrowUpRight className="size-4" />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-pf-ink px-5 py-2"
            >
              <Github className="size-4" /> GitHub
            </a>
          )}
        </div>
      )}
    </>
  );
}

function Projects({ draft }) {
  const [featured, ...others] = draft.projects;
  if (!featured) return null;
  return (
    <section id="projects" data-pf-section="projects" className={`${wrap} py-14 @5xl:py-24`}>
      <div className="flex items-end justify-between gap-4">
        <h2 className={bigHeading}>
          Featured <span className="font-pf-display font-normal normal-case italic text-pf-accent">work</span>
        </h2>
        <span className={`${sticker} hidden rotate-3 @2xl:inline-flex`}>
          {String(draft.projects.length).padStart(2, "0")} projects
        </span>
      </div>
      <article className="group relative mt-10">
        <div aria-hidden className="absolute -bottom-3 -right-3 size-full rounded-[2.5rem] bg-pf-accent" />
        <ProjectThumb
          project={featured}
          index={0}
          className="relative aspect-[4/3] w-full rounded-[2.5rem] border-2 border-pf-ink @2xl:aspect-[16/9]"
        />
        <div className="relative -mt-12 ml-auto mr-4 w-[min(92%,30rem)] rotate-1 rounded-3xl border-2 border-pf-ink bg-pf-surface p-6 shadow-float @5xl:-mt-40 @5xl:mr-10 @5xl:p-8">
          <p className="font-pf-display text-lg italic text-pf-accent">N° 01</p>
          <h3 className="mt-1 text-3xl font-extrabold tracking-tight @5xl:text-4xl">{featured.name}</h3>
          <p className="mt-2 font-body text-sm leading-relaxed text-pf-muted">{featured.description}</p>
          <ProjectMeta project={featured} />
        </div>
      </article>
      {others.length > 0 && (
        <div className="mt-16 grid gap-x-8 gap-y-12 @2xl:grid-cols-12">
          {others.map((project, i) => (
            <article
              key={project.id}
              className={`group ${i % 2 === 0 ? "@2xl:col-span-7" : "@2xl:col-span-5 @2xl:mt-24"}`}
            >
              <ProjectThumb
                project={project}
                index={i + 1}
                className={`w-full ${i % 2 === 0 ? "aspect-[4/3] rounded-[2.5rem]" : "aspect-[4/5] rounded-t-full"}`}
              />
              <p className="mt-5 font-pf-display text-lg italic text-pf-accent">
                N° {String(i + 2).padStart(2, "0")}
              </p>
              <h3 className="text-3xl font-extrabold tracking-tight">{project.name}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-pf-muted">{project.description}</p>
              <ProjectMeta project={project} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

// Bento cells repeat in this pattern; spans are for the 4-column grid.
const BENTO = [
  "col-span-2 row-span-2 rounded-[2rem] bg-pf-gradient text-pf-on-accent text-4xl @5xl:text-6xl",
  "rounded-[2rem] bg-pf-surface text-xl",
  "rounded-full bg-pf-deep text-pf-on-deep text-xl items-center text-center",
  "col-span-2 rounded-[2rem] border-2 border-pf-ink text-3xl",
  "rounded-t-full bg-pf-soft text-xl items-center text-center",
  "rounded-[2rem] bg-pf-accent-2 text-pf-on-accent text-xl",
];

function Skills({ draft }) {
  return (
    <section id="skills" data-pf-section="skills" className="relative bg-pf-surface py-14 @5xl:py-24">
      <Star className="absolute right-[8%] top-10 size-12 text-pf-accent-2/50" />
      <div className={wrap}>
        <h2 className={bigHeading}>
          My <span className="font-pf-display font-normal normal-case italic text-pf-accent">toolbox</span>
        </h2>
        <ul className="mt-10 grid auto-rows-[6.5rem] grid-flow-dense grid-cols-2 gap-3 @2xl:grid-cols-4 @5xl:auto-rows-[8rem] @5xl:gap-4">
          {draft.skills.map((skill, i) => (
            <li
              key={skill}
              className={`flex min-w-0 flex-col justify-between p-4 font-pf-display italic leading-none transition-transform duration-300 hover:-rotate-2 hover:scale-[1.03] @5xl:p-5 ${BENTO[i % BENTO.length] ?? ""}`}
            >
              <span className="font-sans text-[11px] font-bold not-italic tracking-[0.2em] opacity-60">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="max-w-full truncate pb-1">{skill}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function About({ draft }) {
  return (
    <section id="about" data-pf-section="about" className={`${wrap} py-14 @5xl:py-24`}>
      <div className="grid gap-10 @2xl:grid-cols-12 @2xl:items-center">
        <div className="relative mx-auto w-48 @2xl:col-span-4 @2xl:w-full @2xl:max-w-64">
          <div aria-hidden className="absolute -inset-5 rounded-blob bg-pf-accent-2/40" />
          <Portrait draft={draft} letterClassName="text-5xl" className="relative aspect-square w-full rounded-blob-2 border-4 border-pf-surface" />
          <span className={`${sticker} absolute -bottom-3 -right-4 rotate-6`}>✦ About</span>
        </div>
        <p className="whitespace-pre-line font-pf-display text-2xl leading-snug @2xl:col-span-8 @5xl:text-4xl">
          {draft.about}
        </p>
      </div>
    </section>
  );
}

function Experience({ draft }) {
  return (
    <section id="experience" data-pf-section="experience" className={`${wrap} pb-14 @5xl:pb-24`}>
      <h2 className={bigHeading}>Experience</h2>
      <div className="mt-8 divide-y-2 divide-pf-ink border-y-2 border-pf-ink">
        {draft.experience.map((item, i) => (
          <div key={item.id} className="grid gap-2 py-6 @5xl:grid-cols-12 @5xl:gap-6">
            <span className="font-pf-display text-2xl italic text-pf-accent @5xl:col-span-1">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="@5xl:col-span-5">
              <h3 className="text-2xl font-extrabold tracking-tight">{item.role}</h3>
              <p className="font-semibold text-pf-muted">{item.company}</p>
            </div>
            <p className="font-body text-sm leading-relaxed text-pf-muted @5xl:col-span-4">
              {item.description}
            </p>
            <p className="text-sm font-bold @5xl:col-span-2 @5xl:text-right">{item.period}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Education({ draft }) {
  return (
    <section id="education" data-pf-section="education" className={`${wrap} pb-14 @5xl:pb-24`}>
      <h2 className={bigHeading}>Education</h2>
      <div className="mt-8 grid gap-5 @2xl:grid-cols-2">
        {draft.education.map((item, i) => (
          <div
            key={item.id}
            className={`rounded-[2rem] p-7 ${i % 2 === 0 ? "bg-pf-gradient text-pf-on-accent" : "border-2 border-pf-ink bg-pf-surface"}`}
          >
            <p className="text-sm font-bold opacity-80">{item.period}</p>
            <h3 className="mt-2 font-pf-display text-3xl italic">{item.degree}</h3>
            <p className="mt-1 font-semibold opacity-80">{item.school}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Certifications({ draft }) {
  return (
    <section id="certifications" data-pf-section="certifications" className={`${wrap} pb-14 @5xl:pb-24`}>
      <h2 className={sticker}>✦ Certifications</h2>
      <div className="mt-6 flex flex-wrap gap-4">
        {draft.certifications.map((item, i) => (
          <div
            key={item.id}
            className={`rounded-2xl border-2 border-pf-ink bg-pf-surface px-5 py-3 ${i % 2 === 0 ? "-rotate-1" : "rotate-1"}`}
          >
            <p className="font-extrabold">{item.name}</p>
            <p className="text-sm text-pf-muted">
              {item.issuer}
              {item.year ? ` · ${item.year}` : ""}
            </p>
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
    <section
      id="contact"
      data-pf-section="contact"
      className="relative overflow-hidden rounded-t-[3rem] bg-pf-gradient py-16 text-pf-on-accent @5xl:py-28"
    >
      <Star className="absolute left-[6%] top-10 size-10 text-pf-on-accent/60" />
      <div aria-hidden className="absolute -bottom-24 -right-16 size-80 rounded-blob border-[3px] border-pf-on-accent/25" />
      <div className={`${wrap} relative grid gap-10 @5xl:grid-cols-[minmax(0,1fr)_auto] @5xl:items-end`}>
        <div>
          <h2 className="text-5xl font-extrabold uppercase leading-[0.9] tracking-tighter @2xl:text-7xl @5xl:text-8xl">
            Let&apos;s make something{" "}
            <span className="font-pf-display font-normal normal-case italic">together.</span>
          </h2>
          <div className="mt-8 flex flex-wrap gap-3">
            {links.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-pf-on-accent/60 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-pf-on-accent/15"
              >
                <Icon className="size-4" /> {label}
              </a>
            ))}
          </div>
        </div>
        {email && (
          <a
            href={`mailto:${email}`}
            className="flex size-40 shrink-0 -rotate-6 flex-col items-center justify-center rounded-full bg-pf-deep text-center text-pf-on-deep shadow-float transition-transform duration-300 hover:rotate-6 hover:scale-105 @5xl:size-48"
          >
            <Mail className="size-6 text-pf-accent-2" />
            <span className="mt-2 font-pf-display text-2xl italic">Say hello</span>
            <span className="mt-1 max-w-[80%] truncate text-[11px] text-pf-on-deep/70">{email}</span>
          </a>
        )}
      </div>
    </section>
  );
}

export const CreativePortfolioTemplate = {
  Shell,
  Hero,
  sections: {
    projects: Projects,
    skills: Skills,
    about: About,
    experience: Experience,
    education: Education,
    certifications: Certifications,
    contact: Contact,
  },
};
