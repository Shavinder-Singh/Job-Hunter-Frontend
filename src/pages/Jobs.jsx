import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TYPES, CATEGORIES } from '../api.js';
import { useFetch } from '../hooks/useFetch.js';
import { useTitle } from '../hooks/useTitle.js';
import JobCard from '../components/JobCard.jsx';
import { JobSkeletons, ErrorState, Empty } from '../components/States.jsx';

const KEYS = ['q', 'location', 'type', 'category', 'minSalary'];
const LABELS = { q: 'Keyword', location: 'City', type: 'Type', category: 'Category', minSalary: 'Min salary' };

export default function Jobs() {
  useTitle('Browse jobs');
  const [sp, setSp] = useSearchParams();
  const urlFilters = Object.fromEntries(KEYS.map((k) => [k, sp.get(k) || '']));
  const page = Number(sp.get('page')) || 1;
  const sort = sp.get('sort') || 'newest';
  const [form, setForm] = useState(urlFilters);
  const [showFilters, setShowFilters] = useState(false);

  // The URL is the single source of truth, so links, back/forward and refresh all behave the same.
  useEffect(() => { setForm(urlFilters); }, [sp.toString()]); // eslint-disable-line react-hooks/exhaustive-deps

  const push = (next, resetPage = true) => {
    const p = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => v && p.set(k, v));
    if (!resetPage && next.page) p.set('page', next.page);
    setSp(p);
  };
  const current = { ...urlFilters, sort: sort !== 'newest' ? sort : '' };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const search = (e) => { e?.preventDefault(); push({ ...form, sort: current.sort }); setShowFilters(false); };
  const clear = () => push({});
  const remove = (k) => push({ ...current, [k]: '' });

  const qs = new URLSearchParams(sp); qs.set('limit', '9');
  const { data, loading, error, retry } = useFetch(`/jobs?${qs}`, { keepPrev: true });
  const active = KEYS.filter((k) => urlFilters[k]);

  return (
    <>
      <section className="hero">
        <h1>Browse all jobs</h1>
        <p className="muted">Search openings across India and apply in a minute.</p>
        <form className="search" onSubmit={search}>
          <input placeholder="Job title, skill or company" value={form.q} onChange={set('q')} aria-label="Keyword" />
          <input placeholder="City (e.g. Jalandhar)" value={form.location} onChange={set('location')} aria-label="City" />
          <button className="btn btn-primary">Search jobs</button>
        </form>
      </section>

      <section className="layout">
        <aside className={`card filters ${showFilters ? 'show' : ''}`}>
          <h3>Filters</h3>
          <label>Job type<select value={form.type} onChange={set('type')}><option value="">All types</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>Category<select value={form.category} onChange={set('category')}><option value="">All categories</option>{CATEGORIES.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>Minimum salary<select value={form.minSalary} onChange={set('minSalary')}><option value="">Any</option>{[2, 4, 6, 8, 12, 20].map((n) => <option key={n} value={n}>₹{n} LPA and above</option>)}</select></label>
          <button className="btn btn-primary" onClick={search}>Apply filters</button>
          <button className="btn btn-ghost" onClick={clear}>Clear all</button>
        </aside>

        <div>
          <div className="row-between">
            <p className="results-count">{data ? <><b>{data.total}</b> <span className="muted">job{data.total === 1 ? '' : 's'} found</span></> : <span className="muted">Searching…</span>}</p>
            <div className="actions">
              <button className="btn btn-ghost btn-sm filter-toggle" onClick={() => setShowFilters(!showFilters)}>Filters{active.length ? ` (${active.length})` : ''}</button>
              <select className="sort" value={sort} onChange={(e) => push({ ...urlFilters, sort: e.target.value === 'newest' ? '' : e.target.value })} aria-label="Sort">
                <option value="newest">Newest first</option><option value="salary">Highest salary</option>
              </select>
            </div>
          </div>

          {active.length > 0 && (
            <div className="chips active-chips">
              {active.map((k) => <button key={k} className="chip on" onClick={() => remove(k)}>{LABELS[k]}: {k === 'minSalary' ? `₹${urlFilters[k]} LPA+` : urlFilters[k]} ✕</button>)}
              <button className="chip" onClick={clear}>Clear all</button>
            </div>
          )}

          {error && !data ? <ErrorState message={error} onRetry={retry} />
            : !data ? <JobSkeletons n={5} />
            : !data.jobs?.length ? <Empty title="No jobs match your search" text="Try a different keyword or clear the filters."><button className="btn btn-primary" onClick={clear}>Clear filters</button></Empty>
            : <div className={`list ${loading ? 'dim' : ''}`}>{data.jobs.map((j) => <JobCard key={j._id} job={j} />)}</div>}

          {data?.pages > 1 && (
            <div className="pager">
              <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => { push({ ...current, page: page - 1 }, false); window.scrollTo(0, 0); }}>← Previous</button>
              <span className="muted">Page {page} of {data.pages}</span>
              <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => { push({ ...current, page: page + 1 }, false); window.scrollTo(0, 0); }}>Next →</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
