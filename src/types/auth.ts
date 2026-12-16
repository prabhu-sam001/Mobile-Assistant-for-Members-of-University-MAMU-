export interface StudentUser {
  uid: string;
  fullName: string;
  email: string;
  usn: string;
  role: 'student' | 'admin';
  department?: string;
  semester?: string;
  bio?: string;
  avatarUrl?: string;
  skillsTeach?: string[];
  skillsLearn?: string[];
  contactPreference?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface AuthState {
  user: any | null;
  profile: StudentUser | null;
  loading: boolean;
  initialized: boolean;
}
