'use client';
import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const WS_URL = (process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001') + '/ws';

interface User { userId: string; username: string; }
interface TheftAlert {
  id: string;
  ownerUsername: string;
  detectorUsername: string;
  assetFilename: string;
  queryFilename: string;
  confidenceScore: number;
  timestamp: string;
}

interface AuthCtx {
  user: User | null;
  accessToken: string | null;
  alerts: TheftAlert[];
  dismissAlert: (id: string) => void;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
  authHeaders: () => Record<string, string>;
}

const Ctx = createContext<AuthCtx>(null!);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<TheftAlert[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Fix #5 — mutable ref always holds the latest token so WS onclose never reads a stale closure
  const accessTokenRef = useRef<string | null>(null);

  const saveSession = (at: string, rt: string, u: User) => {
    setAccessToken(at);
    accessTokenRef.current = at;   // keep ref in sync with state
    setUser(u);
    localStorage.setItem('vm_rt', rt);
  };

  const clearSession = () => {
    setAccessToken(null);
    accessTokenRef.current = null;
    setUser(null);
    localStorage.removeItem('vm_rt');
    wsRef.current?.close();
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
  };

  // Fix #6 — derive exact timer from the JWT exp claim; never hardcode 840s
  const scheduleRefresh = useCallback((at: string) => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);

    let delay = (900 - 60) * 1000; // sensible fallback if decode fails
    try {
      const payload = JSON.parse(atob(at.split('.')[1]));
      if (payload.exp) {
        delay = Math.max(payload.exp * 1000 - Date.now() - 60_000, 0);
      }
    } catch { /* keep fallback */ }

    refreshTimerRef.current = setTimeout(async () => {
      const rt = localStorage.getItem('vm_rt');
      if (!rt) return;
      try {
        const res = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken: rt });
        const newAt = res.data.accessToken;
        const newRt = res.data.refreshToken;
        // Fix #10 — /refresh now returns username & userId; no manual atob() decode needed
        const u: User = { userId: String(res.data.userId), username: res.data.username };
        saveSession(newAt, newRt, u);
        scheduleRefresh(newAt);
      } catch {
        clearSession();
      }
    }, delay);
  }, []);

  // Fix #5 — no longer depends on accessToken state; uses ref so no stale closures
  const connectWS = useCallback((at: string, u: User) => {
    if (wsRef.current) wsRef.current.close();
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => ws.send(JSON.stringify({ type: 'AUTH', token: at }));

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === 'THEFT_ALERT') {
          setAlerts(prev => [...prev, { ...msg, id: crypto.randomUUID() }]);
        }
      } catch { }
    };

    ws.onclose = (event) => {
      // Fix #8 — bail immediately on auth failure so we don't loop with a bad token
      if (event.code === 4001) return;

      // Fix #5 — read the latest token from ref, not the closed-over `at`
      setTimeout(() => {
        const rt = localStorage.getItem('vm_rt');
        const currentToken = accessTokenRef.current;
        if (rt && currentToken) connectWS(currentToken, u);
      }, 3000);
    };
  }, []); // Fix #5 — empty deps: ref is used instead of accessToken state

  // Fix #9 — scheduleRefresh and connectWS listed as deps (both are stable useCallbacks)
  useEffect(() => {
    const rt = localStorage.getItem('vm_rt');
    if (!rt) return;
    axios.post(`${API_URL}/api/auth/refresh`, { refreshToken: rt })
      .then(res => {
        const at = res.data.accessToken;
        // Fix #10 — server returns username & userId directly; no atob() workaround
        const u: User = { userId: String(res.data.userId), username: res.data.username };
        saveSession(at, res.data.refreshToken, u);
        scheduleRefresh(at);
        connectWS(at, u);
      })
      .catch(() => localStorage.removeItem('vm_rt'));
  }, [scheduleRefresh, connectWS]);

  const login = async (username: string, password: string) => {
    const res = await axios.post(`${API_URL}/api/auth/login`, { username, password });
    const u = { userId: String(res.data.userId), username: res.data.username };
    saveSession(res.data.accessToken, res.data.refreshToken, u);
    scheduleRefresh(res.data.accessToken);
    connectWS(res.data.accessToken, u);
  };

  const register = async (username: string, password: string) => {
    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, { username, password });
      const u = { userId: String(res.data.userId), username: res.data.username };
      saveSession(res.data.accessToken, res.data.refreshToken, u);
      scheduleRefresh(res.data.accessToken);
      connectWS(res.data.accessToken, u);
    } catch (err: any) {
      throw err; // re-throw so the login page can display the error
    }
  };

  const logout = async () => {
    const rt = localStorage.getItem('vm_rt');
    if (rt) axios.post(`${API_URL}/api/auth/logout`, { refreshToken: rt }).catch(() => { });
    clearSession();
  };

  const authHeaders = (): Record<string, string> => accessToken ? { Authorization: `Bearer ${accessToken}` } : {};

  const dismissAlert = (id: string) => setAlerts(prev => prev.filter(a => a.id !== id));

  return (
    <Ctx.Provider value={{ user, accessToken, alerts, dismissAlert, login, register, logout, authHeaders }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
