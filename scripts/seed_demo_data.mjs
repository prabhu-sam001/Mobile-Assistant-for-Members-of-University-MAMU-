import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  collection,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB75YQ5yzrsw3dFifNbMaKJxB4iXddRcuQ",
  authDomain: "mamu-9fecd.firebaseapp.com",
  projectId: "mamu-9fecd",
  storageBucket: "mamu-9fecd.firebasestorage.app",
  messagingSenderId: "875731767774",
  appId: "1:875731767774:web:b363dc97863d77b7b5cd4f",
  measurementId: "G-H5KGLWRDX7"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const STUDENTS = [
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
    role: 'student',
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
    role: 'student',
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
    role: 'student',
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
    role: 'student',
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
    role: 'student',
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
    role: 'student',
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
    role: 'student',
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
    role: 'student',
  },
];

const CAMPUS_ISSUES = [
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
];

async function seed() {
  console.log('Logging in as seed agent...');
  const userCred = await signInWithEmailAndPassword(
    auth,
    'test_verify_api_key@example.com',
    'testpassword123'
  );
  console.log('Authenticated as:', userCred.user.email);

  console.log('Seeding student profiles into Firestore collection `users`...');
  for (const s of STUDENTS) {
    const ref = doc(db, 'users', s.uid);
    await setDoc(ref, {
      ...s,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }, { merge: true });
    console.log(`  ✓ Added student: ${s.fullName} (${s.department})`);
  }

  console.log('Seeding campus issues into Firestore collection `campus_issues`...');
  const issuesCol = collection(db, 'campus_issues');
  for (const issue of CAMPUS_ISSUES) {
    await addDoc(issuesCol, {
      ...issue,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log(`  ✓ Added campus issue: ${issue.title}`);
  }

  console.log('All sample campus data seeded successfully!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding error:', err);
  process.exit(1);
});
