
import React, { useState } from 'react';
import { Project } from '../types';

interface SidebarProps {
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onAddProject: (name: string, color: string) => void;
  onDeleteProject: (id: string) => void;
  onClose: () => void;
}

const COLORS = [
  'bg-blue-500', 'bg-indigo-500', 'bg-violet-500', 
  'bg-rose-500', 'bg-amber-500', 'bg-emerald-500', 
  'bg-sky-500', 'bg-slate-500'
];

export const Sidebar: React.FC<SidebarProps> = ({
  projects,
  activeProjectId,
  onSelectProject,
  onAddProject,
  onDeleteProject,
  onClose
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProjectName.trim()) {
      onAddProject(newProjectName.trim(), selectedColor);
      setNewProjectName('');
      setIsAdding(false);
    }
  };

  return (
    <div className="w-72 h-screen border-r border-slate-200 bg-white flex flex-col shrink-0 z-20">
      <div className="p-6 border-b border-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-800">TaskFlow</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Workspace</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors"
          title="Ocultar Sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        <div>
          <div className="flex items-center justify-between px-3 mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Meus Projetos</span>
            <button 
              onClick={() => setIsAdding(!isAdding)}
              className="p-1 hover:bg-slate-100 rounded-md text-slate-500 transition-all"
              title="Novo Projeto"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          <div className="space-y-1">
            {isAdding && (
              <form onSubmit={handleSubmit} className="mx-1 p-3 bg-slate-50 rounded-lg border border-slate-200 mb-4 animate-in slide-in-from-top-2 duration-300">
                <input
                  autoFocus
                  type="text"
                  placeholder="Nome do projeto..."
                  className="w-full bg-white border border-slate-200 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium mb-3"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                />
                <div className="flex flex-wrap gap-2 mb-3">
                  {COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`w-4 h-4 rounded-full ${color} transition-transform ${selectedColor === color ? 'ring-2 ring-offset-1 ring-slate-400' : 'hover:scale-125'}`}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-indigo-600 text-white py-1.5 rounded-md text-[11px] font-bold hover:bg-indigo-700">Criar</button>
                  <button type="button" onClick={() => setIsAdding(false)} className="flex-1 bg-white text-slate-600 border border-slate-200 py-1.5 rounded-md text-[11px] font-bold hover:bg-slate-50">Sair</button>
                </div>
              </form>
            )}

            {projects.length === 0 && !isAdding && (
              <div className="px-3 py-6 text-center text-xs text-slate-400 italic">
                Nenhum projeto ativo
              </div>
            )}

            {projects.map(project => (
              <div key={project.id} className="group flex items-center gap-1">
                <button
                  onClick={() => onSelectProject(project.id)}
                  className={`flex-1 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 transform ${
                    activeProjectId === project.id 
                      ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:translate-x-1 hover:shadow-sm'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full ${project.color} group-hover:scale-125 transition-transform`} />
                  <span className="truncate flex-1 text-left">{project.name}</span>
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteProject(project.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 mt-auto border-t border-slate-50">
        <div className="bg-slate-900 rounded-xl p-4 text-white hover:bg-slate-800 transition-colors cursor-default">
          <h4 className="text-xs font-bold mb-1 flex items-center gap-2">
            <span className="text-indigo-400">✨</span> Gemini AI
          </h4>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Digite uma tarefa e use o botão "IA" para gerar passos.
          </p>
        </div>
      </div>
    </div>
  );
};
