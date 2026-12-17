import { Github, Globe, Linkedin, Mail, User, } from "lucide-react";


import { cn } from "@/lib/utils";


















export function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function displayName(draft) {
  return draft.personalInfo.fullName.trim() || "Your Name";
}

export function displayTitle(draft) {
  return draft.personalInfo.professionalTitle.trim() || "Your professional title";
}

export function firstName(draft) {
  return displayName(draft).split(/\s+/)[0] ?? "";
}

/** Scrolls inside the preview frame instead of changing the app's address. */
export function scrollToSection(event, key) {
  event.preventDefault();
  const root = event.currentTarget.closest("[data-pf-root]");
  root?.querySelector(`[data-pf-section="${key}"]`)?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

const NAV_KEYS = ["about", "skills", "projects", "experience", "contact"] ;

/** The sections a template's navigation can link to, in the order the page shows them. */
export function navItems(visible) {
  return visible.filter((key) => NAV_KEYS.some((k) => k === key));
}

export function NavLinks({
  visible,
  className,
  linkClassName,
}



) {
  const labels = {
    about: "About",
    skills: "Skills",
    projects: "Projects",
    experience: "Experience",
    contact: "Contact",
  };
  const items = (["about", "skills", "projects", "experience", "contact"] ).filter((k) =>
    visible.includes(k),
  );
  return (
    <nav className={className} aria-label="Portfolio sections">
      <button type="button" className={linkClassName} onClick={(e) => scrollToSection(e, "home")}>
        Home
      </button>
      {items.map((key) => (
        <button
          key={key}
          type="button"
          className={linkClassName}
          onClick={(e) => scrollToSection(e, key)}
        >
          {labels[key]}
        </button>
      ))}
    </nav>
  );
}

export function Portrait({
  draft,
  className,
  letterClassName = "text-6xl",
}



) {
  const { profileImage, fullName } = draft.personalInfo;
  if (profileImage) {
    return (
      <img
        src={profileImage}
        alt={fullName ? `Portrait of ${fullName}` : "Profile portrait"}
        className={cn("object-cover object-top", className)}
      />
    );
  }
  const letters = initials(fullName);
  return (
    <div
      role="img"
      aria-label="Profile placeholder"
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-pf-gradient text-pf-on-accent",
        className,
      )}
    >
      <div className="absolute -right-[20%] -top-[20%] size-[70%] rounded-full bg-pf-on-accent/15" />
      <div className="absolute -bottom-[25%] -left-[15%] size-[60%] rounded-full bg-pf-on-accent/10" />
      {letters ? (
        <span className={cn("relative font-pf-display font-semibold leading-none", letterClassName)}>
          {letters}
        </span>
      ) : (
        <User className="relative size-1/3" strokeWidth={1.5} />
      )}
    </div>
  );
}








function shortUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function socialLinks(draft, includeEmail = true) {
  const p = draft.personalInfo;
  const links = [];
  if (includeEmail && p.email.trim())
    links.push({ label: "Email", href: `mailto:${p.email.trim()}`, text: p.email.trim(), Icon: Mail });
  if (p.github.trim())
    links.push({ label: "GitHub", href: p.github.trim(), text: shortUrl(p.github), Icon: Github });
  if (p.linkedin.trim())
    links.push({
      label: "LinkedIn",
      href: p.linkedin.trim(),
      text: shortUrl(p.linkedin),
      Icon: Linkedin,
    });
  if (p.website.trim())
    links.push({ label: "Website", href: p.website.trim(), text: shortUrl(p.website), Icon: Globe });
  return links;
}

