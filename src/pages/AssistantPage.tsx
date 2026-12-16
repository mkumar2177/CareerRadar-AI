import { Sparkles } from 'lucide-react';

export default function AssistantPage() {
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="eyebrow">CAREER INTELLIGENCE</p><h1>AI career assistant</h1><p className="muted">Job analysis, skill gaps, preparation, and application support.</p></div></div>
      <section className="assistant-locked">
        <span className="stat-icon tone-purple"><Sparkles size={22} /></span>
        <h2>AI provider not configured</h2>
        <p>AI features are intentionally unavailable until a server-side provider and protected Edge Function are configured. No API key is requested or stored in this browser.</p>
        <ul><li>Summarize job descriptions</li><li>Explain eligibility and missing skills</li><li>Generate preparation topics and interview questions</li></ul>
      </section>
    </div>
  );
}
