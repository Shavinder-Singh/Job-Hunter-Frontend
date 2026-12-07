import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const PLANS = [
  { name: 'Starter', price: 0, note: 'For small teams trying Job Hunter', features: ['1 active job post', 'Unlimited applicants', 'Applicant dashboard', 'Shortlist and reject'] },
  { name: 'Growth', price: 1999, note: 'per month, for growing companies', hot: true, features: ['10 active job posts', 'Featured job badge', 'Company page', 'Email support'] },
  { name: 'Business', price: 4999, note: 'per month, for high-volume hiring', features: ['Unlimited job posts', 'Top-of-list placement', 'Priority support', 'Team access'] },
];

export default function Pricing() {
  const { user } = useAuth();
  return (
    <div className="page">
      <section className="hero center-text"><h1>Simple pricing for employers</h1><p className="muted">Start free. Upgrade when you hire more. Prices in ₹, GST extra.</p></section>
      <div className="plans">
        {PLANS.map((p) => (
          <div key={p.name} className={`card plan ${p.hot ? 'hot' : ''}`}>
            {p.hot && <span className="pill">Most popular</span>}
            <h3>{p.name}</h3>
            <div className="price">{p.price ? `₹${p.price.toLocaleString('en-IN')}` : '₹0'}<span className="muted small"> {p.price ? '/month' : 'free forever'}</span></div>
            <p className="muted small">{p.note}</p>
            <ul>{p.features.map((f) => <li key={f}>✓ {f}</li>)}</ul>
            <Link to={user?.role === 'employer' ? '/post' : '/register'} className={`btn ${p.hot ? 'btn-primary' : 'btn-ghost'}`}>{p.price ? 'Contact sales' : 'Get started'}</Link>
          </div>
        ))}
      </div>
      <p className="muted small center-text">Paid plans are shown for demo purposes in this version. Online payment is not connected yet.</p>
    </div>
  );
}
