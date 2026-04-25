'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, accessToken } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Give a tick for session restore from localStorage
    const t = setTimeout(() => {
      if (!accessToken) router.replace('/login');
    }, 300);
    return () => clearTimeout(t);
  }, [accessToken]);

  if (!accessToken) return null;
  return <>{children}</>;
}
