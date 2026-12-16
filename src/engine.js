import { profile, roles } from './config.js';

const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const matches = (pattern, value = '') => {
  pattern.lastIndex = 0;
  return pattern.test(value);
};

const hasExplicitBranchConflict = text => {
  const restrictions = [
    /\bonly\s+(?:for\s+)?(?:students|candidates|graduates)?\s*(?:from|of)?\s*([^.;]{0,80})/gi,
    /([^.;]{0,80})\s+(?:students|candidates|graduates)\s+only\b/gi,
  ];
  return restrictions.some(pattern => {
    for (const match of text.matchAll(pattern)) {
      const clause = match[1] ?? match[2] ?? '';
      const namesIT = /\b(?:IT|information technology)\b/i.test(clause);
      const namesOtherBranch = /\b(?:CSE|computer science|ECE|electronics|electrical|mechanical|civil)\b/i.test(clause);
      if (namesOtherBranch && !namesIT) return true;
    }
    return false;
  });
};

const hasBranchEvidence = (candidate, text) => matches(candidate.branch, text)
  && (
    /\b(?:IT|information technology)\s+(?:branch|students|candidates|graduates|applicants|major|degree)\b/i.test(text)
    || /\b(?:students|candidates|graduates|applicants)\s+(?:of|from|in)\s+(?:the\s+)?(?:IT|information technology)\b/i.test(text)
    || /\bB\.?Tech\b.{0,40}\b(?:IT|information technology)\b/i.test(text)
  );

const matchedSkills = (text, skills) => skills.filter(skill => {
  const variants = skill === 'data analytics'
    ? ['data analysis', 'data analytics', 'data analyst']
    : [skill];
  return variants.some(variant => new RegExp(`\\b${escapeRegExp(variant)}\\b`, 'i').test(text));
});

export const isRelevant = (job, candidate = profile) =>
  matches(candidate.roles ?? roles, job.title) && matches(candidate.locations, job.location);

export function evaluate(job, candidate = profile) {
  const title = job.title ?? '';
  const text = job.text ?? '';
  const location = job.location ?? '';
  const fail = [], unsure = [];
  const intern = /\bintern(ship)?\b|trainee|fresher|new grad|graduate engineer/i.test(title);

  if (/senior|\bsr\.?\b|\blead\b|manager|principal|staff|director|architect|head of|SDE?[ -]?(2|3|II|III)\b/i.test(title))
    fail.push('Senior-level title');

  const exp = title.match(/(\d+)\s*(?:\+|-|–|to)\s*\d*\s*(?:years?|yrs?)/i)
    ?? text.match(/(\d+)\s*(?:\+|-|–|to)?\s*\d*\s*\+?\s*(?:years?|yrs?)[^.]{0,40}experience/i);
  if (exp && Number(exp[1]) >= 1) fail.push(`Asks for experience: "${exp[0]}"`);

  const batchText = [
    ...(text.match(/(?:batch|graduating|graduation|passing out|class of)[^.]{0,60}/gi) ?? []),
    ...(text.match(/\b20(?:2[4-9]|3[01])\b[^.;]{0,60}\b(?:batch|graduating|graduation|passing out|class of)\b/gi) ?? []),
  ].join(' ');
  const years = batchText.match(/\b20(2[4-9]|3[01])\b/g) ?? [];
  if (years.length && !years.includes(String(candidate.gradYear)))
    fail.push(`Batch mentioned: ${[...new Set(years)].join(', ')}`);

  if (hasExplicitBranchConflict(text))
    fail.push('The posting explicitly restricts eligible branches and does not include IT');

  const cg = text.match(/(\d(?:\.\d+)?)\s*\+?\s*CGPA/i) ?? text.match(/CGPA[^.\d]{0,20}(\d(?:\.\d+)?)/i);
  if (cg) {
    if (candidate.cgpa == null) unsure.push(`CGPA ${cg[1]} mentioned; set yours in your profile`);
    else if (candidate.cgpa < Number(cg[1])) fail.push(`CGPA below ${cg[1]}`);
  }
  if (/\bbacklogs?\b/i.test(text)) {
    const requiresZero = /\b(?:no|zero)\s+(?:active\s+)?backlogs?\b|\bbacklogs?\s+(?:must be zero|not allowed)\b/i.test(text);
    const maximum = text.match(/(?:maximum|up to|no more than)\s*(\d+)\s+backlogs?/i);
    if (candidate.backlogCount == null) unsure.push('Backlog status is unknown; verify the posting requirement');
    else if (requiresZero && candidate.backlogCount > 0) fail.push('The posting requires no backlogs');
    else if (maximum && candidate.backlogCount > Number(maximum[1]))
      fail.push(`Backlog count exceeds the stated maximum of ${maximum[1]}`);
    else if (!requiresZero && !maximum) unsure.push('Mentions backlogs; check the exact requirement');
  }

  const batchConfirmed = years.includes(String(candidate.gradYear));
  const branchConfirmed = hasBranchEvidence(candidate, text);
  if (!years.length) unsure.push('Graduation batch is not established by the posting');
  else if (batchConfirmed && !branchConfirmed)
    unsure.push('Graduation batch matches, but the posting does not establish branch eligibility');

  const confirmed = batchConfirmed && branchConfirmed;
  const status = fail.length ? 'Not Eligible'
    : confirmed && !unsure.some(reason => !reason.startsWith('Graduation batch is not established'))
      ? 'Eligible'
      : unsure.length > 1 || (batchConfirmed && !branchConfirmed)
        ? 'Needs Verification'
        : intern && !batchConfirmed ? 'Potentially Eligible' : 'Needs Verification';

  const found = matchedSkills(text, candidate.skills);
  const skillTarget = Math.min(5, candidate.skills.length);
  const parts = {
    skills: skillTarget ? Math.round(Math.min(40, found.length / skillTarget * 40)) : 0,
    role: matches(candidate.roles ?? roles, title) ? 25 : 0,
    location: matches(candidate.locations, location) ? 20 : 0,
    eligibility: { Eligible: 15, 'Potentially Eligible': 10, 'Needs Verification': 5, 'Not Eligible': 0 }[status],
  };
  const reasons = fail.length ? fail : unsure.length ? unsure
    : [confirmed ? `${candidate.gradYear} batch and branch evidence found; still read the posting`
                 : 'No conflict found, but batch/branch not confirmed'];
  const explanations = {
    skills: `${found.length} of ${skillTarget} matching skills counted (${parts.skills}/40)`,
    role: matches(candidate.roles ?? roles, title) ? 'Title matches a target role (25/25)' : 'Title does not match a target role (0/25)',
    location: parts.location === 20 ? 'Location matches configured preferences (20/20)' : 'Location is not a configured match (0/20)',
    eligibility: `${status} (${parts.eligibility}/15); this score does not override eligibility`,
  };
  return { status, reasons, matched: found, parts, explanations, score: Object.values(parts).reduce((a, b) => a + b) };
}
