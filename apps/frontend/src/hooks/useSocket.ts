import { useEffect, useRef, useState } from 'react';
import { useUser } from '@repo/store/useUser';

const WS_URL = import.meta.env.VITE_APP_WS_URL ?? 'ws://localhost:8080';

const MAX_RECONNECT_ATTEMPTS = 10;
const MAX_BACKOFF_MS = 15000;

export const useSocket = () => {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const user = useUser();

  // Tracks whether reconnection should be attempted.
  // Set to false on intentional cleanup (component unmount) to prevent
  // orphaned reconnect timers from firing after the hook is destroyed.
  const shouldReconnectRef = useRef(true);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!user) return;

    shouldReconnectRef.current = true;
    reconnectAttemptsRef.current = 0;

    const connect = () => {
      const ws = new WebSocket(`${WS_URL}?token=${user.token}`);

      ws.onopen = () => {
        reconnectAttemptsRef.current = 0;
        setSocket(ws);
      };

      ws.onclose = () => {
        setSocket(null);

        // Only auto-reconnect if the hook is still mounted
        if (
          shouldReconnectRef.current &&
          reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS
        ) {
          const delay = Math.min(
            1000 * Math.pow(2, reconnectAttemptsRef.current),
            MAX_BACKOFF_MS,
          );
          reconnectTimerRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            connect();
          }, delay);
        }
      };

      ws.onerror = () => {
        // onerror is always followed by onclose, so just let onclose handle retry.
        // Closing explicitly here ensures onclose fires promptly.
        ws.close();
      };
    };

    connect();

    return () => {
      // Intentional cleanup — prevent reconnect attempts
      shouldReconnectRef.current = false;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      setSocket((prev) => {
        if (prev) {
          prev.close();
        }
        return null;
      });
    };
  }, [user]);

  return socket;
};
