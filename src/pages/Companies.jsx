import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { rupees, ICONS } from '../api.js';
import { useFetch } from '../hooks/useFetch.js';
import { useTitle } from '../hooks/useTitle.js';
import Logo from '../components/Logo.jsx';
import { ErrorState, Empty } from '../components/States.jsx';

export default function Companies() {
  useTitle('Companies hiring');
  const [q, setQ] = useState('');
  const [dq, setDq] = useState('');
  useEffect(() => { const t = setTimeout(() => setDq(q), 250); return () => clearTimeout(t); }, [q]);
  const { data, error, retry } = useFetch(`/companies?q=${encodeURIComponent(dq)}`, { keepPrev: true });

  return (
    <>
      <section className="hero"><h1>Companies hiring</h1><p className="muted">Explore employers and see all their open roles.</p>
        <div className="search one"><input placeholder="Search company name" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search company" /></div></section>
      {error && !data ? <ErrorState message={error} onRetry={retry} />
        : !data ? <div className="comp-grid big">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="card skeleton" />)}</div>
        : !Array.isArray(data) || !data.length ? <Empty title="No companies found" text="Try a different name." />
        : <div className="comp-grid big">
            {data.map((c) => (
              <Link key={c.name} to={`/companies/${encodeURIComponent(c.name)}`} className="card comp-lg">
                <Logo name={c.name} size={56} />
                <h3>{c.name}</h3>
                <p className="muted small">{ICONS[c.category] || '💼'} {c.category} · {c.locations.slice(0, 2).join(', ')}{c.locations.length > 2 ? ` +${c.locations.length - 2}` : ''}</p>
                <div className="row-between" style={{ margin: 0 }}><span className="tag tag-soft">{c.openings} open job{c.openings === 1 ? '' : 's'}</span><span className="salary small">up to {rupees(0, c.maxSalary)}</span></div>
              </Link>
            ))}
          </div>}
    </>
  );
}
