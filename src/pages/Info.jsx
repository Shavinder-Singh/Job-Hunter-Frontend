import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export function About() {
  return (
    <div className="page prose">
      <section className="hero"><h1>We make hiring and job hunting simpler.</h1><p className="muted lead">Job Hunter started with one idea: a job board should show you the salary, the city and the next step without any noise.</p></section>
      <div className="steps">
        <div className="card"><h3>Clear pay</h3><p className="muted">Every job shows the salary range in ₹ before you click.</p></div>
        <div className="card"><h3>Fast applying</h3><p className="muted">One profile, one short form, and your application is sent.</p></div>
        <div className="card"><h3>Fair for small teams</h3><p className="muted">Local businesses can post free and manage applicants without a recruiter.</p></div>
      </div>
      <div className="cta-band"><div><h2>Ready to get started?</h2><p>Create a free account in under a minute.</p></div><div className="actions"><Link to="/register" className="btn btn-light">Sign up free</Link><Link to="/contact" className="btn btn-outline-light">Talk to us</Link></div></div>
    </div>
  );
}

export function Contact() {
  const [f, setF] = useState({ name: '', email: '', subject: '', message: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg({});
    try { const d = await api('/contact', { method: 'POST', body: f }); setMsg({ type: 'ok', text: d.message }); setF({ name: '', email: '', subject: '', message: '' }); }
    catch (x) { setMsg({ type: 'err', text: x.message }); }
    setBusy(false);
  };
  return (
    <div className="page">
      <section className="hero"><h1>Contact us</h1><p className="muted">Questions, feedback or a problem with a job post? Send us a message.</p></section>
      <div className="two-col">
        <form className="card form" onSubmit={submit}>
          {msg.text && <div className={`alert ${msg.type === 'ok' ? 'ok' : ''}`}>{msg.text}</div>}
          <div className="grid2"><label>Your name<input required value={f.name} onChange={set('name')} /></label><label>Email<input type="email" required value={f.email} onChange={set('email')} /></label></div>
          <label>Subject<input value={f.subject} onChange={set('subject')} /></label>
          <label>Message<textarea required rows="6" value={f.message} onChange={set('message')} /></label>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
        </form>
        <div className="card"><h3>Other ways to reach us</h3><p className="muted">Email: support@jobhunter.in</p><p className="muted">Phone: +91 00000 00000 (Mon–Sat, 10am–6pm)</p><p className="muted">Office: Jalandhar, Punjab, India</p></div>
      </div>
    </div>
  );
}

const FAQS = [
  ['Is Job Hunter free for job seekers?', 'Yes. Creating a profile, searching, saving jobs and applying are always free.'],
  ['How do I apply for a job?', 'Log in as a job seeker, open any job and click Apply now. Add your phone number, resume link and a short note.'],
  ['How do I post a job?', 'Sign up as an employer, then click Post a job. Fill in the title, city, salary in ₹ LPA and description, and publish.'],
  ['What does LPA mean?', 'LPA means lakh per annum. ₹6 LPA is ₹6,00,000 per year, about ₹50,000 per month before deductions.'],
  ['How will I know if an employer saw my application?', 'Open your dashboard. The status changes to Shortlisted, Rejected or Hired when the employer updates it.'],
  ['Can I edit or delete a job post?', 'Yes. Go to your dashboard and use Edit or Delete on any of your jobs.'],
  ['I forgot my password. What should I do?', 'Password reset by email is coming soon. For now, contact us and we will help you.'],
];

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <div className="page prose">
      <section className="hero"><h1>Frequently asked questions</h1></section>
      <div className="faq">
        {FAQS.map(([q, a], i) => (
          <div className="card" key={q}>
            <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{q}<span>{open === i ? '−' : '+'}</span></button>
            {open === i && <p className="muted">{a}</p>}
          </div>
        ))}
      </div>
      <p className="muted">Still need help? <Link to="/contact">Contact us</Link>.</p>
    </div>
  );
}

export function Privacy() {
  return (
    <div className="page prose">
      <section className="hero"><h1>Privacy policy</h1><p className="muted">Last updated: November 2026</p></section>
      <div className="card legal">
        <h3>What we collect</h3><p>Your name, email, phone, city, skills, resume link and the applications you send. Employers also give a company name.</p>
        <h3>How we use it</h3><p>To run your account, show your application to the employer you applied to, and improve the site. We do not sell your personal data.</p>
        <h3>Who can see your data</h3><p>Employers see your name, email, phone, resume link and note only for jobs you apply to.</p>
        <h3>Your choices</h3><p>You can edit your profile any time and ask us to delete your account from the Contact page.</p>
        <p className="muted small">This is a sample policy for a demo project. Have it reviewed by a lawyer before going live.</p>
      </div>
    </div>
  );
}

export function Terms() {
  return (
    <div className="page prose">
      <section className="hero"><h1>Terms of use</h1><p className="muted">Last updated: November 2026</p></section>
      <div className="card legal">
        <h3>Using Job Hunter</h3><p>You must give true information and keep your password private. You are responsible for activity on your account.</p>
        <h3>Job posts</h3><p>Employers must post real jobs, show honest salary ranges and must not ask job seekers for money. We may remove posts that break these rules.</p>
        <h3>Job seekers</h3><p>Do not send false documents or spam employers. Job Hunter does not guarantee any job or hiring outcome.</p>
        <h3>Changes</h3><p>We may update these terms. Continued use means you accept the updated terms.</p>
        <p className="muted small">This is a sample document for a demo project. Have it reviewed by a lawyer before going live.</p>
      </div>
    </div>
  );
}
