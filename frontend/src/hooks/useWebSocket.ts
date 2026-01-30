import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

const BACKEND_WS_URL = import.meta.env.VITE_BACKEND_WS_URL || 'ws://localhost:8000';

interface UseWebSocketReturn {
  sendMessage: (message: any) => void;
  isConnected: boolean;
  lastMessage: any;
  error: string | null;
}

export function useWebSocket(onMessage?: (message: any) => void): UseWebSocketReturn {
  const { session } = useAuth();
  const wsRef = useRef<WebSocket | null>(null);
  const onMessageRef = useRef(onMessage);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Update the ref when onMessage changes, but don't reconnect
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  const sendMessage = useCallback((message: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.error('WebSocket is not connected');
    }
  }, []);

  useEffect(() => {
    if (!session?.access_token) {
      console.log('No session token, skipping WebSocket connection');
      return;
    }

    // Prevent duplicate connections
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
      console.log('WebSocket already connected or connecting');
      return;
    }

    let isCancelled = false;

    const wsUrl = `${BACKEND_WS_URL}/ws`;
    console.log('Connecting to WebSocket:', wsUrl);

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      if (isCancelled) return;

      console.log('✅ WebSocket connected');
      setIsConnected(true);
      setError(null);

      // Send authentication message
      ws.send(JSON.stringify({
        type: 'auth',
        access_token: session.access_token
      }));
    };

    ws.onmessage = (event) => {
      if (isCancelled) return;

      try {
        const message = JSON.parse(event.data);
        setLastMessage(message);

        if (onMessageRef.current) {
          onMessageRef.current(message);
        }

        // Handle connection confirmation
        if (message.type === 'connected') {
          console.log('✅ Authenticated with backend');
        }

        // Handle errors
        if (message.type === 'error') {
          // OpenAI errors have structure: {type: 'error', error: {message: '...'}}
          // Backend errors have structure: {type: 'error', message: '...'}
          let errorMsg = 'Unknown error occurred';

          if (message.error && typeof message.error === 'object') {
            // OpenAI error format
            errorMsg = message.error.message || JSON.stringify(message.error);
          } else if (message.message) {
            // Backend error format
            errorMsg = message.message;
          }

          console.error('WebSocket error:', errorMsg);
          console.error('Full error object:', message);
          setError(errorMsg);
        }
      } catch (err) {
        console.error('Failed to parse WebSocket message:', err);
      }
    };

    ws.onerror = (event) => {
      if (isCancelled) return;
      console.error('WebSocket error:', event);
      setError('WebSocket connection error');
    };

    ws.onclose = () => {
      if (isCancelled) return;
      console.log('🔌 WebSocket disconnected');
      setIsConnected(false);
    };

    return () => {
      isCancelled = true;
      console.log('Cleaning up WebSocket connection');
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
      if (wsRef.current === ws) {
        wsRef.current = null;
      }
    };
  }, [session]);

  return {
    sendMessage,
    isConnected,
    lastMessage,
    error
  };
}
