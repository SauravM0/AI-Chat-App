import express from 'express';
import dotenv from 'dotenv';
import { WebSocketServer, WebSocket } from 'ws';
import { streamGeminiResponse, ChatMessage } from './geminiClient';

// Load environment variables
dotenv.config({ path: '../.env' });

const app = express();
const port = process.env.WS_SERVER_PORT || 4000;
const SYSTEM_PROMPT = process.env.SYSTEM_PROMPT || "You are a helpful, concise AI assistant.";

// HTTP Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', phase: 4 });
});

// Start HTTP server
const server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port} (Phase 4: Resilience + Context)`);
});

// Initialize WebSocket Server
const wss = new WebSocketServer({ server });

// Types for messages
type ClientToServerMessage =
    | { type: 'user_message'; content: string }
    | { type: 'reset' };

type ServerToClientMessage =
    | { type: 'assistant_chunk'; content: string }
    | { type: 'assistant_complete' }
    | { type: 'error'; message: string }
    | { type: 'status'; status: 'connected' | 'closing' | 'error' | 'reset_done' };

wss.on('connection', (ws: WebSocket) => {
    console.log('New WebSocket connection established');

    // Initialize history for this connection
    const history: ChatMessage[] = [
        { role: 'system', content: SYSTEM_PROMPT }
    ];

    // Send initial status
    const sendStatus = (status: 'connected' | 'closing' | 'error' | 'reset_done') => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'status', status }));
        }
    };

    sendStatus('connected');

    ws.on('message', async (data) => {
        try {
            const parsed = JSON.parse(data.toString()) as ClientToServerMessage;

            if (parsed.type === 'reset') {
                history.length = 0;
                history.push({ role: 'system', content: SYSTEM_PROMPT });
                console.log('History reset for connection');
                sendStatus('reset_done');
                return;
            }

            if (parsed.type === 'user_message') {
                const content = parsed.content?.trim();
                if (!content) return;

                console.log(`Received user message: ${content.substring(0, 50)}...`);

                // Add user message to history
                history.push({ role: 'user', content });

                // Optional: Trim history if too long (simple implementation)
                const MAX_HISTORY = 50;
                if (history.length > MAX_HISTORY) {
                    // Keep system prompt (index 0) and the last MAX_HISTORY - 1 messages
                    const systemMsg = history[0];
                    const recent = history.slice(-(MAX_HISTORY - 1));
                    history.length = 0;
                    history.push(systemMsg, ...recent);
                }

                let currentAssistantText = "";

                console.log(`[Server] Calling streamGeminiResponse for message: "${content.substring(0, 20)}..."`);

                await streamGeminiResponse(
                    history,
                    (chunk) => {
                        if (ws.readyState === WebSocket.OPEN) {
                            currentAssistantText += chunk;
                            ws.send(JSON.stringify({ type: 'assistant_chunk', content: chunk }));
                        }
                    },
                    () => {
                        if (ws.readyState === WebSocket.OPEN) {
                            // Add full assistant response to history
                            history.push({ role: 'assistant', content: currentAssistantText });
                            ws.send(JSON.stringify({ type: 'assistant_complete' }));
                        }
                    },
                    (err) => {
                        if (ws.readyState === WebSocket.OPEN) {
                            ws.send(JSON.stringify({ type: 'error', message: 'Failed to generate response.' }));
                        }
                    }
                );
            }
        } catch (error) {
            console.error('Error processing message:', error);
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
            }
        }
    });

    ws.on('close', () => {
        console.log('WebSocket connection closed');
    });

    ws.on('error', (err) => {
        console.error('WebSocket error:', err);
        sendStatus('error');
    });
});
