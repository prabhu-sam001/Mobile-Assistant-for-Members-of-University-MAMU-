export type CareerModuleTopic =
  | 'resume'
  | 'technical'
  | 'hr'
  | 'subjects'
  | 'tips'
  | 'recommendations';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'mamu';
  text: string;
  timestamp: number;
  suggestions?: string[];
  category?: CareerModuleTopic;
}

export interface PracticeQuestion {
  id: string;
  topic: 'DSA' | 'Web Dev' | 'DBMS/SQL' | 'OS & Networks' | 'System Design' | 'HR & Behavioral';
  question: string;
  answerHint: string;
  sampleAnswer: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface ResumeTip {
  title: string;
  description: string;
  example: string;
  icon: string;
}
