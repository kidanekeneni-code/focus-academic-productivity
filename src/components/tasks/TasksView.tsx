import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  Clock,
  Sparkles,
  Calendar,
  CheckCircle2,
  Circle,
  Tag,
  Edit2,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Course, Priority, Subtask, Task, TaskStatus } from '../../types/index.ts';
import { calculateSuggestedPriority } from '../../utils/rules.ts';

interface TasksViewProps {
  tasks: Task[];
  courses: Course[];
  onSaveTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  courses,
  onSaveTask,
  onDeleteTask,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Expanded task ID for subtasks
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Form Fields
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCourseId, setFormCourseId] = useState(courses[0]?.id || '');
  const [formDueDate, setFormDueDate] = useState('2026-10-28');
  const [formPriority, setFormPriority] = useState<Priority>('medium');
  const [formEstimated, setFormEstimated] = useState(60);
  const [formTags, setFormTags] = useState('');
  const [formSubtasks, setFormSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  // Priority suggestion banner state
  const [suggestionExplanation, setSuggestionExplanation] = useState<string | null>(null);

  const todayIso = new Date().toISOString().split('T')[0];

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (courseFilter !== 'all' && t.courseId !== courseFilter) return false;
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = t.description.toLowerCase().includes(q);
      const matchTags = t.tags.some((tag) => tag.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchTags) return false;
    }
    return true;
  });

  const openCreateModal = () => {
    setEditingTask(null);
    setFormTitle('');
    setFormDesc('');
    setFormCourseId(courses[0]?.id || '');
    setFormDueDate('2026-10-28');
    setFormPriority('medium');
    setFormEstimated(60);
    setFormTags('Homework');
    setFormSubtasks([]);
    setSuggestionExplanation(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDesc(task.description);
    setFormCourseId(task.courseId);
    setFormDueDate(task.dueDate);
    setFormPriority(task.priority);
    setFormEstimated(task.estimatedMinutes);
    setFormTags(task.tags.join(', '));
    setFormSubtasks([...(task.subtasks || [])]);
    setSuggestionExplanation(null);
    setIsModalOpen(true);
  };

  const handleAddSubtask = () => {
    if (!newSubtaskText.trim()) return;
    setFormSubtasks([
      ...formSubtasks,
      { id: `st-${Date.now()}`, title: newSubtaskText.trim(), completed: false },
    ]);
    setNewSubtaskText('');
  };

  const handleRemoveSubtask = (id: string) => {
    setFormSubtasks(formSubtasks.filter((s) => s.id !== id));
  };

  const handleApplySmartPriority = () => {
    const res = calculateSuggestedPriority(
      { dueDate: formDueDate, estimatedMinutes: formEstimated, subtasks: formSubtasks },
      todayIso
    );
    setFormPriority(res.priority);
    setSuggestionExplanation(`Algorithm recommendation: ${res.priority.toUpperCase()} (${res.reason})`);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formCourseId) return;

    const parsedTags = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const taskToSave: Task = {
      id: editingTask ? editingTask.id : `t-${Date.now()}`,
      title: formTitle.trim(),
      description: formDesc.trim(),
      courseId: formCourseId,
      dueDate: formDueDate,
      priority: formPriority,
      status: editingTask ? editingTask.status : 'todo',
      estimatedMinutes: Number(formEstimated),
      actualSeconds: editingTask ? editingTask.actualSeconds : 0,
      subtasks: formSubtasks,
      tags: parsedTags,
      createdAt: editingTask ? editingTask.createdAt : new Date().toISOString(),
      completedAt: editingTask?.completedAt,
    };

    onSaveTask(taskToSave);
    setIsModalOpen(false);
  };

  const handleToggleSubtask = (task: Task, subtaskId: string) => {
    const updatedSubtasks = task.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    const allCompleted = updatedSubtasks.length > 0 && updatedSubtasks.every((s) => s.completed);

    const updatedTask: Task = {
      ...task,
      subtasks: updatedSubtasks,
      status: allCompleted ? 'completed' : task.status === 'completed' ? 'in_progress' : task.status,
      completedAt: allCompleted ? new Date().toISOString() : undefined,
    };
    onSaveTask(updatedTask);
  };

  const handleToggleTaskStatus = (task: Task) => {
    const newStatus: TaskStatus = task.status === 'completed' ? 'todo' : 'completed';
    const updatedTask: Task = {
      ...task,
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date().toISOString() : undefined,
      subtasks: task.subtasks.map((s) => ({
        ...s,
        completed: newStatus === 'completed',
      })),
    };
    onSaveTask(updatedTask);
  };

  const priorityColors = {
    low: 'text-[#8E9CB7] border-[#566680]/40 bg-[#566680]/10',
    medium: 'text-[#B4C0D5] border-[#8E9CB7]/40 bg-[#8E9CB7]/10',
    high: 'text-amber-300 border-amber-400/40 bg-amber-400/10',
    urgent: 'text-red-300 border-red-400/40 bg-red-400/10',
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-4 md:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#18222A] border border-[#253340] rounded-2xl p-4 md:p-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <CheckSquare className="w-4 h-4 text-[#8E9CB7]" />
            <h1 className="text-xl md:text-2xl font-bold text-[#DAE1EE]">Academic Tasks</h1>
          </div>
          <p className="text-xs text-[#B4C0D5]">
            Track assignments, subtasks, estimated workload, and algorithmic priority scoring.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs shadow-md transition-transform active:scale-95 flex items-center gap-1.5 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#18222A]/80 border border-[#253340] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#566680]" />
          <input
            type="text"
            placeholder="Search tasks, descriptions, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#10161A] border border-[#253340] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none focus:border-[#8E9CB7]"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | TaskStatus)}
            className="bg-[#10161A] border border-[#253340] text-[#DAE1EE] rounded-lg px-2.5 py-1.5 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select
            aria-label="Filter by Course"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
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
            aria-label="Filter by Priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-[#10161A] border border-[#253340] text-[#DAE1EE] rounded-lg px-2.5 py-1.5 focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="bg-[#18222A] border border-[#253340] rounded-2xl p-8 text-center">
            <CheckSquare className="w-10 h-10 text-[#566680] mx-auto mb-2" />
            <h3 className="text-sm font-bold text-[#DAE1EE]">No Tasks Matching Filters</h3>
            <p className="text-xs text-[#566680] mt-1 mb-4">
              Create a new task or adjust your search queries.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs rounded-xl"
            >
              Create Task
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const course = courses.find((c) => c.id === task.courseId);
            const isCompleted = task.status === 'completed';
            const isOverdue = task.dueDate < todayIso && !isCompleted;
            const completedSubtasksCount = task.subtasks?.filter((s) => s.completed).length || 0;
            const totalSubtasksCount = task.subtasks?.length || 0;
            const isExpanded = expandedTaskId === task.id;

            return (
              <div
                key={task.id}
                className={`bg-[#18222A] border rounded-2xl p-4 transition-all ${
                  isCompleted
                    ? 'border-[#253340]/50 opacity-70'
                    : isOverdue
                    ? 'border-red-500/40'
                    : 'border-[#253340] hover:border-[#384A5C]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    {/* Checkbox */}
                    <button
                      type="button"
                      aria-label={isCompleted ? 'Mark Task Incomplete' : 'Mark Task Complete'}
                      onClick={() => handleToggleTaskStatus(task)}
                      className="mt-0.5 text-[#566680] hover:text-[#8E9CB7] transition-colors"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-950" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold"
                          style={{
                            backgroundColor: `${course?.color || '#8E9CB7'}20`,
                            color: course?.color || '#DAE1EE',
                          }}
                        >
                          {course?.code || course?.name}
                        </span>

                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-semibold border ${priorityColors[task.priority]}`}>
                          {task.priority}
                        </span>

                        <span className={`text-xs flex items-center gap-1 ${isOverdue ? 'text-red-400 font-bold' : 'text-[#566680]'}`}>
                          <Calendar className="w-3 h-3" /> Due: {task.dueDate} {isOverdue && '(Overdue)'}
                        </span>

                        <span className="text-xs text-[#566680] flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#8E9CB7]" /> {task.estimatedMinutes}m est.
                        </span>
                      </div>

                      <h3 className={`text-sm font-bold text-[#DAE1EE] ${isCompleted ? 'line-through text-[#566680]' : ''}`}>
                        {task.title}
                      </h3>

                      {task.description && (
                        <p className="text-xs text-[#B4C0D5] mt-1 leading-relaxed">
                          {task.description}
                        </p>
                      )}

                      {/* Tags */}
                      {task.tags && task.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {task.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md bg-[#10161A] text-[10px] text-[#566680] flex items-center gap-1"
                            >
                              <Tag className="w-2.5 h-2.5" />
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Subtasks Summary Bar */}
                      {totalSubtasksCount > 0 && (
                        <div className="mt-3 pt-2 border-t border-[#253340]/50">
                          <button
                            type="button"
                            onClick={() => setExpandedTaskId(isExpanded ? null : task.id)}
                            className="flex items-center gap-2 text-xs text-[#8E9CB7] hover:text-[#DAE1EE]"
                          >
                            <span>
                              Subtasks ({completedSubtasksCount}/{totalSubtasksCount})
                            </span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>

                          {isExpanded && (
                            <div className="mt-2 space-y-1.5 pl-2">
                              {task.subtasks.map((st) => (
                                <label
                                  key={st.id}
                                  className="flex items-center gap-2 text-xs text-[#B4C0D5] cursor-pointer"
                                >
                                  <input
                                    type="checkbox"
                                    checked={st.completed}
                                    onChange={() => handleToggleSubtask(task, st.id)}
                                    className="accent-[#8E9CB7] rounded"
                                  />
                                  <span className={st.completed ? 'line-through text-[#566680]' : ''}>
                                    {st.title}
                                  </span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Edit Task"
                      onClick={() => openEditModal(task)}
                      className="p-1.5 rounded-lg bg-[#10161A] hover:bg-[#23323E] text-[#B4C0D5] hover:text-[#DAE1EE]"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete Task"
                      onClick={() => onDeleteTask(task.id)}
                      className="p-1.5 rounded-lg bg-[#10161A] hover:bg-red-950/40 text-[#566680] hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Task Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10161A]/85 backdrop-blur-sm overflow-y-auto"
        >
          <div className="w-full max-w-lg bg-[#18222A] border border-[#253340] rounded-2xl p-6 shadow-2xl my-8">
            <h2 id="task-modal-title" className="text-lg font-bold text-[#DAE1EE] mb-4">
              {editingTask ? 'Edit Task' : 'Create Academic Task'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Problem Set 4: Dynamic Programming"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none focus:border-[#8E9CB7]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  placeholder="Specific requirements, problem numbers, or reference equations..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-xs text-[#DAE1EE] focus:outline-none focus:border-[#8E9CB7] resize-none"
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
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code || c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-[#B4C0D5]">Priority</label>
                    <button
                      type="button"
                      onClick={handleApplySmartPriority}
                      className="text-[10px] text-[#8E9CB7] hover:text-[#DAE1EE] flex items-center gap-1"
                    >
                      <Sparkles className="w-2.5 h-2.5" /> Suggest
                    </button>
                  </div>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as Priority)}
                    className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Estimated Work (m)</label>
                  <input
                    type="number"
                    min={10}
                    max={600}
                    step={15}
                    value={formEstimated}
                    onChange={(e) => setFormEstimated(Number(e.target.value))}
                    className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none"
                  />
                </div>
              </div>

              {suggestionExplanation && (
                <div className="bg-[#10161A] border border-[#8E9CB7]/30 rounded-xl p-2.5 text-xs text-[#8E9CB7]">
                  {suggestionExplanation}
                </div>
              )}

              {/* Subtasks Builder */}
              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Subtasks</label>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Add a step (e.g. Derive state equations)..."
                    value={newSubtaskText}
                    onChange={(e) => setNewSubtaskText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSubtask();
                      }
                    }}
                    className="flex-1 bg-[#10161A] border border-[#253340] rounded-xl px-3 py-1.5 text-xs text-[#DAE1EE] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSubtask}
                    className="px-3 py-1.5 rounded-xl bg-[#566680] hover:bg-[#8E9CB7] text-xs font-semibold text-[#DAE1EE]"
                  >
                    Add
                  </button>
                </div>

                {formSubtasks.length > 0 && (
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {formSubtasks.map((st) => (
                      <div
                        key={st.id}
                        className="flex items-center justify-between bg-[#10161A] border border-[#253340] rounded-lg px-2.5 py-1 text-xs text-[#B4C0D5]"
                      >
                        <span>{st.title}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSubtask(st.id)}
                          className="text-[#566680] hover:text-red-400"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="Homework, Midterm, Coding"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-xs text-[#DAE1EE] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs text-[#566680] hover:text-[#DAE1EE]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs"
                >
                  {editingTask ? 'Update Task' : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
