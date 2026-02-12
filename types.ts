export interface ProjectFile {
  path: string;
  content: string;
  language?: string;
}

export interface ProjectStructure {
  projectName: string;
  description: string;
  files: ProjectFile[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: number;
}

export enum AppState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  VIEWING = 'VIEWING',
  ERROR = 'ERROR'
}