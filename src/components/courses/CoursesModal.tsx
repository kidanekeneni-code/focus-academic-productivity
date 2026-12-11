import React, { useState } from 'react';
import { BookOpen, Plus, Trash2, Edit2, Archive, RotateCcw, X, Check } from 'lucide-react';
import { Course, Semester } from '../../types/index.ts';

interface CoursesModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: Course[];
  semesters: Semester[];
  onSaveCourse: (course: Course) => void;
  onDeleteCourse: (courseId: string) => void;
}

export const CoursesModal: React.FC<CoursesModalProps> = ({
  isOpen,
  onClose,
  courses,
  semesters,
  onSaveCourse,
  onDeleteCourse,
}) => {
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formColor, setFormColor] = useState('#8E9CB7');
  const [formInstructor, setFormInstructor] = useState('');
  const [formSemesterId, setFormSemesterId] = useState(semesters[0]?.id || '');
  const [formTopicsText, setFormTopicsText] = useState('');
  const [formGoalHours, setFormGoalHours] = useState(12);

  if (!isOpen) return null;

  const paletteColors = [
    { name: 'Periwinkle Blossom', hex: '#8E9CB7' },
    { name: 'Movie Magic', hex: '#B4C0D5' },
    { name: 'Dana', hex: '#566680' },
    { name: 'Timid Blue', hex: '#DAE1EE' },
  ];

  const openCreate = () => {
    setEditingCourse(null);
    setFormName('');
    setFormCode('');
    setFormColor('#8E9CB7');
    setFormInstructor('');
    setFormSemesterId(semesters[0]?.id || '');
    setFormTopicsText('');
    setFormGoalHours(12);
    setIsFormOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditingCourse(course);
    setFormName(course.name);
    setFormCode(course.code);
    setFormColor(course.color);
    setFormInstructor(course.instructor || '');
    setFormSemesterId(course.semesterId);
    setFormTopicsText(course.topics.join('\n'));
    setFormGoalHours(course.studyGoalHours || 12);
    setIsFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const parsedTopics = formTopicsText
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);

    const courseToSave: Course = {
      id: editingCourse ? editingCourse.id : `c-${Date.now()}`,
      name: formName.trim(),
      code: formCode.trim(),
      color: formColor,
      icon: editingCourse ? editingCourse.icon : 'BookOpen',
      semesterId: formSemesterId,
      instructor: formInstructor.trim() || undefined,
      topics: parsedTopics,
      studyGoalHours: Number(formGoalHours),
      archived: editingCourse ? editingCourse.archived : false,
      createdAt: editingCourse ? editingCourse.createdAt : new Date().toISOString(),
    };

    onSaveCourse(courseToSave);
    setIsFormOpen(false);
  };

  const toggleArchive = (course: Course) => {
    onSaveCourse({ ...course, archived: !course.archived });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="courses-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10161A]/85 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-[#18222A] border border-[#253340] rounded-2xl p-6 shadow-2xl my-8 text-[#DAE1EE]">
        <div className="flex items-center justify-between pb-3 border-b border-[#253340] mb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#8E9CB7]" />
            <h2 id="courses-modal-title" className="text-lg font-bold">
              Course & Semester Management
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

        {/* Course Form if Open */}
        {isFormOpen ? (
          <form onSubmit={handleSave} className="space-y-4 bg-[#10161A] p-4 rounded-xl border border-[#253340] mb-4">
            <h3 className="text-sm font-bold text-[#DAE1EE]">
              {editingCourse ? 'Edit Course Details' : 'Add New Academic Course'}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Course Code</label>
                <input
                  type="text"
                  placeholder="e.g. CS 301"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  className="w-full bg-[#18222A] border border-[#253340] rounded-lg px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Semester</label>
                <select
                  value={formSemesterId}
                  onChange={(e) => setFormSemesterId(e.target.value)}
                  className="w-full bg-[#18222A] border border-[#253340] rounded-lg px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
                >
                  {semesters.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Full Course Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Computer Systems Architecture"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full bg-[#18222A] border border-[#253340] rounded-lg px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Instructor</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Aris Thorne"
                  value={formInstructor}
                  onChange={(e) => setFormInstructor(e.target.value)}
                  className="w-full bg-[#18222A] border border-[#253340] rounded-lg px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Identity Color Token</label>
                <div className="flex items-center gap-2 mt-1">
                  {paletteColors.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      aria-label={`Select ${c.name}`}
                      onClick={() => setFormColor(c.hex)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        formColor === c.hex ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">
                Topics / Chapters (One per line)
              </label>
              <textarea
                rows={3}
                placeholder="Pipelining & Hazards&#10;Cache Memory Hierarchies&#10;Virtual Memory"
                value={formTopicsText}
                onChange={(e) => setFormTopicsText(e.target.value)}
                className="w-full bg-[#18222A] border border-[#253340] rounded-lg p-2 text-xs text-[#DAE1EE] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-3 py-1.5 text-xs text-[#566680] hover:text-[#DAE1EE]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs"
              >
                Save Course
              </button>
            </div>
          </form>
        ) : (
          <div className="flex justify-end mb-4">
            <button
              type="button"
              onClick={openCreate}
              className="px-4 py-2 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Course
            </button>
          </div>
        )}

        {/* Existing Courses List */}
        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {courses.map((course) => (
            <div
              key={course.id}
              className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                course.archived
                  ? 'bg-[#10161A]/40 border-[#253340]/40 opacity-60'
                  : 'bg-[#10161A] border-[#253340]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: course.color }}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[#DAE1EE]">
                      {course.code ? `${course.code}: ` : ''}{course.name}
                    </span>
                    {course.archived && (
                      <span className="text-[10px] text-[#566680] uppercase tracking-wider font-semibold">
                        (Archived)
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#566680]">
                    {course.instructor || 'Independent Study'} • {course.topics.length} topics
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Archive or Restore Course"
                  onClick={() => toggleArchive(course)}
                  className="p-1.5 rounded text-[#566680] hover:text-[#B4C0D5]"
                  title={course.archived ? 'Restore Course' : 'Archive Course'}
                >
                  {course.archived ? <RotateCcw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  aria-label="Edit Course"
                  onClick={() => openEdit(course)}
                  className="p-1.5 rounded text-[#566680] hover:text-[#DAE1EE]"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete Course"
                  onClick={() => onDeleteCourse(course.id)}
                  className="p-1.5 rounded text-[#566680] hover:text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
