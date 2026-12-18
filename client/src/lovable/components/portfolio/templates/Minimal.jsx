import { ArrowUpRight } from "lucide-react";


import { SECTION_LABELS } from "@/portfolio/types";

import {
  Portrait,
  ProjectThumb,
  displayName,
  displayTitle,
  navItems,
  scrollToSection,
  socialLinks,



} from "../shared";

// Minimal Professional: Swiss editorial résumé. Serif headings, thin rules, square corners.

const wrap = "mx-auto w-full max-w-5xl px-6 @2xl:px-10";
const label = "text-[11px] font-medium uppercase tracking-[0.24em] text-pf-muted";
const textLink =
  "underline decoration-pf-line decoration-1 underline-offset-[6px] transition-colors hover:text-pf-accent hover:decoration-pf-accent";

/** A numbered section: label on the left, content on the right. Numbers come from a CSS counter. */
function Row({ id, title, children }) {
  return (
    <section
      id={id}
      data-pf-section={id}
      className="grid gap-5 border-t border-pf-line py-12 [counter-increment:section] @2xl:grid-cols-[10rem_minmax(0,1fr)] @2xl:gap-10 @5xl:grid-cols-[13rem_minmax(0,1fr)] @5xl:py-16"
    >
      <h2 className={`${label} flex gap-3 before:text-pf-accent before:content-[counter(section,decimal-leading-zero)]`}>
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Shell({ draft, visible, children }) {
  const items = navItems(visible);
  return (
    <div className="min-h-full bg-pf-bg font-body text-pf-ink">
      <header className={`${wrap} flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-b border-pf-line py-6`}>
        <span className="font-pf-display text-xl tracking-tight">{displayName(draft)}</span>
        <nav aria-label="Portfolio sections" className="flex flex-wrap gap-x-6 gap-y-2">
          {items.map((key) => (
            <a
              key={key}
              href={`#${key}`}
              onClick={(e) => scrollToSection(e, key)}
              className={`${label} cursor-pointer transition-colors hover:text-pf-ink`}
            >
              {SECTION_LABELS[key]}
            </a>
          ))}
        </nav>
      </header>
      <main className={`${wrap} [counter-reset:section]`}>{children}</main>
      <footer className="bg-pf-soft">
        <div className={`${wrap} grid gap-8 py-12 @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:items-end`}>
          <div>
            <p className="font-pf-display text-4xl italic leading-none @2xl:text-5xl">
              {displayName(draft)}
            </p>
            <p className={`${label} mt-4`}>
              {displayTitle(draft)} · © {new Date().getFullYear()}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {socialLinks(draft, false).map(({ label: name, href }) => (
              <a key={name} href={href} target="_blank" rel="noreferrer" className={textLink}>
                {name}
              </a>
            ))}
            <a href="#home" onClick={(e) => scrollToSection(e, "home")} className={`${textLink} cursor-pointer`}>
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Hero({ draft }) {
  const [first = "", ...rest] = displayName(draft).split(/\s+/);
  const links = socialLinks(draft);
  return (
    <section id="home" data-pf-section="home" className="py-12 @2xl:py-16 @5xl:py-24">
      <div className="grid gap-10 @2xl:grid-cols-[minmax(0,1fr)_13rem] @2xl:items-end @5xl:grid-cols-[minmax(0,1fr)_19rem] @5xl:gap-16">
        <div className="min-w-0">
          <p className={label}>{displayTitle(draft)}</p>
          <h1 className="mt-6 font-pf-display text-6xl leading-[0.95] tracking-tight @2xl:text-7xl @5xl:text-[6.5rem]">
            {first}
            {rest.length > 0 && <span className="block italic text-pf-accent">{rest.join(" ")}</span>}
          </h1>
        </div>
        <div className="relative w-40 @2xl:w-full">
          <div aria-hidden className="absolute left-3 top-3 size-full border border-pf-accent/60" />
          <Portrait draft={draft} letterClassName="text-5xl" className="relative aspect-[3/4] w-full" />
        </div>
      </div>
      {links.length > 0 && (
        <dl className="mt-12 grid gap-x-10 gap-y-5 border-t border-pf-line pt-6 @2xl:grid-cols-2 @5xl:grid-cols-4">
          {links.map(({ label: name, href, text }) => (
            <div key={name} className="min-w-0">
              <dt className={label}>{name}</dt>
              <dd className="mt-1.5 truncate text-sm">
                <a href={href} target={name === "Email" ? undefined : "_blank"} rel="noreferrer" className={textLink}>
                  {text}
                </a>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function About({ draft }) {
  return (
    <Row id="about" title="Summary">
      <p className="max-w-2xl whitespace-pre-line font-pf-display text-2xl leading-snug @5xl:text-[2rem]">
        {draft.about}
      </p>
    </Row>
  );
}

function Experience({ draft }) {
  return (
    <Row id="experience" title="Experience">
      <ul className="divide-y divide-pf-line">
        {draft.experience.map((item) => (
          <li key={item.id} className="grid gap-2 py-6 first:pt-0 last:pb-0 @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:gap-8">
            <div>
              <h3 className="font-pf-display text-2xl">{item.role}</h3>
              <p className="mt-1 text-sm text-pf-accent">{item.company}</p>
              {item.description && (
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-pf-muted">{item.description}</p>
              )}
            </div>
            <p className={`${label} tabular-nums @2xl:pt-2`}>{item.period}</p>
          </li>
        ))}
      </ul>
    </Row>
  );
}

function Education({ draft }) {
  return (
    <Row id="education" title="Education">
      <ul className="divide-y divide-pf-line">
        {draft.education.map((item) => (
          <li key={item.id} className="grid gap-2 py-5 first:pt-0 last:pb-0 @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:gap-8">
            <div>
              <h3 className="font-pf-display text-2xl">{item.degree}</h3>
              <p className="mt-1 text-sm text-pf-muted">{item.school}</p>
            </div>
            <p className={`${label} tabular-nums @2xl:pt-2`}>{item.period}</p>
          </li>
        ))}
      </ul>
    </Row>
  );
}

const GROUP_SIZE = 4;

function Skills({ draft }) {
  const groups = [];
  for (let i = 0; i < draft.skills.length; i += GROUP_SIZE) {
    groups.push(draft.skills.slice(i, i + GROUP_SIZE));
  }
  return (
    <Row id="skills" title="Skills">
      <div className="grid grid-cols-2 gap-x-10 gap-y-8 @5xl:grid-cols-3">
        {groups.map((group, g) => (
          <div key={group.join("|")} className="border-t border-pf-ink pt-3">
            <p className={`${label} tabular-nums`}>
              {String(g * GROUP_SIZE + 1).padStart(2, "0")} — {String(g * GROUP_SIZE + group.length).padStart(2, "0")}
            </p>
            <ul className="mt-3 space-y-1.5 font-pf-display text-xl @5xl:text-2xl">
              {group.map((skill) => (
                <li key={skill} className="truncate">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Row>
  );
}

function Projects({ draft }) {
  return (
    <Row id="projects" title="Projects">
      <ul className="space-y-14 @5xl:space-y-20">
        {draft.projects.map((project, index) => (
          <li key={project.id} className="group grid gap-6 @2xl:grid-cols-2 @2xl:items-center @2xl:gap-10">
            <ProjectThumb
              project={project}
              index={index}
              className={`aspect-[4/3] w-full ${index % 2 === 1 ? "@2xl:order-2" : ""}`}
            />
            <div className="min-w-0">
              <p className={`${label} tabular-nums`}>N° {String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 font-pf-display text-4xl leading-none @5xl:text-5xl">{project.name}</h3>
              <p className="mt-4 text-sm leading-relaxed text-pf-muted">{project.description}</p>
              {project.technologies.length > 0 && (
                <p className={`${label} mt-4 text-pf-accent`}>{project.technologies.join(" / ")}</p>
              )}
              <div className="mt-5 flex flex-wrap gap-6 text-sm">
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noreferrer" className={`${textLink} inline-flex items-center gap-1`}>
                    Live demo <ArrowUpRight className="size-3.5" />
                  </a>
                )}
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noreferrer" className={`${textLink} inline-flex items-center gap-1`}>
                    GitHub <ArrowUpRight className="size-3.5" />
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Row>
  );
}

function Certifications({ draft }) {
  return (
    <Row id="certifications" title="Certifications">
      <ul className="divide-y divide-pf-line text-sm">
        {draft.certifications.map((item) => (
          <li key={item.id} className="flex flex-wrap justify-between gap-2 py-3 first:pt-0 last:pb-0">
            <span>
              <span className="font-pf-display text-lg">{item.name}</span>
              <span className="text-pf-muted"> — {item.issuer}</span>
            </span>
            <span className={`${label} tabular-nums`}>{item.year}</span>
          </li>
        ))}
      </ul>
    </Row>
  );
}

function Contact({ draft }) {
  const email = draft.personalInfo.email.trim();
  return (
    <Row id="contact" title="Contact">
      <p className="text-sm text-pf-muted">For work, studies or a conversation —</p>
      {email && (
        <a
          href={`mailto:${email}`}
          className="mt-3 inline-block max-w-full break-words font-pf-display text-3xl italic leading-tight underline decoration-pf-accent decoration-1 underline-offset-8 transition-colors hover:text-pf-accent @2xl:text-5xl"
        >
          {email}
        </a>
      )}
      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {socialLinks(draft, false).map(({ label: name, href, text }) => (
          <a key={name} href={href} target="_blank" rel="noreferrer" className={textLink}>
            {text}
          </a>
        ))}
      </div>
    </Row>
  );
}

export const MinimalProfessionalTemplate = {
  Shell,
  Hero,
  sections: {
    about: About,
    experience: Experience,
    education: Education,
    skills: Skills,
    projects: Projects,
    certifications: Certifications,
    contact: Contact,
  },
};
