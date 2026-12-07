import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useTitle } from '../hooks/useTitle.js';
import JobCard from '../components/JobCard.jsx';
import Logo from '../components/Logo.jsx';
import { JobSkeletons, ErrorState } from '../components/States.jsx';

export default function CompanyDetail() {
  const { name } = useParams();
  const { data: c, error, retry } = useFetch(`/companies/${encodeURIComponent(name)}`);
  useTitle(name);
  return (
    <div className="detail" style={{ maxWidth: 900 }}>
      <nav className="crumbs"><Link to="/">Home</Link> / <Link to="/companies">Companies</Link> / <span>{name}</span></nav>
      {error ? <ErrorState message={error} onRetry={retry} /> : !c ? <JobSkeletons n={3} /> : (
        <>
          <div className="card detail-head">
            <Logo name={c.name} size={72} />
            <div><h1>{c.name}</h1><p className="muted">Hiring in {c.locations.join(', ')}</p>
              <div className="tags"><span className="tag tag-soft">{c.jobs.length} open role{c.jobs.length === 1 ? '' : 's'}</span></div></div>
          </div>
          <h2>Open positions</h2>
          <div className="list">{c.jobs.map((j) => <JobCard key={j._id} job={j} />)}</div>
        </>
      )}
    </div>
  );
}
