// Runs the real React app against the real API + MongoDB (start the server first).
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ToastProvider } from '../components/Toast.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';

const realFetch = globalThis.fetch;
globalThis.fetch = (u, o) => realFetch(String(u).startsWith('/') ? 'http://127.0.0.1:5000' + u : u, o);

let errors;
beforeEach(() => { cleanup(); localStorage.clear(); errors = []; window.scrollTo = () => {};
  vi.spyOn(console, 'error').mockImplementation((...a) => errors.push(a.map((x) => (x && x.stack) || String(x)).join(' ').slice(0, 500))); });
const mount = (p = '/') => render(<ErrorBoundary><MemoryRouter initialEntries={[p]}><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></MemoryRouter></ErrorBoundary>);
const T = { timeout: 8000 };
const noCrash = () => { expect(screen.queryByText('Something went wrong'), errors.join('\n')).toBeNull(); expect(errors.filter((e) => !/Future Flag|act\(/.test(e)), 'console errors').toEqual([]); };
const login = async (email) => {
  mount('/login');
  await screen.findByText('Welcome back');
  fireEvent.change(document.querySelector('input[type=email]'), { target: { value: email } });
  fireEvent.change(document.querySelector('input[type=password]'), { target: { value: 'password123' } });
  fireEvent.click(screen.getByText('Log in', { selector: 'button' }));
};
const menu = async (name, label) => {
  fireEvent.click(await screen.findByText(new RegExp(name), { selector: 'button' }, T));
  fireEvent.click((await screen.findAllByText(new RegExp('^' + label), { selector: 'a' }))[0]);
};

describe('real app + real API', () => {
  it('landing shows real stats, jobs and companies', async () => {
    mount('/');
    await screen.findByText('Latest jobs'); await screen.findAllByText(/open job/, {}, T);
    await screen.findByText('Companies hiring now', {}, T);
    noCrash();
  });
  it('jobs search + filters from URL, job detail, company page', async () => {
    mount('/jobs?category=Design');
    await screen.findByText('UI/UX Design Intern', {}, T);
    expect(screen.queryByText('React Developer')).toBeNull();
    fireEvent.click(screen.getByText('UI/UX Design Intern'));
    await screen.findByText('About the role', {}, T);
    fireEvent.click(screen.getAllByText('PixelPlay Studio', { selector: 'a' })[0]);
    await screen.findByText('Open positions', {}, T);
    noCrash();
  });
  it('seeker: login -> dashboard -> saved -> profile', async () => {
    await login('seeker@jobnest.in');
    await screen.findAllByText(/Your next job|Latest jobs/, {}, T);
    await menu('Aarav', 'Dashboard'); await screen.findByText('Your applications', {}, T);
    await menu('Aarav', 'Saved jobs'); await screen.findByText('React Developer', {}, T);
    await menu('Aarav', 'My profile'); await screen.findByText('Edit profile', {}, T);
    noCrash();
  });
  it('employer: login -> dashboard with applicants -> post job page', async () => {
    await login('employer@jobnest.in');
    await screen.findByText('Your job posts', {}, T); // employers land on their dashboard after login
    const btn = (await screen.findAllByText(/applicant/, { selector: 'button' }, T))[0];
    fireEvent.click(btn);
    await screen.findAllByText(/@/, {}, T);
    fireEvent.click(screen.getAllByText('Post a job', { selector: 'a' })[0]);
    await screen.findByText('Publish job', {}, T);
    noCrash();
  });
  it('page reload with saved token goes straight to the dashboard (no infinite loading)', async () => {
    await login('seeker@jobnest.in');
    await screen.findAllByText(/Latest jobs|Your next job/, {}, T);
    const token = localStorage.getItem('token'); cleanup();
    localStorage.setItem('token', token);
    mount('/dashboard');
    await screen.findByText('Your applications', {}, T);
    noCrash();
  });
});
