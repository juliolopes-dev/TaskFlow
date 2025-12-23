
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ProjectView } from './components/ProjectView';
import { AppState, Project, Task, Priority, Insight } from './types';
import { projectsApi, tasksApi, insightsApi } from './services/api';

const App: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [state, setState] = useState<AppState>({
    projects: [],
    tasks: [],
    activeProjectId: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const projects = await projectsApi.getAll();
      setState(prev => ({
        ...prev,
        projects,
        tasks: projects.flatMap(p => p.tasks || []),
      }));
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async (name: string, color: string) => {
    try {
      const newProject = await projectsApi.create({ name, color, description: '' });
      setState(prev => ({
        ...prev,
        projects: [newProject, ...prev.projects],
        activeProjectId: newProject.id
      }));
    } catch (error) {
      console.error('Failed to add project:', error);
      alert('Erro ao criar projeto. Verifique se o servidor está rodando.');
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!window.confirm('Deseja realmente excluir este projeto e todos os seus dados?')) return;
    try {
      await projectsApi.delete(id);
      setState(prev => ({
        ...prev,
        projects: prev.projects.filter(p => p.id !== id),
        tasks: prev.tasks.filter(t => t.projectId !== id),
        activeProjectId: prev.activeProjectId === id ? null : prev.activeProjectId
      }));
    } catch (error) {
      console.error('Failed to delete project:', error);
      alert('Erro ao excluir projeto.');
    }
  };

  const handleUpdateProjectInsights = async (insights: Insight[]) => {
    setState(prev => {
      if (!prev.activeProjectId) return prev;
      return {
        ...prev,
        projects: prev.projects.map(p => 
          p.id === prev.activeProjectId ? { ...p, insights } : p
        )
      };
    });
  };

  const handleAddTask = async (title: string, priority: Priority, dueDate?: Date | null) => {
    if (!state.activeProjectId) return;
    try {
      const newTask = await tasksApi.create({
        projectId: state.activeProjectId,
        title,
        description: '',
        priority,
        dueDate
      });
      setState(prev => ({
        ...prev,
        tasks: [newTask, ...prev.tasks]
      }));
    } catch (error) {
      console.error('Failed to add task:', error);
      alert('Erro ao criar tarefa.');
    }
  };

  const handleToggleTask = async (id: string) => {
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;
    
    try {
      const updatedTask = await tasksApi.update(id, { completed: !task.completed });
      setState(prev => ({
        ...prev,
        tasks: prev.tasks.map(t => t.id === id ? updatedTask : t)
      }));
    } catch (error) {
      console.error('Failed to toggle task:', error);
      alert('Erro ao atualizar tarefa.');
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await tasksApi.delete(id);
      setState(prev => ({
        ...prev,
        tasks: prev.tasks.filter(t => t.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete task:', error);
      alert('Erro ao excluir tarefa.');
    }
  };

  const handleUpdateTask = async (id: string, updates: Partial<Task>) => {
    try {
      const updatedTask = await tasksApi.update(id, updates);
      setState(prev => ({
        ...prev,
        tasks: prev.tasks.map(t => t.id === id ? updatedTask : t)
      }));
    } catch (error) {
      console.error('Failed to update task:', error);
      alert('Erro ao atualizar tarefa.');
    }
  };

  const handleReorderTasks = (reorderedTasks: Task[]) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => {
        const reordered = reorderedTasks.find(rt => rt.id === t.id);
        return reordered || t;
      })
    }));
  };

  const activeProject = state.projects.find(p => p.id === state.activeProjectId);
  const activeTasks = state.tasks.filter(t => t.projectId === state.activeProjectId);

  return (
    <div className="flex h-screen overflow-hidden bg-[#f8fafc]">
      {/* Sidebar com transição de largura e transform */}
      <div className={`transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-72' : 'w-0'} overflow-hidden`}>
        <Sidebar 
          projects={state.projects}
          activeProjectId={state.activeProjectId}
          onSelectProject={(id) => setState(prev => ({ ...prev, activeProjectId: id }))}
          onAddProject={handleAddProject}
          onDeleteProject={handleDeleteProject}
          onClose={() => setIsSidebarOpen(false)}
        />
      </div>
      
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Botão flutuante para reabrir a sidebar quando oculta */}
        {!isSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="absolute top-6 left-6 z-50 p-2.5 bg-white border border-slate-200 rounded-xl shadow-lg hover:bg-slate-50 transition-all active:scale-90 animate-in fade-in zoom-in duration-300"
            title="Abrir Menu"
          >
            <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}

        {activeProject ? (
          <ProjectView 
            project={activeProject}
            tasks={activeTasks}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onUpdateTask={handleUpdateTask}
            onUpdateInsights={handleUpdateProjectInsights}
            onReorderTasks={handleReorderTasks}
            isSidebarOpen={isSidebarOpen}
          />
        ) : loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-600 font-medium">Carregando projetos...</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-700">
            <div className="relative mb-12">
              <div className="absolute inset-0 bg-indigo-500 blur-[80px] opacity-20 rounded-full scale-150 animate-pulse" />
              <div className="relative w-32 h-32 bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-100 flex items-center justify-center rotate-6 hover:rotate-0 transition-transform duration-500 cursor-default">
                 <svg className="w-16 h-16 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            
            <h2 className="text-5xl font-black text-slate-900 mb-6 tracking-tight">O hub do seu <span className="text-indigo-600">código.</span></h2>
            <p className="text-slate-400 max-w-lg leading-relaxed mb-12 text-lg font-medium">
              Centralize suas tarefas de programação e múltiplos insights técnicos em um só lugar. Organize logs, logos e snippets por projeto.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
              {[
                { title: 'Multi-Insights', desc: 'Crie vários blocos de anotação por projeto para diferentes finalidades.', icon: '📚' },
                { title: 'IA Developer', desc: 'Decompunha requisitos de código em tarefas menores e gerenciáveis.', icon: '💻' },
                { title: 'Workflow Pro', desc: 'Separe suas stacks e projetos de forma visual e intuitiva.', icon: '🚀' }
              ].map((feature, i) => (
                <div key={i} className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300">
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h4 className="font-bold text-slate-900 mb-2 text-lg">{feature.title}</h4>
                  <p className="text-sm text-slate-400 leading-relaxed font-medium">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
