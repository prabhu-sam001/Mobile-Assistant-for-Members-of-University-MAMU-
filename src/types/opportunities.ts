export type OpportunityCategory =
  | 'All'
  | 'Internships'
  | 'Hackathons'
  | 'Workshops'
  | 'Technical Events'
  | 'Competitions'
  | 'Placement Drives';

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  description: string;
  category: Exclude<OpportunityCategory, 'All'>;
  eligibility: string;
  deadline: string; // ISO date string or formatted like '30 Nov 2026'
  applicationLink: string;
  location?: string;
  isStipendOrPrize?: string;
  tags?: string[];
  featured?: boolean;
  createdAt?: any;
}
