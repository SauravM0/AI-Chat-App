import { GoogleGenerativeAI, Content } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

// Ensure .env is loaded from the root of the project (parent of backend) or backend root
// Assuming running from backend/
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL_NAME || 'gemini-1.5-flash';

console.log('[GeminiClient] Initializing...');
console.log('[GeminiClient] API Key present:', !!apiKey);
console.log('[GeminiClient] Model Name:', modelName);

if (!apiKey) {
    console.warn('Warning: GEMINI_API_KEY is not set in environment variables.');
}

const genAI = new GoogleGenerativeAI(apiKey || '');
const model = genAI.getGenerativeModel({ model: modelName });

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export async function streamGeminiResponse(
    messages: ChatMessage[],
    onChunk: (text: string) => void,
    onComplete: () => void,
    onError: (err: unknown) => void
): Promise<void> {
    try {
        // Convert internal ChatMessage format to Gemini Content format
        // System prompt is usually handled via systemInstruction in getGenerativeModel,
        // but for simple chat context we can prepend it or use the proper API if supported.
        // For this implementation, we'll map 'system' to 'user' with a prefix or just filter it
        // if we want to use the systemInstruction config (which is cleaner).
        // However, to keep it dynamic per request without re-initializing the model every time,
        // we can just include it as the first part of the history or use the generateContentStream with systemInstruction if we re-init.

        // Let's use the simple approach of mapping history.
        // Gemini expects roles 'user' and 'model'.

        const geminiHistory: Content[] = messages.map((msg) => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }],
        }));

        console.log('[GeminiClient] Sending request to Gemini with history length:', geminiHistory.length);
        // console.log('[GeminiClient] History:', JSON.stringify(geminiHistory, null, 2));

        const result = await model.generateContentStream({
            contents: geminiHistory,
        });

        console.log('[GeminiClient] Stream started');

        for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            console.log(`[GeminiClient] Chunk received: "${chunkText}"`);
            if (chunkText) {
                onChunk(chunkText);
            }
        }

        console.log('[GeminiClient] Stream complete');
        onComplete();
    } catch (error: any) {
        console.error('Error streaming Gemini response:', error);
        if (error.response) {
            console.error('Error response details:', JSON.stringify(error.response, null, 2));
        }
        onError(error);
    }
}
