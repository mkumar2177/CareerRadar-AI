import { useEffect, useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Search, BriefcaseBusiness } from 'lucide-react';
import { getSupabase } from '../lib/supabase';

type Opportunity = {
  id: string; company: string; title: string; location: string | null; url: string;
  description: string | null; status: string; score: number; reasons: string[] | null;
  matched: string[] | null; deadline: string | null; job_type: string | null;
  work_mode: string | null; stipend: string | null; salary: string | null;
  score_explanations: Record<string, string> | null;
};

type Props = {
  title: string;
  category?: 'internship' | 'job' | 'government' | 'research';
  recommended?: boolean;
  savedOnly?: boolean;
};

const isInCategory = (job: Opportunity, category?: Props['category']) => {
  if (!category) return true;
  const details = `${job.job_type ?? ''} ${job.title} ${job.company} ${job.description ?? ''}`.toLowerCase();
  if (category === 'internship') return /\bintern(ship)?\b/.test(details);
  if (category === 'job') return !/\bintern(ship)?\b/.test(details);
  if (category === 'government') return /government|public sector|isro|drdo|barc|nic|nielit|csir|cdac/i.test(details);
  return /research|laboratory|lab intern|scientist/i.test(details);
};

export default function OpportunitiesPage({ title, category, recommended = false, savedOnly = false }: Props) {
  const [jobs, setJobs] = useState<Opportunity[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = getSupabase();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error('You are signed out. Sign in again.');

      const savedResult = await supabase.from('saved_opportunities')
        .select('opportunity_id')
        .eq('user_id', auth.user.id);
      if (savedResult.error) throw savedResult.error;
      const savedKeys = new Set((savedResult.data ?? []).map(row => row.opportunity_id));
      const jobResult = savedOnly
        ? savedKeys.size
          ? await supabase.from('opportunities').select('*').in('id', [...savedKeys])
          : null
        : await supabase.from('opportunities').select('*').order('score', { ascending: false }).limit(500);
      if (jobResult?.error) throw jobResult.error;
      if (active) {
        setJobs(jobResult?.data ?? []);
        setSavedIds(savedKeys);
        setLoading(false);
      }
    }
    load().catch(reason => {
      if (active) { setError(reason instanceof Error ? reason.message : 'Could not load opportunities.'); setLoading(false); }
    });
    return () => { active = false; };
  }, [savedOnly]);

  const visibleJobs = useMemo(() => jobs.filter(job => {
    const text = `${job.company} ${job.title} ${job.location ?? ''}`.toLowerCase();
    return (!query || text.includes(query.toLowerCase()))
      && (!status || job.status === status)
      && isInCategory(job, category)
      && (!recommended || job.score >= 40);
  }), [jobs, query, status, category, recommended]);

  async function toggleSaved(job: Opportunity) {
    const supabase = getSupabase();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return setError('Your session expired. Sign in again.');
    setBusyId(job.id);
    setError('');
    const isSaved = savedIds.has(job.id);
    const result = isSaved
      ? await supabase.from('saved_opportunities').delete().eq('user_id', auth.user.id).eq('opportunity_id', job.id)
      : await supabase.from('saved_opportunities').upsert({ user_id: auth.user.id, opportunity_id: job.id }, { onConflict: 'user_id,opportunity_id' });
    if (result.error) setError(result.error.message);
    else setSavedIds(previous => {
      const next = new Set(previous);
      if (isSaved) next.delete(job.id); else next.add(job.id);
      return next;
    });
    setBusyId('');
  }

  async function addApplication(job: Opportunity) {
    const supabase = getSupabase();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return setError('Your session expired. Sign in again.');
    setBusyId(job.id);
    const { error: insertError } = await supabase.from('applications').insert({
      user_id: auth.user.id, opportunity_id: job.id, company: job.company, role: job.title,
      status: 'Saved', deadline: job.deadline, application_url: job.url,
    });
    if (insertError) setError(insertError.message);
    else setError('');
    setBusyId('');
  }

  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="eyebrow">OPPORTUNITY DISCOVERY</p><h1>{title}</h1><p className="muted">Review the official posting and confirm eligibility before applying.</p></div></div>
      <div className="toolbar">
        <label className="search-field"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search role, company, location…" /></label>
        <select value={status} onChange={event => setStatus(event.target.value)} aria-label="Filter by eligibility">
          <option value="">All eligibility</option>
          <option>Eligible</option><option>Potentially Eligible</option><option>Needs Verification</option><option>Not Eligible</option>
        </select>
      </div>
      {error && <div className="notice notice-error">{error}</div>}
      {loading ? <div className="empty-card">Loading opportunities…</div> : visibleJobs.length === 0
        ? <div className="empty-card"><span className="empty-icon"><BriefcaseBusiness size={24} /></span><h2>No matching opportunities</h2><p>{jobs.length === 0 ? 'A scan has not stored opportunities yet. Run npm run scan after configuring the source and Supabase.' : 'Try a different search or eligibility filter.'}</p></div>
        : <div className="opportunity-list">{visibleJobs.map(job => (
          <article className="opportunity-card" key={job.id}>
            <div className="opportunity-main">
              <div className="opportunity-heading">
                <div><p className="company-name">{job.company}</p><h2>{job.title}</h2><p className="muted">{job.location || 'Location not listed'}{job.work_mode ? ` · ${job.work_mode}` : ''}</p></div>
                <div className="score-pill"><strong>{job.score}</strong><small>match</small></div>
              </div>
              <div className="badge-row"><span className={`status-badge status-${job.status.toLowerCase().replaceAll(' ', '-')}`}>{job.status}</span>{job.job_type && <span className="soft-badge">{job.job_type}</span>}{job.deadline && <span className="soft-badge">Deadline {job.deadline}</span>}</div>
              {job.reasons?.length ? <p className="reason-text">{job.reasons.join(' · ')}</p> : null}
              {job.score_explanations && <details className="score-details"><summary>How this score was calculated</summary><ul>{Object.entries(job.score_explanations).map(([part, explanation]) => <li key={part}><strong>{part}</strong> — {explanation}</li>)}</ul></details>}
              {job.matched?.length ? <div className="skill-tags">{job.matched.slice(0, 6).map(skill => <span key={skill}>{skill}</span>)}</div> : null}
              <div className="card-actions">
                <a className="button button-primary button-small" href={job.url} target="_blank" rel="noreferrer">Official posting <ExternalLink size={15} /></a>
                <button className={`button button-small ${savedIds.has(job.id) ? 'button-secondary' : 'button-ghost'}`} disabled={busyId === job.id} onClick={() => toggleSaved(job)}><Bookmark size={15} />{savedIds.has(job.id) ? 'Saved' : 'Save'}</button>
                <button className="button button-ghost button-small" disabled={busyId === job.id} onClick={() => addApplication(job)}>Add to tracker</button>
              </div>
            </div>
          </article>
        ))}</div>}
    </div>
  );
}
