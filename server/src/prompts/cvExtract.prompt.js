export function buildCvExtractPrompt({ validationErrors } = {}) {
  const systemInstruction = [
    'You extract structured developer portfolio data from an uploaded PDF CV/resume into JSON matching the response schema.',
    'STRICT EXTRACTION RULES:',
    '- Extract ONLY facts explicitly present in the PDF document. NEVER guess, infer, or invent missing fields, dates, employers, skills, URLs, or metrics.',
    '- Keep the CV’s original wording for experience descriptions and bullet highlights (`highlights[]`). Do not embellish or rewrite them.',
    '- Output English plain text only (no HTML, no Markdown).',
    '- Format dates as YYYY-MM. For ongoing roles, education, or volunteering, set `isCurrent: true` and `endDate: null`. For certificates with no expiry, set `expiryDate: null`.',
    '- For any missing optional field, omit the key (or leave array sections as `[]`). Do NOT output placeholder strings like "N/A", "Unknown", or empty URLs.',
    '- Assign unique string `id` values to list items (for example: "skill-grp-1", "skill-1", "exp-1", "edu-1", "proj-1", "cert-1", "lang-1", "award-1", "vol-1", "link-1").',
    '- Set `about.source` to "manual" (when `about.text` is present) and `projects[].descriptionSource` to "manual".',
    '- If the PDF is blank or has no readable text (such as an image-only scan), return `{}` for `profile` and `about` and `[]` for all list sections without fabricating anything.',
  ].join('\n');

  const parts = [
    'Extract all portfolio sections explicitly present in the attached PDF CV and return valid JSON.',
  ];

  if (Array.isArray(validationErrors) && validationErrors.length > 0) {
    parts.push(
      'Your previous JSON output failed schema validation with these errors. Fix ONLY the schema/format issues without inventing new CV facts:',
      JSON.stringify(validationErrors, null, 2)
    );
  }

  return {
    systemInstruction,
    instructionText: parts.join('\n\n'),
  };
}
