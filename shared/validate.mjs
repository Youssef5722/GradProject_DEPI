import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const schema = JSON.parse(
  readFileSync(new URL('./portfolio.schema.json', import.meta.url), 'utf8')
);
const mockPortfolio = JSON.parse(
  readFileSync(new URL('./mock-portfolio.json', import.meta.url), 'utf8')
);

const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);

const validate = ajv.compile(schema);
const valid = validate(mockPortfolio);

if (valid) {
  console.log('PASS');
} else {
  console.error('FAIL');
  console.error(JSON.stringify(validate.errors, null, 2));
  process.exitCode = 1;
}
