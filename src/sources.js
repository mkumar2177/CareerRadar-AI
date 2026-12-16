const clean = (s = '') => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/<\/(p|li|div|h\d)>|<br\s*\/?>/gi, '. ')
  .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function getJson(url, source) {
  const parsedUrl = new URL(url);
  if (parsedUrl.protocol !== 'https:') throw new Error('Source URL must use HTTPS');

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(parsedUrl, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) {
        const retryable = res.status === 429 || res.status >= 500;
        if (!retryable || attempt === 2) throw new Error(`HTTP ${res.status}`);
        const retryAfter = Number(res.headers.get('retry-after'));
        await pause(Number.isFinite(retryAfter) && retryAfter > 0
          ? Math.min(retryAfter * 1000, 10000)
          : (attempt + 1) * 1000);
        continue;
      }
      return await res.json();
    } catch (err) {
      if (attempt === 2 || /^HTTP 4\d\d/.test(err.message)) throw new Error(`${source}: ${err.message}`, { cause: err });
      await pause((attempt + 1) * 1000);
    }
  }
  throw new Error(`${source}: request failed after retries`);
}

const validBoardId = id => typeof id === 'string' && /^[a-z0-9-]+$/i.test(id);
const validApplyUrl = value => {
  try { return ['http:', 'https:'].includes(new URL(value).protocol); }
  catch { return false; }
};

export function normalizeGreenhouse(data, { company, id }) {
  if (!data || !Array.isArray(data.jobs)) throw new Error(`${company}: invalid Greenhouse response`);
  return data.jobs.flatMap(job => {
    if (!job || job.id == null || !job.title || !validApplyUrl(job.absolute_url)) return [];
    return [{
      _id: `gh:${id}:${job.id}`, company, title: job.title,
      location: job.location?.name ?? '', url: job.absolute_url, text: clean(job.content),
    }];
  });
}

export function normalizeLever(data, { company, id }) {
  if (!Array.isArray(data)) throw new Error(`${company}: invalid Lever response`);
  return data.flatMap(job => {
    if (!job || job.id == null || !job.text || !validApplyUrl(job.hostedUrl)) return [];
    return [{
      _id: `lv:${id}:${job.id}`, company, title: job.text,
      location: job.categories?.location ?? '', url: job.hostedUrl,
      text: clean([job.descriptionPlain, ...(job.lists ?? []).map(list => `${list.text}. ${list.content}`), job.additionalPlain].join('. ')),
    }];
  });
}

export async function fetchJobs({ company, type, id }) {
  if (!validBoardId(id)) throw new Error(`${company ?? 'Source'}: invalid board ID`);
  if (type === 'greenhouse') {
    const data = await getJson(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(id)}/jobs?content=true`, company);
    return normalizeGreenhouse(data, { company, id });
  }
  if (type === 'lever') {
    const data = await getJson(`https://api.lever.co/v0/postings/${encodeURIComponent(id)}?mode=json`, company);
    return normalizeLever(data, { company, id });
  }
  throw new Error(`${company ?? 'Source'}: unsupported source type "${type}"`);
}
