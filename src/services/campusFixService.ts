import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  orderBy,
  where,
  onSnapshot,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  increment,
} from 'firebase/firestore';
import { db } from './firebase';
import { CampusFixIssue, CreateIssueInput, CampusFixCategory } from '../types/campusFix';
import { StudentUser } from '../types/auth';

const COLLECTION_NAME = 'campus_issues';

export const INITIAL_CAMPUS_ISSUES: CampusFixIssue[] = [
  {
    id: 'issue_demo_1',
    title: 'High Latency & Frequent Disconnections on Campus Wi-Fi',
    category: 'Internet/Wi-Fi',
    location: 'Central Library, 2nd Floor Reading Room',
    description: 'The campus-student Wi-Fi drops every 5 minutes in the quiet study zone. Speed test shows under 0.5 Mbps.',
    status: 'In Progress',
    userId: 'student_ananya_cse',
    userName: 'Ananya Sharma',
    userEmail: 'ananya.sharma@campus.edu',
    upvotes: 14,
    upvotedBy: ['student_rohan_ece', 'student_priya_aiml'],
    createdAt: new Date(Date.now() - 3600000 * 4),
  },
  {
    id: 'issue_demo_2',
    title: 'Projector HDMI & Audio Cable Malfunction',
    category: 'Classroom',
    location: 'Block B, 4th Floor, Lecture Hall 402',
    description: 'The overhead projector HDMI port is loose and flickers green during presentations. Audio cable is missing.',
    status: 'Submitted',
    userId: 'student_rohan_ece',
    userName: 'Rohan Verma',
    userEmail: 'rohan.verma@campus.edu',
    upvotes: 8,
    upvotedBy: ['student_ananya_cse'],
    createdAt: new Date(Date.now() - 3600000 * 12),
  },
  {
    id: 'issue_demo_3',
    title: 'Water Cooler Leakage & Slippery Floor Hazard',
    category: 'Cleanliness',
    location: 'Outside Mechanical Workshop & Seminar Hall 1',
    description: 'Cold water dispenser is continuously leaking water onto the marble floor creating a dangerous slipping hazard.',
    status: 'Resolved',
    userId: 'student_kabir_ise',
    userName: 'Kabir Mehta',
    userEmail: 'kabir.mehta@campus.edu',
    upvotes: 21,
    upvotedBy: ['student_ananya_cse', 'student_priya_aiml', 'student_rohan_ece'],
    createdAt: new Date(Date.now() - 3600000 * 24),
  },
  {
    id: 'issue_demo_4',
    title: 'Cafeteria Charging Sockets Power Failure',
    category: 'Electrical',
    location: 'Student Canteen, Corner Table Bay 3',
    description: '3 out of 4 universal laptop charging sockets have no electrical supply. Sparks were observed earlier.',
    status: 'Submitted',
    userId: 'student_priya_aiml',
    userName: 'Priya Nair',
    userEmail: 'priya.nair@campus.edu',
    upvotes: 19,
    upvotedBy: ['student_sneha_cyber', 'student_kabir_ise'],
    createdAt: new Date(Date.now() - 3600000 * 30),
  },
  {
    id: 'issue_demo_5',
    title: 'Broken Desk Armrests and Loose Wood Screws',
    category: 'Infrastructure',
    location: 'Department of Information Science, Room 204',
    description: 'Row 3 desks have detached wooden armrests with sharp exposed metal screws.',
    status: 'In Progress',
    userId: 'student_sneha_cyber',
    userName: 'Sneha Reddy',
    userEmail: 'sneha.reddy@campus.edu',
    upvotes: 7,
    upvotedBy: ['student_kabir_ise'],
    createdAt: new Date(Date.now() - 3600000 * 48),
  },
];

let inMemoryIssues: CampusFixIssue[] = [...INITIAL_CAMPUS_ISSUES];

/**
 * Submit a new campus issue report
 */
