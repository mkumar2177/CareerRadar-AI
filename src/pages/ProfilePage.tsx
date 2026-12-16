import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { getSupabase } from '../lib/supabase';

type Profile = {
  full_name: string; degree: string | null; institution: string | null; university: string | null;
  graduation_year: number | null; current_semester: number | null; expected_graduation: string | null;
  cgpa: number | null; backlog_count: number | null; preferred_stipend: number | null; work_modes: string[];
};

const emptyProfile: Profile = {
  full_name: '', degree: '', institution: '', university: '', graduation_year: 2028,
  current_semester: 5, expected_graduation: '', cgpa: null, backlog_count: null,
  preferred_stipend: null, work_modes: [],
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [skills, setSkills] = useState('');
  const [roles, setRoles] = useState('');
  const [locations, setLocations] = useState('');
  const [companies, setCompanies] = useState('');
  const [email, setEmail] = useState('');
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
      const [profileResult, skillsResult, preferencesResult] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', auth.user.id).single(),
        supabase.from('user_skills').select('skill').eq('user_id', auth.user.id),
        supabase.from('user_preferences').select('preference_key, preference_value').eq('user_id', auth.user.id).in('preference_key', ['target_roles', 'preferred_locations', 'preferred_companies']),
      ]);
      const firstError = [profileResult, skillsResult, preferencesResult].find(result => result.error);
      if (firstError?.error) throw firstError.error;
      if (!active) return;
      setEmail(auth.user.email ?? '');
      setProfile(profileResult.data);
      setSkills((skillsResult.data ?? []).map(row => row.skill).join(', '));
      const preferences = new Map((preferencesResult.data ?? []).map(row => [row.preference_key, row.preference_value]));
      setRoles(Array.isArray(preferences.get('target_roles')) ? preferences.get('target_roles').join(', ') : '');
      setLocations(Array.isArray(preferences.get('preferred_locations')) ? preferences.get('preferred_locations').join(', ') : '');
      setCompanies(Array.isArray(preferences.get('preferred_companies')) ? preferences.get('preferred_companies').join(', ') : '');
      setLoading(false);
    }
    load().catch(reason => {
      if (active) { setError(reason instanceof Error ? reason.message : 'Could not load profile.'); setLoading(false); }
    });
    return () => { active = false; };
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true); setError(''); setMessage('');
    const supabase = getSupabase();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { setError('Your session expired. Sign in again.'); setSaving(false); return; }
    const userId = auth.user.id;
    const profileResult = await supabase.from('profiles').update({
      ...profile,
      graduation_year: profile.graduation_year ? Number(profile.graduation_year) : null,
      current_semester: profile.current_semester ? Number(profile.current_semester) : null,
      cgpa: profile.cgpa === null ? null : Number(profile.cgpa),
      backlog_count: profile.backlog_count === null ? null : Number(profile.backlog_count),
      preferred_stipend: profile.preferred_stipend === null ? null : Number(profile.preferred_stipend),
      updated_at: new Date().toISOString(),
    }).eq('id', auth.user.id);
    if (profileResult.error) { setError(profileResult.error.message); setSaving(false); return; }

    const skillList = [...new Set(skills.split(',').map(value => value.trim()).filter(Boolean))];
    const skillUpsert = skillList.length
      ? await supabase.from('user_skills').upsert(skillList.map(skill => ({ user_id: userId, skill })), { onConflict: 'user_id,skill' })
      : { error: null };
    if (skillUpsert.error) { setError(skillUpsert.error.message); setSaving(false); return; }
    const existingSkills = await supabase.from('user_skills').select('skill').eq('user_id', userId);
    if (existingSkills.error) { setError(existingSkills.error.message); setSaving(false); return; }
    const obsoleteSkills = (existingSkills.data ?? []).map(row => row.skill).filter(skill => !skillList.includes(skill));
    const skillDelete = obsoleteSkills.length
      ? await supabase.from('user_skills').delete().eq('user_id', userId).in('skill', obsoleteSkills)
      : { error: null };
    if (skillDelete.error) { setError(skillDelete.error.message); setSaving(false); return; }

    const preferences = [
      { user_id: userId, preference_key: 'target_roles', preference_value: roles.split(',').map(value => value.trim()).filter(Boolean) },
      { user_id: userId, preference_key: 'preferred_locations', preference_value: locations.split(',').map(value => value.trim()).filter(Boolean) },
      { user_id: userId, preference_key: 'preferred_companies', preference_value: companies.split(',').map(value => value.trim()).filter(Boolean) },
    ];
    const preferencesResult = await supabase.from('user_preferences').upsert(preferences, { onConflict: 'user_id,preference_key' });
    if (preferencesResult.error) setError(preferencesResult.error.message);
    else setMessage('Profile and career preferences saved.');
    setSaving(false);
  }

  function change<K extends keyof Profile>(field: K, value: Profile[K]) {
    setProfile(current => ({ ...current, [field]: value }));
  }

  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="eyebrow">PERSONALIZATION</p><h1>My profile</h1><p className="muted">Update eligibility inputs and the roles you want to monitor.</p></div></div>
      {error && <div className="notice notice-error">{error}</div>}
      {message && <div className="notice notice-success">{message}</div>}
      {loading ? <div className="empty-card">Loading profile…</div> : <form className="profile-form" onSubmit={save}>
        <section className="panel"><div className="panel-heading"><h2>Education & eligibility</h2><p>Unknown CGPA and backlog values stay unset until you enter them.</p></div><div className="form-grid">
          <label>Full name<input value={profile.full_name} onChange={event => change('full_name', event.target.value)} required /></label>
          <label>Account email<input value={email} readOnly /></label>
          <label>Degree<input value={profile.degree ?? ''} onChange={event => change('degree', event.target.value)} /></label>
          <label>Institution<input value={profile.institution ?? ''} onChange={event => change('institution', event.target.value)} /></label>
          <label>University<input value={profile.university ?? ''} onChange={event => change('university', event.target.value)} /></label>
          <label>Graduation year<input type="number" min="2000" max="2100" value={profile.graduation_year ?? ''} onChange={event => change('graduation_year', event.target.value ? Number(event.target.value) : null)} /></label>
          <label>Current semester<input type="number" min="1" max="12" value={profile.current_semester ?? ''} onChange={event => change('current_semester', event.target.value ? Number(event.target.value) : null)} /></label>
          <label>Expected graduation<input value={profile.expected_graduation ?? ''} onChange={event => change('expected_graduation', event.target.value)} placeholder="Month/year or estimate" /></label>
          <label>CGPA (out of 10)<input type="number" min="0" max="10" step="0.01" value={profile.cgpa ?? ''} onChange={event => change('cgpa', event.target.value ? Number(event.target.value) : null)} /></label>
          <label>Active backlogs<input type="number" min="0" value={profile.backlog_count ?? ''} onChange={event => change('backlog_count', event.target.value ? Number(event.target.value) : null)} /></label>
          <label>Preferred minimum stipend (INR/month)<input type="number" min="0" value={profile.preferred_stipend ?? ''} onChange={event => change('preferred_stipend', event.target.value ? Number(event.target.value) : null)} /></label>
          <label>Preferred work modes<input value={profile.work_modes.join(', ')} onChange={event => change('work_modes', event.target.value.split(',').map(value => value.trim()).filter(Boolean))} placeholder="Remote, hybrid, on-site" /></label>
        </div></section>
        <section className="panel"><div className="panel-heading"><h2>Career preferences</h2><p>Use comma-separated values. Changes are saved to your private Supabase profile.</p></div><div className="form-grid">
          <label className="span-two">Technical skills<textarea rows={3} value={skills} onChange={event => setSkills(event.target.value)} /></label>
          <label className="span-two">Target roles<textarea rows={3} value={roles} onChange={event => setRoles(event.target.value)} /></label>
          <label className="span-two">Preferred locations<textarea rows={2} value={locations} onChange={event => setLocations(event.target.value)} /></label>
          <label className="span-two">Preferred companies<textarea rows={2} value={companies} onChange={event => setCompanies(event.target.value)} /></label>
        </div></section>
        <button className="button button-primary" disabled={saving}><Save size={17} />{saving ? 'Saving…' : 'Save profile'}</button>
      </form>}
    </div>
  );
}
