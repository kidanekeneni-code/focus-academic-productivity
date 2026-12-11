import React, { useState } from 'react';
import { Send, Info, Trash2, BookmarkPlus, Sparkles, Check } from 'lucide-react';
import { ChatMessage, Course, Note } from '../../types/index.ts';
import { getLocalTodayIso } from '../../utils/rules.ts';

interface StudyChatSectionProps {
  messages: ChatMessage[];
  courses: Course[];
  onSendMessage: (userText: string) => void;
  onClearChat: () => void;
  onSaveAsNote: (note: Note) => void;
}

const QUICK_PROMPTS = [
  'Break down the chain rule with 2 practice problems',
  'Quiz me on the 4 stages of mitosis (PMAT)',
  'Compare Merge Sort vs Insertion Sort step by step',
  'Help me make a 30-minute exam review plan',
];

export const StudyChatSection: React.FC<StudyChatSectionProps> = ({
  messages,
  courses,
  onSendMessage,
  onClearChat,
  onSaveAsNote,
}) => {
  const [draft, setDraft] = useState('');
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSendMessage(cleaned);
    setDraft('');
  };

  const handleCopyToNote = (msg: ChatMessage) => {
    const todayIso = getLocalTodayIso();
    onSaveAsNote({
      id: `note_${Date.now()}`,
      title: `Study Question: ${msg.text.slice(0, 42)}${msg.text.length > 42 ? '...' : ''}`,
      content: msg.text,
      courseId: courses[0]?.id,
      tags: ['Study Chat'],
      isPinned: false,
      createdAt: todayIso,
      updatedAt: todayIso,
    });
    setSavedIds((prev) => ({ ...prev, [msg.id]: true }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">Study Chat</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Draft study questions, save prompts to Notes, or connect a live AI key later.
          </p>
        </div>

        <button
          type="button"
          onClick={onClearChat}
          className="btn-glass min-h-[42px] px-3.5 py-2 inline-flex items-center gap-1.5 text-xs cursor-pointer"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          Clear History
        </button>
      </div>

      {/* Honest AI Status Banner — never fakes AI answers */}
      <div
        role="note"
        className="glass-card-warm p-4 flex items-start gap-3 text-xs sm:text-sm"
      >
        <Info className="w-5 h-5 text-[#FF8A3D] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold text-[var(--text-primary)]">
            Live AI replies are currently offline (no paid API key required)
          </p>
          <p className="text-[var(--text-secondary)] leading-relaxed">
            Real Gemini AI answers require a configured server API key and active quota. Focus will
            never fabricate or fake AI answers—questions you type here are saved on your device so
            you can organize them or send any question straight to your Notes.
          </p>
        </div>
      </div>

      {/* Quick Starter Chips */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => setDraft(prompt)}
            className="glass-tile px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" aria-hidden="true" />
            <span>{prompt}</span>
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <section className="glass-card p-4 sm:p-5 flex flex-col gap-3 min-h-[300px] max-h-[440px] overflow-y-auto">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const alreadySaved = Boolean(savedIds[msg.id]);
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-gradient-to-br from-[#3B82F6] to-[#2563EB] text-white shadow-[0_6px_18px_rgba(46,124,246,0.35)]'
                    : 'bg-[var(--bg-subtle)] border border-[var(--border-card)] text-[var(--text-primary)]'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
              </div>
              {isUser && (
                <button
                  type="button"
                  onClick={() => handleCopyToNote(msg)}
                  disabled={alreadySaved}
                  className="mt-1.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[#60A5FA] inline-flex items-center gap-1 cursor-pointer disabled:opacity-70"
                >
                  {alreadySaved ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      Saved to Notes
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      Save question to Notes
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </section>

      {/* Composer */}
      <form onSubmit={handleSubmit} className="glass-card p-3 flex items-center gap-2.5">
        <label htmlFor="study-chat-input" className="sr-only">
          Type a study question
        </label>
        <input
          id="study-chat-input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask a study question or save a topic to look up..."
          className="flex-1 min-h-[46px] px-3.5 py-2 glass-input text-sm"
        />
        <button
          type="submit"
          aria-label="Send study question"
          className="btn-blue min-h-[46px] px-5 py-2 inline-flex items-center gap-2 text-sm cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
};
