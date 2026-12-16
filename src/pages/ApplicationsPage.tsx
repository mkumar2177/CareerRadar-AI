import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, ExternalLink, Trash2 } from 'lucide-react';
import { getSupabase } from '../lib/supabase';

const statuses = ['Discovered', 'Saved', 'Shortlisted', 'Resume Prepared', 'Applied', 'Online Assessment', 'Interview', 'Selected', 'Rejected', 'Withdrawn'];
type Application = {
  id: string; company: string; role: string; status: string; application_date: string | null;
  deadline: string | null; application_url: string | null; notes: string | null;
  interview_date: string | null; resume_version: string | null; follow_up_at: string | null;
};

export default function ApplicationsPage() {
  const [items, setItems] = useState<Application[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [url, setUrl] = useState('');
  const [applicationDate, setApplicationDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!auth.user) throw new Error('You are signed out. Sign in again.');
    const { data, error: queryError } = await supabase.from('applications').select('*').eq('user_id', auth.user.id).order('updated_at', { ascending: false });
    if (queryError) throw queryError;
    setItems(data ?? []);
  }, []);

  useEffect(() => {
    load().catch(reason => setError(reason instanceof Error ? reason.message : 'Could not load applications.')).finally(() => setLoading(false));
  }, [load]);

  async function add(event: FormEvent) {
    event.preventDefault();
    const supabase = getSupabase();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return setError('Your session expired. Sign in again.');
    const { error: insertError } = await supabase.from('applications').insert({
      user_id: auth.user.id, company, role, application_url: url || null, status: 'Discovered',
      application_date: applicationDate || null, deadline: deadline || null,
    });
    if (insertError) return setError(insertError.message);
    setCompany(''); setRole(''); setUrl(''); setApplicationDate(''); setDeadline(''); setShowForm(false); setError('');
    await load();
  }

  async function update(id: string, values: Partial<Application>) {
    const supabase = getSupabase();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return setError('Your session expired. Sign in again.');
    const { error: updateError } = await supabase.from('applications').update({ ...values, updated_at: new Date().toISOString() }).eq('id', id).eq('user_id', auth.user.id);
    if (updateError) setError(updateError.message);
    else await load();
  }

  async function remove(id: string) {
    if (!window.confirm('Remove this application from your tracker?')) return;
    const supabase = getSupabase();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return setError('Your session expired. Sign in again.');
    const { error: deleteError } = await supabase.from('applications').delete().eq('id', id).eq('user_id', auth.user.id);
    if (deleteError) setError(deleteError.message);
    else setItems(previous => previous.filter(item => item.id !== id));
  }

  const applied = items.filter(item => ['Applied', 'Online Assessment', 'Interview', 'Selected', 'Rejected'].includes(item.status)).length;
  const interviews = items.filter(item => item.status === 'Interview' || item.interview_date).length;
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="eyebrow">APPLICATION TRACKER</p><h1>Your pipeline</h1><p className="muted">Track progress and keep follow-ups visible.</p></div><button className="button button-primary" onClick={() => setShowForm(value => !value)}><Plus size={17} /> Add application</button></div>
      <div className="stats-grid stats-grid-three"><article className="stat-card"><span className="stat-value">{items.length}</span><span className="stat-label">Tracked opportunities</span></article><article className="stat-card"><span className="stat-value">{applied}</span><span className="stat-label">Applications submitted</span></article><article className="stat-card"><span className="stat-value">{interviews}</span><span className="stat-label">Interview stages</span></article></div>
      {error && <div className="notice notice-error">{error}</div>}
      {showForm && <form className="inline-form" onSubmit={add}><label>Company<input required value={company} onChange={event => setCompany(event.target.value)} /></label><label>Role<input required value={role} onChange={event => setRole(event.target.value)} /></label><label>Application link<input type="url" value={url} onChange={event => setUrl(event.target.value)} /></label><label>Applied<input type="date" value={applicationDate} onChange={event => setApplicationDate(event.target.value)} /></label><label>Deadline<input type="date" value={deadline} onChange={event => setDeadline(event.target.value)} /></label><button className="button button-primary">Create tracker item</button></form>}
      {loading ? <div className="empty-card">Loading your tracker…</div> : items.length === 0 ? <div className="empty-card"><h2>Your tracker is ready</h2><p>Save an opportunity or add an application to start tracking progress.</p></div> : (
        <div className="table-card"><div className="table-scroll"><table><thead><tr><th>Company / role</th><th>Status</th><th>Applied</th><th>Deadline</th><th>Interview</th><th>Follow-up</th><th></th></tr></thead><tbody>
          {items.map(item => <tr key={item.id}><td><strong>{item.company}</strong><small>{item.role}</small>{item.application_url && <a className="inline-link" href={item.application_url} target="_blank" rel="noreferrer">Open posting <ExternalLink size={13} /></a>}<details className="tracker-notes"><summary>Notes, resume & link</summary><textarea aria-label={`Notes for ${item.role}`} defaultValue={item.notes ?? ''} rows={2} onBlur={event => { if (event.target.value !== (item.notes ?? '')) update(item.id, { notes: event.target.value || null }); }} /><input aria-label={`Resume version for ${item.role}`} placeholder="Resume version" defaultValue={item.resume_version ?? ''} onBlur={event => { if (event.target.value !== (item.resume_version ?? '')) update(item.id, { resume_version: event.target.value || null }); }} /><input aria-label={`Application link for ${item.role}`} type="url" placeholder="Application link" defaultValue={item.application_url ?? ''} onBlur={event => { if (event.target.value !== (item.application_url ?? '')) update(item.id, { application_url: event.target.value || null }); }} /></details></td>
            <td><select aria-label={`Status for ${item.role}`} value={item.status} onChange={event => update(item.id, { status: event.target.value })}>{statuses.map(value => <option key={value}>{value}</option>)}</select></td>
            <td><input aria-label={`Application date for ${item.role}`} type="date" defaultValue={item.application_date ?? ''} onBlur={event => { if (event.target.value !== (item.application_date ?? '')) update(item.id, { application_date: event.target.value || null }); }} /></td>
            <td><input aria-label={`Deadline for ${item.role}`} type="date" defaultValue={item.deadline ?? ''} onBlur={event => { if (event.target.value !== (item.deadline ?? '')) update(item.id, { deadline: event.target.value || null }); }} /></td>
            <td><input aria-label={`Interview date for ${item.role}`} type="datetime-local" defaultValue={item.interview_date?.slice(0, 16) ?? ''} onBlur={event => { const next = event.target.value ? new Date(event.target.value).toISOString() : null; if (next !== item.interview_date) update(item.id, { interview_date: next }); }} /></td>
            <td><input aria-label={`Follow-up date for ${item.role}`} type="datetime-local" defaultValue={item.follow_up_at?.slice(0, 16) ?? ''} onBlur={event => { const next = event.target.value ? new Date(event.target.value).toISOString() : null; if (next !== item.follow_up_at) update(item.id, { follow_up_at: next }); }} /></td>
            <td><button className="icon-button danger-icon" aria-label={`Delete ${item.role}`} onClick={() => remove(item.id)}><Trash2 size={16} /></button></td></tr>)}
        </tbody></table></div></div>
      )}
    </div>
  );
}
