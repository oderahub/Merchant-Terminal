import { useState, useEffect, useCallback } from 'react';

export type LogEntry = {
  type: 'info' | 'success' | 'error' | 'agent' | 'system';
  message: string;
  category?: string;
  ts: string;
};

export function useTerminal() {
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      message: `> ${message}`,
      type,
      ts: new Date().toLocaleTimeString(),
    };
    setLogs((prev) => [...prev, newLog].slice(-1000));
  }, []);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;

    const connect = () => {
      // Default to localhost:3000 for local dev if env is missing
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
      const wsProtocol = baseUrl.startsWith('https') ? 'wss' : 'ws';
      const wsUrl = `${wsProtocol}://${baseUrl.replace(/^https?:\/\//, '')}/ws`;

      ws = new WebSocket(wsUrl);

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          addLog(data.message, data.type || 'info');
        } catch {
          addLog(event.data, 'info');
        }
      };

      ws.onopen = () => addLog('Terminal Link Established.', 'system');
      ws.onerror = () => addLog('Terminal Link Error. Retrying...', 'error');
      ws.onclose = () => {
        addLog('Terminal Link Closed. Reconnecting in 2s...', 'system');
        reconnectTimeout = setTimeout(connect, 2000);
      };
    };

    connect();

    return () => {
      if (ws) ws.close();
      clearTimeout(reconnectTimeout);
    };
  }, [addLog]);

  return { logs, addLog };
}
