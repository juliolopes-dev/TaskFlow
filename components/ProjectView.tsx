
import React, { useState, useEffect, useRef } from 'react';
import { Project, Task, Priority, Insight } from '../types';
import { getSmartTaskBreakdown, getProjectSummary } from '../services/geminiService';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { tasksApi } from '../services/api';

interface ProjectViewProps {
  project: Project;
  tasks: Task[];
  onAddTask: (title: string, priority: Priority, dueDate?: Date | null) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onUpdateInsights: (insights: Insight[]) => void;
  onReorderTasks: (tasks: Task[]) => void;
  isSidebarOpen: boolean;
}

type Tab = 'tasks' | 'insights';

interface SortableTaskItemProps {
  task: Task;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
}

const SortableTaskItem: React.FC<SortableTaskItemProps> = ({ task, onToggleTask, onDeleteTask, onUpdateTask }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 transition-all ${
        task.completed ? 'bg-slate-50/50' : 'hover:border-slate-300 hover:shadow-sm'
      } ${isDragging ? 'shadow-lg z-50' : ''}`}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1 text-slate-400 hover:text-slate-600 transition-colors"
        title="Arrastar para reordenar"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8h16M4 16h16" />
        </svg>
      </button>
      <button
        onClick={() => onToggleTask(task.id)}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
          task.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200 hover:border-indigo-400'
        }`}
      >
        {task.completed && <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
      </button>
      <div className="flex-1 min-w-0">
        <h4 className={`text-sm font-bold truncate ${task.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>{task.title}</h4>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-md inline-block ${task.priority === 'high' ? 'bg-rose-50 text-rose-600' : task.priority === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-500'}`}>
            {task.priority === 'high' ? 'Alta' : task.priority === 'medium' ? 'Média' : 'Baixa'}
          </span>
          {task.dueDate && (
            <input
              type="date"
              value={new Date(task.dueDate).toISOString().split('T')[0]}
              onChange={(e) => onUpdateTask(task.id, { dueDate: e.target.value ? new Date(e.target.value) : null })}
              className="text-[9px] px-1.5 py-0.5 rounded-md border border-slate-200 text-slate-600"
              onClick={(e) => e.stopPropagation()}
            />
          )}
        </div>
      </div>
      <button onClick={() => onDeleteTask(task.id)} className="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-rose-500 transition-all"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
    </div>
  );
};

