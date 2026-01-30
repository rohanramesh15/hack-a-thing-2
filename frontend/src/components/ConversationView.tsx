import { useEffect, useRef } from 'react';
import { Message } from '../types';

interface ConversationViewProps {
  messages: Message[];
  isAITalking: boolean;
  streamingMessage?: { spanish: string; english: string } | null;
}

export default function ConversationView({ messages, isAITalking, streamingMessage }: ConversationViewProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-4">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-400">
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <p className="text-lg">Start a conversation!</p>
            <p className="text-sm mt-2">Tap the button below to start speaking in Spanish</p>
          </div>
        </div>
      ) : (
        <>
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-2xl px-5 py-3 rounded-lg shadow-md ${
                  message.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gradient-to-br from-green-50 to-green-100 text-gray-900 border border-green-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <p className="text-sm font-semibold">
                    {message.role === 'user' ? '🗣️ You' : '🎓 Spanish Tutor'}
                  </p>
                  {message.role === 'assistant' && (
                    <span className="text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded-full font-medium">
                      Spanish
                    </span>
                  )}
                </div>
                {message.role === 'assistant' ? (
                  <>
                    <div className="mb-2">
                      <p className="text-xs text-green-700 font-semibold mb-1">🇪🇸 Spanish (spoken):</p>
                      <p className="text-base leading-relaxed font-medium">{message.content}</p>
                    </div>
                    {message.translation && (
                      <div className="mt-2 pt-2 border-t border-green-200">
                        <p className="text-xs text-gray-600 font-semibold mb-1">🇺🇸 English Translation:</p>
                        <p className="text-sm text-gray-700 italic leading-relaxed">{message.translation}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-base leading-relaxed">{message.content}</p>
                )}
                <p className={`text-xs mt-2 ${message.role === 'user' ? 'opacity-80' : 'text-gray-500'}`}>
                  {new Date(message.created_at).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}

          {isAITalking && (
            <div className="flex justify-start">
              <div className="max-w-2xl px-5 py-3 rounded-lg shadow-md bg-gradient-to-br from-green-50 to-green-100 border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <p className="text-sm font-semibold text-gray-900">🎓 Spanish Tutor</p>
                  <span className="text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded-full font-medium">
                    Speaking...
                  </span>
                </div>

                {streamingMessage && streamingMessage.spanish ? (
                  <>
                    <div className="mb-2">
                      <p className="text-xs text-green-700 font-semibold mb-1">🇪🇸 Spanish (spoken):</p>
                      <p className="text-base leading-relaxed font-medium">{streamingMessage.spanish}</p>
                    </div>
                    {streamingMessage.english && (
                      <div className="mt-2 pt-2 border-t border-green-200">
                        <p className="text-xs text-gray-600 font-semibold mb-1">🇺🇸 English Translation:</p>
                        <p className="text-sm text-gray-700 italic leading-relaxed">{streamingMessage.english}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                )}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </>
      )}
    </div>
  );
}
