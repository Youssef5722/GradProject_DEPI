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

const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);

const validateCv = ajv.compile(buildLenientCvSchema(portfolioSchema));
const validateStrictPortfolio = ajv.compile(portfolioSchema);

export const ABOUT_TONES = portfolioSchema.properties.about.properties.tone.enum;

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
