import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { SkillProfile, SkillExchangeRequest } from '../types/skillSwap';
import { StudentUser } from '../types/auth';

const USERS_COL = 'users';
const REQUESTS_COL = 'skill_requests';

// Curated realistic campus peers for classroom presentation & demonstration
export const INITIAL_CAMPUS_STUDENTS: SkillProfile[] = [
  {
    uid: 'student_ananya_cse',
    fullName: 'Ananya Sharma',
    email: 'ananya.sharma@campus.edu',
    usn: '1MS22CS045',
    department: 'Computer Science & Engg.',
    semester: '6th Semester',
    bio: 'Mobile app developer building with React Native & Expo. Love designing intuitive UI/UX in Figma!',
    skillsTeach: ['React Native', 'Figma', 'TypeScript', 'UI/UX Design'],
    skillsLearn: ['Machine Learning', 'PyTorch', 'FastAPI'],
    contactPreference: 'ananya.sharma@campus.edu',
  },
  {
    uid: 'student_rohan_ece',
    fullName: 'Rohan Verma',
    email: 'rohan.verma@campus.edu',
    usn: '1MS22EC089',
    department: 'Electronics & Comm.',
    semester: '6th Semester',
    bio: 'Embedded systems enthusiast & competitive programmer. Solved 400+ LeetCode problems!',
    skillsTeach: ['C++', 'Data Structures & Algorithms', 'Arduino', 'Microcontrollers'],
    skillsLearn: ['React', 'Web Development', 'Tailwind CSS'],
    contactPreference: 'rohan.verma@campus.edu',
  },
  {
    uid: 'student_priya_aiml',
    fullName: 'Priya Nair',
    email: 'priya.nair@campus.edu',
    usn: '1MS23AI012',
    department: 'AI & Data Science',
    semester: '4th Semester',
    bio: 'AI researcher exploring generative LLMs, RAG pipelines, and LangChain agents.',
    skillsTeach: ['Python', 'Pandas', 'Machine Learning', 'Prompt Engineering'],
    skillsLearn: ['Docker', 'Kubernetes', 'Cloud Architecture'],
    contactPreference: 'priya.nair@campus.edu',
  },
  {
    uid: 'student_kabir_ise',
    fullName: 'Kabir Mehta',
    email: 'kabir.mehta@campus.edu',
    usn: '1MS22IS077',
    department: 'Information Science & Engg.',
    semester: '6th Semester',
    bio: 'Full-stack Node.js & Go developer. Guitarist in the campus rock band 🎸',
    skillsTeach: ['Node.js', 'PostgreSQL', 'Guitar Basics', 'Git & GitHub'],
    skillsLearn: ['AWS', 'Flutter', 'Microservices'],
    contactPreference: 'kabir.mehta@campus.edu',
  },
  {
    uid: 'student_sneha_cyber',
    fullName: 'Sneha Reddy',
    email: 'sneha.reddy@campus.edu',
    usn: '1MS21CS118',
    department: 'Computer Science (Cybersecurity)',
    semester: '8th Semester',
    bio: 'CTF player and ethical hacker. Preparing for OSCP certification and upcoming placement drives.',
    skillsTeach: ['Linux Internals', 'Network Security', 'Python Scripting', 'Web Pen-Testing'],
    skillsLearn: ['Reverse Engineering', 'Assembly x86', 'Cloud Security'],
    contactPreference: 'sneha.reddy@campus.edu',
  },
  {
    uid: 'student_aarav_mech',
    fullName: 'Aarav Kulkarni',
    email: 'aarav.k@campus.edu',
    usn: '1MS23ME034',
    department: 'Mechanical (Robotics)',
    semester: '4th Semester',
    bio: 'Building autonomous obstacle-avoiding campus delivery robots with ROS2 and SolidWorks.',
    skillsTeach: ['SolidWorks', '3D Printing', 'Python', 'ROS2 Basics'],
    skillsLearn: ['Computer Vision', 'OpenCV', 'Deep Learning'],
    contactPreference: 'aarav.k@campus.edu',
  },
  {
    uid: 'student_tanvi_biotech',
    fullName: 'Tanvi Joshi',
    email: 'tanvi.joshi@campus.edu',
    usn: '1MS22BT023',
    department: 'Biotechnology & Data Science',
    semester: '6th Semester',
    bio: 'Computational biology student modeling protein structures with AlphaFold & Python.',
    skillsTeach: ['Python for Science', 'Bio-Statistics', 'Research Paper Writing'],
    skillsLearn: ['SQL', 'PowerBI', 'Data Visualization'],
    contactPreference: 'tanvi.joshi@campus.edu',
  },
  {
    uid: 'student_vikram_csbs',
    fullName: 'Vikramaditya Rao',
    email: 'vikram.rao@campus.edu',
    usn: '1MS21CB055',
    department: 'Computer Science & Business',
    semester: '8th Semester',
    bio: 'FinTech enthusiast. Placed at Morgan Stanley, happy to mentor juniors on HR & tech rounds!',
    skillsTeach: ['Financial Modeling', 'Placement Strategy', 'System Design', 'Java Spring Boot'],
    skillsLearn: ['Solidity', 'Smart Contracts', 'Web3'],
    contactPreference: 'vikram.rao@campus.edu',
  },
];

