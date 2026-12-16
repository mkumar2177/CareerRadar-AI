import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchJobs, normalizeGreenhouse, normalizeLever } from '../src/sources.js';

test('normalizes Greenhouse jobs and drops malformed records', () => {
  const jobs = normalizeGreenhouse({
    jobs: [
      { id: 1, title: 'SWE Intern', absolute_url: 'https://jobs.example/1', content: '<p>React &amp; Node</p>' },
      { id: 2, title: 'Broken record', absolute_url: 'javascript:alert(1)' },
    ],
  }, { company: 'Example', id: 'example' });

  assert.equal(jobs.length, 1);
  assert.equal(jobs[0]._id, 'gh:example:1');
  assert.match(jobs[0].text, /React & Node/);
});

test('normalizes Lever jobs and rejects malformed response shapes', () => {
  const jobs = normalizeLever([
    { id: 'a', text: 'Data Intern', hostedUrl: 'https://jobs.example/a', descriptionPlain: 'Analyze data' },
  ], { company: 'Example', id: 'example' });

  assert.equal(jobs[0]._id, 'lv:example:a');
  assert.throws(() => normalizeLever({}, { company: 'Example', id: 'example' }), /invalid Lever response/);
  assert.throws(() => normalizeGreenhouse({}, { company: 'Example', id: 'example' }), /invalid Greenhouse response/);
});

test('rejects invalid board IDs and unsupported source types before making requests', async () => {
  await assert.rejects(fetchJobs({ company: 'Example', type: 'greenhouse', id: '../other' }), /invalid board ID/);
  await assert.rejects(fetchJobs({ company: 'Example', type: 'other', id: 'example' }), /unsupported source type/);
});
