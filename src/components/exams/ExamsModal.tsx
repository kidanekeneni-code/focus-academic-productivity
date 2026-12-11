import React, { useState } from 'react';
import { Award, Plus, Calendar, Star, CheckCircle2, Circle, X, Trash2 } from 'lucide-react';
import { Course, Exam, ExamTopic, Priority } from '../../types/index.ts';

interface ExamsModalProps {
  isOpen: boolean;
  onClose: () => void;
  exams: Exam[];
  courses: Course[];
  onSaveExam: (exam: Exam) => void;
}

export const ExamsModal: React.FC<ExamsModalProps> = ({
  isOpen,
  onClose,
  exams,
  courses,
  onSaveExam,
}) => {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState<string>(exams[0]?.id || '');

  // Form Fields
  const [formTitle, setFormTitle] = useState('');
  const [formCourseId, setFormCourseId] = useState(courses[0]?.id || '');
  const [formDate, setFormDate] = useState('2026-11-10');
  const [formImportance, setFormImportance] = useState<Priority>('high');
  const [formTargetGrade, setFormTargetGrade] = useState('A');
  const [formNotes, setFormNotes] = useState('');

  const [newTopicName, setNewTopicName] = useState('');

  if (!isOpen) return null;

  const currentExam = exams.find((e) => e.id === selectedExamId) || exams[0];
  const examCourse = currentExam ? courses.find((c) => c.id === currentExam.courseId) : null;

  const today = new Date('2026-10-26').getTime();
  const examDate = currentExam ? new Date(currentExam.examDate).getTime() : today;
  const daysRemaining = Math.max(0, Math.ceil((examDate - today) / (1000 * 60 * 60 * 24)));

  const reviewedTopics = currentExam?.topics.filter((t) => t.reviewed).length || 0;
  const totalTopics = currentExam?.topics.length || 0;
  const prepProgress = totalTopics > 0 ? Math.round((reviewedTopics / totalTopics) * 100) : 0;

  const handleToggleTopic = (topicId: string) => {
    if (!currentExam) return;
    const updatedTopics = currentExam.topics.map((t) =>
      t.id === topicId ? { ...t, reviewed: !t.reviewed } : t
    );
    onSaveExam({ ...currentExam, topics: updatedTopics });
  };

  const handleSetConfidence = (topicId: string, rating: number) => {
    if (!currentExam) return;
    const updatedTopics = currentExam.topics.map((t) =>
      t.id === topicId ? { ...t, confidence: rating } : t
    );
    onSaveExam({ ...currentExam, topics: updatedTopics });
  };

  const handleAddTopic = () => {
    if (!newTopicName.trim() || !currentExam) return;
    const newTopic: ExamTopic = {
      id: `et-${Date.now()}`,
      name: newTopicName.trim(),
      confidence: 3,
      reviewed: false,
    };
    onSaveExam({
      ...currentExam,
      topics: [...currentExam.topics, newTopic],
    });
    setNewTopicName('');
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formCourseId) return;

    const newExam: Exam = {
      id: `ex-${Date.now()}`,
      courseId: formCourseId,
      title: formTitle.trim(),
      examDate: formDate,
      importance: formImportance,
      targetGrade: formTargetGrade,
      notes: formNotes,
      topics: [
        { id: `et-1`, name: 'Core Foundations & Definitions', confidence: 3, reviewed: false },
        { id: `et-2`, name: 'Formulas & Mathematical Proofs', confidence: 2, reviewed: false },
      ],
    };

    onSaveExam(newExam);
    setSelectedExamId(newExam.id);
    setIsAddOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exams-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10161A]/85 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-[#18222A] border border-[#253340] rounded-2xl p-6 shadow-2xl my-8 text-[#DAE1EE]">
        <div className="flex items-center justify-between pb-3 border-b border-[#253340] mb-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 id="exams-modal-title" className="text-lg font-bold">
              Exam Preparation & Topic Mastery
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close Modal"
            onClick={onClose}
            className="p-1 rounded-lg text-[#566680] hover:text-[#DAE1EE]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Exam Selectors */}
        <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#566680] font-semibold">Select Exam:</span>
            <select
              aria-label="Select Exam"
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="bg-[#10161A] border border-[#253340] rounded-xl px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title} ({ex.examDate})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setIsAddOpen(!isAddOpen)}
            className="px-3 py-1.5 rounded-xl bg-[#566680] hover:bg-[#8E9CB7] text-[#DAE1EE] text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Plan New Exam
          </button>
        </div>

        {/* Add Exam Form if Open */}
        {isAddOpen && (
          <form onSubmit={handleCreateExam} className="bg-[#10161A] border border-[#253340] rounded-xl p-4 mb-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8E9CB7]">
              New Exam Target
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Exam Title (e.g. CS 301 Midterm 1)"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="bg-[#18222A] border border-[#253340] rounded-lg px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
              />
              <select
                value={formCourseId}
                onChange={(e) => setFormCourseId(e.target.value)}
                className="bg-[#18222A] border border-[#253340] rounded-lg px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code || c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input
                type="date"
                required
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="bg-[#18222A] border border-[#253340] rounded-lg px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
              />
              <select
                value={formImportance}
                onChange={(e) => setFormImportance(e.target.value as Priority)}
                className="bg-[#18222A] border border-[#253340] rounded-lg px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
              >
                <option value="urgent">Urgent Priority</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
              </select>
              <input
                type="text"
                placeholder="Target Grade (e.g. A)"
                value={formTargetGrade}
                onChange={(e) => setFormTargetGrade(e.target.value)}
                className="bg-[#18222A] border border-[#253340] rounded-lg px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-3 py-1 text-xs text-[#566680]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#8E9CB7] text-[#10161A] font-bold text-xs"
              >
                Add Exam
              </button>
            </div>
          </form>
        )}

        {/* Current Exam Card Details */}
        {currentExam && (
          <div className="space-y-4">
            <div className="bg-[#10161A] border border-[#253340] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-bold"
                    style={{
                      backgroundColor: `${examCourse?.color || '#8E9CB7'}20`,
                      color: examCourse?.color || '#DAE1EE',
                    }}
                  >
                    {examCourse?.code || examCourse?.name}
                  </span>
                  <span className="text-xs text-[#566680] flex items-center gap-1 font-mono">
                    <Calendar className="w-3.5 h-3.5" /> {currentExam.examDate}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#DAE1EE]">{currentExam.title}</h3>
                {currentExam.notes && (
                  <p className="text-xs text-[#B4C0D5] mt-1">{currentExam.notes}</p>
                )}
              </div>

              {/* Countdown Pill */}
              <div className="flex items-center gap-3">
                <div className="bg-[#18222A] border border-[#253340] rounded-xl px-4 py-2 text-center">
                  <span className="text-2xl font-black text-amber-400 font-mono block">
                    {daysRemaining}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-[#566680]">Days Left</span>
                </div>
                <div className="bg-[#18222A] border border-[#253340] rounded-xl px-4 py-2 text-center">
                  <span className="text-2xl font-black text-[#8E9CB7] font-mono block">
                    {prepProgress}%
                  </span>
                  <span className="text-[10px] uppercase font-bold text-[#566680]">Reviewed</span>
                </div>
              </div>
            </div>

            {/* Topics Mastery List with Confidence Stars */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#8E9CB7]">
                  Topic Confidence & Revision Checklist
                </h4>
                <span className="text-xs text-[#566680]">
                  {reviewedTopics} of {totalTopics} chapters mastered
                </span>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {currentExam.topics.map((topic) => (
                  <div
                    key={topic.id}
                    className="bg-[#10161A] border border-[#253340] rounded-xl p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 flex-1">
                      <button
                        type="button"
                        aria-label={topic.reviewed ? 'Mark Unreviewed' : 'Mark Reviewed'}
                        onClick={() => handleToggleTopic(topic.id)}
                        className="text-[#566680] hover:text-emerald-400"
                      >
                        {topic.reviewed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </button>
                      <span className={`font-medium ${topic.reviewed ? 'line-through text-[#566680]' : 'text-[#DAE1EE]'}`}>
                        {topic.name}
                      </span>
                    </div>

                    {/* 1-5 Star Self-Rated Confidence */}
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-[#566680] mr-1">Confidence:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          aria-label={`Rate ${star} star`}
                          onClick={() => handleSetConfidence(topic.id, star)}
                          className={`p-0.5 ${star <= topic.confidence ? 'text-amber-400 fill-amber-400' : 'text-[#253340]'}`}
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Topic Input */}
              <div className="flex items-center gap-2 mt-3">
                <input
                  type="text"
                  placeholder="Add another exam chapter or topic..."
                  value={newTopicName}
                  onChange={(e) => setNewTopicName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTopic();
                    }
                  }}
                  className="flex-1 bg-[#10161A] border border-[#253340] rounded-xl px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddTopic}
                  className="px-3 py-1.5 rounded-xl bg-[#566680] hover:bg-[#8E9CB7] text-xs font-semibold text-[#DAE1EE]"
                >
                  Add Chapter
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
