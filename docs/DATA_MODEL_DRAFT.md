# PortfolioGenie — Data Model Draft (v0.1)

> Purpose: one shared definition of what a portfolio's data looks like.
> Every part of the product reads from / writes to this shape: the multi-step form, CV import, AI generation, templates, live preview, and HTML export.
> Status: **DRAFT — needs team approval before the JSON Schema and mock data are built from it.**

---

## 1. Design Rules

1. **One portfolio = one document.** Stored whole (MongoDB document, or a JSON column if MySQL).
2. **Nested by section.** Each CV section is its own key at the top level.
3. **Every list item has a stable `id`** (UUID string). Needed for reordering, editing one item, and AI "edit this item only" later.
4. **Everything is optional except the minimum needed to render** (see "Required for publish" in §5). Users fill the rest at their own pace, and CV import will not always find everything.
5. **Dates:** strings in `YYYY-MM` format. Ongoing items use `isCurrent: true` and `endDate: null`.
6. **Text fields are plain text.** No HTML, no Markdown (keeps templates safe and simple).
7. Optional fields may be omitted. Arrays are always present (use `[]` when empty). Ongoing date ranges use `endDate: null`.
8. **Language:** content is English only (project decision).

---

## 2. Top-Level Shape

| Key            | Type   | Description                                           |
| -------------- | ------ | ----------------------------------------------------- |
| `meta`         | object | Ownership, slug, timestamps, how the data was created |
| `profile`      | object | Personal info and contact                             |
| `about`        | object | The summary / About Me text                           |
| `skills`       | array  | Skill groups (Frontend, Backend, Tools...)            |
| `experience`   | array  | Jobs, internships, freelance work                     |
| `education`    | array  | Degrees and schools                                   |
| `projects`     | array  | Portfolio projects                                    |
| `certificates` | array  | Certificates and courses                              |
| `languages`    | array  | Spoken languages                                      |
| `awards`       | array  | Awards and achievements                               |
| `volunteering` | array  | Volunteer work                                        |
| `interests`    | array  | Hobbies / interests (strings)                         |
| `links`        | array  | Social and external links                             |
| `settings`     | object | Template, theme, section order/visibility, SEO        |

---

## 3. Field Definitions

Legend: **R** = required for publish, **O** = optional.

### 3.1 `meta`