// In-memory demo buffer so classroom demonstrations immediately display new students
let inMemoryStudents: SkillProfile[] = [...INITIAL_CAMPUS_STUDENTS];

/**
 * Fetch all students who have listed skills (excluding current user)
 */
export async function fetchSkillProfiles(currentUid: string): Promise<SkillProfile[]> {
  try {
    const q = query(collection(db, USERS_COL));
    const snap = await getDocs(q);
    const firestoreProfiles: SkillProfile[] = [];

    snap.forEach((docSnap) => {
      if (docSnap.id === currentUid) return;
      const data = docSnap.data();
      if ((data.skillsTeach && data.skillsTeach.length > 0) || (data.skillsLearn && data.skillsLearn.length > 0)) {
        firestoreProfiles.push({
          uid: docSnap.id,
          fullName: data.fullName || 'Student',
          email: data.email || '',
          usn: data.usn || '',
          department: data.department || 'Engineering',
          semester: data.semester || 'Campus Student',
          bio: data.bio || 'Eager to exchange skills on campus!',
          skillsTeach: data.skillsTeach || [],
          skillsLearn: data.skillsLearn || [],
          contactPreference: data.contactPreference || data.email,
        });
      }
    });

    if (firestoreProfiles.length > 0) {
      // Merge with in-memory demos (avoiding duplicates)
      const existingIds = new Set(firestoreProfiles.map((p) => p.uid));
      for (const demo of inMemoryStudents) {
        if (!existingIds.has(demo.uid) && demo.uid !== currentUid) {
          firestoreProfiles.push(demo);
        }
      }
      return firestoreProfiles;
    }

    return inMemoryStudents.filter((s) => s.uid !== currentUid);
  } catch (error) {
    console.warn('Using campus demo student profiles:', error);
    return inMemoryStudents.filter((s) => s.uid !== currentUid);
  }
}

/**
 * Add a new student to the database (for live classroom demonstrations)
 */
export async function createDemoStudent(student: Omit<SkillProfile, 'uid'>): Promise<SkillProfile> {
  const newUid = `student_demo_${Date.now()}`;
  const newProfile: SkillProfile = {
    uid: newUid,
    ...student,
  };

  // Add to local in-memory store so it shows up immediately
  inMemoryStudents = [newProfile, ...inMemoryStudents];

  // Also save to Firestore
  try {
    const userRef = doc(db, USERS_COL, newUid);
    await setDoc(userRef, {
      ...newProfile,
      role: 'student',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Saved demo student locally (Firestore write pending rules):', err);
  }

  return newProfile;
}

/**
 * Update current student's skill profile
 */
export async function updateSkillProfile(
  uid: string,
  data: {
    skillsTeach: string[];
    skillsLearn: string[];
    bio?: string;
    department?: string;
    semester?: string;
    contactPreference?: string;
  }
) {
  const userRef = doc(db, USERS_COL, uid);
  await setDoc(
    userRef,
    {
      ...data,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Send a skill swap request to another student
 */
export async function sendSkillSwapRequest(params: {
  sender: StudentUser;
  receiver: SkillProfile;
  skillOffered: string;
  skillWanted: string;
  note: string;
}): Promise<string> {
  const requestsCol = collection(db, REQUESTS_COL);
  const docRef = await addDoc(requestsCol, {
    senderId: params.sender.uid,
    senderName: params.sender.fullName,
    senderEmail: params.sender.email,
    receiverId: params.receiver.uid,
    receiverName: params.receiver.fullName,
    receiverEmail: params.receiver.email,
    skillOffered: params.skillOffered.trim(),
    skillWanted: params.skillWanted.trim(),
    note: params.note.trim() || 'Hey, let\'s swap skills on campus!',
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Subscribe to incoming and outgoing skill swap requests for current user
 */
export function subscribeToUserSkillRequests(
  uid: string,
  onIncoming: (requests: SkillExchangeRequest[]) => void,
  onOutgoing: (requests: SkillExchangeRequest[]) => void
) {
  const requestsCol = collection(db, REQUESTS_COL);

  // Incoming
  const qIncoming = query(requestsCol, where('receiverId', '==', uid));
  const unsubIncoming = onSnapshot(
    qIncoming,
    (snap) => {
      const list: SkillExchangeRequest[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        list.push({
          id: docSnap.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
        } as SkillExchangeRequest);
      });
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onIncoming(list);
    },
    (err) => {
      console.warn('Error listening to incoming requests:', err);
      onIncoming([]);
    }
  );

  // Outgoing
  const qOutgoing = query(requestsCol, where('senderId', '==', uid));
  const unsubOutgoing = onSnapshot(
    qOutgoing,
    (snap) => {
      const list: SkillExchangeRequest[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        list.push({
          id: docSnap.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
        } as SkillExchangeRequest);
      });
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onOutgoing(list);
    },
    (err) => {
      console.warn('Error listening to outgoing requests:', err);
      onOutgoing([]);
    }
  );

  return () => {
    unsubIncoming();
    unsubOutgoing();
  };
}

/**
 * Respond to a skill request (accept or reject)
 */
export async function respondToSkillRequest(requestId: string, status: 'accepted' | 'rejected') {
  const ref = doc(db, REQUESTS_COL, requestId);
  await updateDoc(ref, {
    status,
    updatedAt: serverTimestamp(),
  });
}
