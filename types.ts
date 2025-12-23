
export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  order: number;
  dueDate?: number | Date | null;
  createdAt: number | Date;
}

export interface Insight {
  id: string;
  title: string; // Novo campo para o nome do insight
  content: string;
  createdAt: number | Date;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  description: string;
  insights: Insight[];
  tasks?: Task[];
  createdAt: number | Date;
}

export interface AppState {
  projects: Project[];
  tasks: Task[];
  activeProjectId: string | null;
}