| Field           | Type                              | R/O | Notes                                                                                                                                                                                  |
| --------------- | --------------------------------- | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`            | string                            | R   | Portfolio ID                                                                                                                                                                           |
| `userId`        | string                            | R   | Owner                                                                                                                                                                                  |
| `slug`          | string                            | R   | Used later for `/u/<slug>`. Lowercase, letters/numbers/hyphens. Auto-generated from the full name; not shown in the UI in the MVP. Only used if the public link option is added later. |
| `createdAt`     | ISO datetime                      | R   |                                                                                                                                                                                        |
| `updatedAt`     | ISO datetime                      | R   |                                                                                                                                                                                        |
| `dataSource`    | `"manual"` \| `"cv"` \| `"mixed"` | R   | How the data was filled                                                                                                                                                                |
| `schemaVersion` | string                            | R   | Starts at `"0.1"`. Bump on breaking changes                                                                                                                                            |

### 3.2 `profile`

| Field          | Type   | R/O | Notes                                                                                       |
| -------------- | ------ | --- | ------------------------------------------------------------------------------------------- |
| `fullName`     | string | R   |                                                                                             |
| `headline`     | string | R   | Job title, e.g. "Full Stack Developer"                                                      |
| `photoUrl`     | string | O   | https URL or base64 data URL; images are resized in the frontend before saving (max ~300KB) |
| `email`        | string | R   |                                                                                             |
| `phone`        | string | O   |                                                                                             |
| `location`     | object | O   | `{ city, country }`                                                                         |
| `website`      | string | O   | Personal site                                                                               |
| `availability` | string | O   | e.g. "Open to freelance"                                                                    |

### 3.3 `about`

| Field    | Type                                  | R/O | Notes                                                         |
| -------- | ------------------------------------- | --- | ------------------------------------------------------------- |
| `text`   | string                                | R   | The About Me paragraph(s)                                     |
| `source` | `"manual"` \| `"ai"` \| `"ai-edited"` | R   | Whether AI wrote it                                           |
| `tone`   | string                                | O   | Tone chosen when generating (e.g. "professional", "friendly") |

### 3.4 `skills[]` — grouped

| Field      | Type                            | R/O | Notes                                                                                                                    |
| ---------- | ------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------ |
| `id`       | string                          | R   |                                                                                                                          |
| `category` | string                          | R   | e.g. "Frontend", "Backend", "Tools"                                                                                      |
| `items`    | array of `{ id, name, level? }` | R   | `level`: `"beginner"` \| `"intermediate"` \| `"advanced"` (optional). Not collected in the MVP form; reserved for later. |

### 3.5 `experience[]`

| Field         | Type                                                                              | R/O | Notes         |
| ------------- | --------------------------------------------------------------------------------- | --- | ------------- |
| `id`          | string                                                                            | R   |               |
| `role`        | string                                                                            | R   |               |
| `company`     | string                                                                            | R   |               |
| `type`        | `"full-time"` \| `"part-time"` \| `"internship"` \| `"freelance"` \| `"contract"` | O   |               |
| `location`    | string                                                                            | O   |               |
| `startDate`   | `YYYY-MM`                                                                         | R   |               |
| `endDate`     | `YYYY-MM` \| null                                                                 | O   |               |
| `isCurrent`   | boolean                                                                           | R   |               |
| `description` | string                                                                            | O   |               |
| `highlights`  | array of string                                                                   | O   | Bullet points |
| `techUsed`    | array of string                                                                   | O   |               |

### 3.6 `education[]`

| Field          | Type              | R/O | Notes                     |
| -------------- | ----------------- | --- | ------------------------- |
| `id`           | string            | R   |                           |
| `institution`  | string            | R   |                           |
| `degree`       | string            | R   |                           |
| `fieldOfStudy` | string            | O   |                           |
| `startDate`    | `YYYY-MM`         | O   |                           |
| `endDate`      | `YYYY-MM` \| null | O   |                           |
| `isCurrent`    | boolean           | R   |                           |
| `grade`        | string            | O   | GPA or grade as free text |
| `description`  | string            | O   |                           |

### 3.7 `projects[]`

| Field               | Type                                            | R/O | Notes                                                                                                                                    |
| ------------------- | ----------------------------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                | string                                          | R   |                                                                                                                                          |
| `title`             | string                                          | R   |                                                                                                                                          |
| `description`       | string                                          | R   | Final text shown in the portfolio                                                                                                        |
| `descriptionSource` | `"manual"` \| `"ai-optimized"` \| `"ai-edited"` | R   | For the AI project-description feature (`"ai-edited"` = AI text later edited by hand)                                                    |
| `role`              | string                                          | O   | User's role in the project                                                                                                               |
| `techStack`         | array of string                                 | O   |                                                                                                                                          |
| `highlights`        | array of string                                 | O   |                                                                                                                                          |
| `liveUrl`           | string                                          | O   |                                                                                                                                          |
| `repoUrl`           | string                                          | O   |                                                                                                                                          |
| `imageUrl`          | string                                          | O   | Single cover image only (no gallery in MVP). https URL or base64 data URL; images are resized in the frontend before saving (max ~300KB) |
| `startDate`         | `YYYY-MM`                                       | O   |                                                                                                                                          |
| `endDate`           | `YYYY-MM` \| null                               | O   |                                                                                                                                          |
| `featured`          | boolean                                         | R   | Pinned to the top                                                                                                                        |

### 3.8 `certificates[]`

| Field           | Type              | R/O | Notes |
| --------------- | ----------------- | --- | ----- |
| `id`            | string            | R   |       |
| `name`          | string            | R   |       |
| `issuer`        | string            | R   |       |
| `issueDate`     | `YYYY-MM`         | O   |       |
| `expiryDate`    | `YYYY-MM` \| null | O   |       |
| `credentialUrl` | string            | O   |       |

### 3.9 `languages[]`

| Field         | Type                                                        | R/O | Notes |
| ------------- | ----------------------------------------------------------- | --- | ----- |
| `id`          | string                                                      | R   |       |
| `name`        | string                                                      | R   |       |
| `proficiency` | `"basic"` \| `"conversational"` \| `"fluent"` \| `"native"` | O   |       |

### 3.10 `awards[]`

| Field         | Type      | R/O | Notes |
| ------------- | --------- | --- | ----- |
| `id`          | string    | R   |       |
| `title`       | string    | R   |       |
| `issuer`      | string    | O   |       |
| `date`        | `YYYY-MM` | O   |       |
| `description` | string    | O   |       |

### 3.11 `volunteering[]`

| Field          | Type              | R/O | Notes |
| -------------- | ----------------- | --- | ----- |
| `id`           | string            | R   |       |
| `role`         | string            | R   |       |
| `organization` | string            | R   |       |
| `startDate`    | `YYYY-MM`         | O   |       |
| `endDate`      | `YYYY-MM` \| null | O   |       |
| `isCurrent`    | boolean           | R   |       |
| `description`  | string            | O   |       |

### 3.12 `interests`

Array of plain strings.

### 3.13 `links[]`

| Field      | Type                                                                                                 | R/O | Notes                             |
| ---------- | ---------------------------------------------------------------------------------------------------- | --- | --------------------------------- |
| `id`       | string                                                                                               | R   |                                   |
| `platform` | `"github"` \| `"linkedin"` \| `"twitter"` \| `"behance"` \| `"dribbble"` \| `"website"` \| `"other"` | R   | Drives the icon                   |
| `label`    | string                                                                                               | O   | Needed when platform is `"other"` |
| `url`      | string                                                                                               | R   |                                   |

### 3.14 `settings`

| Field        | Type   | R/O | Notes                                                                                           |
| ------------ | ------ | --- | ----------------------------------------------------------------------------------------------- |
| `templateId` | string | R   | Which template renders this portfolio                                                           |
| `theme`      | object | R   | `{ primaryColor, secondaryColor, fontHeading, fontBody, mode }` — `mode`: `"light"` \| `"dark"` |
| `sections`   | array  | R   | Controls order and visibility (see below)                                                       |
| `seo`        | object | O   | `{ title, description, keywords[] }`                                                            |

**`settings.sections[]`** — one entry per section the template can show:

| Field     | Type    | Notes                                                                                                                                                    |
| --------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`      | string  | Fixed section key: `about`, `skills`, `experience`, `education`, `projects`, `certificates`, `languages`, `awards`, `volunteering`, `interests`, `links` |
| `visible` | boolean | Hide a section without deleting its data                                                                                                                 |
| `order`   | number  | Display order                                                                                                                                            |
| `title`   | string  | Heading text the user can rename (e.g. "My Work" instead of "Projects")                                                                                  |

