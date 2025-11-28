import { useState, useEffect } from 'react';
import type { Message, ConnectionStatus } from './types/chat';
import { ChatMessageList } from './components/ChatMessageList';
import { ChatInput } from './components/ChatInput';
import { TypingIndicator } from './components/TypingIndicator';
import { useWebSocketChat } from './hooks/useWebSocketChat';
import {
  saveMessages,
  loadMessages,
  saveTheme,
  loadTheme,
  saveSessionNote,
  loadSessionNote,
  type Theme
} from './utils/storage';

function App() {
  const [messages, setMessages] = useState<Message[]>(() => loadMessages());
  const [currentAssistantMessageId, setCurrentAssistantMessageId] = useState<string | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [sessionNote, setSessionNote] = useState(() => loadSessionNote());
  const [theme, setTheme] = useState<Theme>(() => loadTheme() || 'dark');

  const generateId = () => Date.now().toString() + Math.random().toString(16).slice(2);

  // Theme Effect
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persistence Effects
  useEffect(() => {
    saveMessages(messages);
  }, [messages]);

  useEffect(() => {
    saveSessionNote(sessionNote);
  }, [sessionNote]);

  const {
    connectionStatus,
    isStreaming,
    lastError,
    sendUserMessage,
    sendReset,
    manualReconnect,
  } = useWebSocketChat({
    onAssistantChunk: (chunk) => {
      setMessages((prev) => {
        if (!currentAssistantMessageId) return prev;
        return prev.map((msg) =>
          msg.id === currentAssistantMessageId
            ? { ...msg, content: msg.content + chunk }
            : msg
        );
      });
    },
    onAssistantComplete: () => {
      setCurrentAssistantMessageId(null);
    },
    onErrorMessage: (message) => {
      setCurrentAssistantMessageId(null);
      setGlobalError(message);
    },
    onStatusChange: (status) => {
      if (status === 'connected') {
        setGlobalError(null);
      }
    }
  });

  const handleSendMessage = (content: string) => {
    if (!content.trim()) return;

    setGlobalError(null);

    const now = new Date().toISOString();

    let finalContent = content;
    if (messages.length === 0 && sessionNote.trim()) {
      finalContent = `[Instruction: ${sessionNote.trim()}]\n\n${content}`;
    }

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: finalContent,
      timestamp: now,
    };

    setMessages((prev) => [...prev, userMessage]);

    const assistantMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: now,
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setCurrentAssistantMessageId(assistantMessage.id);

    sendUserMessage(finalContent);
  };

  const handleReset = () => {
    setMessages([]);
    setCurrentAssistantMessageId(null);
    setGlobalError(null);
    // Optional: clear session note on reset? Let's keep it for now as per plan.
    sendReset();
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const getStatusColor = (status: ConnectionStatus) => {
    switch (status) {
      case 'connected': return 'bg-green-500';
      case 'connecting': return 'bg-yellow-500';
      case 'disconnected': return 'bg-slate-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-slate-500';
    }
  };

  const getStatusText = (status: ConnectionStatus) => {
    switch (status) {
      case 'connected': return 'Connected';
      case 'connecting': return 'Connecting...';
      case 'disconnected': return 'Disconnected';
      case 'error': return 'Error';
      default: return 'Unknown';
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-900 bg-slate-100 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 font-sans transition-colors duration-200">
      <div className="w-full max-w-3xl h-[85vh] bg-white dark:bg-slate-800 rounded-2xl shadow-lg flex flex-col overflow-hidden border border-slate-200 dark:border-slate-700 relative transition-colors duration-200">

        {/* Global Error Banner */}
        {(globalError || lastError) && (
          <div className="bg-red-600/90 text-white text-xs px-3 py-2 text-center absolute top-0 w-full z-10 flex justify-between items-center">
            <span>{globalError || lastError}</span>
            <button onClick={() => setGlobalError(null)} className="text-white hover:text-red-200 font-bold px-2">✕</button>
          </div>
        )}

        {/* Header */}
        <div className="py-3 px-4 border-b border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm flex flex-col gap-2 transition-colors duration-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-slate-800 dark:text-white">AI Chat App</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Phase 5 – Persistence & Polish</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="ml-2 inline-flex items-center justify-center rounded-full border border-slate-600 px-2 py-1 text-[10px] text-slate-600 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
              </button>

              <div
                className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900/50 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700/50 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-900/70 transition-colors"
                onClick={() => (connectionStatus === 'disconnected' || connectionStatus === 'error') && manualReconnect()}
                title={connectionStatus === 'disconnected' || connectionStatus === 'error' ? "Click to reconnect" : ""}
              >
                <div className={`w-2 h-2 rounded-full ${getStatusColor(connectionStatus)} ${connectionStatus === 'connecting' ? 'animate-pulse' : ''}`} />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {getStatusText(connectionStatus)}
                  {(connectionStatus === 'disconnected' || connectionStatus === 'error') && " ↻"}
                </span>
              </div>
              <button
                onClick={handleReset}
                className="text-xs bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-md transition-colors border border-slate-300 dark:border-slate-600"
              >
                Reset Chat
              </button>
            </div>
          </div>

          {/* Session Note Input (Only visible if chat is empty) */}
          {messages.length === 0 && (
            <input
              type="text"
              value={sessionNote}
              onChange={(e) => setSessionNote(e.target.value)}
              placeholder="Optional: Add session instructions (e.g., 'Be concise', 'Act like a pirate')"
              className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-500/50 placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-colors"
            />
          )}
        </div>

        {/* Message List */}
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 p-8 text-center">
            <div className="text-4xl mb-4 opacity-50">💬</div>
            <p className="text-sm">Start a conversation by asking anything...</p>
          </div>
        ) : (
          <ChatMessageList messages={messages} />
        )}

        {/* Typing Indicator */}
        {isStreaming && <TypingIndicator />}

        {/* Input Area */}
        <ChatInput
          onSend={handleSendMessage}
          disabled={isStreaming || connectionStatus !== 'connected'}
        />
      </div>
    </div>
  );
}

export default App;
