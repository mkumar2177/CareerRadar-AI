import { createClient } from '@supabase/supabase-js';
import { profile, roles, sources } from './config.js';
import { fetchJobs } from './sources.js';
import { isRelevant, evaluate } from './engine.js';

const { SUPABASE_URL, SUPABASE_SECRET_KEY, TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
const db = SUPABASE_URL && SUPABASE_SECRET_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } })
  : null;
const check = ({ data, error }) => { if (error) throw new Error(`Supabase: ${error.message}`); return data; };
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const asRegex = values => values.length
  ? new RegExp(values.flatMap(value => {
    const key = value.toLowerCase();
    if (key === 'remote india') return ['remote'];
    if (key === 'bengaluru') return ['bengaluru', 'bangalore'];
    if (key === 'gurgaon') return ['gurgaon', 'gurugram'];
    if (key === 'delhi ncr') return ['delhi', 'noida', 'gurgaon', 'gurugram'];
    return [value];
  }).map(escapeRegex).join('|'), 'i')
  : /(?!)/;

let scanProfile = { ...profile, roles };
let notificationPreferences = null;
if (db) {
  const owner = check(await db.from('profiles')
    .select('id,graduation_year,degree,cgpa,backlog_count').maybeSingle());
  if (owner) {
    const [skillsResult, preferencesResult, notificationResult] = await Promise.all([
      db.from('user_skills').select('skill').eq('user_id', owner.id),
      db.from('user_preferences').select('preference_key,preference_value')
        .eq('user_id', owner.id).in('preference_key', ['target_roles', 'preferred_locations']),
      db.from('notification_preferences').select('telegram_enabled,quiet_hours_start,quiet_hours_end,timezone')
        .eq('user_id', owner.id).maybeSingle(),
    ]);
    const skills = check(skillsResult).map(row => row.skill);
    const preferenceMap = new Map(check(preferencesResult).map(row => [row.preference_key, row.preference_value]));
    notificationPreferences = check(notificationResult);
    const rolesList = preferenceMap.get('target_roles');
    const locationList = preferenceMap.get('preferred_locations');
    const targetRoles = Array.isArray(rolesList) ? rolesList.filter(value => typeof value === 'string') : [];
    const preferredLocations = Array.isArray(locationList) ? locationList.filter(value => typeof value === 'string') : [];
    const degree = owner.degree ?? '';
    const branch = /information technology|\bIT\b/i.test(degree)
      ? /\b(?:information technology|IT)\b/i
      : degree ? new RegExp(escapeRegex(degree), 'i') : profile.branch;
    scanProfile = {
      gradYear: owner.graduation_year ?? profile.gradYear,
      branch,
      cgpa: owner.cgpa == null ? null : Number(owner.cgpa),
      backlogCount: owner.backlog_count == null ? null : Number(owner.backlog_count),
      skills,
      locations: asRegex(preferredLocations),
      roles: asRegex(targetRoles),
    };
  }
}

