import React, { useState, type KeyboardEvent } from 'react';

interface ChatInputProps {
    onSend: (content: string) => void;
    disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, disabled }) => {
    const [value, setValue] = useState('');

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSend = () => {
        if (value.trim() && !disabled) {
            onSend(value.trim());
            setValue('');
        }
    };

    return (
        <div className="border-t border-slate-700 p-4 bg-slate-800">
            <div className="flex items-end gap-2">
                <textarea
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={disabled}
                    placeholder="Type a message..."
                    className="flex-1 bg-slate-900 text-slate-100 rounded-xl px-4 py-3 text-sm border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-[50px] max-h-[120px] disabled:opacity-50 disabled:cursor-not-allowed"
                    rows={1}
                />
                <button
                    onClick={handleSend}
                    disabled={!value.trim() || disabled}
                    className="inline-flex items-center justify-center rounded-xl px-4 py-3 text-sm font-medium bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Send
                </button>
            </div>
        </div>
    );
};
