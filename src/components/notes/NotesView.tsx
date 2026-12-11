import React, { useState } from 'react';
import {
  StickyNote,
  Plus,
  Search,
  Pin,
  Tag,
  Folder,
  BookOpen,
  Sparkles,
  Inbox,
  Brain,
  Trash2,
  Edit2,
  Check,
  RotateCcw,
} from 'lucide-react';
import { Course, Flashcard, Note } from '../../types/index.ts';
import { calculateNextSpacedRepetition } from '../../utils/rules.ts';

interface NotesViewProps {
  notes: Note[];
  flashcards: Flashcard[];
  courses: Course[];
  onSaveNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
  onSaveFlashcard: (card: Flashcard) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  flashcards,
  courses,
  onSaveNote,
  onDeleteNote,
  onSaveFlashcard,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [selectedFolderFilter, setSelectedFolderFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'notes' | 'inbox' | 'flashcards'>('notes');

  // Quick capture state
  const [quickCaptureText, setQuickCaptureText] = useState('');

  // Note Modal
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formCourseId, setFormCourseId] = useState<string>('');
  const [formTopic, setFormTopic] = useState('');
  const [formFolder, setFormFolder] = useState('Summaries');
  const [formTags, setFormTags] = useState('');
  const [formPinned, setFormPinned] = useState(false);

