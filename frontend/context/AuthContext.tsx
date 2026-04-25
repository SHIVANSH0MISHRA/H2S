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

  // Persist refresh token in localStorage only
  const saveSession = (at: string, rt: string, u: User) => {
    setAccessToken(at);
    setUser(u);
    localStorage.setItem('vm_rt', rt);
  };

  const clearSession = () => {
    setAccessToken(null);
    setUser(null);
    localStorage.removeItem('vm_rt');
    wsRef.current?.close();
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
  };

  const scheduleRefresh = useCallback((at: string) => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    // Refresh 60s before expiry (access token = 15min = 900s)
    refreshTimerRef.current = setTimeout(async () => {
      const rt = localStorage.getItem('vm_rt');
      if (!rt) return;
      try {
        const res = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken: rt });
        const newAt = res.data.accessToken;
        const newRt = res.data.refreshToken;
        setAccessToken(newAt);
        localStorage.setItem('vm_rt', newRt);
        scheduleRefresh(newAt);
      } catch {
        clearSession();
      }
    }, (900 - 60) * 1000);
  }, []);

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

    ws.onclose = () => {
      // Reconnect after 3s if still logged in
      setTimeout(() => {
        const rt = localStorage.getItem('vm_rt');
        if (rt && accessToken) connectWS(accessToken, u);
      }, 3000);
    };
  }, [accessToken]);

  // Restore session from refresh token on mount
  useEffect(() => {
    const rt = localStorage.getItem('vm_rt');
    if (!rt) return;
    axios.post(`${API_URL}/api/auth/refresh`, { refreshToken: rt })
      .then(res => {
        const at = res.data.accessToken;
        const u = { userId: res.data.userId ?? '', username: res.data.username ?? '' };
        // username might not be in refresh response — decode from JWT payload
        try {
          const payload = JSON.parse(atob(at.split('.')[1]));
          u.userId = payload.userId;
          u.username = payload.username;
        } catch { }
        saveSession(at, res.data.refreshToken, u);
        scheduleRefresh(at);
        connectWS(at, u);
      })
      .catch(() => localStorage.removeItem('vm_rt'));
  }, []);

  const login = async (username: string, password: string) => {
    const res = await axios.post(`${API_URL}/api/auth/login`, { username, password });
    const u = { userId: String(res.data.userId), username: res.data.username };
    saveSession(res.data.accessToken, res.data.refreshToken, u);
    scheduleRefresh(res.data.accessToken);
    connectWS(res.data.accessToken, u);
  };

  const register = async (username: string, password: string) => {
    const res = await axios.post(`${API_URL}/api/auth/register`, { username, password });
    const u = { userId: String(res.data.userId), username: res.data.username };
    saveSession(res.data.accessToken, res.data.refreshToken, u);
    scheduleRefresh(res.data.accessToken);
    connectWS(res.data.accessToken, u);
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
