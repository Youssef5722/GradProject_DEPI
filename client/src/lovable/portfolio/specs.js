

// Theme values point at the fixed palette in src/styles.css, so a portfolio keeps its own
// light or dark look whatever theme the app around it is in.
const LIGHT_TEXT = { ink: "var(--text-dark)", muted: "var(--text-secondary)" };
const DARK_TEXT = { ink: "var(--text-light)", muted: "var(--text-light-muted)" };
const DEEP = {
  deep: "var(--espresso)",
  onDeep: "var(--text-light)",
};

export const TEMPLATE_SPECS = {
  modern: {
    id: "modern",
    name: "Modern Developer",
    tagline: "Tech editorial with a split-screen hero",
    category: "Developer · Tech editorial",
    description:
      "A split-screen introduction with a layered portrait, technology chips and image-led project cards.",
    idealFor: "Frontend developers, software engineers and IT students",
    tags: ["Developer", "Tech Editorial", "Split Hero"],
    defaultTheme: {
      primaryColor: "#80583d",
      secondaryColor: "#35231d",
      fontHeading: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      fontBody: "'Inter', system-ui, -apple-system, sans-serif",
      mode: "light",
    },
    heroVariant: "image-right",
    sectionOrder: [
      "about",
      "skills",
      "projects",
      "experience",
      "education",
      "certifications",
      "contact",
    ],
    themes: {
      light: {
        bg: "var(--cream)",
        surface: "var(--ivory)",
        soft: "var(--sand)",
        accent: "var(--warm-brown)",
        accent2: "var(--caramel)",
        onAccent: "var(--ivory)",
        ...DEEP,
        ...LIGHT_TEXT,
        line: "var(--beige)",
        displayFont: "var(--font-sans)",
      },
      dark: {
        bg: "var(--espresso)",
        surface: "var(--mocha)",
        soft: "var(--mocha-2)",
        accent: "var(--terracotta)",
        accent2: "var(--caramel)",
        onAccent: "var(--night)",
        deep: "var(--night)",
        onDeep: "var(--text-light)",
        ...DARK_TEXT,
        line: "var(--line-dark)",
        displayFont: "var(--font-sans)",
      },
    },
  },
  minimal: {
    id: "minimal",
    name: "Minimal Professional",
    tagline: "Swiss-style editorial résumé",
    category: "Editorial · Luxury résumé",
    description:
      "A typography-led page with serif headings, thin rules, numbered sections and an editorial project list.",
    idealFor: "Students, fresh graduates and job seekers",
    tags: ["Editorial", "Minimal", "Serif"],
    defaultTheme: {
      primaryColor: "#62432f",
      secondaryColor: "#35231d",
      fontHeading: "'Playfair Display', Georgia, 'Times New Roman', serif",
      fontBody: "'Inter', system-ui, -apple-system, sans-serif",
      mode: "light",
    },
    heroVariant: "left-aligned",
    sectionOrder: [
      "about",
      "experience",
      "education",
      "skills",
      "projects",
      "certifications",
      "contact",
    ],
    themes: {
      light: {
        bg: "var(--ivory)",
        surface: "var(--white)",
        soft: "var(--sand)",
        accent: "var(--chocolate)",
        accent2: "var(--caramel)",
        onAccent: "var(--ivory)",
        ...DEEP,
        ...LIGHT_TEXT,
        line: "var(--beige)",
        displayFont: "var(--font-serif)",
      },
      dark: {
        bg: "var(--night)",
        surface: "var(--espresso)",
        soft: "var(--night-2)",
        accent: "var(--bronze)",
        accent2: "var(--caramel)",
        onAccent: "var(--night)",
        ...DEEP,
        ...DARK_TEXT,
        line: "var(--mocha-2)",
        displayFont: "var(--font-serif)",
      },
    },
  },
  creative: {
    id: "creative",
    name: "Creative Portfolio",
    tagline: "Art-directed studio with a bento grid",
    category: "Creative · Bento editorial",
    description:
      "Oversized type, overlapping portrait frames, a featured project, a bento grid of skills and a large gallery.",
    idealFor: "UI/UX designers, creative developers and digital creators",
    tags: ["Creative", "Bento Grid", "Bold"],
    defaultTheme: {
      primaryColor: "#a8754f",
      secondaryColor: "#4a3025",
      fontHeading: "'Playfair Display', Georgia, 'Times New Roman', serif",
      fontBody: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      mode: "light",
    },
    heroVariant: "bold-asymmetric",
    sectionOrder: [
      "projects",
      "skills",
      "about",
      "experience",
      "education",
      "certifications",
      "contact",
    ],
    themes: {
      light: {
        bg: "var(--sand)",
        surface: "var(--cream)",
        soft: "var(--beige)",
        accent: "var(--rust)",
        accent2: "var(--terracotta)",
        onAccent: "var(--ivory)",
        ...DEEP,
        ...LIGHT_TEXT,
        line: "var(--beige-deep)",
        displayFont: "var(--font-serif)",
      },
      dark: {
        bg: "var(--mocha)",
        surface: "var(--espresso)",
        soft: "var(--mocha-2)",
        accent: "var(--terracotta)",
        accent2: "var(--caramel)",
        onAccent: "var(--night)",
        deep: "var(--night)",
        onDeep: "var(--text-light)",
        ...DARK_TEXT,
        line: "var(--line-dark)",
        displayFont: "var(--font-serif)",
      },
    },
  },
};

export const TEMPLATE_LIST = [
  TEMPLATE_SPECS.modern,
  TEMPLATE_SPECS.minimal,
  TEMPLATE_SPECS.creative,
];

export const DEFAULT_VISIBILITY = {
  about: true,
  experience: true,
  education: true,
  skills: true,
  projects: true,
  certifications: true,
  contact: true,
};
