import { Link, useNavigate } from 'react-router-dom';
import { rupees, timeAgo, isNew } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from './Toast.jsx';
import Logo from './Logo.jsx';

export default function JobCard({ job }) {
  const { user, toggleSave } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const saved = user?.saved?.includes(job._id);
  const skills = job.skills || [];

  const save = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) return nav('/login');
    try { await toggleSave(job._id); toast(saved ? 'Removed from saved jobs' : 'Job saved'); }
    catch (x) { toast(x.message, 'err'); }
  };

  return (
    <Link to={`/jobs/${job._id}`} className="card job-card">
      <Logo name={job.company} />
      <div className="job-main">
        <h3>{job.title} {isNew(job.createdAt) && <span className="badge-new">New</span>}</h3>
        <p className="muted">{job.company} · {job.location}</p>
        <div className="tags">
          <span className="tag">{job.type}</span>
          <span className="tag">{job.experience}</span>
          {skills.slice(0, 2).map((s) => <span className="tag tag-soft" key={s}>{s}</span>)}
        </div>
      </div>
      <div className="job-side">
        <strong className="salary">{rupees(job.salaryMin, job.salaryMax)}</strong>
        <span className="muted small">{timeAgo(job.createdAt)}</span>
        {(!user || user.role === 'seeker') && (
          <button className={`heart ${saved ? 'on' : ''}`} onClick={save} aria-label={saved ? 'Remove from saved' : 'Save job'} title={saved ? 'Saved' : 'Save job'}>{saved ? '♥' : '♡'}</button>
        )}
      </div>
    </Link>
  );
}
