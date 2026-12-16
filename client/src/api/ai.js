import { request } from './client.js';

function pickAboutPayload({ tone, profile, skills, experience, projects } = {}) {
  const payload = { tone };

  if (profile && typeof profile === 'object') {
    payload.profile = {
      ...(profile.fullName !== undefined ? { fullName: profile.fullName } : {}),
      ...(profile.headline !== undefined ? { headline: profile.headline } : {}),
    };
  }

  if (Array.isArray(skills)) {
    payload.skills = skills
      .map((group) => ({
        ...(group?.category !== undefined ? { category: group.category } : {}),
        items: Array.isArray(group?.items)
          ? group.items
              .filter((item) => typeof item?.name === 'string' && item.name.trim())
              .map((item) => ({ name: item.name }))
          : [],
      }))
      .filter((group) => group.items.length > 0);
  }

  if (Array.isArray(experience)) {
    payload.experience = experience.map((entry) => ({
      ...(entry?.role !== undefined ? { role: entry.role } : {}),
      ...(entry?.company !== undefined ? { company: entry.company } : {}),
      ...(Array.isArray(entry?.highlights) ? { highlights: entry.highlights } : {}),
    }));
  }

  if (Array.isArray(projects)) {
    payload.projects = projects.map((project) => ({
      ...(project?.title !== undefined ? { title: project.title } : {}),
      ...(Array.isArray(project?.techStack) ? { techStack: project.techStack } : {}),
    }));
  }

  return payload;
}

function pickProjectDescriptionPayload({
  title,
  description,
  role,
  techStack,
  highlights,
  tone,
} = {}) {
  return {
    title,
    ...(description !== undefined ? { description } : {}),
    ...(role !== undefined ? { role } : {}),
    ...(Array.isArray(techStack) ? { techStack } : {}),
    ...(Array.isArray(highlights) ? { highlights } : {}),
    ...(tone !== undefined ? { tone } : {}),
  };
}

/**
 * Checks backend server health and stub/live mode status (`GET /api/health`).
 *
 * @param {{ signal?: AbortSignal, headers?: Record<string, string>, timeoutMs?: number }} [options]
 * @returns {Promise<{ status: string, mode: string, schemaVersion: string, stubMode: boolean, time: string }>}
 * @throws {ApiError} Codes: `INTERNAL_ERROR`, `NETWORK_ERROR`, `TIMEOUT`, `CANCELLED`.
 */
export function getHealth({ signal, headers, timeoutMs } = {}) {
  return request('/api/health', { method: 'GET', signal, headers, timeoutMs });
}

/**
 * Generates a plain-text first-person About Me summary (`POST /api/ai/about`).
 *
 * @param {{
 *   tone: 'Professional' | 'Friendly' | 'Confident' | 'Concise',
 *   profile?: { fullName?: string, headline?: string },
 *   skills?: Array<{ category?: string, items: Array<{ name: string }> }>,
 *   experience?: Array<{ role?: string, company?: string, highlights?: string[] }>,
 *   projects?: Array<{ title?: string, techStack?: string[] }>,
 * }} input
 * @param {{ signal?: AbortSignal, headers?: Record<string, string>, timeoutMs?: number }} [options]
 * @returns {Promise<{ text: string, tone: string, wordCount: number }>}
 * @throws {ApiError} Codes: `VALIDATION_ERROR`, `FILE_TOO_LARGE`, `AI_RATE_LIMITED`,
 * `AI_FAILED`, `INTERNAL_ERROR`, `NETWORK_ERROR`, `TIMEOUT`, `CANCELLED`.
 */
export function generateAbout(input, { signal, headers, timeoutMs } = {}) {
  return request('/api/ai/about', {
    method: 'POST',
    json: pickAboutPayload(input),
    signal,
    headers,
    timeoutMs,
  });
}

/**
 * Optimizes a single project description for clarity and developer SEO (`POST /api/ai/project-description`).
 *
 * @param {{
 *   title: string,
 *   description?: string,
 *   role?: string,
 *   techStack?: string[],
 *   highlights?: string[],
 *   tone?: 'Professional' | 'Friendly' | 'Confident' | 'Concise',
 * }} input
 * @param {{ signal?: AbortSignal, headers?: Record<string, string>, timeoutMs?: number }} [options]
 * @returns {Promise<{ description: string, wordCount: number }>}
 * @throws {ApiError} Codes: `VALIDATION_ERROR`, `FILE_TOO_LARGE`, `AI_RATE_LIMITED`,
 * `AI_FAILED`, `INTERNAL_ERROR`, `NETWORK_ERROR`, `TIMEOUT`, `CANCELLED`.
 */
export function optimizeProjectDescription(input, { signal, headers, timeoutMs } = {}) {
  return request('/api/ai/project-description', {
    method: 'POST',
    json: pickProjectDescriptionPayload(input),
    signal,
    headers,
    timeoutMs,
  });
}
