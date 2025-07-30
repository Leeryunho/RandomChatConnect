import { useEffect, useRef, useState, useCallback } from 'react';
import { WSMessage } from '@shared/schema';

export interface UseWebSocketReturn {
  isConnected: boolean;
  sendMessage: (message: WSMessage) => void;
  lastMessage: any;
  error: string | null;
  onlineCount: number;
  queueSize: number;
}

export function useWebSocket(onMessage?: (data: any) => void): UseWebSocketReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [onlineCount, setOnlineCount] = useState(0);
  const [queueSize, setQueueSize] = useState(0);
  const ws = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback(() => {
    // Prevent multiple connections
    if (ws.current?.readyState === WebSocket.CONNECTING || ws.current?.readyState === WebSocket.OPEN) {
      return;
    }
    
    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      console.log('Connecting to WebSocket:', wsUrl);
      ws.current = new WebSocket(wsUrl);
      
      ws.current.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        setError(null);
        reconnectAttempts.current = 0;
      };
      
      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setLastMessage(data);
          
          // Handle specific message types
          if (data.type === 'connection_established' || data.type === 'online_count_update') {
            if (data.data.onlineCount !== undefined) {
              setOnlineCount(data.data.onlineCount);
            }
            if (data.data.queueSize !== undefined) {
              setQueueSize(data.data.queueSize);
            }
          }
          
          if (data.type === 'queue_joined') {
            if (data.data.onlineCount !== undefined) {
              setOnlineCount(data.data.onlineCount);
            }
            if (data.data.waitingInQueue !== undefined) {
              setQueueSize(data.data.waitingInQueue);
            }
          }
          
          onMessage?.(data);
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };
      
      ws.current.onclose = (event) => {
        console.log('WebSocket disconnected', event.code, event.reason);
        setIsConnected(false);
        
        // Only reconnect for unexpected closures and if not already attempting
        if (event.code !== 1000 && event.code !== 1001 && reconnectAttempts.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000); // Max 30 seconds
          reconnectAttempts.current++;
          
          setTimeout(() => {
            if (!ws.current || ws.current.readyState === WebSocket.CLOSED) {
              connect();
            }
          }, delay);
        } else if (reconnectAttempts.current >= maxReconnectAttempts) {
          setError('Failed to connect to server');
        }
      };
      
      ws.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('Connection error occurred');
      };
    } catch (err) {
      setError('Failed to establish connection');
    }
  }, [onMessage]);

  const sendMessage = useCallback((message: WSMessage) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    } else {
      console.error('WebSocket is not connected');
    }
  }, []);

  useEffect(() => {
    connect();
    
    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [connect]);

  return {
    isConnected,
    sendMessage,
    lastMessage,
    error,
    onlineCount,
    queueSize,
  };
}
