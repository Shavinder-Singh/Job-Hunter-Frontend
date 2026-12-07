import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ToastProvider } from '../components/Toast.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';

const job = (i) => ({ _id: 'j' + i, title: 'Job ' + i, company: 'Acme ' + (i % 2), location: 'Delhi', type: 'Full-time', category: 'Technology', salaryMin: 3, salaryMax: 6, experience: '1-3 years', description: 'desc', skills: ['A', 'B'], createdAt: new Date().toISOString() });
const jobs = [1, 2, 3].map(job);
const seeker = { id: 'u1', name: 'Aarav Sharma', email: 's@x.in', role: 'seeker', saved: ['j1'], skills: ['React'] };
const employer = { id: 'u2', name: 'Rohit', email: 'e@x.in', role: 'employer', company: 'Acme 1', saved: [], skills: [] };
let me = seeker;

function route(url, opts = {}) {
  const u = url.replace(/^\/api/, '');
  const m = opts.method || 'GET';
  if (u === '/auth/me') return { user: me };
  if (u.startsWith('/stats')) return { jobs: 3, companies: 2, seekers: 5, applications: 9, categories: [{ name: 'Technology', count: 3 }] };
  if (u.startsWith('/jobs/mine/list')) return jobs.map((j) => ({ ...j, applicants: 2 }));
  if (u.startsWith('/jobs?')) return { jobs, total: 3, pages: 1, page: 1 };
  if (/^\/jobs\/j\d/.test(u)) return jobs[0];
  if (u === '/companies' || u.startsWith('/companies?')) return [{ name: 'Acme 1', openings: 2, locations: ['Delhi'], category: 'Technology', maxSalary: 6 }];
  if (u.startsWith('/companies/')) return { name: 'Acme 1', jobs, locations: ['Delhi'] };
  if (u.startsWith('/users/saved') && m === 'GET') return [jobs[0]];
  if (u.startsWith('/applications/mine')) return [{ _id: 'a1', status: 'Applied', createdAt: new Date().toISOString(), job: jobs[0] }];
  if (u.startsWith('/applications/check')) return { applied: false };
  if (u.startsWith('/applications/job/')) return [];
  throw new Error('unmocked ' + m + ' ' + url);
}

let errors;
beforeEach(() => {
  cleanup(); localStorage.clear(); errors = [];
  vi.spyOn(console, 'error').mockImplementation((...a) => errors.push(a.map((x) => (x && x.stack) || String(x)).join(' ').slice(0, 1200)));
  globalThis.fetch = vi.fn(async (url, opts) => ({ ok: true, status: 200, json: async () => route(url, opts) }));
  window.scrollTo = () => {};
});

const mount = (path) => render(<ErrorBoundary><MemoryRouter initialEntries={[path]}><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></MemoryRouter></ErrorBoundary>);
const crashed = () => !!screen.queryByText('Something went wrong');
const click = (name) => { try { fireEvent.click(screen.getAllByText(name, { selector: 'a' })[0]); } catch (e) { throw new Error('PAGE TEXT: ' + document.body.textContent.slice(0, 300) + '\nERRORS:\n' + errors.filter((x) => !/Future Flag/.test(x)).join('\n---\n')); } };

describe('logged out navigation', () => {
  it('does not treat the scroll result as an effect cleanup', async () => {
    window.scrollTo = () => 1;
    mount('/');
    click('Browse jobs');
    await screen.findByText(/Browse all jobs/);
    expect(crashed()).toBe(false);
  });

  it('walks through public pages without crashing', async () => {
    mount('/');
    await screen.findByText(/Your next job is one search away/);
    for (const [link, expect_] of [['Find jobs', /Browse all jobs/], ['Companies', /Companies hiring/], ['Salary guide', /Take-home salary calculator/], ['For employers', /Simple pricing/], ['Log in', /Welcome back/], ['Sign up', /Create your account/]]) {
      click(link);
      await screen.findByText(expect_);
      expect(crashed(), `crashed after clicking ${link}\n${errors.join('\n')}`).toBe(false);
    }
    expect(errors.filter((e) => !/act\(/.test(e)), errors.join('\n')).toEqual([]);
  });
  it('opens a job and a company', async () => {
    mount('/jobs');
    await screen.findByText('Job 1');
    fireEvent.click(screen.getByText('Job 1'));
    await screen.findByText('About the role');
    expect(crashed(), errors.join('\n')).toBe(false);
    fireEvent.click(screen.getAllByText('Acme 1', { selector: 'a' })[0]);
    await screen.findByText('Open positions');
    expect(crashed(), errors.join('\n')).toBe(false);
  });
});

describe('error recovery', () => {
  it('a crashed page does not stick: navigating away recovers without a refresh', async () => {
    const base = globalThis.fetch;
    globalThis.fetch = vi.fn(async (url, opts) => /\/jobs\/j1$/.test(url)
      ? { ok: true, status: 200, json: async () => ({ ...jobs[0], description: { bad: 'object' } }) } // makes the page throw while rendering
      : base(url, opts));
    mount('/jobs/j1');
    await screen.findByText('Something went wrong');
    fireEvent.click(screen.getAllByText('Find jobs', { selector: 'a' })[0]);
    await screen.findByText(/Browse all jobs/);
    expect(crashed()).toBe(false);
  });
});

describe('bad server responses', () => {
  it('HTML/non-JSON 200 responses show a retry screen, not a crash', async () => {
    globalThis.fetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => { throw new Error('not json'); } }));
    mount('/companies');
    await screen.findByText(/Couldn’t load this/, {}, { timeout: 9000 });
    expect(crashed()).toBe(false);
    expect(screen.getByText('Try again')).toBeTruthy();
  }, 15000);
});

describe('logged in', () => {
  for (const [role, who, pages] of [['seeker', seeker, [['Dashboard', /Your applications/], ['Saved jobs', /Saved jobs/], ['My profile', /Edit profile/]]], ['employer', employer, [['Dashboard', /Your job posts/], ['My profile', /Edit profile/]]]]) {
    it(`${role} can open dashboard and other pages`, async () => {
      me = who; localStorage.setItem('token', 't');
      mount('/');
      await screen.findByText(/Your next job is one search away/);
      for (const [label, expect_] of pages) {
        await waitFor(() => screen.getByText(new RegExp(who.name.split(' ')[0])));
        fireEvent.click(screen.getByText(new RegExp(who.name.split(' ')[0])));
        fireEvent.click((await screen.findAllByText(new RegExp('^' + label), { selector: 'a' }))[0]);
        await screen.findByText(expect_, {}, { timeout: 3000 });
        expect(crashed(), `crashed on ${label}\n${errors.join('\n')}`).toBe(false);
      }
    });
  }
});
