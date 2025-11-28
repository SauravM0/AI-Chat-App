import React from 'react';

export const TypingIndicator: React.FC = () => {
    return (
        <div className="flex items-center gap-2 px-4 pb-3 text-xs text-slate-400">
            <span>Assistant is typing</span>
            <span className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.2s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.1s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" />
            </span>
        </div>
    );
};
