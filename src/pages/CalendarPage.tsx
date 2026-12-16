import { useEffect, useState } from 'react';
import { CalendarClock, ExternalLink } from 'lucide-react';
import { getSupabase } from '../lib/supabase';

type DeadlineRow = { id: string; company: string; role: string; deadline: string; application_url: string | null; status: string };

export default function CalendarPage() {
  const [rows, setRows] = useState<DeadlineRow[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = getSupabase();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error('You are signed out. Sign in again.');
      const { data, error: queryError } = await supabase.from('applications').select('id,company,role,deadline,application_url,status')
        .eq('user_id', auth.user.id).not('deadline', 'is', null).order('deadline');
      if (queryError) throw queryError;
      if (active) { setRows(data ?? []); setLoading(false); }
    }
    load().catch(reason => {
      if (active) { setError(reason instanceof Error ? reason.message : 'Could not load deadlines.'); setLoading(false); }
    });
    return () => { active = false; };
  }, []);

  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="eyebrow">STAY ON TRACK</p><h1>Deadline calendar</h1><p className="muted">Upcoming deadlines from opportunities you track.</p></div></div>
      {error && <div className="notice notice-error">{error}</div>}
      {loading ? <div className="empty-card">Loading deadlines…</div> : rows.length === 0 ? <div className="empty-card"><CalendarClock size={25} /><h2>No tracked deadlines yet</h2><p>Add an opportunity to your application tracker to see its deadline here.</p></div> : (
        <div className="deadline-list">{rows.map(row => <article className="deadline-item" key={row.id}><div className="deadline-date">{new Date(`${row.deadline}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div><div className="deadline-info"><strong>{row.role}</strong><span>{row.company} · {row.status}</span></div>{row.application_url && <a className="icon-button" href={row.application_url} target="_blank" rel="noreferrer" aria-label="Open opportunity"><ExternalLink size={17} /></a>}</article>)}</div>
      )}
    </div>
  );
}
