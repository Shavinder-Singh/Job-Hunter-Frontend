import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, rupees, timeAgo } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorState, JobSkeletons } from '../components/States.jsx';
import { useTitle } from '../hooks/useTitle.js';

const STATUS = ['Applied', 'Shortlisted', 'Rejected', 'Hired'];

function Employer() {
  const [jobs, setJobs] = useState(null);
  const [open, setOpen] = useState(null);
  const [apps, setApps] = useState([]);
  const [err, setErr] = useState('');

  const load = () => api('/jobs/mine/list').then(setJobs).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const toggle = async (id) => {
    if (open === id) return setOpen(null);
    setOpen(id); setApps([]);
    try { setApps(await api(`/applications/job/${id}`)); } catch (e) { setErr(e.message); }
  };
  const remove = async (id) => {
    if (!confirm('Delete this job and all its applications?')) return;
    try { await api(`/jobs/${id}`, { method: 'DELETE' }); load(); } catch (e) { setErr(e.message); }
  };
  const setStatus = async (appId, status) => {
    try { const u = await api(`/applications/${appId}/status`, { method: 'PATCH', body: { status } }); setApps(apps.map((a) => (a._id === appId ? { ...a, status: u.status } : a))); }
    catch (e) { setErr(e.message); }
  };

  if (!jobs) return err ? <ErrorState message={err} onRetry={() => { setErr(''); load(); }} /> : <JobSkeletons n={3} />;
  return (
    <>
      <div className="stat-cards">
        <div className="card"><span className="muted">Active jobs</span><strong>{jobs.length}</strong></div>
        <div className="card"><span className="muted">Total applicants</span><strong>{jobs.reduce((a, j) => a + j.applicants, 0)}</strong></div>
        <div className="card"><span className="muted">Best salary offered</span><strong className="salary">{rupees(0, Math.max(0, ...jobs.map((j) => j.salaryMax)))}</strong></div>
      </div>
      <div className="row-between"><h2>Your job posts</h2><Link to="/post" className="btn btn-primary">+ Post a job</Link></div>
      {err && <div className="alert">{err}</div>}
      {!jobs.length && <div className="card empty"><h3>No jobs posted yet</h3><p className="muted">Post your first job and start receiving applications.</p></div>}
      <div className="list">
        {jobs.map((j) => (
          <div className="card" key={j._id}>
            <div className="row-between wrap">
              <div>
                <Link to={`/jobs/${j._id}`}><h3>{j.title}</h3></Link>
                <p className="muted small">{j.location} · {rupees(j.salaryMin, j.salaryMax)} · {timeAgo(j.createdAt)}</p>
              </div>
              <div className="actions">
                <button className="btn btn-ghost btn-sm" onClick={() => toggle(j._id)}>{j.applicants} applicant{j.applicants === 1 ? '' : 's'}</button>
                <Link className="btn btn-ghost btn-sm" to={`/edit/${j._id}`}>Edit</Link>
                <button className="btn btn-danger btn-sm" onClick={() => remove(j._id)}>Delete</button>
              </div>
            </div>
            {open === j._id && (
              <div className="applicants">
                {!apps.length && <p className="muted small">No applications yet.</p>}
                {apps.map((a) => (
                  <div className="applicant" key={a._id}>
                    <div>
                      <strong>{a.applicant?.name}</strong> <span className="muted small">{a.applicant?.email} · {a.phone}</span>
                      {a.resumeLink && <div><a href={a.resumeLink} target="_blank" rel="noreferrer">View resume</a></div>}
                      {a.coverLetter && <p className="muted small pre">{a.coverLetter}</p>}
                    </div>
                    <select value={a.status} onChange={(e) => setStatus(a._id, e.target.value)}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function Seeker() {
  const [apps, setApps] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/applications/mine').then(setApps).catch((e) => setErr(e.message)); }, []);
  if (!apps) return err ? <ErrorState message={err} onRetry={() => { setErr(''); api('/applications/mine').then(setApps).catch((e) => setErr(e.message)); }} /> : <JobSkeletons n={3} />;
  return (
    <>
      <div className="stat-cards">
        {['Applied', 'Shortlisted', 'Hired'].map((st) => <div className="card" key={st}><span className="muted">{st}</span><strong>{apps.filter((a) => a.status === st).length}</strong></div>)}
      </div>
      <h2>Your applications</h2>
      {!apps.length && <div className="card empty"><h3>You haven’t applied yet</h3><p className="muted">Find a job you like and apply in a minute.</p><Link to="/" className="btn btn-primary">Browse jobs</Link></div>}
      <div className="list">
        {apps.filter((a) => a.job).map((a) => (
          <Link to={`/jobs/${a.job._id}`} className="card row-between wrap" key={a._id}>
            <div><h3>{a.job.title}</h3><p className="muted small">{a.job.company} · {a.job.location} · Applied {timeAgo(a.createdAt)}</p></div>
            <span className={`status s-${a.status}`}>{a.status}</span>
          </Link>
        ))}
      </div>
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  useTitle('Dashboard');
  return user.role === 'employer' ? <Employer /> : <Seeker />;
}
