import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Radar } from 'lucide-react';
import { getSupabase, supabaseConfigured } from '../lib/supabase';

export default function AuthPage({ reset = false }: { reset?: boolean }) {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(reset ? 'login' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const supabase = getSupabase();
      if (reset) {
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        setMessage('Password updated. You can now sign in.');
        navigate('/login');
      } else if (mode === 'signup') {
        const { error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) throw signUpError;
        setMessage('Signup started. Follow the confirmation email to activate your owner account.');
      } else if (mode === 'forgot') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        setMessage('If the address belongs to your account, a recovery link has been sent.');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        navigate('/dashboard');
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Authentication request failed.');
    } finally {
      setBusy(false);
    }
  }

  const heading = reset ? 'Choose a new password' : mode === 'signup' ? 'Create your owner account' : mode === 'forgot' ? 'Reset your password' : 'Welcome back';
  if (!supabaseConfigured) {
    return (
      <main className="config-screen">
        <section className="auth-card">
          <div className="brand-mark">CR</div>
          <h1>Connect Supabase</h1>
          <p>
            This local app does not have Supabase connection settings yet. In your Supabase
            project, open <strong>Project Settings → API Keys</strong> and copy the Project URL
            and publishable key.
          </p>
          <p>
            Add these to <code>.env</code> in the <code>careerradar</code> folder, then restart
            <code> npm run dev</code>:
          </p>
          <pre className="config-keys"><code>VITE_SUPABASE_URL=https://your-project.supabase.co{'\n'}VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key</code></pre>
          <p className="config-warning">
            Use only the publishable key here. Never put a secret or service-role key in the
            frontend.
          </p>
          <a className="config-link" href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">
            Open Supabase Dashboard
          </a>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><Radar size={22} /></span><span>CareerRadar<span>AI</span></span></div>
        <p className="eyebrow">YOUR CAREER, IN FOCUS</p>
        <h1>{heading}</h1>
        <p className="muted">{reset ? 'Your account recovery is verified by Supabase.' : 'A private workspace for opportunities that fit your goals.'}</p>
        <form className="form-stack" onSubmit={submit}>
          {!reset && <>
            <label>Email address<input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /></label>
            {mode !== 'forgot' && <label>Password<input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required value={password} onChange={event => setPassword(event.target.value)} /></label>}
          </>}
          {reset && <label>New password<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={event => setPassword(event.target.value)} /></label>}
          {error && <div className="notice notice-error" role="alert">{error}</div>}
          {message && <div className="notice notice-success" role="status">{message}</div>}
          <button className="button button-primary button-wide" disabled={busy}>
            {busy ? 'Please wait…' : reset ? 'Update password' : mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Send recovery link' : 'Sign in'}
            {!busy && <ArrowRight size={17} />}
          </button>
        </form>
        {!reset && <div className="auth-links">
          {mode === 'login' && <><button className="text-button" onClick={() => setMode('forgot')}>Forgot password?</button><p>First time here? <button className="text-button" onClick={() => setMode('signup')}>Create the owner account</button></p></>}
          {mode === 'signup' && <p>Already set up? <button className="text-button" onClick={() => setMode('login')}>Sign in</button></p>}
          {mode === 'forgot' && <p><button className="text-button" onClick={() => setMode('login')}>Back to sign in</button></p>}
        </div>}
        {reset && <p className="auth-links"><Link to="/login">Back to sign in</Link></p>}
        <p className="auth-footnote">Private single-account installation · Supabase Auth</p>
      </section>
    </main>
  );
}
