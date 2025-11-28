const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:4000');

ws.on('open', () => {
    console.log('Connected to WebSocket');
    ws.send(JSON.stringify({ type: 'user_message', content: 'Hello, are you working?' }));
});

ws.on('message', (data) => {
    const parsed = JSON.parse(data);
    console.log('Received:', parsed);
    if (parsed.type === 'assistant_complete') {
        console.log('Test complete');
        ws.close();
    }
});

ws.on('error', (err) => {
    console.error('WebSocket error:', err);
});

ws.on('close', () => {
    console.log('Disconnected');
});
