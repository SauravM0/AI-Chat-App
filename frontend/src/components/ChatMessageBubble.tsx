import type { Message } from '../types/chat';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useState } from 'react';

interface ChatMessageBubbleProps {
    message: Message;
}

export const ChatMessageBubble = ({ message }: ChatMessageBubbleProps) => {
    const isUser = message.role === 'user';
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(message.content).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 group`}>
            <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 relative ${isUser
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-none shadow-sm'
                    }`}
            >
                {!isUser && (
                    <button
                        type="button"
                        onClick={handleCopy}
                        className="absolute top-2 right-2 text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        aria-label="Copy message"
                        title="Copy message"
                    >
                        {copied ? (
                            <span className="font-bold text-green-500">Copied!</span>
                        ) : (
                            "Copy"
                        )}
                    </button>
                )}

                {isUser ? (
                    <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                ) : (
                    <div className="text-sm prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-slate-200 dark:prose-pre:bg-slate-800 prose-pre:p-0 prose-pre:rounded-lg">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                code({ node, inline, className, children, ...props }: any) {
                                    const match = /language-(\w+)/.exec(className || '')
                                    return !inline && match ? (
                                        <div className="relative group/code">
                                            <pre className={`${className} p-3 rounded-lg overflow-x-auto bg-slate-200 dark:bg-slate-900 my-2`}>
                                                <code className={className} {...props}>
                                                    {children}
                                                </code>
                                            </pre>
                                            <button
                                                className="absolute top-2 right-2 text-xs text-slate-500 dark:text-slate-400 opacity-0 group-hover/code:opacity-100 transition-opacity bg-slate-300 dark:bg-slate-800 px-1.5 py-0.5 rounded"
                                                onClick={() => {
                                                    navigator.clipboard.writeText(String(children).replace(/\n$/, ''))
                                                }}
                                            >
                                                Copy
                                            </button>
                                        </div>
                                    ) : (
                                        <code className={`${className} bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded text-xs font-mono`} {...props}>
                                            {children}
                                        </code>
                                    )
                                }
                            }}
                        >
                            {message.content}
                        </ReactMarkdown>
                    </div>
                )}
                <span className={`text-[10px] block mt-1 opacity-70 ${isUser ? 'text-blue-100' : 'text-slate-400 dark:text-slate-400'}`}>
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
            </div>
        </div>
    );
};
