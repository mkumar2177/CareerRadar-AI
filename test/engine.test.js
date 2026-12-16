import test from 'node:test';
import assert from 'node:assert/strict';
import { profile } from '../src/config.js';
import { evaluate, isRelevant } from '../src/engine.js';

test('requires a confirmed graduation batch and branch before marking eligible', () => {
  const result = evaluate({
    title: 'Software Engineering Intern',
    location: 'Remote India',
    text: 'Applicants should be graduating in the 2028 batch. Information Technology students may apply. JavaScript and React.',
  });

  assert.equal(result.status, 'Eligible');
  assert.equal(result.parts.skills, 16);
  assert.equal(result.parts.role, 25);
  assert.equal(result.parts.location, 20);
  assert.match(result.explanations.eligibility, /does not override eligibility/);
});

test('does not assume eligibility when the posting omits graduation batch', () => {
  const result = evaluate({
    title: 'Software Engineering Intern',
    location: 'Noida',
    text: 'IT students are welcome. JavaScript and React.',
  });

  assert.equal(result.status, 'Potentially Eligible');
  assert.match(result.reasons.join(' '), /Graduation batch is not established/);
});

test('only rejects branch restrictions that explicitly exclude IT', () => {
  const unspecifiedBranch = evaluate({
    title: 'Software Engineering Intern',
    location: 'Noida',
    text: 'Graduating in 2028. Computer Science background is preferred.',
  });
  const restrictedBranch = evaluate({
    title: 'Software Engineering Intern',
    location: 'Noida',
    text: 'Graduating in 2028. Computer Science students only.',
  });

  assert.notEqual(unspecifiedBranch.status, 'Not Eligible');
  assert.equal(restrictedBranch.status, 'Not Eligible');
});

test('requires verification when batch is known but branch eligibility is not stated', () => {
  const result = evaluate({
    title: 'Software Engineering Intern',
    location: 'Noida',
    text: 'Applicants must be graduating in the 2028 batch.',
  });

  assert.equal(result.status, 'Needs Verification');
  assert.match(result.reasons.join(' '), /does not establish branch eligibility/);
});

test('does not treat an unrelated IT acronym as branch evidence', () => {
  const result = evaluate({
    title: 'Software Engineering Intern',
    location: 'Noida',
    text: '2028 batch. IT systems are part of the role.',
  }, { ...profile, branch: /\b(?:information technology|IT)\b/i });

  assert.equal(result.status, 'Needs Verification');
});

test('mandatory eligibility failures cannot be overridden by a high match score', () => {
  const result = evaluate({
    title: 'Senior Software Engineer',
    location: 'Bengaluru',
    text: 'For the 2028 batch, Information Technology. JavaScript React Node Express MongoDB.',
  });

  assert.equal(result.status, 'Not Eligible');
  assert.equal(result.parts.eligibility, 0);
});

test('uses saved profile year, score preferences, CGPA, and backlog values', () => {
  const candidate = {
    gradYear: 2027,
    branch: /information technology/i,
    cgpa: 8,
    backlogCount: 0,
    skills: ['python'],
    locations: /remote/i,
    roles: /data analyst/i,
  };
  const result = evaluate({
    title: 'Data Analyst Intern',
    location: 'Remote India',
    text: '2027 graduating batch. Information Technology applicants need 7.5 CGPA and no active backlogs. Python.',
  }, candidate);

  assert.equal(isRelevant({ title: 'Data Analyst Intern', location: 'Remote India' }, candidate), true);
  assert.equal(result.status, 'Eligible');
  assert.equal(result.matched.join(','), 'python');
});

test('recognizes remote roles as relevant', () => {
  assert.equal(isRelevant({ title: 'Data Analyst Intern', location: 'Remote' }), true);
});