  // Flashcard review modal
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    if (activeTab === 'inbox') {
      if (n.folder !== 'Study Inbox') return false;
    } else {
      if (selectedCourseFilter !== 'all' && n.courseId !== selectedCourseFilter) return false;
      if (selectedFolderFilter !== 'all' && n.folder !== selectedFolderFilter) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = n.title.toLowerCase().includes(q);
      const matchContent = n.content.toLowerCase().includes(q);
      const matchTags = n.tags.some((t) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchContent && !matchTags) return false;
    }
    return true;
  });

  // Sort: pinned first, then newest
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const handleQuickCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCaptureText.trim()) return;

    const newNote: Note = {
      id: `n-${Date.now()}`,
      title: quickCaptureText.slice(0, 40),
      content: quickCaptureText.trim(),
      folder: 'Study Inbox',
      tags: ['Quick Capture', 'Inbox'],
      isPinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSaveNote(newNote);
    setQuickCaptureText('');
  };

  const openCreateNoteModal = () => {
    setEditingNote(null);
    setFormTitle('');
    setFormContent('');
    setFormCourseId(courses[0]?.id || '');
    setFormTopic('');
    setFormFolder('Summaries');
    setFormTags('');
    setFormPinned(false);
    setIsNoteModalOpen(true);
  };

  const openEditNoteModal = (note: Note) => {
    setEditingNote(note);
    setFormTitle(note.title);
    setFormContent(note.content);
    setFormCourseId(note.courseId || '');
    setFormTopic(note.topic || '');
    setFormFolder(note.folder || 'Summaries');
    setFormTags(note.tags.join(', '));
    setFormPinned(note.isPinned);
    setIsNoteModalOpen(true);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() && !formContent.trim()) return;

    const parsedTags = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const noteToSave: Note = {
      id: editingNote ? editingNote.id : `n-${Date.now()}`,
      title: formTitle.trim() || 'Untitled Note',
      content: formContent.trim(),
      courseId: formCourseId || undefined,
      topic: formTopic || undefined,
      folder: formFolder,
      tags: parsedTags,
      isPinned: formPinned,
      createdAt: editingNote ? editingNote.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSaveNote(noteToSave);
    setIsNoteModalOpen(false);
  };

  // Spaced Repetition handling
  const handleRateFlashcard = (quality: number) => {
    const card = flashcards[currentCardIndex];
    if (!card) return;

    const nextSM2 = calculateNextSpacedRepetition(
      card.intervalDays,
      card.repetitions,
      card.easeFactor,
      quality
    );

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + nextSM2.intervalDays);

    const updatedCard: Flashcard = {
      ...card,
      intervalDays: nextSM2.intervalDays,
      repetitions: nextSM2.repetitions,
      easeFactor: nextSM2.easeFactor,
      nextReviewDate: nextDate.toISOString().split('T')[0],
      lastReviewedAt: new Date().toISOString(),
    };

    onSaveFlashcard(updatedCard);
    setIsAnswerRevealed(false);

    if (currentCardIndex + 1 < flashcards.length) {
      setCurrentCardIndex(currentCardIndex + 1);
    } else {
      setIsReviewModalOpen(false);
      setCurrentCardIndex(0);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-4 md:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#18222A] border border-[#253340] rounded-2xl p-4 md:p-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <StickyNote className="w-4 h-4 text-[#8E9CB7]" />
            <h1 className="text-xl md:text-2xl font-bold text-[#DAE1EE]">Study Knowledge Base</h1>
          </div>
          <p className="text-xs text-[#B4C0D5]">
            Quick thought capture, course notes, revision summaries, and spaced-repetition flashcards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCurrentCardIndex(0);
              setIsAnswerRevealed(false);
              setIsReviewModalOpen(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#10161A] hover:bg-[#23323E] border border-[#8E9CB7]/40 text-[#8E9CB7] hover:text-[#DAE1EE] text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Brain className="w-4 h-4" /> Spaced Drill ({flashcards.length})
          </button>

          <button
            type="button"
            onClick={openCreateNoteModal}
            className="px-4 py-2 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs shadow-md transition-transform active:scale-95 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> New Note
          </button>
        </div>
      </div>

      {/* Quick Capture Input Box */}
      <form onSubmit={handleQuickCapture} className="w-full">
        <div className="bg-[#18222A] border border-[#253340] focus-within:border-[#8E9CB7] rounded-2xl p-2.5 flex items-center gap-2 transition-all shadow-md">
          <Inbox className="w-4 h-4 text-[#8E9CB7] ml-2 shrink-0" />
          <input
            type="text"
            placeholder="Quick capture: formula, office hour question, or concept (saves straight to Inbox)..."
            value={quickCaptureText}
            onChange={(e) => setQuickCaptureText(e.target.value)}
            className="flex-1 bg-transparent text-xs md:text-sm text-[#DAE1EE] placeholder-[#566680] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!quickCaptureText.trim()}
            className="px-3.5 py-1.5 rounded-xl bg-[#566680] hover:bg-[#8E9CB7] disabled:opacity-40 text-xs font-semibold text-[#DAE1EE] transition-colors shrink-0"
          >
            Capture
          </button>
        </div>
      </form>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-[#253340] pb-2 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('notes')}
          className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
            activeTab === 'notes' ? 'bg-[#8E9CB7] text-[#10161A]' : 'text-[#566680] hover:text-[#DAE1EE]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> All Notes ({notes.filter((n) => n.folder !== 'Study Inbox').length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('inbox')}
          className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
            activeTab === 'inbox' ? 'bg-[#8E9CB7] text-[#10161A]' : 'text-[#566680] hover:text-[#DAE1EE]'
          }`}
        >
          <Inbox className="w-3.5 h-3.5" /> Study Inbox ({notes.filter((n) => n.folder === 'Study Inbox').length})
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#18222A]/80 border border-[#253340] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#566680]" />
          <input
            type="text"
            placeholder="Search notes, formulas, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#10161A] border border-[#253340] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none focus:border-[#8E9CB7]"
          />
        </div>

        {activeTab === 'notes' && (
          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by Course"
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
              className="bg-[#10161A] border border-[#253340] text-[#DAE1EE] rounded-lg px-2.5 py-1.5 focus:outline-none"
            >
              <option value="all">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code || c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Folder"
              value={selectedFolderFilter}
              onChange={(e) => setSelectedFolderFilter(e.target.value)}
              className="bg-[#10161A] border border-[#253340] text-[#DAE1EE] rounded-lg px-2.5 py-1.5 focus:outline-none"
            >
              <option value="all">All Folders</option>
              <option value="Summaries">Summaries</option>
              <option value="Formulas">Formulas</option>
              <option value="Session Notes">Session Notes</option>
            </select>
          </div>
        )}
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sortedNotes.length === 0 ? (
          <div className="col-span-full bg-[#18222A] border border-[#253340] rounded-2xl p-8 text-center">
            <StickyNote className="w-10 h-10 text-[#566680] mx-auto mb-2" />
            <h3 className="text-sm font-bold text-[#DAE1EE]">No Notes Found</h3>
            <p className="text-xs text-[#566680] mt-1 mb-4">
              Capture your first study insight or adjust your filters.
            </p>
          </div>
        ) : (
          sortedNotes.map((note) => {
            const course = courses.find((c) => c.id === note.courseId);
            return (
              <div
                key={note.id}
                className="bg-[#18222A] border border-[#253340] hover:border-[#384A5C] rounded-2xl p-4 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {course && (
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold"
                          style={{
                            backgroundColor: `${course.color}20`,
                            color: course.color,
                          }}
                        >
                          {course.code || course.name}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded text-[10px] bg-[#10161A] text-[#566680] border border-[#253340] flex items-center gap-1">
                        <Folder className="w-2.5 h-2.5" />
                        {note.folder || 'Notes'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {note.isPinned && (
                        <Pin className="w-3.5 h-3.5 text-[#8E9CB7] fill-[#8E9CB7]" />
                      )}
                      <button
                        type="button"
                        aria-label="Edit Note"
                        onClick={() => openEditNoteModal(note)}
                        className="p-1 rounded text-[#566680] hover:text-[#DAE1EE]"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete Note"
                        onClick={() => onDeleteNote(note.id)}
                        className="p-1 rounded text-[#566680] hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-[#DAE1EE] mb-1.5">{note.title}</h3>

                  <div className="text-xs text-[#B4C0D5] leading-relaxed line-clamp-4 whitespace-pre-line font-mono bg-[#10161A]/60 p-2.5 rounded-xl border border-[#253340]/40">
                    {note.content}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#253340]/50 flex items-center justify-between text-[11px] text-[#566680]">
                  <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                  {note.tags && note.tags.length > 0 && (
                    <div className="flex items-center gap-1">
                      <Tag className="w-2.5 h-2.5" />
                      <span>{note.tags.slice(0, 2).join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Note Creation / Edit Modal */}
      {isNoteModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-edit-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10161A]/85 backdrop-blur-sm overflow-y-auto"
        >
          <div className="w-full max-w-lg bg-[#18222A] border border-[#253340] rounded-2xl p-6 shadow-2xl my-8">
            <h2 id="note-edit-title" className="text-lg font-bold text-[#DAE1EE] mb-4">
              {editingNote ? 'Edit Study Note' : 'Create Study Note'}
            </h2>

            <form onSubmit={handleSaveNote} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Spectral Theorem Summary & Proof Steps"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none focus:border-[#8E9CB7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Course</label>
                  <select
                    value={formCourseId}
                    onChange={(e) => setFormCourseId(e.target.value)}
                    className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none"
                  >
                    <option value="">(No Course)</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code || c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Folder</label>
                  <select
                    value={formFolder}
                    onChange={(e) => setFormFolder(e.target.value)}
                    className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none"
                  >
                    <option value="Summaries">Summaries</option>
                    <option value="Formulas">Formulas</option>
                    <option value="Session Notes">Session Notes</option>
                    <option value="Study Inbox">Study Inbox</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Content (Markdown supported)</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Record core definitions, theorems, derivation steps, or exam reminders..."
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full bg-[#10161A] border border-[#253340] rounded-xl p-3 text-xs text-[#DAE1EE] focus:outline-none focus:border-[#8E9CB7] font-mono resize-none"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-[#B4C0D5] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formPinned}
                    onChange={(e) => setFormPinned(e.target.checked)}
                    className="accent-[#8E9CB7]"
                  />
                  <span>Pin to top of knowledge base</span>
                </label>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsNoteModalOpen(false)}
                    className="px-4 py-2 text-xs text-[#566680] hover:text-[#DAE1EE]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs"
                  >
                    {editingNote ? 'Update Note' : 'Save Note'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Spaced Repetition Flashcard Reviewer Modal */}
      {isReviewModalOpen && flashcards.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="flashcard-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10161A]/85 backdrop-blur-md"
        >
          <div className="w-full max-w-lg bg-[#18222A] border border-[#253340] rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-[#8E9CB7]" />
                <h3 id="flashcard-modal-title" className="text-sm font-bold text-[#DAE1EE]">
                  Spaced Repetition Review (Card {currentCardIndex + 1}/{flashcards.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="text-xs text-[#566680] hover:text-[#DAE1EE]"
              >
                Close
              </button>
            </div>

            {/* Card Content */}
            <div className="bg-[#10161A] border border-[#253340] rounded-2xl p-6 min-h-[180px] flex flex-col justify-center text-center mb-6">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E9CB7] mb-2 block">
                Prompt / Question
              </span>
              <p className="text-base font-bold text-[#DAE1EE] leading-snug">
                {flashcards[currentCardIndex]?.question}
              </p>

              {isAnswerRevealed && (
                <div className="mt-4 pt-4 border-t border-[#253340] text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1 block">
                    Answer / Key Concept
                  </span>
                  <p className="text-sm text-[#B4C0D5] leading-relaxed">
                    {flashcards[currentCardIndex]?.answer}
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            {!isAnswerRevealed ? (
              <button
                type="button"
                onClick={() => setIsAnswerRevealed(true)}
                className="w-full py-3 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-sm transition-colors"
              >
                Reveal Answer
              </button>
            ) : (
              <div className="space-y-2">
                <span className="text-[11px] text-[#566680] text-center block">
                  How well did you recall this item? (SM-2 Algorithm)
                </span>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => handleRateFlashcard(1)}
                    className="py-2.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 hover:bg-red-900/60 font-semibold text-xs"
                  >
                    Again (1d)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRateFlashcard(3)}
                    className="py-2.5 rounded-xl bg-[#10161A] border border-[#253340] text-[#B4C0D5] hover:bg-[#23323E] font-semibold text-xs"
                  >
                    Hard
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRateFlashcard(4)}
                    className="py-2.5 rounded-xl bg-[#566680] hover:bg-[#8E9CB7] text-[#DAE1EE] font-semibold text-xs"
                  >
                    Good
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRateFlashcard(5)}
                    className="py-2.5 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs"
                  >
                    Easy
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
