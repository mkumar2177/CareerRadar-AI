import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getSupabase } from '../lib/supabase';

type Item = { status: string };

export default function AnalyticsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = getSupabase();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error('You are signed out. Sign in again.');
      const { data, error: queryError } = await supabase.from('applications').select('status').eq('user_id', auth.user.id);
      if (queryError) throw queryError;
      if (active) { setItems(data ?? []); setLoading(false); }
    }
    load().catch(reason => {
      if (active) { setError(reason instanceof Error ? reason.message : 'Could not load analytics.'); setLoading(false); }
    });
    return () => { active = false; };
  }, []);

  const data = ['Discovered', 'Saved', 'Shortlisted', 'Applied', 'Online Assessment', 'Interview', 'Selected', 'Rejected']
    .map(status => ({ status, count: items.filter(item => item.status === status).length }));
  const submitted = items.filter(item => ['Applied', 'Online Assessment', 'Interview', 'Selected', 'Rejected'].includes(item.status)).length;
  const selected = items.filter(item => item.status === 'Selected').length;
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="eyebrow">YOUR PROGRESS</p><h1>Analytics</h1><p className="muted">Application pipeline based on your tracked opportunities.</p></div></div>
      {error && <div className="notice notice-error">{error}</div>}
      <div className="stats-grid stats-grid-three"><article className="stat-card"><span className="stat-value">{loading ? '—' : items.length}</span><span className="stat-label">Tracked</span></article><article className="stat-card"><span className="stat-value">{loading ? '—' : submitted}</span><span className="stat-label">Submitted</span></article><article className="stat-card"><span className="stat-value">{loading || !submitted ? '—' : `${Math.round(selected / submitted * 100)}%`}</span><span className="stat-label">Selection rate</span></article></div>
      <section className="panel chart-panel"><div className="panel-heading"><h2>Application stages</h2></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 56 }}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="status" angle={-30} textAnchor="end" interval={0} tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 12 }} /><Tooltip /><Bar dataKey="count" fill="#4778f5" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
    </div>
  );
}
