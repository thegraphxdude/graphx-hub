import { useEffect, useState } from 'react';
import { healthResponseSchema } from '@graphx/shared';
import { API_URL } from './api';

type ApiStatus = 'checking' | 'connected' | 'db-offline' | 'offline';

export default function App() {
  const [status, setStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/health`, { credentials: 'include' })
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        const parsed = healthResponseSchema.safeParse(json);
        if (!parsed.success) setStatus('offline');
        else setStatus(parsed.data.ok && parsed.data.db ? 'connected' : 'db-offline');
      })
      .catch(() => {
        if (!cancelled) setStatus('offline');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const label = {
    checking: 'Checking API…',
    connected: 'API connected',
    'db-offline': 'Database offline',
    offline: 'API offline',
  }[status];
  const dot = {
    checking: 'bg-muted',
    connected: 'bg-health',
    'db-offline': 'bg-[#FCA5A5]',
    offline: 'bg-[#FCA5A5]',
  }[status];

  return (
    <main className="mx-auto min-h-dvh max-w-[390px] px-[18px] pt-12">
      <p className="text-[13px] text-muted">Step 1.2 · database</p>
      <h1 className="text-[26px] font-bold">GraphX Hub</h1>
      <div className="mt-4 flex items-center gap-3 rounded-[20px] border border-card-border bg-card p-5">
        <span className={`size-2.5 rounded-full ${dot}`} aria-hidden="true" />
        <span role="status">{label}</span>
      </div>
    </main>
  );
}
