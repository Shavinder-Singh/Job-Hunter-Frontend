export const JobSkeletons = ({ n = 4 }) => <div className="list">{Array.from({ length: n }).map((_, i) => <div key={i} className="card skeleton" />)}</div>;

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card empty error-state">
      <div className="state-ico">⚠️</div><h3>Couldn’t load this</h3><p className="muted">{message}</p>
      {onRetry && <button className="btn btn-primary" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export const Empty = ({ icon = '🔍', title, text, children }) => (
  <div className="card empty"><div className="state-ico">{icon}</div><h3>{title}</h3>{text && <p className="muted">{text}</p>}{children}</div>
);
