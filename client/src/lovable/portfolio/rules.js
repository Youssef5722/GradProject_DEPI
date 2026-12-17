

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value) {
  return EMAIL_RE.test(value.trim());
}

export function isValidUrl(value) {
  try {
    const url = new URL(value.trim());
    return (url.protocol === "http:" || url.protocol === "https:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}

/** Error message for a field, or "" when the value is fine. */
export function emailError(value, required) {
  if (!value.trim()) return required ? "Email address is required." : "";
  return isValidEmail(value) ? "" : "Enter a valid email address, like name@example.com.";
}

export function urlError(value) {
  if (!value.trim()) return "";
  return isValidUrl(value) ? "" : "Enter a full link starting with https://";
}

export function requiredError(value, label) {
  return value.trim() ? "" : `${label} is required.`;
}

 

export const MAX_SKILL_LENGTH = 30;

export function addSkill(skills, input) {
  const name = input.trim().replace(/\s+/g, " ");
  if (!name) return { ok: false, error: "Type a skill before adding it." };
  if (name.length > MAX_SKILL_LENGTH)
    return { ok: false, error: `Keep skill names under ${MAX_SKILL_LENGTH} characters.` };
  if (skills.some((s) => s.toLowerCase() === name.toLowerCase()))
    return { ok: false, error: `"${name}" is already in your skills.` };
  return { ok: true, skills: [...skills, name] };
}

export const CV_MAX_SIZE_MB = 5;
export const CV_FORMATS = ["pdf", "docx"] ;

export function cvFileError(fileName, sizeBytes, maxMb = CV_MAX_SIZE_MB) {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (!CV_FORMATS.some((f) => f === ext))
    return "This file type isn't supported. Please upload a PDF or DOCX file.";
  if (sizeBytes > maxMb * 1024 * 1024) return `This file is larger than ${maxMb} MB.`;
  return "";
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function personalComplete(draft) {
  const p = draft.personalInfo;
  return Boolean(p.fullName.trim() && p.professionalTitle.trim() && isValidEmail(p.email));
}

/** Share of the portfolio that is filled in, 0–100. */
export function completion(draft) {
  const p = draft.personalInfo;
  const checks = [
    Boolean(p.fullName.trim()),
    Boolean(p.professionalTitle.trim()),
    isValidEmail(p.email),
    Boolean(p.profileImage),
    Boolean(draft.about.trim()),
    draft.skills.length > 0,
    draft.projects.length > 0,
    Boolean(p.github.trim() || p.linkedin.trim() || p.website.trim()),
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}

export function sectionHasContent(draft, key) {
  const p = draft.personalInfo;
  switch (key) {
    case "about":
      return Boolean(draft.about.trim());
    case "skills":
      return draft.skills.length > 0;
    case "projects":
      return draft.projects.length > 0;
    case "experience":
      return draft.experience.length > 0;
    case "education":
      return draft.education.length > 0;
    case "certifications":
      return draft.certifications.length > 0;
    case "contact":
      return Boolean(p.email.trim() || p.github.trim() || p.linkedin.trim() || p.website.trim());
  }
}

export function isDraftEmpty(draft) {
  const p = draft.personalInfo;
  return (
    !p.fullName.trim() &&
    !p.professionalTitle.trim() &&
    !draft.about.trim() &&
    draft.skills.length === 0 &&
    draft.projects.length === 0
  );
}

export function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
