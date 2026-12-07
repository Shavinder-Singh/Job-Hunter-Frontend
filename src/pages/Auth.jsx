import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const u = await login(f.email, f.password); nav(u.role === 'employer' ? '/dashboard' : '/'); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };

  return (
    <form className="card form auth" onSubmit={submit}>
      <h2>Welcome back</h2>
      {err && <div className="alert">{err}</div>}
      <label>Email<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>Password<input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      <p className="muted small">New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}

export function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'seeker', company: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const u = await register(f); nav(u.role === 'employer' ? '/post' : '/'); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };

  return (
    <form className="card form auth" onSubmit={submit}>
      <h2>Create your account</h2>
      {err && <div className="alert">{err}</div>}
      <div className="switch">
        <button type="button" className={f.role === 'seeker' ? 'on' : ''} onClick={() => setF({ ...f, role: 'seeker' })}>I’m looking for a job</button>
        <button type="button" className={f.role === 'employer' ? 'on' : ''} onClick={() => setF({ ...f, role: 'employer' })}>I’m hiring</button>
      </div>
      <label>Full name<input required value={f.name} onChange={set('name')} /></label>
      {f.role === 'employer' && <label>Company name<input required value={f.company} onChange={set('company')} /></label>}
      <label>Email<input type="email" required value={f.email} onChange={set('email')} /></label>
      <label>Password (min 6 characters)<input type="password" required minLength="6" value={f.password} onChange={set('password')} /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      <p className="muted small">Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
