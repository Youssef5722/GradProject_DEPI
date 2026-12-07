# PortfolioGenie — MVP Functional Requirements & Scope Specification

**Version:** 1.0 (Core MVP)  
**Target Deadline:** 17 December 2026  
**Source of Truth (Data Model):** `docs/DATA_MODEL_DRAFT.md`, `shared/portfolio.schema.json`, `shared/mock-portfolio.json`

---

## 1. Overview and Goals

PortfolioGenie is a web application that helps beginner and junior developers create a personalized, responsive portfolio website without writing HTML or CSS. Users enter their information through a guided multi-step form or import an existing PDF CV, optionally enhance their About Me summary and project descriptions with free-tier Gemini AI, choose from hand-crafted templates, inspect a live multi-device preview, and download a self-contained HTML file.

### Measurable MVP Goals

1. **Zero-to-Portfolio Completion:** A first-time user with no existing portfolio can complete all required-for-publish fields and download a valid HTML file within 15 minutes.
2. **Zero Infrastructure Cost:** All runtime dependencies run within free-tier Gemini API limits and local browser storage without paid hosting, paid AI tiers, or external file storage.
3. **Academic & Judging Alignment:** Satisfy all graduation project criteria—design thinking artifacts (personas, wireframes), React hooks and custom hooks, multi-step form navigation, React Router switching between builder and live preview, prompt engineering for readability and SEO, and clean modular code.

---

## 2. Scope

### In Scope (Core MVP)

- Frontend-managed portfolio state with automatic draft persistence in browser `localStorage` and lenient type-only validation during editing.
- Guided multi-step builder form covering all 14 top-level sections in `portfolio.schema.json` (except `skills[].items[].level`, `meta.slug`, `settings.sections[]`, and `settings.seo` UI inputs).
- Client-side initialization of `meta.id` (UUID), `meta.userId` (`"local"`), `meta.slug` (auto-generated from `profile.fullName`, hidden from UI), and `settings.sections[]` (all 11 sections enabled with default order and titles).
- Client-side image upload and resizing for `profile.photoUrl` and `projects[].imageUrl` stored as base64 data URLs (`maxLength: 450000`, ~300 KB), plus `https://` URL support.
- Stateless Express backend that keeps `GEMINI_API_KEY` secret and proxies Gemini requests for PDF CV extraction, About Me generation, and project description optimization.
- PDF CV upload, server-side Gemini extraction into schema-validated JSON, mandatory per-item checkbox review screen with overwrite/duplicate handling, and in-memory PDF discard without storage.
- 5–8 hand-designed, responsive, accessible templates with default themes where users can customize only `settings.theme.primaryColor` and `settings.theme.mode` (`"light"`/`"dark"`), with fixed fonts per template.
- AI-assisted text generation for `about.text` (4 tones) and per-project optimization for `projects[].description` (`"manual"` / `"ai-optimized"` / `"ai-edited"`).
- Live preview route via React Router with real-time updates and desktop, tablet, and mobile viewport modes.
- Strict JSON Schema validation and automatic `settings.seo` generation at download time before exporting a self-contained single-file `.html` portfolio.

### Out of Scope (Later / Post-MVP)

