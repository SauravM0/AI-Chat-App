import { useState, useEffect, useRef, useCallback } from 'react';

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

type WebSocketChatOptions = {
    onAssistantChunk: (chunk: string) => void;
    onAssistantComplete: () => void;
    onErrorMessage?: (message: string) => void;
    onStatusChange?: (status: ConnectionStatus) => void;
};

export function useWebSocketChat({
    onAssistantChunk,
    onAssistantComplete,
    onErrorMessage,
    onStatusChange,
}: WebSocketChatOptions) {
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
    const [isStreaming, setIsStreaming] = useState(false);
    const [lastError, setLastError] = useState<string | null>(null);
    const [shouldReconnect, setShouldReconnect] = useState(true);
    const [reconnectAttempts, setReconnectAttempts] = useState(0);

    const wsRef = useRef<WebSocket | null>(null);
    const MAX_RECONNECT_ATTEMPTS = 5;

    // Use refs for callbacks to avoid stale closures in the WebSocket effect
    const callbacksRef = useRef({
        onAssistantChunk,
        onAssistantComplete,
        onErrorMessage,
        onStatusChange
    });

    // Update refs whenever props change
    useEffect(() => {
        callbacksRef.current = {
            onAssistantChunk,
            onAssistantComplete,
            onErrorMessage,
            onStatusChange
        };
    }, [onAssistantChunk, onAssistantComplete, onErrorMessage, onStatusChange]);

    useEffect(() => {
        let isMounted = true;

        if (!shouldReconnect) {
            if (wsRef.current) {
                wsRef.current.close();
                wsRef.current = null;
            }
            setConnectionStatus('disconnected');
            return;
        }

        const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:4000';
        setConnectionStatus('connecting');
        callbacksRef.current.onStatusChange?.('connecting');

        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
            if (!isMounted) return;
            setConnectionStatus('connected');
            callbacksRef.current.onStatusChange?.('connected');
            setLastError(null);
            setReconnectAttempts(0);
        };

        ws.onmessage = (event) => {
            if (!isMounted) return;
            try {
                const data = JSON.parse(event.data);

                switch (data.type) {
                    case 'assistant_chunk':
                        callbacksRef.current.onAssistantChunk(data.content);
                        break;
                    case 'assistant_complete':
                        setIsStreaming(false);
                        callbacksRef.current.onAssistantComplete();
                        break;
                    case 'error':
                        setIsStreaming(false);
                        setLastError(data.message);
                        callbacksRef.current.onErrorMessage?.(data.message);
                        break;
                    case 'status':
                        if (data.status === 'reset_done') {
                            // Optional: could expose an onReset callback
                        }
                        break;
                }
            } catch (err) {
                console.error('Failed to parse WebSocket message:', err);
            }
        };

        ws.onerror = (event) => {
            if (!isMounted) return;
            console.error('WebSocket error:', event);
            // Don't set error status immediately if we are going to reconnect,
            // but do log it.
        };

        ws.onclose = () => {
            if (!isMounted) return;
            setIsStreaming(false);

            if (shouldReconnect) {
                if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
                    setConnectionStatus('disconnected'); // or 'connecting' to show we are trying
                    callbacksRef.current.onStatusChange?.('disconnected');

                    const delay = Math.min(5000, 1000 * (reconnectAttempts + 1));
                    console.log(`WebSocket closed. Reconnecting in ${delay}ms (Attempt ${reconnectAttempts + 1}/${MAX_RECONNECT_ATTEMPTS})`);

                    setTimeout(() => {
                        if (isMounted) {
                            setReconnectAttempts((prev) => prev + 1);
                        }
                    }, delay);
                } else {
                    setConnectionStatus('error');
                    setLastError('Connection failed after multiple attempts');
                    callbacksRef.current.onStatusChange?.('error');
                }
            } else {
                setConnectionStatus('disconnected');
                callbacksRef.current.onStatusChange?.('disconnected');
            }
        };

        return () => {
            isMounted = false;
            ws.close();
        };
    }, [shouldReconnect, reconnectAttempts]);

    const sendUserMessage = useCallback((content: string) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            setIsStreaming(true);
            wsRef.current.send(JSON.stringify({ type: 'user_message', content }));
        } else {
            const msg = 'WebSocket is not connected';
            setLastError(msg);
            onErrorMessage?.(msg);
        }
    }, [onErrorMessage]);

    const sendReset = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: 'reset' }));
        }
    }, []);

    const manualReconnect = useCallback(() => {
        setReconnectAttempts(0);
        setShouldReconnect(true);
        setLastError(null);
    }, []);

    const disconnect = useCallback(() => {
        setShouldReconnect(false);
    }, []);

    return {
        connectionStatus,
        isStreaming,
        lastError,
        sendUserMessage,
        sendReset,
        manualReconnect,
        disconnect
    };
}
