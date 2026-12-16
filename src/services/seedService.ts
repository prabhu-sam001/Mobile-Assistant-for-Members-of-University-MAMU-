import { collection, doc, setDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { seedOpportunitiesIfEmpty } from './opportunitiesService';

const SAMPLE_CAMPUS_PEERS = [
  {
    uid: 'peer_ananya_cse',
    fullName: 'Ananya Sharma',
    email: 'ananya.s@campus.edu',
    usn: '1MS22CS045',
    department: 'Computer Science',
    semester: '6th Semester',
    bio: 'Passionate about React Native, UI/UX and mobile apps. Happy to teach front-end basics!',
    skillsTeach: ['React Native', 'Figma', 'UI/UX Design', 'JavaScript'],
    skillsLearn: ['Machine Learning', 'Python', 'FastAPI'],
    contactPreference: 'ananya.s@campus.edu',
    role: 'student',
  },
  {
    uid: 'peer_rohan_ece',
    fullName: 'Rohan Verma',
    email: 'rohan.v@campus.edu',
    usn: '1MS22EC089',
    department: 'Electronics & Comm.',
    semester: '6th Semester',
    bio: 'Embedded systems enthusiast and DSA solver. Solved 300+ LeetCode problems.',
    skillsTeach: ['C++', 'Data Structures & Algorithms', 'Arduino', 'System Verilog'],
    skillsLearn: ['React', 'Web Development', 'Tailwind CSS'],
    contactPreference: 'rohan.v@campus.edu',
    role: 'student',
  },
  {
    uid: 'peer_priya_aiml',
    fullName: 'Priya Nair',
    email: 'priya.n@campus.edu',
    usn: '1MS23AI012',
    department: 'AI & Data Science',
    semester: '4th Semester',
    bio: 'Building LLM apps and exploring PyTorch. Want to master Docker & cloud deployment.',
    skillsTeach: ['Python', 'Machine Learning', 'Pandas', 'Prompt Engineering'],
    skillsLearn: ['Docker', 'Kubernetes', 'Backend APIs'],
    contactPreference: 'priya.n@campus.edu',
    role: 'student',
  },
  {
    uid: 'peer_kabir_ise',
    fullName: 'Kabir Mehta',
    email: 'kabir.m@campus.edu',
    usn: '1MS22IS077',
    department: 'Information Science',
    semester: '6th Semester',
    bio: 'Full-stack developer building node microservices. Love jamming guitar on weekends!',
    skillsTeach: ['Node.js', 'PostgreSQL', 'Guitar Basics', 'Git & GitHub'],
    skillsLearn: ['AWS', 'Flutter', 'UI Animation'],
    contactPreference: 'kabir.m@campus.edu',
    role: 'student',
  },
];

/**
 * Seed realistic student profiles into Firestore so SkillSwap has interactive peers
 */
export async function seedCampusPeersIfEmpty(): Promise<void> {
  try {
    for (const peer of SAMPLE_CAMPUS_PEERS) {
      const userRef = doc(db, 'users', peer.uid);
      await setDoc(
        userRef,
        {
          ...peer,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    console.warn('Could not seed campus peers:', error);
  }
}

/**
 * Initialize all sample campus data (opportunities + peers)
 */
export async function initializeCampusSampleData(): Promise<void> {
  await Promise.all([seedOpportunitiesIfEmpty(), seedCampusPeersIfEmpty()]);
}