export async function submitCampusIssue(
  input: CreateIssueInput,
  user: StudentUser
): Promise<string> {
  const newId = `issue_${Date.now()}`;
  const newIssue: CampusFixIssue = {
    id: newId,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category,
    location: input.location.trim(),
    imageUrl: input.imageUrl || null,
    status: 'Submitted',
    userId: user.uid,
    userName: user.fullName || 'Campus Student',
    userEmail: user.email,
    upvotes: 0,
    upvotedBy: [],
    createdAt: new Date(),
  };

  inMemoryIssues = [newIssue, ...inMemoryIssues];

  try {
    const issuesCol = collection(db, COLLECTION_NAME);
    const docRef = await addDoc(issuesCol, {
      ...newIssue,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    console.warn('Saved issue locally (Firestore write pending rules):', err);
    return newId;
  }
}

/**
 * Subscribe to all campus issues in real time
 */
export function subscribeToCampusIssues(
  onData: (issues: CampusFixIssue[]) => void,
  categoryFilter?: CampusFixCategory | 'All'
) {
  const filterList = (items: CampusFixIssue[]) => {
    if (!categoryFilter || categoryFilter === 'All') return items;
    return items.filter((i) => i.category === categoryFilter);
  };

  try {
    const issuesCol = collection(db, COLLECTION_NAME);
    let q = query(issuesCol, orderBy('createdAt', 'desc'));

    if (categoryFilter && categoryFilter !== 'All') {
      q = query(issuesCol, where('category', '==', categoryFilter), orderBy('createdAt', 'desc'));
    }

    return onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          onData(filterList(inMemoryIssues));
          return;
        }

        const items: CampusFixIssue[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          items.push({
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
          } as CampusFixIssue);
        });

        // Merge with in-memory demos
        const existingIds = new Set(items.map((i) => i.id));
        for (const demo of inMemoryIssues) {
          if (!existingIds.has(demo.id)) {
            items.push(demo);
          }
        }

        onData(filterList(items));
      },
      (error) => {
        console.warn('Using campus demo issues fallback:', error);
        onData(filterList(inMemoryIssues));
      }
    );
  } catch (err) {
    onData(filterList(inMemoryIssues));
    return () => {};
  }
}

/**
 * Toggle upvote on a campus issue
 */
export async function toggleIssueUpvote(issueId: string, userId: string, hasUpvoted: boolean) {
  // Update in-memory
  const target = inMemoryIssues.find((i) => i.id === issueId);
  if (target) {
    if (hasUpvoted) {
      target.upvotes = Math.max(0, (target.upvotes || 0) - 1);
      target.upvotedBy = (target.upvotedBy || []).filter((id) => id !== userId);
    } else {
      target.upvotes = (target.upvotes || 0) + 1;
      target.upvotedBy = [...(target.upvotedBy || []), userId];
    }
  }

  try {
    const issueRef = doc(db, COLLECTION_NAME, issueId);
    if (hasUpvoted) {
      await updateDoc(issueRef, {
        upvotes: increment(-1),
        upvotedBy: arrayRemove(userId),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(issueRef, {
        upvotes: increment(1),
        upvotedBy: arrayUnion(userId),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    // Handled in-memory
  }
}

/**
 * Update issue status
 */
export async function updateIssueStatus(
  issueId: string,
  newStatus: 'Submitted' | 'In Progress' | 'Resolved'
) {
  const target = inMemoryIssues.find((i) => i.id === issueId);
  if (target) {
    target.status = newStatus;
  }

  try {
    const issueRef = doc(db, COLLECTION_NAME, issueId);
    await updateDoc(issueRef, {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    // Handled in-memory
  }
}

/**
 * Delete a campus issue
 */
export async function deleteCampusIssue(issueId: string) {
  inMemoryIssues = inMemoryIssues.filter((i) => i.id !== issueId);

  try {
    const issueRef = doc(db, COLLECTION_NAME, issueId);
    await deleteDoc(issueRef);
  } catch (err) {
    // Handled in-memory
  }
}
