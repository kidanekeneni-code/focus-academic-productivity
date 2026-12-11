import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pin,
  Pencil,
  Trash2,
  X,
  RotateCw,
  BookOpen,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { Course, Flashcard, Note } from '../../types/index.ts';
import {
  addDaysIso,
  calculateNextSpacedRepetition,
  formatFriendlyDate,
  getLocalTodayIso,
} from '../../utils/rules.ts';

interface NotesSectionProps {
  notes: Note[];
  flashcards: Flashcard[];
  courses: Course[];
  onSaveNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
  onSaveFlashcard: (card: Flashcard) => void;
  onDeleteFlashcard: (cardId: string) => void;
}

export const NotesSection: React.FC<NotesSectionProps> = ({
  notes,
  flashcards,
  courses,
  onSaveNote,
  onDeleteNote,
  onSaveFlashcard,
  onDeleteFlashcard,
}) => {
  const todayIso = getLocalTodayIso();
  const activeCourses = courses.filter((c) => !c.archived);

  const [subTab, setSubTab] = useState<'notes' | 'cards'>('notes');
  const [search, setSearch] = useState('');

  // Note modal state
  const [noteModal, setNoteModal] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteCourseId, setNoteCourseId] = useState(activeCourses[0]?.id || courses[0]?.id || 'course_math');
  const [noteError, setNoteError] = useState('');

  // Flashcard state
  const [cardModal, setCardModal] = useState(false);
  const [cardQuestion, setCardQuestion] = useState('');
  const [cardAnswer, setCardAnswer] = useState('');
  const [cardCourseId, setCardCourseId] = useState(activeCourses[0]?.id || courses[0]?.id || 'course_math');
  const [cardError, setCardError] = useState('');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? notes.filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q)
        )
      : notes;
    return [...list].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [notes, search]);

  const openNewNote = () => {
    setEditingNote(null);
    setNoteTitle('');
    setNoteContent('');
    setNoteCourseId(activeCourses[0]?.id || courses[0]?.id || 'course_math');
    setNoteError('');
    setNoteModal(true);
  };

  const openEditNote = (note: Note) => {
    setEditingNote(note);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setNoteCourseId(note.courseId || activeCourses[0]?.id || 'course_math');
    setNoteError('');
    setNoteModal(true);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) {
      setNoteError('Please enter a note title.');
      return;
    }
    const next: Note = editingNote
      ? {
          ...editingNote,
          title: noteTitle.trim(),
          content: noteContent.trim(),
          courseId: noteCourseId,
          updatedAt: todayIso,
        }
      : {
          id: `note_${Date.now()}`,
          title: noteTitle.trim(),
          content: noteContent.trim(),
          courseId: noteCourseId,
          tags: [],
          isPinned: false,
          createdAt: todayIso,
          updatedAt: todayIso,
        };
    onSaveNote(next);
    setNoteModal(false);
  };

  const handleTogglePin = (note: Note) => {
    onSaveNote({ ...note, isPinned: !note.isPinned, updatedAt: todayIso });
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardQuestion.trim() || !cardAnswer.trim()) {
      setCardError('Please fill in both the question and answer.');
      return;
    }
    const next: Flashcard = {
      id: `fc_${Date.now()}`,
      courseId: cardCourseId,
      question: cardQuestion.trim(),
      answer: cardAnswer.trim(),
      intervalDays: 1,
      repetitions: 0,
      easeFactor: 2.5,
      nextReviewDate: todayIso,
    };
    onSaveFlashcard(next);
    setCardQuestion('');
    setCardAnswer('');
    setCardModal(false);
  };

  const handleReviewCard = (card: Flashcard, quality: 2 | 4 | 5) => {
    const res = calculateNextSpacedRepetition(
      card.intervalDays,
      card.repetitions,
      card.easeFactor,
      quality
    );
    const nextDate = addDaysIso(todayIso, res.intervalDays);
    onSaveFlashcard({
      ...card,
      intervalDays: res.intervalDays,
      repetitions: res.repetitions,
      easeFactor: res.easeFactor,
      nextReviewDate: nextDate,
      lastReviewedAt: new Date().toISOString(),
    });
    setFlippedIds((prev) => ({ ...prev, [card.id]: false }));
    setReviewFeedback(
      `Card reviewed! Next review scheduled for ${formatFriendlyDate(nextDate, todayIso)}.`
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">Notes &amp; Flashcards</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Keep key study notes and flip quick review cards anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (subTab === 'notes' ? openNewNote() : setCardModal(true))}
          className="btn-blue min-h-[46px] px-4 py-2 inline-flex items-center gap-2 text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{subTab === 'notes' ? 'New Note' : 'New Flashcard'}</span>
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab('notes')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer border ${
            subTab === 'notes'
              ? 'bg-[#3B82F6]/25 border-[#60A5FA] text-[var(--text-primary)]'
              : 'glass-tile text-[var(--text-secondary)]'
          }`}
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          Notes ({notes.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('cards')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer border ${
            subTab === 'cards'
              ? 'bg-[#FF8A3D]/25 border-[#FF8A3D] text-[var(--text-primary)]'
              : 'glass-tile text-[var(--text-secondary)]'
          }`}
        >
          <Layers className="w-4 h-4" aria-hidden="true" />
          Flashcards ({flashcards.length})
        </button>
      </div>

      {subTab === 'notes' ? (
        <>
          {/* Search */}
          <div className="relative">
            <Search
              className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="w-full min-h-[46px] pl-10 pr-4 py-2 glass-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredNotes.length === 0 ? (
              <div className="md:col-span-2 glass-card p-8 text-center">
                <p className="text-base font-bold text-[var(--text-primary)]">No notes found</p>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  Create a note to save formulas, summaries, or class reminders.
                </p>
              </div>
            ) : (
              filteredNotes.map((note) => {
                const course = courses.find((c) => c.id === note.courseId);
                return (
                  <article
                    key={note.id}
                    className="glass-card glass-card-hover p-5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {course && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] mb-1">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: course.color }}
                              />
                              {course.name}
                            </span>
                          )}
                          <h3 className="text-base font-bold text-[var(--text-primary)]">{note.title}</h3>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleTogglePin(note)}
                            aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer ${
                              note.isPinned
                                ? 'bg-[#FF8A3D]/20 text-[#FF8A3D]'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            <Pin className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditNote(note)}
                            aria-label={`Edit note ${note.title}`}
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteNote(note.id)}
                            aria-label={`Delete note ${note.title}`}
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line mt-2 leading-relaxed">
                        {note.content}
                      </p>
                    </div>

                    <p className="text-[11px] font-medium text-[var(--text-muted)] pt-2 border-t border-[var(--border-card)]">
                      Updated {formatFriendlyDate(note.updatedAt, todayIso)}
                    </p>
                  </article>
                );
              })
            )}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          {reviewFeedback && (
            <div
              role="status"
              className="glass-card px-4 py-3 border-emerald-400/40 flex items-center justify-between gap-2 text-sm"
            >
              <span className="flex items-center gap-2 text-emerald-300 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                {reviewFeedback}
              </span>
              <button
                type="button"
                onClick={() => setReviewFeedback(null)}
                className="text-xs text-[var(--text-secondary)] cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {flashcards.length === 0 ? (
              <div className="md:col-span-2 glass-card p-8 text-center">
                <p className="text-base font-bold text-[var(--text-primary)]">No flashcards yet</p>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  Create question-and-answer cards to test yourself before exams.
                </p>
              </div>
            ) : (
              flashcards.map((card) => {
                const course = courses.find((c) => c.id === card.courseId);
                const flipped = Boolean(flippedIds[card.id]);
                const dueNow = card.nextReviewDate <= todayIso;
                return (
                  <article
                    key={card.id}
                    className={`p-5 flex flex-col justify-between gap-4 ${
                      dueNow ? 'glass-card-warm' : 'glass-card'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text-secondary)] inline-flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: course?.color || '#3B82F6' }}
                        />
                        {course?.name || 'Study'}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg ${
                            dueNow
                              ? 'bg-[#FF8A3D]/25 text-[#FFB47A]'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {dueNow ? 'Due Today' : `Review ${formatFriendlyDate(card.nextReviewDate, todayIso)}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteFlashcard(card.id)}
                          aria-label="Delete flashcard"
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setFlippedIds((prev) => ({ ...prev, [card.id]: !prev[card.id] }))
                      }
                      className="text-left p-4 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)] min-h-[116px] flex flex-col justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
                        {flipped ? 'Answer' : 'Question'}
                      </span>
                      <p className="text-base font-bold text-[var(--text-primary)] leading-snug">
                        {flipped ? card.answer : card.question}
                      </p>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
                        <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                        Tap card to flip
                      </span>
                    </button>

                    {flipped && (
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => handleReviewCard(card, 2)}
                          className="btn-danger min-h-[40px] text-xs cursor-pointer"
                        >
                          Review Again
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReviewCard(card, 4)}
                          className="btn-glass min-h-[40px] text-xs cursor-pointer"
                        >
                          Good
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReviewCard(card, 5)}
                          className="btn-blue min-h-[40px] text-xs cursor-pointer"
                        >
                          Easy
                        </button>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Note Modal */}
      {noteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-md glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="note-modal-title" className="text-xl font-extrabold text-[var(--text-primary)]">
                {editingNote ? 'Edit Note' : 'New Study Note'}
              </h3>
              <button
                type="button"
                aria-label="Close note dialog"
                onClick={() => setNoteModal(false)}
                className="w-10 h-10 rounded-xl glass-tile flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSaveNote} className="space-y-4">
              <div>
                <label htmlFor="note-title" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Title
                </label>
                <input
                  id="note-title"
                  type="text"
                  autoFocus
                  value={noteTitle}
                  onChange={(e) => {
                    setNoteTitle(e.target.value);
                    setNoteError('');
                  }}
                  placeholder="e.g. Key Derivatives"
                  className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                />
                {noteError && <p className="text-xs font-semibold text-rose-400 mt-1">{noteError}</p>}
              </div>
              <div>
                <label htmlFor="note-course" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Subject
                </label>
                <select
                  id="note-course"
                  value={noteCourseId}
                  onChange={(e) => setNoteCourseId(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#0B1626] text-white">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="note-body" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Notes
                </label>
                <textarea
                  id="note-body"
                  rows={5}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write your summary, steps, or examples..."
                  className="w-full p-3.5 glass-input text-sm resize-y"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setNoteModal(false)} className="btn-glass min-h-[44px] px-4 text-sm cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="btn-blue min-h-[44px] px-5 text-sm cursor-pointer">
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Flashcard Modal */}
      {cardModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="card-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-md glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="card-modal-title" className="text-xl font-extrabold text-[var(--text-primary)]">
                New Flashcard
              </h3>
              <button
                type="button"
                aria-label="Close flashcard dialog"
                onClick={() => setCardModal(false)}
                className="w-10 h-10 rounded-xl glass-tile flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSaveCard} className="space-y-4">
              <div>
                <label htmlFor="fc-course" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Subject
                </label>
                <select
                  id="fc-course"
                  value={cardCourseId}
                  onChange={(e) => setCardCourseId(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#0B1626] text-white">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="fc-question" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Question (front)
                </label>
                <input
                  id="fc-question"
                  type="text"
                  autoFocus
                  value={cardQuestion}
                  onChange={(e) => {
                    setCardQuestion(e.target.value);
                    setCardError('');
                  }}
                  placeholder="e.g. What is the powerhouse of the cell?"
                  className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                />
              </div>
              <div>
                <label htmlFor="fc-answer" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Answer (back)
                </label>
                <textarea
                  id="fc-answer"
                  rows={3}
                  value={cardAnswer}
                  onChange={(e) => {
                    setCardAnswer(e.target.value);
                    setCardError('');
                  }}
                  placeholder="e.g. Mitochondria"
                  className="w-full p-3.5 glass-input text-sm"
                />
                {cardError && <p className="text-xs font-semibold text-rose-400 mt-1">{cardError}</p>}
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setCardModal(false)} className="btn-glass min-h-[44px] px-4 text-sm cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="btn-blue min-h-[44px] px-5 text-sm cursor-pointer">
                  Save Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
