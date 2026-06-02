import { useEffect, useRef, useState } from 'react';
import { logsApi } from '../api/client';
import type { LogEntry } from '../types';

const MAX_LOGS = 500;

function getLevelLabel(level: LogEntry['level']): string {
  if (typeof level === 'number') {
    if (level === 10) return 'DEBUG';
    if (level === 20) return 'INFO';
    if (level === 30) return 'WARNING';
    if (level === 40) return 'ERROR';
    if (level === 50) return 'CRITICAL';
  }

  return String(level || 'INFO').toUpperCase();
}

function getLevelEmoji(level: LogEntry['level']): string {
  const label = getLevelLabel(level);

  if (label === 'ERROR' || label === 'CRITICAL') return '⛔';
  if (label === 'WARNING' || label === 'WARN') return '⚠️';
  if (label === 'DEBUG') return '🔍';
  return 'ℹ️';
}

function formatTime(ts: number): string {
  return new Date(ts * 1000).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lastIdRef = useRef<string | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    const loadLogs = async () => {
      try {
        const response = await logsApi.get({
          after: lastIdRef.current || undefined,
          limit: lastIdRef.current ? MAX_LOGS : 200,
        });

        if (cancelled) return;

        if (response.data.length > 0) {
          lastIdRef.current = response.data[response.data.length - 1]._id;
          setLogs((current) => [...current, ...response.data].slice(-MAX_LOGS));
        }
        setError(null);
      } catch (requestError: any) {
        if (!cancelled) {
          setError(requestError.response?.data?.error || requestError.message || 'Ошибка загрузки лога');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadLogs();
    const timer = window.setInterval(loadLogs, 1000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ block: 'end' });
  }, [logs]);

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-normal text-gray-900">Лог</h2>
        <div className="text-xs text-gray-500">
          {loading ? 'Загрузка...' : `${logs.length} сообщений`}
        </div>
      </div>

      <div className="bg-[#1C1C1C] text-[#DBDBDB] rounded-lg shadow-md p-4 min-h-[32rem] max-h-[70vh] overflow-y-auto font-mono text-[0.8rem] leading-[1.5]">
        {error && (
          <div className="text-red-400 mb-2">
            ⛔ {error}
          </div>
        )}

        {!loading && logs.length === 0 && !error && (
          <div className="text-gray-500">Лог пуст</div>
        )}

        {logs.map((log) => (
          <div key={log._id} className="whitespace-pre-wrap break-words">
            <span className="text-[#a9a9a9]">{formatTime(log.ts)}</span>{' '}
            <span>{getLevelEmoji(log.level)}</span>{' '}
            <span>{String(log.message)}</span>
          </div>
        ))}
        <div ref={logEndRef} />
      </div>
    </div>
  );
}
