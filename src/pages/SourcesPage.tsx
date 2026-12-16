import { useEffect, useState } from 'react';
import { Activity, RefreshCw } from 'lucide-react';
import { getSupabase } from '../lib/supabase';

type Source = {
  id: string; source_name: string; adapter_type: string; enabled: boolean; status: string;
  last_successful_scan: string | null; last_error: string | null; jobs_found: number;
};

export default function SourcesPage({ title }: { title: string }) {
  const [sources, setSources] = useState<Source[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = getSupabase();
      const { data, error: queryError } = await supabase.from('source_registry').select('*').order('source_name');
      if (queryError) throw queryError;
      if (active) { setSources(data ?? []); setLoading(false); }
    }
    load().catch(reason => {
      if (active) { setError(reason instanceof Error ? reason.message : 'Could not load source health.'); setLoading(false); }
    });
    return () => { active = false; };
  }, []);

  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="eyebrow">DISCOVERY INFRASTRUCTURE</p><h1>{title}</h1><p className="muted">Source status is reported by the scanning service.</p></div><button className="button button-ghost" onClick={() => window.location.reload()}><RefreshCw size={16} /> Refresh</button></div>
      {error && <div className="notice notice-error">{error}</div>}
      {loading ? <div className="empty-card">Loading source registry…</div> : sources.length === 0 ? <div className="empty-card"><Activity size={25} /><h2>Source registry is empty</h2><p>The scan currently reports health in scan history; syncing registry status is still pending.</p></div> : <div className="table-card"><div className="table-scroll"><table><thead><tr><th>Source</th><th>Adapter</th><th>Status</th><th>Last success</th><th>Jobs found</th><th>Last error</th></tr></thead><tbody>
        {sources.map(source => <tr key={source.id}><td><strong>{source.source_name}</strong></td><td>{source.adapter_type}</td><td><span className={`status-badge status-${source.status.replaceAll('_', '-')}`}>{source.enabled ? source.status : 'not configured'}</span></td><td>{source.last_successful_scan ? new Date(source.last_successful_scan).toLocaleString() : '—'}</td><td>{source.jobs_found}</td><td className="error-cell">{source.last_error ?? '—'}</td></tr>)}
      </tbody></table></div></div>}
    </div>
  );
}
