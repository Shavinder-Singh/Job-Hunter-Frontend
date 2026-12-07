import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { console.error('Page crashed:', err); }
  // Leaving the page that crashed clears the error, so one bad page never sticks until a refresh.
  componentDidUpdate(prev) { if (this.state.err && prev.resetKey !== this.props.resetKey) this.setState({ err: null }); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className="center"><h2>Something went wrong</h2><p className="muted">This page hit an unexpected problem. You can try again or go back home.</p>
        <div className="actions"><button className="btn btn-primary" onClick={() => this.setState({ err: null })}>Try again</button><a className="btn btn-ghost" href="/">Back to home</a></div></div>
    );
  }
}