- **User Accounts, Authentication & Database Persistence** (no login, no server-side database or portfolio storage; backend is stateless).
- **AI Design Generation** (AI-generated template selection, palettes, or layout specs).
- **Visual Editor** (drag-and-drop canvas or inline WYSIWYG block editing).
- **Section Customization** (user-facing reordering, renaming, or toggling visibility of `settings.sections[]` in the UI).
- **Custom Font / Secondary Color Pickers** (fonts and secondary colors are fixed per template's default theme).
- **SEO Editing UI / AI SEO Generation** (`settings.seo` is auto-derived at download time).
- **Multiple Layout Variants** (switching per-section structural layouts within a template).
- **AI Editing Assistant** (conversational chat sidebar for iterative edits).
- **GitHub Import** (fetching repositories or README files from GitHub API).
- **Public Hosting & Public Links** (publishing to `/u/<slug>` or custom domains).
- **Skill Proficiency Levels in UI** (`skills[].items[].level` remains optional in schema for later).
- **Project Image Galleries** (only a single cover image per project is supported in MVP).
- **Extra Sections** (such as `publications`).
- **Non-English Portfolio Content** (English only in MVP).

---

## 3. Target Users

### Persona 1: Fresh Graduate Without a Portfolio

- **Name:** Omar, 22 — Recent Computer Science graduate.
- **Background:** Completed 3 university and capstone projects but has no personal website and limited experience writing about his own work.
- **Pain Points:** Does not know how to structure a portfolio, writes overly brief project summaries, and feels overwhelmed by CSS layout bugs.
- **MVP Need:** A step-by-step form with clear required fields, AI help to turn bullet notes into a clear About Me and project descriptions, and a ready-made template he can download immediately.

### Persona 2: Junior Developer With a CV and Projects

- **Name:** Lina, 24 — Junior Full-Stack Developer (1 internship, 4 side projects).
- **Background:** Has an up-to-date PDF resume and live project links, applying for entry-level roles under tight deadlines.
- **Pain Points:** Re-typing resume details into a form takes too long, and her current project blurbs lack readable structure and role keywords.
- **MVP Need:** Upload her PDF CV to pre-fill the form after quick review, optimize her featured project descriptions for readability and SEO, preview on mobile and desktop, and export a standalone HTML file.

### Main User Journey

1. User opens the landing route (`/`) and chooses **Start From Scratch** or **Import PDF CV**.
2. If **Import PDF CV** is selected, user uploads a PDF, waits for extraction, reviews and confirms imported fields on the mandatory review screen, and lands in the builder with merged data.
3. User navigates through the multi-step form (`/builder/:step`), filling `profile`, `about`, `skills`, `experience`, `education`, `projects`, optional sections, and `settings` while drafts autosave automatically.
4. User optionally triggers **Generate About Me** (choosing `about.tone`) and **Optimize Description** on individual projects, comparing and accepting or editing the AI output.
5. User opens the **Templates** step, selects one of the 5–8 templates (`settings.templateId`), and adjusts supported `settings.theme` options.
6. User navigates via React Router to `/preview`, switches between desktop, tablet, and mobile viewports, and returns to any builder step if edits are needed.
7. User clicks **Download HTML**; the system runs strict `portfolio.schema.json` validation, flags any missing required-for-publish fields, or downloads `<slug>-portfolio.html`.

---

## 4. Features

### 4.1 Multi-Step Form (`FR-FORM`)

- **Goal:** Guide users step-by-step through entering portfolio data with continuous browser `localStorage` draft autosave and clear publish-readiness feedback.
- **Priority:** Must
- **Data fields touched:** `meta` (`id`, `userId`, `slug`, `createdAt`, `updatedAt`, `dataSource`, `schemaVersion`), `profile.*`, `about.*`, `skills[]`, `experience[]`, `education[]`, `projects[]`, `certificates[]`, `languages[]`, `awards[]`, `volunteering[]`, `interests[]`, `links[]`, `settings.templateId`, `settings.theme` (`primaryColor`, `mode`), `settings.sections[]`.

#### Functional Requirements

- **FR-FORM-01:** The system shall organize the builder into discrete URL-addressable steps under `/builder/:step` covering Profile, About, Skills, Experience, Education, Projects, Additional Sections (`certificates`, `languages`, `awards`, `volunteering`, `interests`, `links`), and Template & Theme.
- **FR-FORM-02:** The system shall provide Next, Back, and direct step-navigation controls that preserve entered state across all steps without requiring a page reload.
- **FR-FORM-03:** The system shall perform lenient type and format validation on the active step when the user advances or blurs a field (for example, checking email syntax on `profile.email`, `YYYY-MM` pattern on dates, and `https://` on URLs) without blocking navigation to incomplete optional steps.
- **FR-FORM-04:** The system shall persist the in-progress portfolio draft in frontend state and automatically save it to browser `localStorage` (with no database or server storage) within 1,000 ms of any field change, updating `meta.updatedAt` and `meta.schemaVersion`.
- **FR-FORM-05:** The system shall visually distinguish required-for-publish fields (`profile.fullName`, `profile.headline`, `profile.email`, `about.text`, at least one item in `projects[]`, and `settings.templateId`) and show a completion summary before export.
- **FR-FORM-06:** The system shall allow adding, editing, and removing repeatable list items (`skills[]`, `skills[].items[]`, `experience[]`, `education[]`, `projects[]`, `certificates[]`, `languages[]`, `awards[]`, `volunteering[]`, `links[]`) while assigning each item a stable unique `id` and omitting `skills[].items[].level` from the MVP form UI.
- **FR-FORM-07:** The system shall resize uploaded PNG, JPEG, or WebP files for `profile.photoUrl` and `projects[].imageUrl` in the browser so the resulting base64 data URL matches `^data:image/(png|jpeg|webp);base64,` and does not exceed 450,000 characters (~300 KB), while also accepting valid `https://` image URLs.
- **FR-FORM-08:** The system shall auto-generate `meta.slug` from `profile.fullName` using lowercase letters, numbers, and hyphens (`^[a-z0-9-]+$`) and keep `meta.slug` hidden from the MVP form UI.
- **FR-FORM-09:** The system shall initialize `meta.id` as a frontend-generated UUID and set `meta.userId` to the constant `"local"` when creating a new portfolio draft.
- **FR-FORM-10:** The system shall initialize `settings.sections[]` automatically with all 11 sections (`visible: true`, default order `1..11`, default English titles) on portfolio creation and provide no section reorder or rename UI in the MVP.

#### Acceptance Criteria

- **Given** a new portfolio draft is created and the user fills `profile.fullName` as `"Maya Lin"`, **When** the browser tab is refreshed, **Then** the draft reloads from `localStorage` with `"Maya Lin"`, a valid UUID in `meta.id`, `meta.userId` set to `"local"`, `meta.slug` set to `"maya-lin"`, and all 11 entries in `settings.sections[]`.
- **Given** a user sets `experience[0].isCurrent` to `true`, **When** saving or rendering the experience item, **Then** the system sets `experience[0].endDate` to `null` and disables the end-date picker.
- **Given** a user uploads a 2 MB PNG image for `projects[0].imageUrl`, **When** frontend processing finishes, **Then** the stored value starts with `data:image/png;base64,` (or `image/jpeg`/`image/webp` after compression) and has length `<= 450000`.

#### Edge Cases and Error States

- **Oversized image after compression:** If an uploaded image still exceeds 450,000 characters after maximum resizing, reject the upload and display `"Image exceeds the 300 KB limit even after resizing. Choose a smaller image."`
- **Unsupported image format:** Reject non-PNG/JPEG/WebP files (such as `.svg` or `.gif`) before encoding and display `"Only PNG, JPEG, and WebP images are supported."`
- **Corrupted browser storage:** If saved draft JSON in `localStorage` fails parsing on load, back up or clear the corrupt entry, initialize a fresh draft with a new `meta.id` UUID, `meta.userId: "local"`, and default `settings.sections[]`, and notify the user in plain English.
- **Blank full name during slug generation:** If `profile.fullName` contains no alphanumeric ASCII characters, fall back `meta.slug` to `"developer-portfolio"` until a valid name is entered.

---

### 4.2 CV Upload and Import (`FR-CV`) — _[Time-Risky]_

- **Goal:** Allow users to upload a PDF resume, extract structured portfolio fields via the stateless Gemini proxy, and review every item before merging into the builder.
- **Priority:** Should
- **Data fields touched:** `meta.dataSource`, `profile.*`, `about.text`, `about.source`, `skills[]`, `experience[]`, `education[]`, `projects[]`, `certificates[]`, `languages[]`, `awards[]`, `volunteering[]`, `interests[]`, `links[]`.

#### Functional Requirements

- **FR-CV-01:** The system shall accept only `.pdf` (`application/pdf`) files up to 5 MB in size for CV upload and reject any other file type or oversized file before transmission.
- **FR-CV-02:** The system shall display an active loading state with a non-blocking cancel option while the stateless backend sends the PDF to Gemini and awaits structured JSON output.
- **FR-CV-03:** The system shall validate Gemini's extracted CV response against the lenient draft rules (and type constraints of `portfolio.schema.json`), accepting partial extraction results where unfound optional fields remain omitted or `[]`.
- **FR-CV-04:** The system shall display a mandatory review-and-confirm screen showing a checkbox per extracted item (and an `"overwrite"` checkbox for any non-empty single field) before applying any imported values to the user's draft.
- **FR-CV-05:** Upon user confirmation on the review screen, the system shall apply checked single fields (`profile.*`, `about`) only if currently empty unless the user ticked `"overwrite"`, and shall append checked list items (`skills[]`, `experience[]`, `education[]`, `projects[]`, `certificates[]`, `languages[]`, `awards[]`, `volunteering[]`, `interests[]`, `links[]`) to existing entries while warning when a likely duplicate exists (same `company` + `role`, same project `title`, or same `institution` + `degree`).
- **FR-CV-06:** The system shall set `meta.dataSource` to `"cv"` when importing into an empty draft, or `"mixed"` when the user already had manually entered data before confirming the import.
- **FR-CV-07:** The system shall process the uploaded PDF in memory only and discard it immediately after extraction completes or fails, never persisting the PDF on disk or in browser storage.
- **FR-CV-08 (Simplified Fallback if Time Runs Out):** If PDF CV extraction cannot be stabilized before deadline, the system shall disable the CV upload action with a clear notice (`"CV import is coming soon — please enter your details in the form."`) and route users directly to Step 1 of the manual multi-step form.

#### AI Behavior (`FR-CV`)

- **Inputs sent to the model:** The uploaded PDF file bytes plus system instructions specifying the exact JSON structure of `profile`, `about`, `skills`, `experience`, `education`, `projects`, `certificates`, `languages`, `awards`, `volunteering`, `interests`, and `links` (with `YYYY-MM` dates and plain text only).
- **Expected output:** A single JSON object matching the portfolio content fields, assigning generated `id` strings to list items, setting `about.source` to `"manual"` and `projects[].descriptionSource` to `"manual"`, and leaving missing sections as `[]`.
- **Fallback on failure:** Return a structured error message (`"Could not extract data from this PDF. You can try another PDF or continue manually."`) without modifying the user's existing draft.

#### Acceptance Criteria

- **Given** a user selects a `.docx` file or a 7 MB `.pdf`, **When** the file is chosen in the upload control, **Then** the system rejects it immediately without calling the backend and displays the size/type rule.
- **Given** `profile.headline` is already `"Backend Developer"` and `experience[]` contains `{ company: "Acme", role: "Intern" }`, **When** the CV review screen shows extracted `profile.headline` and a matching `{ company: "Acme", role: "Intern" }`, **Then** `profile.headline` is preserved unless `"overwrite"` is ticked, and the list item displays a likely-duplicate warning alongside its checkbox.
- **Given** the user already typed `profile.fullName` and `projects[0]` manually and then confirms checked CV items, **When** the merge finishes, **Then** checked list items append to existing arrays and `meta.dataSource` becomes `"mixed"`.

#### Edge Cases and Error States

- **Scanned image-only PDF:** If the PDF contains no extractable text or yields zero populated fields, inform the user that scanned PDFs are not readable and offer manual entry.
- **Malformed AI JSON output:** If Gemini returns invalid JSON or fails schema validation on the backend, retry once internally; if still invalid, show a recoverable error and preserve the existing draft.
- **User cancels mid-upload:** Abort the in-flight request cleanly and return the user to their previous builder step with no partial data applied.
- **Request timeout (>15s) or rate limit:** Abort after 15 seconds or on HTTP 429, display the remaining cooldown or manual fallback option, and retain no uploaded file bytes.

---

### 4.3 Templates (`FR-TPL`)

- **Goal:** Provide 5–8 cohesive, designer-crafted portfolio templates that render any valid portfolio cleanly without losing user data when switching.
- **Priority:** Must
- **Data fields touched:** `settings.templateId`, `settings.theme` (`primaryColor`, `secondaryColor`, `fontHeading`, `fontBody`, `mode`), `settings.sections[]`, plus all content sections rendered.

#### Functional Requirements

- **FR-TPL-01:** The system shall provide between 5 and 8 distinct hand-designed portfolio templates selectable by unique slug in `settings.templateId` (e.g., `"modern-minimal"`), each shipping a default `settings.theme`.
- **FR-TPL-02:** The system shall display each template card with its name, visual thumbnail/preview, and active selection state.
- **FR-TPL-03:** When the user changes `settings.templateId`, the system shall switch the rendered template immediately (applying the new template's default fonts and secondary color) while preserving 100% of entered portfolio content across all other sections.
- **FR-TPL-04:** Every template shall omit any optional section whose data is empty (`[]` or missing text/items) from the rendered DOM without leaving blank headers or broken spacing, using the auto-generated `settings.sections[]` defaults.
- **FR-TPL-05:** Every template shall read `settings.theme` (`primaryColor`, `secondaryColor`, `fontHeading`, `fontBody`, `mode`) via CSS variables, allowing the user to customize **only** `settings.theme.primaryColor` and `settings.theme.mode` (`"light"` or `"dark"`) while keeping `fontHeading`, `fontBody`, and `secondaryColor` fixed per template.
- **FR-TPL-06:** Every template shall render cleanly without horizontal overflow at 375 px (mobile), 768 px (tablet), and 1280 px (desktop) viewport widths and use plain CSS isolated from Bootstrap styles.
- **FR-TPL-07:** Every template shall follow semantic HTML5 landmarks (`header`, `main`, `section`, `footer`), sequential heading hierarchy (`h1` once, then `h2`/`h3`), descriptive `alt` text on images, and WCAG AA text contrast (`>= 4.5:1`).

#### Acceptance Criteria

- **Given** a user has filled `profile`, `about`, `skills`, and `projects` and switches `settings.templateId` from `"modern-minimal"` to `"dark-terminal"`, **When** the template updates, **Then** all entered content remains unchanged and renders using the selected template's layout and fixed fonts (`fontHeading`, `fontBody`).
- **Given** a user leaves `awards[]`, `volunteering[]`, and `certificates[]` empty (`[]`) while `settings.sections[]` has `visible: true`, **When** any template renders the portfolio, **Then** no headings or empty containers for Awards, Volunteering, or Certificates appear in the rendered output.
- **Given** the user changes `settings.theme.primaryColor` or toggles `settings.theme.mode` between `"light"` and `"dark"`, **When** the template re-renders, **Then** primary accent and surface CSS variables update across all sections while keeping template fonts fixed and maintaining `>= 4.5:1` contrast.

#### Edge Cases and Error States

- **Unknown `settings.templateId`:** If a saved draft references a removed or unknown `templateId`, fall back to the default template (`"modern-minimal"`) and show a non-blocking notice.
- **Missing optional fields inside populated items:** When optional fields such as `projects[].imageUrl`, `projects[].liveUrl`, or `experience[].endDate` (when `isCurrent: true`, rendering `"Present"`) are omitted or `null`, templates must render without `"undefined"` or broken image icons.
- **Very long strings:** Long project titles, emails, or URLs must wrap (`overflow-wrap: anywhere`) rather than breaking mobile layout width.
- **Featured projects ordering:** Templates must pin items with `projects[].featured: true` ahead of non-featured projects without mutating the underlying array order.

---

### 4.4 AI About Me Generation (`FR-AI-ABOUT`) — _[Time-Risky]_

- **Goal:** Generate a tailored, plain-text About Me summary from the user's profile, skills, experience, and projects in a chosen tone.
- **Priority:** Should
- **Data fields touched:** Reads `profile.fullName`, `profile.headline`, `skills[]`, `experience[]`, `projects[]`; writes `about.text`, `about.source`, `about.tone`.

#### Functional Requirements

- **FR-AI-ABOUT-01:** The system shall allow the user to select `about.tone` from **exactly 4 options** (`"Professional"`, `"Friendly"`, `"Confident"`, `"Concise"`) and trigger AI generation of `about.text`.
- **FR-AI-ABOUT-02:** The system shall send `profile.headline`, `skills[]`, `experience[]`, `projects[]`, and the chosen `about.tone` to the stateless Express backend proxy, which calls Gemini while keeping `GEMINI_API_KEY` on the server.
- **FR-AI-ABOUT-03:** Upon receiving the generated summary, the system shall present it for review with **Accept**, **Regenerate**, and **Cancel** actions before overwriting existing `about.text`.
- **FR-AI-ABOUT-04:** When the user accepts an AI-generated summary without manual edits, the system shall set `about.source` to `"ai"`; if the user subsequently modifies `about.text` in the editor, the system shall update `about.source` to `"ai-edited"`.
- **FR-AI-ABOUT-05:** If the user writes or replaces `about.text` manually without accepting AI output, the system shall keep `about.source` as `"manual"`.
- **FR-AI-ABOUT-06 (Simplified Fallback if Time Runs Out):** If AI generation is unavailable or fails, the system shall let the user write `about.text` manually and optionally insert a starter fill-in-the-blank template snippet locally with `about.source: "manual"`.

#### AI Behavior (`FR-AI-ABOUT`)

- **Inputs sent to the model:** `profile.fullName`, `profile.headline`, skill names from `skills[]`, roles/companies/highlights from `experience[]`, project titles/tech stacks from `projects[]`, and `about.tone`.
- **Expected output:** Plain text (no HTML, no Markdown) of 80–120 words written in first person, highlighting core stack, experience, and career focus with natural keyword density for readability and SEO.
- **Tone options:** Exactly 4 options: `"Professional"`, `"Friendly"`, `"Confident"`, `"Concise"`.
- **Fallback on failure:** Preserve any existing `about.text`, show an actionable error banner (`"AI summary could not be generated right now. You can retry or write your summary manually."`), and leave `about.source` unchanged.

#### Acceptance Criteria

- **Given** a user has entered `profile.headline` and at least 3 skills and selects `about.tone: "Friendly"`, **When** the user clicks **Generate About Me** and clicks **Accept**, **Then** `about.text` updates to plain text (no HTML/Markdown) and `about.source` becomes `"ai"`.
- **Given** `about.source` is `"ai"`, **When** the user edits one sentence inside the `about.text` textarea, **Then** `about.source` automatically updates to `"ai-edited"`.
- **Given** the Gemini API returns an error or times out after 15 seconds, **When** generation fails, **Then** the user's prior `about.text` remains intact and an error message appears.

#### Edge Cases and Error States

- **Insufficient input context:** If `profile.headline`, `skills[]`, `experience[]`, and `projects[]` are all empty, disable **Generate About Me** and display `"Add your headline and at least one skill or project before generating."`
- **AI returns Markdown or HTML formatting:** The backend strips Markdown syntax (`**`, `#`, backticks) and HTML tags before returning plain text to satisfy Rule 1.6 of `DATA_MODEL_DRAFT.md`.
- **Duplicate click while loading:** Disable the generate/regenerate button while a request is in flight to prevent duplicate quota consumption.
- **Rate limit reached (429):** Display the wait duration and allow uninterrupted manual editing.

---

### 4.5 AI Project Description Optimization (`FR-AI-PROJ`) — _[Time-Risky]_

- **Goal:** Improve individual project descriptions for clarity, readability, and search-friendly developer keywords while keeping the user in control.
- **Priority:** Should
- **Data fields touched:** Reads `projects[].title`, `projects[].role`, `projects[].techStack[]`, `projects[].highlights[]`, `projects[].description`; writes `projects[].description`, `projects[].descriptionSource`.

#### Functional Requirements

- **FR-AI-PROJ-01:** The system shall provide an **Optimize Description** action on each item in `projects[]` that has a non-empty `title` and draft `description` (or `highlights[]`).
- **FR-AI-PROJ-02:** The system shall display the original `projects[].description` side-by-side with the AI-suggested revision and require an explicit **Accept** or **Reject** choice.
- **FR-AI-PROJ-03:** When the user clicks **Accept**, the system shall update `projects[].description` with the suggested text and set `projects[].descriptionSource` to `"ai-optimized"`; when the user clicks **Reject**, the original `description` and `descriptionSource` remain untouched.
- **FR-AI-PROJ-04:** When a user manually edits `projects[].description` after accepting an `"ai-optimized"` suggestion, the system shall update `projects[].descriptionSource` to `"ai-edited"`; manual authoring without AI keeps `"manual"`.
- **FR-AI-PROJ-05:** The backend prompt shall instruct Gemini to produce 2–3 plain-text sentences emphasizing problem solved, technical stack (`techStack[]`), user's `role`, and measurable outcomes for readability and SEO.
- **FR-AI-PROJ-06 (Simplified Fallback if Time Runs Out):** If project optimization is unavailable, the system shall hide or disable the optimize button and let users edit `projects[].description` directly with `descriptionSource: "manual"`.

#### AI Behavior (`FR-AI-PROJ`)

- **Inputs sent to the model:** Single project's `title`, `role`, `techStack[]`, `highlights[]`, and current `description`.
- **Expected output:** Plain text (no HTML, no Markdown), 2–3 sentences (~40–75 words), incorporating the project's technologies and concrete actions/outcomes without inventing metrics not present in the input.
- **Tone options:** Defaults to concise technical portfolio style aligned with `about.tone` if set.
- **Fallback on failure:** Keep original `projects[].description` unchanged and show a per-card inline error with a retry option.

#### Acceptance Criteria

- **Given** `projects[0]` has `title`, `techStack`, and a rough `description` with `descriptionSource: "manual"`, **When** the user clicks **Optimize Description**, **Then** the UI shows both the original text and the AI suggestion without overwriting `projects[0].description`.
- **Given** the comparison view is open, **When** the user clicks **Accept**, **Then** `projects[0].description` updates to the suggestion and `projects[0].descriptionSource` becomes `"ai-optimized"`.
- **Given** `projects[0].descriptionSource` is `"ai-optimized"`, **When** the user manually edits `projects[0].description` in the form, **Then** `projects[0].descriptionSource` updates to `"ai-edited"`.
- **Given** the comparison view is open, **When** the user clicks **Reject**, **Then** `projects[0].description` and `projects[0].descriptionSource` remain unchanged.

#### Edge Cases and Error States

- **Project deleted while AI call is in flight:** Ignore the late response if the project `id` no longer exists in `projects[]`.
- **Empty draft description and highlights:** Disable **Optimize Description** and prompt the user to write a short 1-sentence summary first so the AI does not fabricate project facts.
- **AI invents markdown bullets:** Backend strips Markdown/HTML before returning plain text.
- **Backend quota or network error:** Show inline alert on that project card only; other projects and form navigation remain functional.

---

### 4.6 Live Preview and Routing (`FR-PREV`)

- **Goal:** Provide instant multi-device previewing of the portfolio and seamless React Router navigation between builder steps and preview.
- **Priority:** Must
- **Data fields touched:** Reads full portfolio object (`meta`, `profile`, `about`, `skills[]`, `experience[]`, `education[]`, `projects[]`, `certificates[]`, `languages[]`, `awards[]`, `volunteering[]`, `interests[]`, `links[]`, `settings`).

#### Functional Requirements

- **FR-PREV-01:** The system shall route between builder steps (`/builder/:step`) and full-screen live preview (`/preview`) using React Router without losing unsaved draft state.
- **FR-PREV-02:** The system shall update the rendered preview within 200 ms of any change to portfolio content, `settings.templateId`, or `settings.theme` (both in `/preview` and in any embedded desktop split-preview panel).
- **FR-PREV-03:** The system shall provide a viewport switcher in `/preview` with Desktop (`1280 px` or full width), Tablet (`768 px`), and Mobile (`375 px`) modes.
- **FR-PREV-04:** The system shall render the portfolio inside an isolated preview frame (such as an `iframe`) so Bootstrap builder styles cannot leak into templates and template CSS cannot affect builder controls.
- **FR-PREV-05:** The system shall provide a **Back to Editor** control from `/preview` that returns the user to their last active `/builder/:step` route.

#### Acceptance Criteria

- **Given** a user is editing `/builder/projects` and clicks **Preview**, **When** React Router navigates to `/preview`, **Then** the URL updates to `/preview` and displays the latest project changes inside the selected template.
- **Given** the user is on `/preview`, **When** the user clicks the **Mobile (375 px)** toggle, **Then** the preview container resizes to 375 px width and triggers the template's mobile layout.
- **Given** the user clicks **Back to Editor** from `/preview`, **When** navigation completes, **Then** the user returns to `/builder/:step` with all draft values intact.

#### Edge Cases and Error States

- **Direct navigation to `/preview` with empty draft:** If no draft exists or required-for-publish fields are missing, render a clear preview banner indicating which required fields are missing alongside a link to `/builder/profile`.
- **Unknown route path:** Redirect any unrecognized route (`*`) to `/` via React Router without crashing.
- **Small host viewport in Desktop mode:** Scale the 1280 px desktop preview container cleanly or allow horizontal scrolling inside the preview wrapper without breaking the outer toolbar.
- **Broken external `https://` image URL:** Display a fallback placeholder or hide the broken image frame gracefully (`onError`) without throwing an uncaught React error.

---

### 4.7 HTML Download (`FR-EXP`)

- **Goal:** Validate the completed portfolio strictly against `portfolio.schema.json` and export a single self-contained `.html` file ready for hosting anywhere.
- **Priority:** Must
- **Data fields touched:** Validates and reads the entire portfolio document (`meta`, `profile`, `about`, `skills[]`, `experience[]`, `education[]`, `projects[]`, `certificates[]`, `languages[]`, `awards[]`, `volunteering[]`, `interests[]`, `links[]`, `settings`).

#### Functional Requirements

- **FR-EXP-01:** Before generating the download, the system shall validate the full portfolio object against `shared/portfolio.schema.json` (including `minItems: 1` on `projects[]` and all required-for-publish fields).
- **FR-EXP-02:** If validation fails, the system shall block HTML export and display an itemized list of missing or invalid fields with direct links to the corresponding `/builder/:step`.
- **FR-EXP-03:** On valid portfolios, the system shall compile a single self-contained `.html` file containing semantic HTML markup, embedded `<style>` CSS (including selected `settings.theme` variables), and embedded base64 data URLs for any uploaded `profile.photoUrl` or `projects[].imageUrl`.
- **FR-EXP-04:** The system shall generate `settings.seo` (`title`, `description`, `keywords[]`) automatically at download time from `profile.fullName`, `profile.headline`, and the first ~155 characters of `about.text` (with no AI call and no SEO UI in the MVP) and write the corresponding `<title>` and `<meta>` tags into the exported HTML `<head>`.
- **FR-EXP-05:** The system shall trigger a browser file download named `<meta.slug>-portfolio.html` (for example, `maya-lin-portfolio.html`).
- **FR-EXP-06:** The exported `.html` file shall render identically offline in any modern browser with zero runtime calls to the PortfolioGenie frontend or backend (external `https://` URLs and Google Fonts links remain standard references if configured).

#### Acceptance Criteria

- **Given** a user clicks **Download HTML** when `about.text` is empty or `projects[]` has 0 items, **When** pre-export validation runs, **Then** no file downloads and the UI lists the missing fields with links to `/builder/about` and `/builder/projects`.
- **Given** a portfolio passes strict validation against `portfolio.schema.json`, **When** the user clicks **Download HTML**, **Then** the browser downloads `<meta.slug>-portfolio.html` containing inline CSS, auto-generated SEO `<meta>` tags derived from `profile.fullName`, `profile.headline`, and the first ~155 characters of `about.text`, and all portfolio content.
- **Given** the downloaded `.html` file is opened via `file://` in a browser with no network access to localhost, **When** the page loads, **Then** all text, layout styles, and uploaded base64 images render without console errors.

#### Edge Cases and Error States

- **Special HTML characters in plain-text fields:** Strings containing `<`, `>`, `&`, `"`, or `'` (such as `"C++ & Node.js <v24>"`) must be HTML-escaped in the exported file so they render literally and do not break markup.
- **Short or multiline `about.text` during SEO derivation:** Trim whitespace/newlines when taking the first ~155 characters of `about.text` for `settings.seo.description` without cutting mid-surrogate-pair.
- **All optional sections empty:** Export must succeed as long as required-for-publish fields pass, omitting empty optional sections cleanly.
- **Large base64 images:** Even with a profile photo and multiple 300 KB project cover images, export generation must complete in under 1,000 ms without freezing the tab.

---

## 5. Cross-Cutting Requirements

- **FR-NFR-01 (Performance Targets):** The builder application shall reach interactive render within 3 seconds on a local/standard broadband connection, update the live preview within 200 ms of state changes, generate the downloadable HTML file within 1,000 ms, and enforce a 15-second timeout on all backend AI/CV calls.
- **FR-NFR-02 (AI Rate Limiting & Quota Handling):** The backend shall enforce a rate limit of 10 AI/CV requests per IP per hour (`rateLimit.js`) and handle upstream Gemini free-tier quota errors (`429` / `RESOURCE_EXHAUSTED`) by returning a structured JSON error with retry guidance.
- **FR-NFR-03 (Graceful AI Failure):** Any AI or CV request failure, timeout, or invalid model response shall never overwrite, clear, or corrupt existing user-entered draft data.
- **FR-NFR-04 (Stateless Backend & API Key Security):** The Express backend shall remain stateless (proxying only Gemini requests for About Me generation, project description optimization, and CV extraction), and `GEMINI_API_KEY` shall reside exclusively on the backend (`server/.env`) without appearing in client files, bundle output, HTTP responses, or logs.
- **FR-NFR-05 (Input Sanitization & XSS Prevention):** Both live preview rendering and HTML export shall treat all text fields as plain text (escaping HTML special characters) and shall block `javascript:`, `vbscript:`, or non-image `data:` URLs in `links[].url`, `profile.website`, `projects[].liveUrl`, `projects[].repoUrl`, `certificates[].credentialUrl`, `profile.photoUrl`, and `projects[].imageUrl`.
- **FR-NFR-06 (Image Size & Format Limits):** Client-side image processing shall accept only PNG, JPEG, and WebP files and constrain resulting data URLs to `<= 450,000` characters (~300 KB) to keep `localStorage` and exported HTML files responsive.
- **FR-NFR-07 (Browser Support):** The builder UI and exported portfolios shall function without layout breakage or JS errors on the latest two stable versions of Chrome, Edge, Firefox, and Safari (desktop and mobile).
- **FR-NFR-08 (Accessibility):** All builder controls and templates shall support full keyboard navigation (`Tab`/`Shift+Tab`/`Enter`), visible focus indicators, explicit `<label>` associations on inputs, semantic landmarks, and minimum 4.5:1 text contrast.
- **FR-NFR-09 (Error Message Style):** All user-facing validation and API errors shall use plain English describing what failed and how to fix it, without exposing stack traces, raw exception objects, or internal codes.
- **FR-NFR-10 (Architecture & Code Hygiene):** Builder components shall use React custom hooks for draft state, autosave, and AI requests; `client/src/renderer/` shall remain isolated from Bootstrap, React Router, and builder state imports.
- **FR-NFR-11 (No Auth / No Database in MVP):** The MVP shall operate without user authentication or server-side database storage, keeping all portfolio state in frontend memory and browser `localStorage`.

---

## 6. Requirements Register

| ID             | Feature         | Priority | Owner area | Short description                                                                 |
| -------------- | --------------- | -------- | ---------- | --------------------------------------------------------------------------------- |
| FR-FORM-01     | Multi-Step Form | Must     | FE         | URL-addressable builder steps under `/builder/:step`                              |
| FR-FORM-02     | Multi-Step Form | Must     | FE         | Next, Back, and step-jumper navigation preserving state                           |
| FR-FORM-03     | Multi-Step Form | Must     | FE         | Lenient per-step validation without blocking incomplete steps                     |
| FR-FORM-04     | Multi-Step Form | Must     | FE         | Frontend state + `localStorage` autosave within 1,000 ms                          |
| FR-FORM-05     | Multi-Step Form | Must     | FE/UX      | Visual indicators and summary for required-for-publish fields                     |
| FR-FORM-06     | Multi-Step Form | Must     | FE         | Add/edit/remove list items with stable IDs; omit skill `level`                    |
| FR-FORM-07     | Multi-Step Form | Must     | FE         | Frontend image resize to <= 450,000 chars or `https://` URL                       |
| FR-FORM-08     | Multi-Step Form | Must     | FE         | Auto-generate `meta.slug` from `profile.fullName` (hidden UI)                     |
| FR-FORM-09     | Multi-Step Form | Must     | FE         | Initialize `meta.id` UUID and `meta.userId` `"local"` on creation                 |
| FR-FORM-10     | Multi-Step Form | Must     | FE         | Auto-initialize `settings.sections[]` (11 sections); no reorder/rename UI         |
| FR-CV-01       | CV Upload       | Should   | FE/BE      | Accept PDF only up to 5 MB; reject invalid files early                            |
| FR-CV-02       | CV Upload       | Should   | FE/UX      | Loading state with cancel option during CV extraction                             |
| FR-CV-03       | CV Upload       | Should   | BE/AI      | Lenient validation of Gemini CV JSON with partial results                         |
| FR-CV-04       | CV Upload       | Should   | FE/UX      | Per-item review checkboxes and `"overwrite"` toggle before merge                  |
| FR-CV-05       | CV Upload       | Should   | FE         | Fill empty single fields (or overwrite) and append lists with dupe warning        |
| FR-CV-06       | CV Upload       | Should   | FE         | Update `meta.dataSource` to `"cv"` or `"mixed"` on confirm                        |
| FR-CV-07       | CV Upload       | Should   | BE         | Process PDF in memory only; never persist uploaded file                           |
| FR-CV-08       | CV Upload       | Should   | FE         | Simplified fallback disabling CV upload if time runs out                          |
| FR-TPL-01      | Templates       | Must     | UX/FE      | Provide 5–8 slug-based templates, each with a default `settings.theme`            |
| FR-TPL-02      | Templates       | Must     | UX/FE      | Template selection cards with thumbnails and active state                         |
| FR-TPL-03      | Templates       | Must     | FE         | Switching `settings.templateId` preserves all content data                        |
| FR-TPL-04      | Templates       | Must     | UX/FE      | Hide empty optional sections cleanly without blank headings                       |
| FR-TPL-05      | Templates       | Must     | UX/FE      | Customize `primaryColor` and `mode` only; fonts fixed per template                |
| FR-TPL-06      | Templates       | Must     | UX/FE      | Responsive layouts (375/768/1280 px) in plain CSS (no Bootstrap)                  |
| FR-TPL-07      | Templates       | Must     | UX         | Semantic HTML5 landmarks, heading order, `alt` text, AA contrast                  |
| FR-AI-ABOUT-01 | AI About Me     | Should   | FE/UX      | 4 fixed `about.tone` options (`Professional`, `Friendly`, `Confident`, `Concise`) |
| FR-AI-ABOUT-02 | AI About Me     | Should   | BE/AI      | Proxy profile/skills/experience/projects and tone to Gemini                       |
| FR-AI-ABOUT-03 | AI About Me     | Should   | FE/UX      | Review generated text with Accept, Regenerate, and Cancel                         |
| FR-AI-ABOUT-04 | AI About Me     | Should   | FE         | Set `about.source` to `"ai"` or `"ai-edited"` on follow-up edits                  |
| FR-AI-ABOUT-05 | AI About Me     | Should   | FE         | Keep `about.source` as `"manual"` for manual authoring                            |
| FR-AI-ABOUT-06 | AI About Me     | Should   | FE         | Simplified fallback with manual entry / local starter snippet                     |
| FR-AI-PROJ-01  | AI Project Opt. | Should   | FE         | Per-project **Optimize Description** trigger when title/draft exist               |
| FR-AI-PROJ-02  | AI Project Opt. | Should   | FE/UX      | Side-by-side original vs suggested description with Accept/Reject                 |
| FR-AI-PROJ-03  | AI Project Opt. | Should   | FE         | Update `description` and `descriptionSource` (`"ai-optimized"`)                   |
| FR-AI-PROJ-04  | AI Project Opt. | Should   | FE         | Set `projects[].descriptionSource` to `"ai-edited"` on manual follow-up edit      |
| FR-AI-PROJ-05  | AI Project Opt. | Should   | AI/BE      | Prompt engineered for 2–3 plain-text SEO/readable sentences                       |
| FR-AI-PROJ-06  | AI Project Opt. | Should   | FE         | Simplified fallback disabling optimize button if time runs out                    |
| FR-PREV-01     | Live Preview    | Must     | FE         | React Router navigation between `/builder/:step` and `/preview`                   |
| FR-PREV-02     | Live Preview    | Must     | FE         | Real-time preview updates within 200 ms of state changes                          |
| FR-PREV-03     | Live Preview    | Must     | FE/UX      | Viewport switcher for Desktop (1280 px), Tablet (768 px), Mobile (375 px)         |
| FR-PREV-04     | Live Preview    | Must     | FE         | Style-isolated preview container (`iframe`) separate from Bootstrap               |
| FR-PREV-05     | Live Preview    | Must     | FE         | **Back to Editor** navigation returning to active builder step                    |
| FR-EXP-01      | HTML Download   | Must     | FE         | Strict validation against `portfolio.schema.json` before export                   |
| FR-EXP-02      | HTML Download   | Must     | FE/UX      | Block invalid export and link missing required fields to steps                    |
| FR-EXP-03      | HTML Download   | Must     | FE         | Compile single `.html` with inline CSS and base64 images                          |
| FR-EXP-04      | HTML Download   | Must     | FE         | Auto-generate `settings.seo` at download time from profile and `about.text`       |
| FR-EXP-05      | HTML Download   | Must     | FE         | Download file named `<meta.slug>-portfolio.html`                                  |
| FR-EXP-06      | HTML Download   | Must     | FE         | Exported HTML renders offline with zero server dependencies                       |
| FR-NFR-01      | Cross-Cutting   | Must     | FE/BE      | Performance targets (3s load, 200ms preview, 1s export, 15s AI)                   |
| FR-NFR-02      | Cross-Cutting   | Must     | BE         | Rate limit 10 AI/CV requests/IP/hr and handle 429 quota errors                    |
| FR-NFR-03      | Cross-Cutting   | Must     | FE/BE      | Preserve user draft data intact on any AI/CV failure                              |
| FR-NFR-04      | Cross-Cutting   | Must     | BE         | Keep Express backend stateless (Gemini proxy only) and API key secret             |
| FR-NFR-05      | Cross-Cutting   | Must     | FE/BE      | Escape plain text and block unsafe URL schemes (XSS safety)                       |
| FR-NFR-06      | Cross-Cutting   | Must     | FE         | Enforce PNG/JPEG/WebP and <= 450,000 char image limits                            |
| FR-NFR-07      | Cross-Cutting   | Must     | FE/UX      | Support latest 2 versions of Chrome, Edge, Firefox, Safari                        |
| FR-NFR-08      | Cross-Cutting   | Must     | FE/UX      | Keyboard navigation, focus rings, labels, WCAG AA contrast                        |
| FR-NFR-09      | Cross-Cutting   | Must     | FE/BE      | Plain-English actionable errors with no stack traces                              |
| FR-NFR-10      | Cross-Cutting   | Must     | FE         | Custom hooks for builder logic; keep `renderer/` isolated                         |
| FR-NFR-11      | Cross-Cutting   | Must     | FE/BE      | No auth or database in MVP; state in React + `localStorage`                       |

---

## 7. Decisions

1. **Architecture:** Portfolio state lives in frontend React state and browser `localStorage` with no auth or database; Express is a stateless Gemini proxy holding `GEMINI_API_KEY`.
2. **Section metadata (`settings.sections[]`):** All 11 sections are auto-initialized (`visible: true`, default order, default titles) on creation with no reorder/rename UI in MVP, and templates hide empty sections.
3. **Portfolio ownership IDs:** `meta.id` is a frontend-generated UUID and `meta.userId` is set to the constant `"local"`.
4. **SEO metadata (`settings.seo`):** Auto-generated at download time from `profile.fullName`, `profile.headline`, and the first ~155 characters of `about.text` with no AI call or UI.
5. **About Me tones (`about.tone`):** Fixed to 4 options: `Professional`, `Friendly`, `Confident`, and `Concise`.
6. **Templates & themes:** `settings.templateId` is a slug with a default theme; users may change only `primaryColor` and light/dark `mode`, while fonts stay fixed per template.
7. **Project description source (`projects[].descriptionSource`):** Enum includes `"manual"`, `"ai-optimized"`, and `"ai-edited"` (matching `about.source`).
8. **CV merge rules:** Review screen provides per-item checkboxes and an `"overwrite"` toggle for non-empty single fields; list sections append items and warn on likely duplicates (`company` + `role`, project `title`, or `institution` + `degree`).

---

## 8. Definition of Done

### Feature Definition of Done

- Every `FR-*` and acceptance criterion for the feature is implemented and manually verified in the browser.
- All data read/written matches `shared/portfolio.schema.json` field names exactly (`node shared/validate.mjs` and strict export validation pass).
- No ESLint or Prettier errors exist (`npm run lint` and `npm run format:check` exit 0).
- All error states, loading states, and empty states render plain-English feedback with zero uncaught console errors.
- Changes are reviewed and merged into `main` via Pull Request with `client/src/renderer/` free of Bootstrap and Router imports.

### Whole MVP Definition of Done

- All `Must` requirements across `FR-FORM`, `FR-TPL`, `FR-PREV`, `FR-EXP`, and `FR-NFR` are complete and verified end-to-end; any `Should` AI/CV feature that hits quota or schedule risk cleanly executes its documented simplified fallback.
- At least 5 complete, responsive, accessible templates render `shared/mock-portfolio.json` cleanly in both light and dark modes with empty optional sections hidden.
- A fresh evaluator can clone, install, start the app, complete a portfolio (manually and/or via PDF CV import), preview across desktop/tablet/mobile, and open the downloaded `.html` file offline with all text and images intact.
- Zero API keys or `.env` files exist in git history, and all cross-cutting security checks (XSS escaping, URL validation, backend rate limiting) pass.