export function SocialIcons({
  draft,
  className,
  itemClassName,
}



) {
  const links = socialLinks(draft, false);
  if (links.length === 0) return null;
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {links.map(({ label, href, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          className={cn(
            "flex size-10 items-center justify-center rounded-full border border-pf-line bg-pf-surface text-pf-ink transition-colors hover:border-pf-accent hover:text-pf-accent",
            itemClassName,
          )}
        >
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
}

/** Project image, or one of four drawn compositions so cards never look empty. */
export function ProjectThumb({
  project,
  index,
  className,
}



) {
  const zoom = "transition-transform duration-700 ease-out group-hover:scale-105";
  if (project.image) {
    return (
      <div className={cn("overflow-hidden", className)}>
        <img
          src={project.image}
          alt={`${project.name} preview`}
          loading="lazy"
          className={cn("size-full object-cover", zoom)}
        />
      </div>
    );
  }
  const variant = index % 4;
  const letter = project.name.trim().charAt(0).toUpperCase() || "P";
  return (
    <div aria-hidden className={cn("overflow-hidden", className)}>
      <div
        className={cn(
          "relative size-full",
          zoom,
          variant === 0 && "bg-pf-gradient",
          variant === 1 && "bg-pf-soft",
          variant === 2 && "bg-pf-deep",
          variant === 3 && "bg-pf-accent-2",
        )}
      >
        {variant === 0 && (
          <>
            <div className="absolute -right-8 -top-10 size-40 rounded-full bg-pf-on-accent/15" />
            <div className="absolute inset-x-[12%] bottom-0 top-[22%] rounded-t-xl bg-pf-surface p-3 shadow-float">
              <div className="flex gap-1.5">
                <span className="size-1.5 rounded-full bg-pf-accent/50" />
                <span className="size-1.5 rounded-full bg-pf-accent/30" />
                <span className="size-1.5 rounded-full bg-pf-accent/20" />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="h-14 rounded-md bg-pf-soft" />
                <div className="h-14 rounded-md bg-pf-accent/25" />
                <div className="h-14 rounded-md bg-pf-soft" />
              </div>
              <div className="mt-2 h-2 w-2/3 rounded-full bg-pf-line" />
            </div>
          </>
        )}
        {variant === 1 && (
          <>
            <div className="absolute inset-0 bg-pf-dots opacity-70" />
            <div className="absolute left-[10%] top-[18%] w-[46%] rounded-xl bg-pf-surface p-3 shadow-soft">
              <div className="h-2 w-1/2 rounded-full bg-pf-accent/60" />
              <div className="mt-2 h-2 w-full rounded-full bg-pf-line" />
              <div className="mt-1.5 h-2 w-4/5 rounded-full bg-pf-line" />
              <div className="mt-3 h-6 w-1/2 rounded-full bg-pf-gradient" />
            </div>
            <div className="absolute bottom-[14%] right-[10%] flex size-[34%] max-h-28 max-w-28 items-center justify-center rounded-blob bg-pf-gradient font-pf-display text-4xl font-semibold text-pf-on-accent">
              {letter}
            </div>
          </>
        )}
        {variant === 2 && (
          <>
            <div className="absolute -left-10 bottom-0 size-48 rounded-full bg-pf-accent/40 blur-2xl" />
            <div className="absolute inset-x-[14%] top-[20%] space-y-2">
              <div className="h-2 w-1/3 rounded-full bg-pf-accent-2" />
              <div className="ml-4 h-2 w-2/3 rounded-full bg-pf-on-deep/30" />
              <div className="ml-4 h-2 w-1/2 rounded-full bg-pf-accent/80" />
              <div className="ml-8 h-2 w-2/5 rounded-full bg-pf-on-deep/30" />
              <div className="ml-4 h-2 w-3/5 rounded-full bg-pf-on-deep/50" />
              <div className="h-2 w-1/4 rounded-full bg-pf-accent-2" />
            </div>
          </>
        )}
        {variant === 3 && (
          <>
            <div className="absolute right-[8%] top-[12%] size-24 rounded-full border-[10px] border-pf-on-accent/25" />
            <div className="absolute bottom-[-10%] left-[8%] h-[75%] w-[30%] rounded-t-3xl border-4 border-pf-on-accent/40 bg-pf-surface p-2 shadow-float">
              <div className="h-1/3 rounded-xl bg-pf-soft" />
              <div className="mt-2 h-1.5 w-2/3 rounded-full bg-pf-accent/50" />
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-pf-line" />
            </div>
            <div className="absolute bottom-[14%] right-[10%] font-pf-display text-6xl font-semibold text-pf-on-accent/40">
              {letter}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function Star({ className }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M12 0c.9 6.600 4.500 10.200 12 12-7.500 1.800-11.100 5.400-12 12-.9-6.600-4.500-10.200-12-12C7.500 10.200 11.100 6.600 12 0z" />
    </svg>
  );
}