async function telegram(j) {
  const text = `${j.status} | ${j.score}/100\n${j.company}: ${j.title}\n${j.location}\n${j.reasons.join('; ')}\n${j.url}`;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Telegram HTTP ${res.status}`);
  const result = await res.json();
  if (!result.ok) throw new Error(`Telegram: ${result.description ?? 'message was not accepted'}`);
}

function isQuietHours(preferences, now = new Date()) {
  const { quiet_hours_start: start, quiet_hours_end: end, timezone } = preferences ?? {};
  if (!start || !end) return false;
  const toMinutes = value => {
    const [hours, minutes] = value.split(':').map(Number);
    if (!Number.isInteger(hours) || !Number.isInteger(minutes) || hours > 23 || minutes > 59)
      throw new Error(`Invalid quiet-hours value "${value}"`);
    return hours * 60 + minutes;
  };
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const current = Number(clock.find(part => part.type === 'hour')?.value) * 60
    + Number(clock.find(part => part.type === 'minute')?.value);
  const startMinute = toMinutes(start);
  const endMinute = toMinutes(end);
  return startMinute === endMinute
    ? true
    : startMinute < endMinute
      ? current >= startMinute && current < endMinute
      : current >= startMinute || current < endMinute;
}

const found = new Map(), health = [];
for (const s of sources) {
  try {
    const all = await fetchJobs(s);
    const relevant = all.filter(job => isRelevant(job, scanProfile));
    for (const j of relevant) {
      const { text, ...rest } = j;
      const { explanations, ...evaluation } = evaluate(j, scanProfile);
      found.set(j._id, {
        ...rest, ...evaluation, source_name: s.company,
        score_explanations: explanations, description: text.slice(0, 5000),
      });
    }
    health.push({
      id: `${s.type}:${s.id}`, source: s.company, adapter_type: s.type,
      enabled: true, ok: true, total: all.length, relevant: relevant.length,
    });
  } catch (err) {
    health.push({
      id: `${s.type}:${s.id}`, source: s.company, adapter_type: s.type,
      enabled: true, ok: false, error: err instanceof Error ? err.message : String(err),
    });
  }
}
console.table(health);
const allSourcesFailed = !health.some(source => source.ok);

const jobs = [...found.values()].sort((a, b) => b.score - a.score);
const open = jobs.filter(j => j.status !== 'Not Eligible');

if (!db) {
  console.log(`DRY RUN (nothing saved or sent): ${open.length} of ${jobs.length} not ruled out`);
  for (const j of open.slice(0, 25)) console.log(`[${j.score}] ${j.status} | ${j.company} | ${j.title}\n   ${j.url}`);
  if (allSourcesFailed) {
    console.error('All sources failed');
    process.exitCode = 1;
  }
} else {
  const now = new Date().toISOString();

  let newIds = new Set();
  if (jobs.length) {
    const ids = jobs.map(job => job._id);
    const existing = check(await db.from('opportunities').select('id').in('id', ids));
    const existingIds = new Set(existing.map(row => row.id));
    newIds = new Set(ids.filter(id => !existingIds.has(id)));

    // Omit user-managed columns so an upsert cannot reset alert or tracker state.
    check(await db.from('opportunities')
      .upsert(jobs.map(({ _id, ...job }) => ({ id: _id, ...job, last_seen: now }))));
  }
  console.log(`${newIds.size} new opportunit${newIds.size === 1 ? 'y' : 'ies'} detected`);
  const registryBase = source => ({
    id: source.id,
    source_name: source.source,
    adapter_type: source.adapter_type,
    enabled: source.enabled,
    status: source.ok ? 'working' : 'failed',
    last_error: source.error ?? null,
    updated_at: now,
  });
  const successfulSources = health.filter(source => source.ok).map(source => ({
    ...registryBase(source), last_successful_scan: now, jobs_found: source.total,
  }));
  const failedSources = health.filter(source => !source.ok).map(registryBase);
  if (successfulSources.length)
    check(await db.from('source_registry').upsert(successfulSources, { onConflict: 'id' }));
  if (failedSources.length)
    check(await db.from('source_registry').upsert(failedSources, { onConflict: 'id' }));
  check(await db.from('scans').insert({ at: now, health }));

  if (allSourcesFailed) {
    console.error('All sources failed; failure health and scan history were saved');
    process.exitCode = 1;
  } else if (token && chat && notificationPreferences?.telegram_enabled) {
    if (isQuietHours(notificationPreferences)) {
      console.log('Telegram notifications skipped during configured quiet hours');
    } else {
    const pending = check(await db.from('opportunities').select('*')
      .eq('alerted', false).eq('last_seen', now)
      .in('status', ['Eligible', 'Potentially Eligible'])
      .order('score', { ascending: false }).limit(10));
    let sent = 0;
    for (const j of pending) {
      try { await telegram(j); } catch (err) { console.error(err.message); continue; }
      check(await db.from('opportunities').update({ alerted: true }).eq('id', j.id));
      sent++;
    }
    console.log(`${sent}/${pending.length} alert(s) sent`);
    }
  } else console.log(token && chat ? 'Telegram: DISABLED IN NOTIFICATION PREFERENCES' : 'Telegram: NOT CONFIGURED');
}
