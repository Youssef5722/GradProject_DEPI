import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  AI_TIMEOUT_MS,
  CV_TIMEOUT_MS,
  GEMINI_API_KEY,
  GEMINI_MODEL,
  STUB_MODE,
} from '../config/env.js';
import { buildAboutPrompt } from '../prompts/about.prompt.js';
import { buildCvExtractPrompt } from '../prompts/cvExtract.prompt.js';
import { buildProjectDescriptionPrompt } from '../prompts/projectDescription.prompt.js';
import { AppError } from '../utils/AppError.js';
import {
  getGeminiCvResponseSchema,
  validateCvPayload,
  validateFullPortfolioPayload,
} from '../utils/cvSchemaValidator.js';

const mockPortfolio = JSON.parse(
  readFileSync(new URL('../../../shared/mock-portfolio.json', import.meta.url), 'utf8')
);

const ABOUT_FAILURE_MESSAGE =
  'AI summary could not be generated right now. You can retry or write your summary manually.';
const ABOUT_RATE_LIMIT_MESSAGE =
  'Too many AI requests. Please wait a bit before trying again, or edit your summary manually.';
const PROJECT_FAILURE_MESSAGE =
  'Could not optimize this project description right now. Please retry or edit it manually.';
const PROJECT_RATE_LIMIT_MESSAGE =
  'Too many AI requests. Please wait a bit before trying again, or edit the description manually.';
const CV_FAILURE_MESSAGE =
  'Could not extract data from this PDF. You can try another PDF or continue manually.';
const CV_RATE_LIMIT_MESSAGE =
  'Too many CV extraction requests. Please wait a bit before trying again, or enter your details manually.';
const CV_UNREADABLE_MESSAGE =
  'This PDF appears to be blank or scanned as an image with no readable text. Please upload a text-based PDF.';

const ABOUT_MAX_CHARS = 1200;
const PROJECT_MAX_CHARS = 900;

const CV_ARRAY_KEYS = [
  'skills',
  'experience',
  'education',
  'projects',
  'certificates',
  'languages',
  'awards',
  'volunteering',
  'interests',
  'links',
];

const NULLABLE_DATE_KEYS = new Set(['endDate', 'expiryDate']);

let geminiClient = null;

function getGeminiClient() {
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  }
  return geminiClient;
}

function getThinkingConfig() {
  if (GEMINI_MODEL.includes('3.6')) {
    return { thinkingBudget: 0 };
  }
  return {
    thinkingLevel: GEMINI_MODEL.includes('3.8') ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
  };
}