> `settings` is also the hook for the post-MVP **AI Design Generation**: the AI will return a `settings` object (template, theme, section order), validated by the backend. It never returns code.

---

## 4. Mapping: Who Uses What

| Feature                 | Reads                                         | Writes                                  |
| ----------------------- | --------------------------------------------- | --------------------------------------- |
| Multi-step form         | everything                                    | everything                              |
| CV upload               | —                                             | all content sections, `meta.dataSource` |
| AI About Me             | `profile`, `skills`, `experience`, `projects` | `about.text`, `about.source`            |
| AI project optimization | one `projects[]` item                         | its `description`, `descriptionSource`  |
| Template picker / theme | `settings`                                    | `settings`                              |
| Live preview            | everything                                    | —                                       |
| HTML download           | everything                                    | —                                       |

---

## 5. Required for Publish (minimum to render a portfolio)

`profile.fullName`, `profile.headline`, `profile.email`, `about.text`, at least **one** project, `settings.templateId`.

Everything else can be empty, and the template must hide empty sections gracefully.

### Validation levels

The JSON Schema validates a publish-ready portfolio. Work-in-progress drafts saved from the multi-step form are validated leniently by the backend (types only). The strict schema is applied on publish/download and on AI output.

---

## 6. Decisions

1. **Photo upload:** Images (`profile.photoUrl`, `projects[].imageUrl`) accept `https://` URLs or base64 `data:image/(png|jpeg|webp);base64,...` data URLs, resized on the frontend before saving (max ~300KB / `maxLength: 450000`).
2. **Skill levels:** `skills[].items[].level` remains optional in the schema, is not collected in the MVP form, and is reserved for later.
3. **Project images:** Single cover image per project only (no gallery in MVP).
4. **Slug / public link:** `meta.slug` stays in the schema (auto-generated from full name, hidden in MVP UI) and is only used if public links are added later.
5. **Extra sections:** No `publications` section exists in the MVP.

---

## 7. Next Steps

1. Team review of this draft.
2. Build one full **mock portfolio** (`shared/mock-portfolio.json`) so frontend and design can start immediately.
3. Convert the approved draft into a formal **JSON Schema** (`shared/portfolio.schema.json`) for backend validation and AI output validation.
