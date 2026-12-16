export type CampusFixCategory =
  | 'Infrastructure'
  | 'Electrical'
  | 'Internet/Wi-Fi'
  | 'Cleanliness'
  | 'Classroom'
  | 'Other';

export type CampusFixStatus = 'Submitted' | 'In Progress' | 'Resolved';

export interface CampusFixIssue {
  id: string;
  title: string;
  description: string;
  category: CampusFixCategory;
  location: string;
  imageUrl?: string | null;
  status: CampusFixStatus;
  userId: string;
  userName: string;
  userEmail: string;
  upvotes?: number;
  upvotedBy?: string[];
  createdAt: any;
  updatedAt?: any;
}

export interface CreateIssueInput {
  title: string;
  description: string;
  category: CampusFixCategory;
  location: string;
  imageUrl?: string | null;
}