const STUB_FAIL_MAP = {
  AI_FAILED: {
    status: 502,
    code: 'AI_FAILED',
    aboutMessage: ABOUT_FAILURE_MESSAGE,
    projectMessage: PROJECT_FAILURE_MESSAGE,
    cvMessage: CV_FAILURE_MESSAGE,
  },
  AI_RATE_LIMITED: {
    status: 429,
    code: 'AI_RATE_LIMITED',
    aboutMessage: ABOUT_RATE_LIMIT_MESSAGE,
    projectMessage: PROJECT_RATE_LIMIT_MESSAGE,
    cvMessage: CV_RATE_LIMIT_MESSAGE,
  },
  INTERNAL_ERROR: {
    status: 500,
    code: 'INTERNAL_ERROR',
    aboutMessage: 'An unexpected internal error occurred. Please try again.',
    projectMessage: 'An unexpected internal error occurred. Please try again.',
    cvMessage: 'An unexpected internal error occurred. Please try again.',
  },
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function simulateAiLatency() {
  const delayMs = 1100 + Math.floor(Math.random() * 600);
  return sleep(delayMs);
}

function maybeThrowStubFail(stubFail, kind) {
  if (!STUB_MODE || !stubFail) return;
  const spec = STUB_FAIL_MAP[stubFail];
  if (!spec) return;

  const messageKey = `${kind}Message`;
  throw new AppError(spec.status, spec.code, spec[messageKey]);
}

function stripFormatting(text) {
  return String(text || '')
    .replace(/<[^>]*>/g, '')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripWrappingQuotes(text) {
  let result = text;
  while (result.length >= 2) {
    const first = result[0];
    const last = result[result.length - 1];
    const isQuoted =
      (first === '"' && last === '"') ||
      (first === "'" && last === "'") ||
      (first === '“' && last === '”');
    if (!isQuoted) break;
    result = result.slice(1, -1).trim();
  }
  return result;
}

function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function enforceMaxLength(text, maxChars) {
  if (text.length <= maxChars) return text;

  const sliced = text.slice(0, maxChars);
  const lastSentenceEnd = Math.max(
    sliced.lastIndexOf('.'),
    sliced.lastIndexOf('!'),
    sliced.lastIndexOf('?')
  );

  if (lastSentenceEnd >= Math.floor(maxChars * 0.5)) {
    return sliced.slice(0, lastSentenceEnd + 1).trim();
  }

  const lastSpace = sliced.lastIndexOf(' ');
  const wordTrimmed = (lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced)
    .replace(/[,;:\-\s]+$/, '')
    .trim();
  return `${wordTrimmed}.`;
}

function postProcessAiText(rawText, { maxChars, failureMessage }) {
  let cleaned = stripWrappingQuotes(stripFormatting(rawText));

  if (
    !cleaned ||
    cleaned.length < 20 ||
    countWords(cleaned) < 5 ||
    /^(?:sorry|i cannot|i'm sorry|as an ai)\b/i.test(cleaned) ||
    /\[insert\b/i.test(cleaned)
  ) {
    throw new AppError(502, 'AI_FAILED', failureMessage);
  }

  cleaned = enforceMaxLength(cleaned, maxChars);
  return {
    text: cleaned,
    wordCount: countWords(cleaned),
  };
}

function isRateLimitError(err) {
  return (
    err?.status === 429 ||
    err?.code === 429 ||
    /RESOURCE_EXHAUSTED|rate limit|quota exceeded/i.test(String(err?.message || ''))
  );
}

async function runGeminiRequest({ contents, config, timeoutMs, failureMessage, rateLimitMessage }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await getGeminiClient().models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        ...config,
        thinkingConfig: getThinkingConfig(),
        abortSignal: controller.signal,
      },
    });
    return response?.text || '';
  } catch (err) {
    if (controller.signal.aborted || err?.name === 'AbortError') {
      console.error(`[ai.service] Gemini request timed out after ${timeoutMs}ms.`);
      throw new AppError(502, 'AI_FAILED', failureMessage);
    }

    if (isRateLimitError(err)) {
      console.warn('[ai.service] Upstream Gemini rate limit or quota reached.');
      throw new AppError(429, 'AI_RATE_LIMITED', rateLimitMessage);
    }

    // Log status/name only so API keys, CV data, or upstream payloads never enter logs.
    console.error('[ai.service] Upstream Gemini error:', err?.status || err?.name || 'Error');
    throw new AppError(502, 'AI_FAILED', failureMessage);
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiText({
  systemInstruction,
  contents,
  timeoutMs,
  temperature,
  maxOutputTokens,
  failureMessage,
  rateLimitMessage,
}) {
  return runGeminiRequest({
    contents,
    config: {
      systemInstruction,
      temperature,
      maxOutputTokens,
    },
    timeoutMs,
    failureMessage,
    rateLimitMessage,
  });
}

function cleanOptionalFields(value, keyName = '') {
  if (value === null) {
    return NULLABLE_DATE_KEYS.has(keyName) ? null : undefined;
  }

  if (typeof value === 'string') {
    const stripped = stripFormatting(value);
    if (!stripped) {
      return NULLABLE_DATE_KEYS.has(keyName) ? null : undefined;
    }
    return stripped;
  }

  if (Array.isArray(value)) {
    return value.map((item) => cleanOptionalFields(item)).filter((item) => item !== undefined);
  }

  if (typeof value === 'object') {
    const cleaned = {};
    for (const [k, v] of Object.entries(value)) {
      const nextVal = cleanOptionalFields(v, k);
      if (nextVal !== undefined) {
        cleaned[k] = nextVal;
      }
    }
    if (keyName === 'location' && !cleaned.city && !cleaned.country) {
      return undefined;
    }
    return cleaned;
  }

  return value;
}

function ensureListItemIds(items, prefix) {
  if (!Array.isArray(items)) return items;
  return items.map((item, idx) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
    return {
      ...item,
      id: item.id || `${prefix}-${idx + 1}-${randomUUID().slice(0, 8)}`,
    };
  });
}

function normalizeExtractedCv(rawParsed) {
  const cleaned = cleanOptionalFields(rawParsed);
  if (!cleaned || typeof cleaned !== 'object' || Array.isArray(cleaned)) {
    return null;
  }

  const normalized = { ...cleaned };

  for (const key of CV_ARRAY_KEYS) {
    if (!Array.isArray(normalized[key])) {
      normalized[key] = [];
    }
  }

  if (normalized.profile && typeof normalized.profile === 'object') {
    delete normalized.profile.photoUrl;
  }

  if (normalized.about && typeof normalized.about === 'object' && normalized.about.text) {
    normalized.about = {
      text: normalized.about.text,
      source: 'manual',
    };
  } else {
    delete normalized.about;
  }

  normalized.skills = ensureListItemIds(normalized.skills, 'skill-grp').map((group) => {
    if (!group || typeof group !== 'object') return group;
    return {
      ...group,
      items: ensureListItemIds(group.items, 'skill'),
    };
  });
  normalized.experience = ensureListItemIds(normalized.experience, 'exp');
  normalized.education = ensureListItemIds(normalized.education, 'edu');
  normalized.projects = ensureListItemIds(normalized.projects, 'proj').map((project) => {
    if (!project || typeof project !== 'object') return project;
    const copy = { ...project, descriptionSource: 'manual' };
    delete copy.imageUrl;
    return copy;
  });
  normalized.certificates = ensureListItemIds(normalized.certificates, 'cert');
  normalized.languages = ensureListItemIds(normalized.languages, 'lang');
  normalized.awards = ensureListItemIds(normalized.awards, 'award');
  normalized.volunteering = ensureListItemIds(normalized.volunteering, 'vol');
  normalized.links = ensureListItemIds(normalized.links, 'link');

  return normalized;
}

function parseJsonResponse(rawText) {
  const trimmed = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  return JSON.parse(trimmed);
}

function isExtractedCvEmpty(payload) {
  const profile = payload.profile || {};
  const hasProfileData = Boolean(
    profile.fullName ||
    profile.headline ||
    profile.email ||
    profile.phone ||
    profile.website ||
    profile.availability ||
    profile.location?.city ||
    profile.location?.country
  );
  const hasAboutData = Boolean(payload.about?.text);
  const hasListData = CV_ARRAY_KEYS.some(
    (key) => Array.isArray(payload[key]) && payload[key].length > 0
  );

  return !hasProfileData && !hasAboutData && !hasListData;
}

function formatList(items) {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function buildStubAboutText({ tone, profile, skills, experience, projects }) {
  const name = profile.fullName || 'a dedicated software developer';
  const headline = profile.headline || 'Full-Stack Developer';
  const skillNames = skills
    .flatMap((group) => group.items.map((item) => item.name))
    .filter(Boolean)
    .slice(0, 5);
  const stackPhrase =
    skillNames.length > 0 ? formatList(skillNames) : 'modern JavaScript, React, and Node.js';

  const latestRole =
    experience[0]?.role && experience[0]?.company
      ? `${experience[0].role} at ${experience[0].company}`
      : null;
  const featuredProject = projects[0]?.title || null;

  const introByTone = {
    Professional: `I am ${profile.fullName ? `${name}, a ` : ''}${headline} focused on designing reliable, maintainable, and accessible web applications with ${stackPhrase}.`,
    Friendly: `Hi, I'm ${profile.fullName ? `${name}, a ` : ''}${headline} who loves turning ideas into approachable, accessible web applications using ${stackPhrase}.`,
    Confident: `I am ${profile.fullName ? `${name}, a ` : ''}${headline} with hands-on experience delivering responsive, production-ready web applications powered by ${stackPhrase}.`,
    Concise: `I am ${profile.fullName ? `${name}, a ` : ''}${headline} building fast, accessible web applications with ${stackPhrase}.`,
  };

  const middleClause = latestRole
    ? `In my role as ${latestRole}, I collaborated with teammates to deliver user-centered features, structured REST APIs, and reusable front-end components.`
    : 'Across both team and independent builds, I prioritize clean software architecture, responsive mobile-first interfaces, and thoughtful engineering problem solving.';

  const projectClause = featuredProject
    ? `Through hands-on projects such as ${featuredProject}, I have strengthened my ability to connect intuitive user interfaces with dependable back-end data models and APIs.`
    : 'I enjoy translating real user requirements into readable JavaScript, well-structured REST endpoints, and accessible interfaces that perform smoothly across desktop and mobile.';

  const closingByTone = {
    Professional:
      'I am committed to writing clear, well-tested code and contributing reliably to a collaborative product engineering team.',
    Friendly:
      'I enjoy learning alongside supportive teammates, sharing practical feedback in code reviews, and growing on a product-focused engineering team.',
    Confident:
      'I bring strong ownership, rapid iteration, and a consistent track record of shipping dependable software to every engineering team I join.',
    Concise:
      'I am ready to contribute clean code, practical engineering judgment, and steady delivery to a product-focused team.',
  };

  return stripFormatting(
    `${introByTone[tone]} ${middleClause} ${projectClause} ${closingByTone[tone]}`
  );
}

function buildStubProjectDescription({ title, role, techStack, highlights, description }) {
  const rolePhrase = role ? ` as ${role}` : '';
  const techPhrase = techStack.length > 0 ? ` using ${formatList(techStack.slice(0, 5))}` : '';
  const summarySource = description || highlights[0] || '';
  const cleanSummary = summarySource.replace(/\.+$/, '');

  const firstSentence = `Developed ${title}${rolePhrase}${techPhrase}${
    cleanSummary
      ? ` to deliver ${cleanSummary.charAt(0).toLowerCase()}${cleanSummary.slice(1)}`
      : ''
  }.`;

  const secondSentence =
    highlights.length > 0
      ? `Key engineering contributions include ${highlights
          .slice(0, 2)
          .map(
            (item) =>
              item.replace(/\.+$/, '').charAt(0).toLowerCase() + item.replace(/\.+$/, '').slice(1)
          )
          .join(' and ')}.`
      : 'Designed modular components and structured API workflows to keep everyday user interactions fast and predictable.';

  const thirdSentence =
    'Built with a focus on clean architecture, responsive cross-device usability, and maintainable documentation.';

  return stripFormatting(`${firstSentence} ${secondSentence} ${thirdSentence}`);
}

function buildStubCvPayload() {
  const {
    profile,
    about,
    skills,
    experience,
    education,
    projects,
    certificates,
    languages,
    awards,
    volunteering,
    interests,
    links,
  } = JSON.parse(JSON.stringify(mockPortfolio));

  delete profile.photoUrl;

  const extractedAbout = {
    text: about.text,
    source: 'manual',
  };

  const extractedProjects = projects.map((project) => {
    const cleanProject = { ...project, descriptionSource: 'manual' };
    delete cleanProject.imageUrl;
    return cleanProject;
  });

  const payload = {
    profile,
    about: extractedAbout,
    skills,
    experience,
    education,
    projects: extractedProjects,
    certificates,
    languages,
    awards,
    volunteering,
    interests,
    links,
  };

  const cvCheck = validateCvPayload(payload);
  if (!cvCheck.valid) {
    throw new AppError(
      500,
      'INTERNAL_ERROR',
      `CV stub failed schema validation: ${JSON.stringify(cvCheck.errors)}`
    );
  }

  const fullCheck = validateFullPortfolioPayload({
    meta: mockPortfolio.meta,
    ...payload,
    settings: mockPortfolio.settings,
  });
  if (!fullCheck.valid) {
    throw new AppError(
      500,
      'INTERNAL_ERROR',
      `CV stub failed full portfolio schema validation: ${JSON.stringify(fullCheck.errors)}`
    );
  }

  return payload;
}

export async function generateAboutMe(input, { stubFail } = {}) {
  if (STUB_MODE) {
    await simulateAiLatency();
    maybeThrowStubFail(stubFail, 'about');

    const text = buildStubAboutText(input);
    return {
      text,
      tone: input.tone,
      wordCount: countWords(text),
    };
  }

  const { systemInstruction, contents } = buildAboutPrompt(input);
  const rawText = await callGeminiText({
    systemInstruction,
    contents,
    timeoutMs: AI_TIMEOUT_MS,
    temperature: 0.7,
    maxOutputTokens: 1024,
    failureMessage: ABOUT_FAILURE_MESSAGE,
    rateLimitMessage: ABOUT_RATE_LIMIT_MESSAGE,
  });

  const { text, wordCount } = postProcessAiText(rawText, {
    maxChars: ABOUT_MAX_CHARS,
    failureMessage: ABOUT_FAILURE_MESSAGE,
  });

  return {
    text,
    tone: input.tone,
    wordCount,
  };
}

export async function optimizeProjectDescription(input, { stubFail } = {}) {
  if (STUB_MODE) {
    await simulateAiLatency();
    maybeThrowStubFail(stubFail, 'project');

    const description = buildStubProjectDescription(input);
    return {
      description,
      wordCount: countWords(description),
    };
  }

  const { systemInstruction, contents } = buildProjectDescriptionPrompt(input);
  const rawText = await callGeminiText({
    systemInstruction,
    contents,
    timeoutMs: AI_TIMEOUT_MS,
    temperature: 0.5,
    maxOutputTokens: 1024,
    failureMessage: PROJECT_FAILURE_MESSAGE,
    rateLimitMessage: PROJECT_RATE_LIMIT_MESSAGE,
  });

  const { text: description, wordCount } = postProcessAiText(rawText, {
    maxChars: PROJECT_MAX_CHARS,
    failureMessage: PROJECT_FAILURE_MESSAGE,
  });

  return {
    description,
    wordCount,
  };
}

export async function extractPortfolioFromCv(file, { stubFail } = {}) {
  if (STUB_MODE) {
    await simulateAiLatency();
    maybeThrowStubFail(stubFail, 'cv');

    // Ensure in-memory buffer reference is not retained beyond extraction.
    void file?.size;
    return buildStubCvPayload();
  }

  const pdfBase64 = file.buffer.toString('base64');
  const responseJsonSchema = getGeminiCvResponseSchema();
  const deadline = Date.now() + CV_TIMEOUT_MS;
  let lastValidationErrors = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      throw new AppError(502, 'AI_FAILED', CV_FAILURE_MESSAGE);
    }

    const { systemInstruction, instructionText } = buildCvExtractPrompt({
      validationErrors: lastValidationErrors,
    });

    const rawText = await runGeminiRequest({
      contents: [
        {
          inlineData: {
            mimeType: 'application/pdf',
            data: pdfBase64,
          },
        },
        instructionText,
      ],
      config: {
        systemInstruction,
        temperature: 0.1,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
        responseJsonSchema,
      },
      timeoutMs: remainingMs,
      failureMessage: CV_FAILURE_MESSAGE,
      rateLimitMessage: CV_RATE_LIMIT_MESSAGE,
    });

    let parsed;
    try {
      parsed = parseJsonResponse(rawText);
    } catch {
      lastValidationErrors = [{ message: 'Response must be valid JSON matching the schema.' }];
      continue;
    }

    const normalized = normalizeExtractedCv(parsed);
    if (!normalized) {
      lastValidationErrors = [{ message: 'Top-level JSON value must be an object.' }];
      continue;
    }

    const validation = validateCvPayload(normalized);
    if (!validation.valid) {
      lastValidationErrors = validation.errors;
      continue;
    }

    if (isExtractedCvEmpty(normalized)) {
      throw new AppError(422, 'CV_UNREADABLE', CV_UNREADABLE_MESSAGE);
    }

    return normalized;
  }

  console.error('[ai.service] CV extraction failed schema validation after retry.');
  throw new AppError(502, 'AI_FAILED', CV_FAILURE_MESSAGE);
}
