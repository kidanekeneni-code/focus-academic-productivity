import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Check, Star, X, RotateCw, Award, CheckCircle2 } from 'lucide-react';
import { Course, Exam, Flashcard } from '../../types/index.ts';
import {
  addDaysIso,
  calculateNextSpacedRepetition,
  diffDaysIso,
  formatFriendlyDate,
  getLocalTodayIso,
} from '../../utils/rules.ts';

interface ExamsSectionProps {
  exams: Exam[];
  flashcards: Flashcard[];
  courses: Course[];
  onSaveExam: (exam: Exam) => void;
  onDeleteExam: (examId: string) => void;
  onSaveFlashcard: (card: Flashcard) => void;
}

export const ExamsSection: React.FC<ExamsSectionProps> = ({
  exams,
  flashcards,
  courses,
  onSaveExam,
  onDeleteExam,
  onSaveFlashcard,
}) => {
  const todayIso = getLocalTodayIso();
  const activeCourses = courses.filter((c) => !c.archived);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState(activeCourses[0]?.id || courses[0]?.id || 'course_math');
  const [examDate, setExamDate] = useState(addDaysIso(todayIso, 7));
  const [topicsInput, setTopicsInput] = useState('');
  const [error, setError] = useState('');

  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [reviewedToast, setReviewedToast] = useState<string | null>(null);

  const sortedExams = useMemo(
    () => [...exams].sort((a, b) => a.examDate.localeCompare(b.examDate)),
    [exams]
  );

  const dueCards = useMemo(
    () => flashcards.filter((fc) => fc.nextReviewDate <= todayIso),
    [flashcards, todayIso]
  );

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter an exam name.');
      return;
    }
    const topicNames = topicsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newExam: Exam = {
      id: `exam_${Date.now()}`,
      title: title.trim(),
      courseId,
      examDate: examDate || addDaysIso(todayIso, 7),
      importance: 'high',
      topics:
        topicNames.length > 0
          ? topicNames.map((name, i) => ({
              id: `et_${Date.now()}_${i}`,
              name,
              confidence: 2,
              reviewed: false,
            }))
          : [{ id: `et_${Date.now()}_0`, name: 'Full Chapter Review', confidence: 2, reviewed: false }],
    };

    onSaveExam(newExam);
    setTitle('');
    setTopicsInput('');
    setModalOpen(false);
  };

  const toggleTopicReviewed = (exam: Exam, topicId: string) => {
    onSaveExam({
      ...exam,
      topics: exam.topics.map((t) =>
        t.id === topicId ? { ...t, reviewed: !t.reviewed } : t
      ),
    });
  };

  const setTopicConfidence = (exam: Exam, topicId: string, stars: number) => {
    onSaveExam({
      ...exam,
      topics: exam.topics.map((t) =>
        t.id === topicId ? { ...t, confidence: stars } : t
      ),
    });
  };

  const markCardReviewed = (card: Flashcard, quality: 2 | 4 | 5) => {
    const next = calculateNextSpacedRepetition(
      card.intervalDays,
      card.repetitions,
      card.easeFactor,
      quality
    );
    const nextDate = addDaysIso(todayIso, next.intervalDays);
    onSaveFlashcard({
      ...card,
      intervalDays: next.intervalDays,
      repetitions: next.repetitions,
      easeFactor: next.easeFactor,
      nextReviewDate: nextDate,
      lastReviewedAt: new Date().toISOString(),
    });
    setFlippedCardId(null);
    setReviewedToast(`Marked reviewed! We will show it again ${formatFriendlyDate(nextDate, todayIso)}.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">Exams &amp; Review</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Countdown to upcoming tests and check off review cards due today.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setTitle('');
            setExamDate(addDaysIso(todayIso, 7));
            setTopicsInput('');
            setError('');
            setModalOpen(true);
          }}
          className="btn-blue min-h-[46px] px-4 py-2 inline-flex items-center gap-2 text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Exam</span>
        </button>
      </div>

      {/* Review Cards Due Today */}
      <section className="glass-card-warm p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Review Cards Due Today ({dueCards.length})
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Tap a card to check the answer, then mark it reviewed.
            </p>
          </div>
        </div>

        {reviewedToast && (
          <div className="glass-tile px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-emerald-300">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              {reviewedToast}
            </span>
            <button type="button" onClick={() => setReviewedToast(null)} className="text-[var(--text-secondary)] cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {dueCards.length === 0 ? (
          <p className="text-sm text-emerald-300 font-semibold py-2">
            All review cards for today are done!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dueCards.map((card) => {
              const isFlipped = flippedCardId === card.id;
              const course = courses.find((c) => c.id === card.courseId);
              return (
                <div key={card.id} className="glass-tile p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-secondary)]">
                      {course?.name || 'Review'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setFlippedCardId(isFlipped ? null : card.id)}
                      className="inline-flex items-center gap-1 text-[#60A5FA] font-semibold cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                      {isFlipped ? 'Show Question' : 'Reveal Answer'}
                    </button>
                  </div>

                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {isFlipped ? card.answer : card.question}
                  </p>

                  {isFlipped && (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => markCardReviewed(card, 2)}
                        className="btn-danger min-h-[38px] text-xs cursor-pointer"
                      >
                        Hard
                      </button>
                      <button
                        type="button"
                        onClick={() => markCardReviewed(card, 4)}
                        className="btn-glass min-h-[38px] text-xs cursor-pointer"
                      >
                        Reviewed
                      </button>
                      <button
                        type="button"
                        onClick={() => markCardReviewed(card, 5)}
                        className="btn-blue min-h-[38px] text-xs cursor-pointer"
                      >
                        Easy
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Upcoming Exam Countdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sortedExams.length === 0 ? (
          <div className="md:col-span-2 glass-card p-8 text-center">
            <Award className="w-8 h-8 text-[#FF8A3D] mx-auto mb-2" aria-hidden="true" />
            <p className="text-base font-bold text-[var(--text-primary)]">No exams added yet</p>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Add your next test or quiz to see a live day countdown and topic checklist.
            </p>
          </div>
        ) : (
          sortedExams.map((exam) => {
            const course = courses.find((c) => c.id === exam.courseId);
            const daysLeft = diffDaysIso(todayIso, exam.examDate);
            const reviewedCount = exam.topics.filter((t) => t.reviewed).length;
            const readinessPct =
              exam.topics.length > 0 ? Math.round((reviewedCount / exam.topics.length) * 100) : 0;

            return (
              <article key={exam.id} className="glass-card p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: course?.color || '#3B82F6' }}
                      />
                      {course?.name || 'Exam'} · {formatFriendlyDate(exam.examDate, todayIso)}
                    </span>
                    <h3 className="text-lg font-extrabold text-[var(--text-primary)] mt-0.5">
                      {exam.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-3 py-1 rounded-xl bg-[#FF8A3D]/20 border border-[#FF8A3D]/40 text-xs font-extrabold font-mono-num text-[#FFB47A]">
                      {daysLeft <= 0 ? 'Today' : `${daysLeft}d left`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExam(exam.id)}
                      aria-label={`Delete ${exam.title}`}
                      className="w-8 h-8 rounded-lg glass-tile flex items-center justify-center text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                    <span>Topics reviewed</span>
                    <span className="font-mono-num font-bold text-[var(--text-primary)]">
                      {reviewedCount}/{exam.topics.length} ({readinessPct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div
                      style={{ width: `${Math.max(6, readinessPct)}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA]"
                    />
                  </div>
                </div>

                {/* Topics Checklist + Confidence Stars */}
                <div className="space-y-2">
                  {exam.topics.map((topic) => (
                    <div
                      key={topic.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--bg-subtle)]"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTopicReviewed(exam, topic.id)}
                        className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                            topic.reviewed
                              ? 'bg-[#3B82F6] border-[#60A5FA] text-white'
                              : 'border-[var(--text-muted)]'
                          }`}
                        >
                          {topic.reviewed && <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />}
                        </span>
                        <span
                          className={`text-xs sm:text-sm font-medium truncate ${
                            topic.reviewed ? 'line-through text-[var(--text-secondary)]' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {topic.name}
                        </span>
                      </button>

                      <div className="flex items-center gap-0.5 shrink-0" aria-label="Confidence rating">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setTopicConfidence(exam, topic.id, star)}
                            aria-label={`Set confidence ${star} out of 5`}
                            className="p-0.5 cursor-pointer"
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                star <= topic.confidence
                                  ? 'fill-[#F59E0B] text-[#F59E0B]'
                                  : 'text-[var(--text-muted)]/40'
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Add Exam Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exam-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-md glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="exam-modal-title" className="text-xl font-extrabold text-[var(--text-primary)]">
                Add Exam
              </h3>
              <button
                type="button"
                aria-label="Close exam dialog"
                onClick={() => setModalOpen(false)}
                className="w-10 h-10 rounded-xl glass-tile flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleAddExam} className="space-y-4">
              <div>
                <label htmlFor="exam-title" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Exam Name
                </label>
                <input
                  id="exam-title"
                  type="text"
                  autoFocus
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g. Biology Midterm"
                  className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                />
                {error && <p className="text-xs font-semibold text-rose-400 mt-1">{error}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="exam-course" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                    Subject
                  </label>
                  <select
                    id="exam-course"
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full min-h-[46px] px-3 py-2 glass-input text-sm"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#0B1626] text-white">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="exam-date" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                    Exam Date
                  </label>
                  <input
                    id="exam-date"
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full min-h-[46px] px-3 py-2 glass-input text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="exam-topics" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Topics to Review (comma separated)
                </label>
                <input
                  id="exam-topics"
                  type="text"
                  value={topicsInput}
                  onChange={(e) => setTopicsInput(e.target.value)}
                  placeholder="e.g. Mitosis, Enzymes, Genetics"
                  className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-glass min-h-[44px] px-4 text-sm cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="btn-blue min-h-[44px] px-5 text-sm cursor-pointer">
                  Save Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
