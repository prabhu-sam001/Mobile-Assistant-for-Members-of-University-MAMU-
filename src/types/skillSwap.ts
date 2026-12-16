export interface SkillProfile {
  uid: string;
  fullName: string;
  email: string;
  usn: string;
  department?: string;
  semester?: string;
  bio?: string;
  skillsTeach: string[];
  skillsLearn: string[];
  contactPreference?: string;
  avatarColor?: string;
  updatedAt?: any;
}

export type SkillRequestStatus = 'pending' | 'accepted' | 'rejected';

export interface SkillExchangeRequest {
  id: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  receiverId: string;
  receiverName: string;
  receiverEmail: string;
  skillOffered: string; // What the sender will teach
  skillWanted: string;  // What the sender wants to learn
  note: string;
  status: SkillRequestStatus;
  createdAt: any;
  updatedAt?: any;
}
