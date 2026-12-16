import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { getSupabase } from '../lib/supabase';

type Preferences = {
  telegram_enabled: boolean; email_enabled: boolean; push_enabled: boolean;
  quiet_hours_start: string | null; quiet_hours_end: string | null; timezone: string;
};

export default function SettingsPage() {
  const [preferences, setPreferences] = useState<Preferences>({
    telegram_enabled: false, email_enabled: false, push_enabled: false,
    quiet_hours_start: null, quiet_hours_end: null, timezone: 'Asia/Kolkata',
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = getSupabase();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error('You are signed out. Sign in again.');
      const { data, error: queryError } = await supabase.from('notification_preferences').select('*').eq('user_id', auth.user.id).single();
      if (queryError) throw queryError;
      if (active) { setPreferences(data); setLoading(false); }
    }
    load().catch(reason => {
      if (active) { setError(reason instanceof Error ? reason.message : 'Could not load preferences.'); setLoading(false); }
    });
    return () => { active = false; };
  }, []);

  async function save() {
    setSaving(true); setError(''); setMessage('');
    const supabase = getSupabase();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { setError('Your session expired. Sign in again.'); setSaving(false); return; }
    const { error: saveError } = await supabase.from('notification_preferences').upsert({
      ...preferences, user_id: auth.user.id, updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });
    if (saveError) setError(saveError.message);
    else setMessage('Notification preferences saved.');
    setSaving(false);
  }

  function toggle(field: 'telegram_enabled' | 'email_enabled' | 'push_enabled') {
    setPreferences(current => ({ ...current, [field]: !current[field] }));
  }

  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="eyebrow">PREFERENCES</p><h1>Notifications</h1><p className="muted">Choose notification channels and quiet hours.</p></div></div>
      {error && <div className="notice notice-error">{error}</div>}{message && <div className="notice notice-success">{message}</div>}
      {loading ? <div className="empty-card">Loading preferences…</div> : <section className="panel settings-panel">
        <div className="toggle-row"><div><strong>Telegram</strong><small>New opportunities and reminders (delivery integration requires server configuration).</small></div><input type="checkbox" checked={preferences.telegram_enabled} onChange={() => toggle('telegram_enabled')} /></div>
        <div className="toggle-row"><div><strong>Email</strong><small>Email delivery is not configured in this installation.</small></div><input type="checkbox" disabled checked={preferences.email_enabled} aria-label="Email notifications unavailable" /></div>
        <div className="toggle-row"><div><strong>Browser push</strong><small>Push subscriptions are not implemented yet.</small></div><input type="checkbox" disabled checked={preferences.push_enabled} aria-label="Browser push unavailable" /></div>
        <div className="form-grid quiet-grid">
          <label>Quiet hours start<input type="time" value={preferences.quiet_hours_start ?? ''} onChange={event => setPreferences(current => ({ ...current, quiet_hours_start: event.target.value || null }))} /></label>
          <label>Quiet hours end<input type="time" value={preferences.quiet_hours_end ?? ''} onChange={event => setPreferences(current => ({ ...current, quiet_hours_end: event.target.value || null }))} /></label>
          <label>Timezone<input value={preferences.timezone} onChange={event => setPreferences(current => ({ ...current, timezone: event.target.value }))} /></label>
        </div>
        <button className="button button-primary" onClick={save} disabled={saving}><Save size={17} />{saving ? 'Saving…' : 'Save preferences'}</button>
      </section>}
    </div>
  );
}
