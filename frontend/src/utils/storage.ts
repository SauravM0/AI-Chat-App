import type { Message } from '../types/chat';

const STORAGE_KEYS = {
    MESSAGES: 'ai_chat_messages',
    THEME: 'ai_chat_theme',
    SESSION_NOTE: 'ai_chat_session_note',
} as const;

export type Theme = 'light' | 'dark';

export function saveMessages(messages: Message[]): void {
    try {
        if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
        }
    } catch (error) {
        console.error('Failed to save messages:', error);
    }
}

export function loadMessages(): Message[] {
    try {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem(STORAGE_KEYS.MESSAGES);
            return stored ? JSON.parse(stored) : [];
        }
    } catch (error) {
        console.error('Failed to load messages:', error);
    }
    return [];
}

export function saveTheme(theme: Theme): void {
    try {
        if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.THEME, theme);
        }
    } catch (error) {
        console.error('Failed to save theme:', error);
    }
}

export function loadTheme(): Theme | null {
    try {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem(STORAGE_KEYS.THEME);
            return (stored === 'light' || stored === 'dark') ? stored : null;
        }
    } catch (error) {
        console.error('Failed to load theme:', error);
    }
    return null;
}

export function saveSessionNote(note: string): void {
    try {
        if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.SESSION_NOTE, note);
        }
    } catch (error) {
        console.error('Failed to save session note:', error);
    }
}

export function loadSessionNote(): string {
    try {
        if (typeof window !== 'undefined') {
            return localStorage.getItem(STORAGE_KEYS.SESSION_NOTE) || '';
        }
    } catch (error) {
        console.error('Failed to load session note:', error);
    }
    return '';
}
