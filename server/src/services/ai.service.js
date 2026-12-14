import { readFileSync } from 'node:fs';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { AI_TIMEOUT_MS, GEMINI_API_KEY, GEMINI_MODEL, STUB_MODE } from '../config/env.js';
import { buildAboutPrompt } from '../prompts/about.prompt.js';
import { buildProjectDescriptionPrompt } from '../prompts/projectDescription.prompt.js';
import { AppError } from '../utils/AppError.js';
import { validateCvPayload, validateFullPortfolioPayload } from '../utils/cvSchemaValidator.js';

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

const ABOUT_MAX_CHARS = 1200;
const PROJECT_MAX_CHARS = 900;

let geminiClient = null;

function getGeminiClient() {
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  }
  return geminiClient;
}

const STUB_FAIL_MAP = {
  AI_FAILED: {
    status: 502,
    code: 'AI_FAILED',
    aboutMessage: ABOUT_FAILURE_MESSAGE,
    projectMessage: PROJECT_FAILURE_MESSAGE,
    cvMessage:
      'Could not extract data from this PDF. You can try another PDF or continue manually.',
  },
  AI_RATE_LIMITED: {
    status: 429,
    code: 'AI_RATE_LIMITED',
    aboutMessage: ABOUT_RATE_LIMIT_MESSAGE,
    projectMessage: PROJECT_RATE_LIMIT_MESSAGE,
    cvMessage:
      'Too many CV extraction requests. Please wait a bit before trying again, or enter your details manually.',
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

async function callGeminiText({
  systemInstruction,
  contents,
  timeoutMs,
  temperature,
  maxOutputTokens,
  failureMessage,
  rateLimitMessage,
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const thinkingConfig = GEMINI_MODEL.includes('3.6')
    ? { thinkingBudget: 0 }
    : {
        thinkingLevel: GEMINI_MODEL.includes('3.8') ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
      };

  try {
    const response = await getGeminiClient().models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction,
        temperature,
        maxOutputTokens,
        thinkingConfig,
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

    // Log status/name only so API keys or upstream request payloads never enter logs.
    console.error('[ai.service] Upstream Gemini error:', err?.status || err?.name || 'Error');
    throw new AppError(502, 'AI_FAILED', failureMessage);
  } finally {
    clearTimeout(timer);
  }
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
  if (!STUB_MODE) {
    // TODO(phase-b): Send file.buffer (application/pdf) to Gemini with CV_TIMEOUT_MS (30s)
    // and structured output in Phase B.
    throw new AppError(
      502,
      'AI_FAILED',
      'CV extraction in live mode is scheduled for Phase B. Set STUB_MODE=true to test the stub.'
    );
  }

  await simulateAiLatency();
  maybeThrowStubFail(stubFail, 'cv');

  // Ensure in-memory buffer reference is not retained beyond extraction.
  void file?.size;
  return buildStubCvPayload();
}
