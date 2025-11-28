import WebSocket from 'ws';

const ws = new WebSocket('ws://localhost:4000');

ws.on('open', () => {
    console.log('Connected to WebSocket');
    // Send a message
    ws.send(JSON.stringify({ type: 'user_message', content: 'Hello, are you working?' }));
});

ws.on('message', (data) => {
    const message = JSON.parse(data.toString());
    if (message.type === 'assistant_chunk') {
        process.stdout.write(message.content);
    } else {
        console.log('\nReceived non-chunk:', message);
    }

    if (message.type === 'assistant_complete') {
        console.log('\nResponse complete. Closing connection.');
        ws.close();
    }
});

ws.on('error', (err) => {
    console.error('WebSocket error:', err);
});

ws.on('close', () => {
    console.log('Connection closed');
});
