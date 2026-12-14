import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const portfolioSchema = JSON.parse(
  readFileSync(new URL('../../../shared/portfolio.schema.json', import.meta.url), 'utf8')
);

const CV_CONTENT_KEYS = [
  'profile',
  'about',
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

function buildLenientCvSchema(baseSchema) {
  const cloned = JSON.parse(JSON.stringify(baseSchema));
  const properties = {};

  for (const key of CV_CONTENT_KEYS) {
    if (cloned.properties[key]) {
      properties[key] = cloned.properties[key];
    }
  }

  // Partial CVs may lack headline/email/fullName, about text, or projects.
  if (properties.profile) {
    properties.profile.required = [];
  }
  if (properties.about) {
    properties.about.required = [];
  }
  if (properties.projects) {
    delete properties.projects.minItems;
  }

  return {
    $schema: cloned.$schema,
    title: 'PortfolioGenie CV Extraction Result',
    type: 'object',
    additionalProperties: false,
    required: [],
    $defs: cloned.$defs,
    properties,
  };
}

function resolveRef(ref, defs) {
  const prefix = '#/$defs/';
  if (typeof ref === 'string' && ref.startsWith(prefix)) {
    const key = ref.slice(prefix.length);
    if (defs?.[key]) {
      return JSON.parse(JSON.stringify(defs[key]));
    }
  }
  return {};
}

function toGeminiSchemaNode(node, defs) {
  if (!node || typeof node !== 'object') return node;

  let working = node;
  if (working.$ref) {
    const resolved = resolveRef(working.$ref, defs);
    working = {
      ...resolved,
      ...(working.description ? { description: working.description } : {}),
    };
  }

  const out = {};

  if (Array.isArray(working.type)) {
    out.anyOf = working.type.map((t) => ({ type: t }));
  } else if (working.type !== undefined) {
    out.type = working.type;
  }

  if (working.description !== undefined) out.description = working.description;
  if (working.title !== undefined) out.title = working.title;
  if (working.enum !== undefined) out.enum = working.enum;
  if (working.format !== undefined) out.format = working.format;
  if (working.additionalProperties !== undefined) {
    out.additionalProperties = working.additionalProperties;
  }
  if (working.required !== undefined) out.required = working.required;

  if (working.properties) {
    out.properties = {};
    for (const [k, v] of Object.entries(working.properties)) {
      out.properties[k] = toGeminiSchemaNode(v, defs);
    }
  }

  if (working.items) {
    out.items = toGeminiSchemaNode(working.items, defs);
  }

  return out;
}

function buildGeminiCvResponseSchema(baseSchema) {
  const lenient = buildLenientCvSchema(baseSchema);
  const defs = lenient.$defs || {};
  const geminiSchema = toGeminiSchemaNode(lenient, defs);

  // PDF CVs do not provide profile or project cover image URLs.
  if (geminiSchema.properties?.profile?.properties) {
    delete geminiSchema.properties.profile.properties.photoUrl;
  }
  if (geminiSchema.properties?.projects?.items?.properties) {
    delete geminiSchema.properties.projects.items.properties.imageUrl;
  }

  return geminiSchema;
}

const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);

const lenientCvSchema = buildLenientCvSchema(portfolioSchema);
const validateCv = ajv.compile(lenientCvSchema);
const validateStrictPortfolio = ajv.compile(portfolioSchema);
const geminiCvResponseSchema = buildGeminiCvResponseSchema(portfolioSchema);

export const ABOUT_TONES = portfolioSchema.properties.about.properties.tone.enum;

export function getGeminiCvResponseSchema() {
  return geminiCvResponseSchema;
}

export function validateCvPayload(data) {
  const valid = validateCv(data);
  return {
    valid: Boolean(valid),
    errors: validateCv.errors || [],
  };
}

export function validateFullPortfolioPayload(data) {
  const valid = validateStrictPortfolio(data);
  return {
    valid: Boolean(valid),
    errors: validateStrictPortfolio.errors || [],
  };
}
