import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch.js';
import { useTitle } from '../hooks/useTitle.js';
import JobCard from '../components/JobCard.jsx';
import { JobSkeletons, ErrorState, Empty } from '../components/States.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Saved() {
  useTitle('Saved jobs');
  const { user } = useAuth();
  const { data, error, retry } = useFetch('/users/saved');
  const shown = (Array.isArray(data) ? data : []).filter((j) => user?.saved?.includes(j._id));
  return (
    <>
      <div className="row-between"><h2>Saved jobs</h2>{data && <span className="muted">{shown.length} saved</span>}</div>
      {error ? <ErrorState message={error} onRetry={retry} /> : !data ? <JobSkeletons n={3} />
        : !shown.length ? <Empty icon="♡" title="Nothing saved yet" text="Tap the heart on any job to keep it here."><Link to="/jobs" className="btn btn-primary">Browse jobs</Link></Empty>
        : <div className="list">{shown.map((j) => <JobCard key={j._id} job={j} />)}</div>}
    </>
  );
}
