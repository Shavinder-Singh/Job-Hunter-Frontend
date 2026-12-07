import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, TYPES, CATEGORIES } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function PostJob() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ title: '', company: user.company || '', location: '', type: 'Full-time', category: 'Technology', salaryMin: '', salaryMax: '', experience: 'Fresher', skills: '', description: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id) api(`/jobs/${id}`).then((j) => setF({ ...j, skills: j.skills.join(', ') })).catch((e) => setErr(e.message));
  }, [id]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    if (Number(f.salaryMin) > Number(f.salaryMax)) { setErr('Minimum salary cannot be more than maximum salary'); setBusy(false); return; }
    try {
      const job = await api(id ? `/jobs/${id}` : '/jobs', { method: id ? 'PUT' : 'POST', body: f });
      nav(`/jobs/${job._id}`);
    } catch (x) { setErr(x.message); }
    setBusy(false);
  };

  return (
    <form className="card form wide" onSubmit={submit}>
      <h2>{id ? 'Edit job' : 'Post a new job'}</h2>
      {err && <div className="alert">{err}</div>}
      <div className="grid2">
        <label>Job title<input required value={f.title} onChange={set('title')} placeholder="e.g. React Developer" /></label>
        <label>Company<input required value={f.company} onChange={set('company')} /></label>
        <label>Location<input required value={f.location} onChange={set('location')} placeholder="e.g. Jalandhar or Remote" /></label>
        <label>Experience<input value={f.experience} onChange={set('experience')} placeholder="e.g. 1-3 years" /></label>
        <label>Job type<select value={f.type} onChange={set('type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Category<select value={f.category} onChange={set('category')}>{CATEGORIES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Minimum salary (₹ LPA)<input type="number" min="0" step="0.5" value={f.salaryMin} onChange={set('salaryMin')} placeholder="e.g. 4" /></label>
        <label>Maximum salary (₹ LPA)<input type="number" min="0" step="0.5" value={f.salaryMax} onChange={set('salaryMax')} placeholder="e.g. 8" /></label>
      </div>
      <label>Skills (comma separated)<input value={f.skills} onChange={set('skills')} placeholder="React, Node.js, MongoDB" /></label>
      <label>Job description<textarea required rows="8" value={f.description} onChange={set('description')} placeholder="Responsibilities, requirements and benefits" /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Publish job'}</button>
    </form>
  );
}
