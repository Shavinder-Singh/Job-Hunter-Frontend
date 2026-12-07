import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, rupees, timeAgo } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useTitle } from '../hooks/useTitle.js';
import { useToast } from '../components/Toast.jsx';
import JobCard from '../components/JobCard.jsx';
import Logo from '../components/Logo.jsx';
import { JobSkeletons, ErrorState } from '../components/States.jsx';

export default function JobDetail() {
  const { id } = useParams();
  const { user, toggleSave } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const { data: job, error, retry } = useFetch(`/jobs/${id}`);
  const sim = useFetch(job ? `/jobs?category=${encodeURIComponent(job.category)}&limit=4` : null);
  const similar = (sim.data?.jobs || []).filter((x) => x._id !== id).slice(0, 3);
  const [applied, setApplied] = useState(false);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ phone: '', resumeLink: '', coverLetter: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useTitle(job ? `${job.title} at ${job.company}` : 'Job');

  useEffect(() => { setShow(false); setErr(''); setApplied(false); }, [id]);
  useEffect(() => {
    if (user?.role !== 'seeker') return;
    api(`/applications/check/${id}`).then((d) => setApplied(d.applied)).catch(() => {});
    setForm((f) => ({ ...f, phone: f.phone || user.phone || '', resumeLink: f.resumeLink || user.resumeLink || '' }));
  }, [id, user?.role]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const apply = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await api(`/applications/${id}`, { method: 'POST', body: form }); setApplied(true); setShow(false); toast('Application sent. Track it in your dashboard.'); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };
  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); toast('Link copied'); } catch { toast('Could not copy link', 'err'); }
  };
  const save = async () => {
    if (!user) return nav('/login');
    try { const was = user.saved?.includes(id); await toggleSave(id); toast(was ? 'Removed from saved jobs' : 'Job saved'); } catch (x) { toast(x.message, 'err'); }
  };

  if (error) return <div className="detail"><ErrorState message={error} onRetry={retry} /></div>;
  if (!job) return <div className="detail"><JobSkeletons n={3} /></div>;
  const saved = user?.saved?.includes(job._id);
  const skills = job.skills || [];
  const wa = `https://wa.me/?text=${encodeURIComponent(`${job.title} at ${job.company} (${job.location}) – ${rupees(job.salaryMin, job.salaryMax)}\n${window.location.href}`)}`;

  return (
    <div className="detail">
      <nav className="crumbs"><Link to="/">Home</Link> / <Link to="/jobs">Jobs</Link> / <span>{job.title}</span></nav>
      <div className="card detail-head">
        <Logo name={job.company} size={72} />
        <div style={{ flex: 1 }}>
          <h1>{job.title}</h1>
          <p className="muted"><Link to={`/companies/${encodeURIComponent(job.company)}`}>{job.company}</Link> · {job.location} · Posted {timeAgo(job.createdAt)}</p>
          <div className="tags"><span className="tag">{job.type}</span><span className="tag">{job.category}</span><span className="tag">{job.experience}</span></div>
        </div>
        <div className="job-side">
          <strong className="salary big-salary">{rupees(job.salaryMin, job.salaryMax)}</strong>
          {user?.role === 'seeker' && (applied ? <button className="btn btn-ghost" disabled>✓ Applied</button> : <button className="btn btn-primary" onClick={() => setShow(!show)}>Apply now</button>)}
          {!user && <Link to="/login" className="btn btn-primary">Log in to apply</Link>}
          {user?.role === 'employer' && <span className="muted small">Employers can’t apply</span>}
          <div className="actions">
            {(!user || user.role === 'seeker') && <button className="btn btn-ghost btn-sm" onClick={save}>{saved ? '♥ Saved' : '♡ Save'}</button>}
            <button className="btn btn-ghost btn-sm" onClick={share}>Copy link</button>
            <a className="btn btn-ghost btn-sm" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
        </div>
      </div>

      {show && (
        <form className="card form" onSubmit={apply}>
          <h3>Your application</h3>
          {err && <div className="alert">{err}</div>}
          <label>Phone number<input required value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" /></label>
          <label>Resume link (Google Drive, LinkedIn, etc.)<input value={form.resumeLink} onChange={set('resumeLink')} placeholder="https://…" /></label>
          <label>Why are you a good fit?<textarea rows="4" value={form.coverLetter} onChange={set('coverLetter')} /></label>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send application'}</button>
        </form>
      )}

      <div className="two-col detail-body">
        <div className="card">
          <h3>About the role</h3>
          <p className="pre">{job.description}</p>
          {skills.length > 0 && (<><h3 style={{ marginTop: 16 }}>Skills</h3><div className="tags">{skills.map((s) => <span className="tag tag-soft" key={s}>{s}</span>)}</div></>)}
        </div>
        <aside className="card facts">
          <h3>Job overview</h3>
          <p><span className="muted">Salary</span><b>{rupees(job.salaryMin, job.salaryMax)}</b></p>
          <p><span className="muted">Monthly (approx.)</span><b>{job.salaryMax ? `₹${Math.round((job.salaryMax * 100000) / 12).toLocaleString('en-IN')}` : '–'}</b></p>
          <p><span className="muted">Location</span><b>{job.location}</b></p>
          <p><span className="muted">Job type</span><b>{job.type}</b></p>
          <p><span className="muted">Experience</span><b>{job.experience}</b></p>
          <p><span className="muted">Category</span><b>{job.category}</b></p>
        </aside>
      </div>

      {similar.length > 0 && (<><h2>Similar jobs</h2><div className="list">{similar.map((j) => <JobCard key={j._id} job={j} />)}</div></>)}
    </div>
  );
}