export const ProjectView: React.FC<ProjectViewProps> = ({
  project,
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onUpdateTask,
  onUpdateInsights,
  onReorderTasks,
  isSidebarOpen
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('tasks');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [projectSummary, setProjectSummary] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week'>('all');
  
  const [editingInsightId, setEditingInsightId] = useState<string | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      if (tasks.length > 0) {
        const summary = await getProjectSummary(project.name, tasks.map(t => t.title));
        setProjectSummary(summary);
      } else {
        setProjectSummary(null);
      }
    };
    fetchSummary();
  }, [project.id, tasks.length]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      onAddTask(newTaskTitle.trim(), priority, dueDate ? new Date(dueDate) : null);
      setNewTaskTitle('');
      setPriority('medium');
      setDueDate(new Date().toISOString().split('T')[0]);
    }
  };

  const handleSmartBreakdown = async () => {
    if (!newTaskTitle.trim()) return;
    setIsAiLoading(true);
    const subtasks = await getSmartTaskBreakdown(project.name, newTaskTitle);
    if (subtasks) {
      subtasks.forEach((st: any) => onAddTask(st.title, st.priority as Priority, dueDate ? new Date(dueDate) : null));
      setNewTaskTitle('');
      setDueDate(new Date().toISOString().split('T')[0]);
    }
    setIsAiLoading(false);
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = tasks.findIndex((task) => task.id === active.id);
      const newIndex = tasks.findIndex((task) => task.id === over.id);

      const reorderedTasks = arrayMove(tasks, oldIndex, newIndex).map((task, index) => ({
        ...task,
        order: index,
      }));

      onReorderTasks(reorderedTasks);

      try {
        await tasksApi.reorder(reorderedTasks.map(t => ({ id: t.id, order: t.order })));
      } catch (error) {
        console.error('Failed to save task order:', error);
      }
    }
  };

  // Agrupar tarefas por data
  const groupTasksByDate = (tasks: Task[]) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const groups: { [key: string]: Task[] } = {
      'Hoje': [],
      'Amanhã': [],
      'Esta Semana': [],
      'Mais Tarde': [],
      'Sem Data': [],
    };

    tasks.forEach(task => {
      if (!task.dueDate) {
        groups['Sem Data'].push(task);
      } else {
        const dueDate = new Date(task.dueDate);
        dueDate.setHours(0, 0, 0, 0);

        if (dueDate.getTime() === today.getTime()) {
          groups['Hoje'].push(task);
        } else if (dueDate.getTime() === tomorrow.getTime()) {
          groups['Amanhã'].push(task);
        } else if (dueDate > tomorrow && dueDate <= nextWeek) {
          groups['Esta Semana'].push(task);
        } else {
          groups['Mais Tarde'].push(task);
        }
      }
    });

    return groups;
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return a.order - b.order;
  });

  // Filtrar tarefas baseado no filtro selecionado
  const getFilteredTasks = () => {
    if (dateFilter === 'all') return sortedTasks;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    return sortedTasks.filter(task => {
      if (!task.dueDate) return dateFilter === 'all';
      
      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);

      if (dateFilter === 'today') {
        return dueDate.getTime() === today.getTime();
      } else if (dateFilter === 'week') {
        return dueDate >= today && dueDate <= nextWeek;
      }
      return true;
    });
  };

  const filteredTasks = getFilteredTasks();
  const taskGroups = groupTasksByDate(filteredTasks);

  const completionRate = tasks.length > 0 
    ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) 
    : 0;

  const handleAddInsight = () => {
    const newInsight: Insight = {
      id: Math.random().toString(36).substring(2, 9),
      title: '',
      content: '',
      createdAt: Date.now()
    };
    const updatedInsights = [newInsight, ...(project.insights || [])];
    onUpdateInsights(updatedInsights);
    setEditingInsightId(newInsight.id);
  };

  const handleUpdateInsight = (id: string, updates: Partial<Insight>) => {
    const updatedInsights = (project.insights || []).map(ins => 
      ins.id === id ? { ...ins, ...updates } : ins
    );
    onUpdateInsights(updatedInsights);
  };

  const handleDeleteInsight = (id: string) => {
    if (!window.confirm('Excluir este insight?')) return;
    const updatedInsights = (project.insights || []).filter(ins => ins.id !== id);
    onUpdateInsights(updatedInsights);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-50/50 h-screen transition-all duration-300">
      {/* Header */}
      <header className={`bg-white border-b border-slate-200 py-6 shrink-0 transition-all duration-300 ${isSidebarOpen ? 'px-8' : 'px-8 pl-20'}`}>
        <div className="max-w-5xl mx-auto w-full">
          <div className="flex justify-between items-center gap-6 mb-6">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <div className={`w-3 h-3 rounded-full ${project.color}`} />
                <h2 className="text-xl font-bold text-slate-900 truncate uppercase tracking-tight">{project.name}</h2>
              </div>
              {projectSummary ? (
                <p className="text-xs text-slate-500 font-medium italic animate-in fade-in duration-500 truncate">
                  "{projectSummary}"
                </p>
              ) : (
                <p className="text-xs text-slate-400">Gerencie tarefas e insights técnicos.</p>
              )}
            </div>
            
            <div className="shrink-0 flex flex-col items-end">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Status {completionRate}%</span>
              <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div 
                  className="h-full bg-indigo-600 transition-all duration-500" 
                  style={{ width: `${completionRate}%` }} 
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-slate-100 -mb-6">
            <div className="flex gap-8">
              <button 
                onClick={() => setActiveTab('tasks')}
                className={`pb-4 text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'tasks' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Tarefas
              </button>
              <button 
                onClick={() => setActiveTab('insights')}
                className={`pb-4 text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'insights' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Insights & Logs ({project.insights?.length || 0})
              </button>
            </div>
            
            {activeTab === 'tasks' && (
              <div className="flex gap-2 pb-4">
                <button
                  onClick={() => setDateFilter('today')}
                  className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                    dateFilter === 'today' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  🔥 Hoje
                </button>
                <button
                  onClick={() => setDateFilter('week')}
                  className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                    dateFilter === 'week' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  📆 Esta Semana
                </button>
                <button
                  onClick={() => setDateFilter('all')}
                  className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                    dateFilter === 'all' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  📋 Todas
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-5xl mx-auto w-full">
          {activeTab === 'tasks' ? (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-8 shadow-sm">
                <form onSubmit={handleAddTask} className="space-y-4">
                  <div className="flex gap-4 items-center">
                    <input
                      type="text"
                      placeholder="O que precisa ser feito hoje?"
                      className="flex-1 text-lg font-semibold text-slate-800 bg-white border-none focus:ring-0 focus:outline-none placeholder:text-slate-300 p-0"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                    />
                    <div className="shrink-0 flex flex-col">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Data</span>
                      <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="text-xs font-bold text-slate-600 bg-slate-50 border-none rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-slate-200"
                      />
                    </div>
                    <div className="shrink-0 flex flex-col">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Prioridade</span>
                      <select 
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as Priority)}
                        className="text-xs font-bold text-slate-600 bg-slate-50 border-none rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-slate-200"
                      >
                        <option value="low">Baixa</option>
                        <option value="medium">Média</option>
                        <option value="high">Alta</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      type="submit"
                      disabled={!newTaskTitle.trim()}
                      className="flex-1 bg-indigo-600 text-white font-bold py-2.5 rounded-xl hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 transition-all active:scale-[0.98]"
                    >
                      Criar Tarefa
                    </button>
                    <button 
                      type="button"
                      onClick={handleSmartBreakdown}
                      disabled={!newTaskTitle.trim() || isAiLoading}
                      className="flex items-center justify-center gap-2 bg-slate-100 text-slate-600 font-bold px-6 py-2.5 rounded-xl hover:bg-slate-200 disabled:opacity-50 transition-all active:scale-[0.98]"
                    >
                      {isAiLoading ? (
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      )}
                      IA
                    </button>
                  </div>
                </form>
              </div>

              <div className="space-y-6 pb-20">
                {sortedTasks.length === 0 ? (
                  <div className="text-center py-16 bg-white/40 rounded-2xl border-2 border-dashed border-slate-200">
                    <h4 className="text-sm font-bold text-slate-700">Tudo limpo por aqui</h4>
                    <p className="text-xs text-slate-400 mt-1">Comece adicionando tarefas para este projeto.</p>
                  </div>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    {Object.entries(taskGroups).map(([groupName, groupTasks]) => {
                      if (groupTasks.length === 0) return null;
                      
                      const groupIcons: { [key: string]: string } = {
                        'Hoje': '🔥',
                        'Amanhã': '📅',
                        'Esta Semana': '📆',
                        'Mais Tarde': '⏰',
                        'Sem Data': '📋',
                      };

                      return (
                        <div key={groupName} className="space-y-3">
                          <div className="flex items-center gap-2 px-2">
                            <span className="text-lg">{groupIcons[groupName]}</span>
                            <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">{groupName}</h3>
                            <span className="text-xs text-slate-400">({groupTasks.length})</span>
                          </div>
                          <SortableContext
                            items={groupTasks.map(t => t.id)}
                            strategy={verticalListSortingStrategy}
                          >
                            <div className="space-y-2">
                              {groupTasks.map(task => (
                                <SortableTaskItem
                                  key={task.id}
                                  task={task}
                                  onToggleTask={onToggleTask}
                                  onDeleteTask={onDeleteTask}
                                  onUpdateTask={onUpdateTask}
                                />
                              ))}
                            </div>
                          </SortableContext>
                        </div>
                      );
                    })}
                  </DndContext>
                )}
              </div>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 flex flex-col gap-6 pb-20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Insights do Projeto</h3>
                  <p className="text-xs text-slate-400">Documente logos, segredos de código e logs importantes.</p>
                </div>
                <button 
                  onClick={handleAddInsight}
                  className="flex items-center gap-2 bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-100"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                  Novo Insight
                </button>
              </div>

              <div className="space-y-6">
                {(!project.insights || project.insights.length === 0) ? (
                  <div className="text-center py-20 bg-white/40 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-sm text-slate-400">Nenhum insight registrado. Comece a documentar agora.</p>
                  </div>
                ) : (
                  project.insights.map((insight) => (
                    <div 
                      key={insight.id}
                      className={`group bg-white rounded-2xl border transition-all ${editingInsightId === insight.id ? 'border-indigo-400 ring-2 ring-indigo-50 shadow-md' : 'border-slate-200 hover:border-slate-300 shadow-sm'}`}
                    >
                      <div className="px-6 py-3 border-b border-slate-50 flex justify-between items-center bg-slate-50/30 rounded-t-2xl">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          {new Date(insight.createdAt).toLocaleString('pt-BR')}
                        </span>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setEditingInsightId(editingInsightId === insight.id ? null : insight.id)}
                            className="text-[10px] font-bold text-indigo-600 hover:bg-indigo-50 px-3 py-1 rounded-lg transition-colors"
                          >
                            {editingInsightId === insight.id ? 'Concluir' : 'Editar'}
                          </button>
                          <button 
                            onClick={() => handleDeleteInsight(insight.id)}
                            className="text-slate-300 hover:text-rose-500 p-1 rounded-md transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </div>
                      <div className="p-0">
                        {editingInsightId === insight.id ? (
                          <div className="flex flex-col">
                            <input
                              autoFocus
                              type="text"
                              placeholder="Título do Insight (ex: Configuração Docker, Logo Principal...)"
                              className="w-full px-6 py-4 text-sm font-bold text-slate-800 border-b border-slate-100 focus:outline-none bg-slate-50/50"
                              value={insight.title}
                              onChange={(e) => handleUpdateInsight(insight.id, { title: e.target.value })}
                            />
                            <textarea
                              className="w-full min-h-[120px] p-6 text-sm font-mono text-slate-700 bg-white focus:outline-none resize-none rounded-b-2xl"
                              placeholder="Digite aqui seu log, snippet ou anotação detalhada..."
                              value={insight.content}
                              onChange={(e) => handleUpdateInsight(insight.id, { content: e.target.value })}
                            />
                          </div>
                        ) : (
                          <div 
                            className="p-6 cursor-text"
                            onClick={() => setEditingInsightId(insight.id)}
                          >
                            <h4 className={`text-sm font-bold mb-2 ${insight.title ? 'text-slate-900' : 'text-slate-300 italic'}`}>
                              {insight.title || 'Sem título'}
                            </h4>
                            <div className="text-sm font-mono text-slate-600 whitespace-pre-wrap leading-relaxed">
                              {insight.content || <span className="text-slate-300 italic">Bloco vazio. Clique para escrever...</span>}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
