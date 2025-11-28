import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

// Load env from parent directory
dotenv.config({ path: path.join(__dirname, '../../.env') });

const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL_NAME || 'gemini-1.5-flash';

console.log('API Key present:', !!apiKey);
console.log('Model Name:', modelName);

async function testGemini() {
    if (!apiKey) {
        console.error('No API key found!');
        return;
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: modelName });

        // Replicating the history structure from index.ts/geminiClient.ts
        // System prompt mapped to 'user', then actual user message mapped to 'user'
        const contents = [
            { role: 'user', parts: [{ text: "You are a helpful, concise AI assistant." }] },
            { role: 'user', parts: [{ text: "hi..." }] }
        ];

        console.log('Sending message to Gemini with history:', JSON.stringify(contents, null, 2));
        const result = await model.generateContentStream({
            contents: contents,
        });

        console.log('Stream started. Receiving chunks...');
        for await (const chunk of result.stream) {
            process.stdout.write(chunk.text());
        }
        console.log('\nStream complete.');
    } catch (error: any) {
        console.error('Error testing Gemini:', error);
        if (error.response) {
            console.error('Error details:', JSON.stringify(error.response, null, 2));
        }
    }
}

testGemini();
