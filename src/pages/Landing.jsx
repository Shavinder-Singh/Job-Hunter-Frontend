import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, ICONS, CITIES } from '../api.js';
import { useFetch } from '../hooks/useFetch.js';
import { useTitle } from '../hooks/useTitle.js';
import { useToast } from '../components/Toast.jsx';
import JobCard from '../components/JobCard.jsx';
import Logo from '../components/Logo.jsx';
import { JobSkeletons, ErrorState } from '../components/States.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const POPULAR = ['React', 'Accountant', 'Digital Marketing', 'Sales', 'Data Analyst', 'Intern'];

export default function Landing() {
  useTitle('');
  const nav = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState('');
  const [email, setEmail] = useState('');
  const stats = useFetch('/stats');
  const jobs = useFetch('/jobs?limit=6');
  const companies = useFetch('/companies');

  const go = (e) => { e.preventDefault(); nav(`/jobs?q=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}`); };
  const subscribe = async (e) => {
    e.preventDefault();
    try { const d = await api('/contact/subscribe', { method: 'POST', body: { email } }); toast(d.message); setEmail(''); }
    catch (x) { toast(x.message, 'err'); }
  };
  const s = stats.data;
  const n = (v) => (v ?? 0).toLocaleString('en-IN');
  const comps = (Array.isArray(companies.data) ? companies.data : []).slice(0, 6);

  return (
    <>
      <section className="hero-big">
        <div className="hero-copy">
          <span className="pill">India’s simple job board</span>
          <h1>Your next job is one search away.</h1>
          <p className="lead muted">Real openings from real companies, with the salary shown in ₹ up front. Apply in a minute and track every application in your dashboard.</p>
          <form className="search" onSubmit={go}>
            <input placeholder="Job title, skill or company" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Job title" />
            <input placeholder="City or Remote" value={loc} onChange={(e) => setLoc(e.target.value)} aria-label="City" />
            <button className="btn btn-primary">Search jobs</button>
          </form>
          <div className="chips"><span className="muted small">Popular:</span>{POPULAR.map((p) => <Link key={p} to={`/jobs?q=${encodeURIComponent(p)}`} className="chip">{p}</Link>)}</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="float-card c1"><b>React Developer</b><span>TechNova · Bengaluru</span><strong className="salary">₹8 – ₹14 LPA</strong></div>
          <div className="float-card c2"><b>Accountant</b><span>Sharma & Associates · Ludhiana</span><strong className="salary">₹3 – ₹5 LPA</strong></div>
          <div className="float-card c3"><b>UI/UX Intern</b><span>PixelPlay · Chandigarh</span><strong className="salary">₹1.2 – ₹2.4 LPA</strong></div>
        </div>
      </section>

      <section className="stats">
        {[['Open jobs', s?.jobs], ['Companies hiring', s?.companies], ['Job seekers', s?.seekers], ['Applications sent', s?.applications]].map(([l, v]) => (
          <div key={l}><strong>{s ? n(v) : '—'}</strong><span className="muted">{l}</span></div>
        ))}
      </section>

      <section className="section">
        <div className="row-between"><h2>Browse by category</h2><Link to="/jobs">See all jobs →</Link></div>
        <div className="cat-grid">
          {(Array.isArray(s?.categories) ? s.categories : []).map((c) => (
            <Link key={c.name} to={`/jobs?category=${c.name}`} className="card cat">
              <span className="cat-ico">{ICONS[c.name] || '💼'}</span><b>{c.name}</b><span className="muted small">{c.count} open job{c.count === 1 ? '' : 's'}</span>
            </Link>
          ))}
          {!s && Array.from({ length: 4 }).map((_, i) => <div key={i} className="card skeleton short" />)}
        </div>
      </section>

      <section className="section">
        <div className="row-between"><h2>Latest jobs</h2><Link to="/jobs">View all →</Link></div>
        {jobs.error ? <ErrorState message={jobs.error} onRetry={jobs.retry} />
          : !jobs.data ? <JobSkeletons n={4} />
          : <div className="grid-jobs">{(jobs.data.jobs || []).map((j) => <JobCard key={j._id} job={j} />)}</div>}
      </section>

      <section className="section">
        <h2>Jobs by city</h2>
        <div className="chips big-chips">{CITIES.map((c) => <Link key={c} to={`/jobs?location=${c}`} className="chip"> {c}</Link>)}<Link to="/jobs?type=Remote" className="chip">🏠 Remote</Link></div>
      </section>

      <section className="section">
        <h2>How Job Hunter works</h2>
        <div className="steps">
          <div className="card"><span className="step-n">1</span><h3>Create your profile</h3><p className="muted">Sign up free and add your skills and resume link once.</p></div>
          <div className="card"><span className="step-n">2</span><h3>Search and save</h3><p className="muted">Filter by city, job type and minimum ₹ salary. Save jobs to compare later.</p></div>
          <div className="card"><span className="step-n">3</span><h3>Apply and track</h3><p className="muted">Apply in a minute and watch your status move from Applied to Hired.</p></div>
        </div>
      </section>

      {comps.length > 0 && (
        <section className="section">
          <div className="row-between"><h2>Companies hiring now</h2><Link to="/companies">All companies →</Link></div>
          <div className="comp-grid">
            {comps.map((c) => (
              <Link key={c.name} to={`/companies/${encodeURIComponent(c.name)}`} className="card comp">
                <Logo name={c.name} /><div><b>{c.name}</b><p className="muted small">{c.openings} opening{c.openings === 1 ? '' : 's'} · {c.locations[0]}</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="news card">
        <div><h3>Get new jobs in your inbox</h3><p className="muted">One short email a week with fresh openings. No spam.</p></div>
        <form onSubmit={subscribe} className="news-form"><input type="email" required placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" /><button className="btn btn-primary">Subscribe</button></form>
      </section>

      <section className="cta-band">
        <div><h2>Hiring? Post your first job free.</h2><p>Reach job seekers across India, manage applicants and shortlist in one place.</p></div>
        <div className="actions">
          <Link to={user?.role === 'employer' ? '/post' : '/register'} className="btn btn-light">Post a job</Link>
          <Link to="/pricing" className="btn btn-outline-light">See pricing</Link>
        </div>
      </section>
    </>
  );
}
