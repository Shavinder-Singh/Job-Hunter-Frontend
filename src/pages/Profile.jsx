import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { useTitle } from '../hooks/useTitle.js';
import Logo from '../components/Logo.jsx';

export default function Profile() {
  const { user, refresh } = useAuth();
  const toast = useToast();
  useTitle('My profile');
  const [f, setF] = useState({ name: user.name, phone: user.phone || '', location: user.location || '', headline: user.headline || '', resumeLink: user.resumeLink || '', company: user.company || '', skills: (user.skills || []).join(', ') });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const filled = ['phone', 'location', 'headline', 'skills', ...(user.role === 'seeker' ? ['resumeLink'] : ['company'])].filter((k) => f[k]).length;
  const total = 5;
  const pct = Math.round((filled / total) * 100);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg({});
    try { await api('/users/profile', { method: 'PUT', body: f }); await refresh(); toast('Profile saved'); }
    catch (x) { setMsg({ type: 'err', text: x.message }); }
    setBusy(false);
  };

  return (
    <div className="detail">
      <div className="card detail-head">
        <Logo name={user.name} size={64} />
        <div style={{ flex: 1 }}>
          <h2>{user.name}</h2><p className="muted">{user.email} · {user.role === 'employer' ? 'Employer' : 'Job seeker'}</p>
          <div className="progress" title={`${pct}% complete`}><span style={{ width: `${pct}%` }} /></div>
          <p className="muted small">Profile {pct}% complete</p>
        </div>
      </div>
      <form className="card form" onSubmit={submit}>
        <h3>Edit profile</h3>
        {msg.text && <div className={`alert ${msg.type === 'ok' ? 'ok' : ''}`}>{msg.text}</div>}
        <div className="grid2">
          <label>Full name<input required value={f.name} onChange={set('name')} /></label>
          <label>Phone<input value={f.phone} onChange={set('phone')} placeholder="+91 98765 43210" /></label>
          <label>City<input value={f.location} onChange={set('location')} placeholder="e.g. Jalandhar" /></label>
          {user.role === 'employer'
            ? <label>Company<input value={f.company} onChange={set('company')} /></label>
            : <label>Resume link<input value={f.resumeLink} onChange={set('resumeLink')} placeholder="https://…" /></label>}
        </div>
        <label>Headline<input value={f.headline} onChange={set('headline')} placeholder={user.role === 'employer' ? 'e.g. HR Manager at TechNova' : 'e.g. Frontend developer with 2 years of experience'} /></label>
        <label>Skills (comma separated)<input value={f.skills} onChange={set('skills')} placeholder="React, Tally, SEO" /></label>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
      </form>
    </div>
  );
}
