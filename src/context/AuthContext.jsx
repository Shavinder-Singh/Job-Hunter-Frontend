import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api('/auth/me')
      .then((d) => setUser(d.user))
      // only drop the token when the server says it is invalid, not on a network error
      .catch((e) => { if (e.status === 401) localStorage.removeItem('token'); })
      .finally(() => setLoading(false));
  }, []);

  const save = (d) => { localStorage.setItem('token', d.token); setUser(d.user); return d.user; };
  const login = async (email, password) => save(await api('/auth/login', { method: 'POST', body: { email, password } }));
  const register = async (form) => save(await api('/auth/register', { method: 'POST', body: form }));
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  const refresh = async () => setUser((await api('/auth/me')).user);
  const toggleSave = async (jobId) => {
    const d = await api(`/users/saved/${jobId}`, { method: 'POST' });
    setUser((u) => ({ ...u, saved: d.saved }));
  };

  return <Ctx.Provider value={{ user, loading, login, register, logout, refresh, toggleSave }}>{children}</Ctx.Provider>;
}
