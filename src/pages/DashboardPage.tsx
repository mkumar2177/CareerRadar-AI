import { useEffect, useState } from 'react';
import { ArrowUpRight, Bookmark, BriefcaseBusiness, CalendarClock, Compass, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getSupabase } from '../lib/supabase';

type Summary = { opportunities: number; saved: number; applications: number; deadlines: number };

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = getSupabase();
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        if (active) { setError('Your session expired. Sign in again.'); setLoading(false); }
        return;
      }
      const [opportunities, saved, applications, deadlines] = await Promise.all([
        supabase.from('opportunities').select('id', { count: 'exact', head: true }),
        supabase.from('saved_opportunities').select('opportunity_id', { count: 'exact', head: true }).eq('user_id', auth.user.id),
        supabase.from('applications').select('id', { count: 'exact', head: true }).eq('user_id', auth.user.id),
        supabase.from('applications').select('id', { count: 'exact', head: true }).eq('user_id', auth.user.id).not('deadline', 'is', null).gte('deadline', new Date().toISOString().slice(0, 10)),
      ]);
      const failed = [opportunities, saved, applications, deadlines].find(result => result.error);
      if (active) {
        if (failed?.error) setError(failed.error.message);
        else setSummary({
          opportunities: opportunities.count ?? 0,
          saved: saved.count ?? 0,
          applications: applications.count ?? 0,
          deadlines: deadlines.count ?? 0,
        });
        setLoading(false);
      }
    }
    load().catch(reason => {
      if (active) { setError(reason instanceof Error ? reason.message : 'Could not load dashboard.'); setLoading(false); }
    });
    return () => { active = false; };
  }, []);

  const stats = [
    { label: 'Opportunities', value: summary?.opportunities, icon: Compass, tone: 'tone-blue' },
    { label: 'Saved', value: summary?.saved, icon: Bookmark, tone: 'tone-purple' },
    { label: 'Applications', value: summary?.applications, icon: BriefcaseBusiness, tone: 'tone-green' },
    { label: 'Upcoming deadlines', value: summary?.deadlines, icon: CalendarClock, tone: 'tone-orange' },
  ];

  return (
    <div className="page-stack">
      <div className="welcome-banner">
        <div>
          <p className="eyebrow eyebrow-light">CAREERRADAR AI · PERSONAL WORKSPACE</p>
          <h1>Good opportunities, clearly in view.</h1>
          <p>Discover roles, understand eligibility, and keep applications moving.</p>
          <Link className="button button-white" to="/discover">Explore opportunities <ArrowUpRight size={17} /></Link>
        </div>
        <div className="banner-orbit"><Sparkles size={42} /></div>
      </div>

      <section>
        <div className="section-heading"><div><p className="eyebrow">YOUR OVERVIEW</p><h2>At a glance</h2></div></div>
        {error && <div className="notice notice-error">{error}</div>}
        <div className="stats-grid">
          {stats.map(({ label, value, icon: Icon, tone }) => (
            <article className="stat-card" key={label}>
              <span className={`stat-icon ${tone}`}><Icon size={20} /></span>
              <span className="stat-value">{loading ? '—' : value}</span>
              <span className="stat-label">{label}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="quick-grid">
        <Link className="quick-card" to="/recommended"><span className="quick-icon"><Sparkles size={20} /></span><span><strong>Recommended for you</strong><small>See roles that match your profile</small></span><ArrowUpRight size={17} /></Link>
        <Link className="quick-card" to="/applications"><span className="quick-icon quick-icon-green"><BriefcaseBusiness size={20} /></span><span><strong>Application tracker</strong><small>Keep your next steps organized</small></span><ArrowUpRight size={17} /></Link>
      </section>
      <p className="muted small">Eligibility evidence is shown separately from match score. Always verify requirements on the employer's official posting.</p>
    </div>
  );
}
