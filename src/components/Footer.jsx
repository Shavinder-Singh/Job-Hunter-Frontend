import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container foot-grid">
        <div>
          <Link to="/" className="logo"><span className="logo-mark">J</span>Job Hunter</Link>
          <p className="muted small" style={{ marginTop: 10, maxWidth: 260 }}>India’s simple place to find a job or hire your next teammate.</p>
        </div>
        <div><h4>Job seekers</h4><Link to="/jobs">Browse jobs</Link><Link to="/companies">Companies</Link><Link to="/salary-guide">Salary guide</Link><Link to="/profile">My profile</Link></div>
        <div><h4>Employers</h4><Link to="/post">Post a job</Link><Link to="/pricing">Pricing</Link><Link to="/dashboard">Dashboard</Link></div>
        <div><h4>Company</h4><Link to="/about">About us</Link><Link to="/contact">Contact</Link><Link to="/faq">FAQ</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div>
      </div>
      <div className="container foot-bottom muted small">© {new Date().getFullYear()} Job Hunter. Made in India. All amounts are in ₹ (Indian rupees).</div>
    </footer>
  );
}
